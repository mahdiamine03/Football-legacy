import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Play,
  RotateCcw,
  Sliders,
  User,
  Trophy,
  Cpu,
  TrendingUp,
  BarChart3,
  Flame,
  Zap,
  Award,
  ChevronRight,
  Dices,
  Info,
  Shield,
  Layers,
  Activity,
  CheckCircle2,
  Globe,
  Dumbbell,
  Target,
  BrainCircuit,
  Compass,
  FileText,
  PieChart,
  BarChart2,
} from "lucide-react";
import { DetailedSeasonStatsModal } from "./DetailedSeasonStatsModal";
import { HistoricalDatabaseModal } from "./HistoricalDatabaseModal";
import { AwardBadge } from "./AwardBadge";
import {
  simulateJourneySingleSeason,
  getPositionKeyAttributes,
} from "../engine/JourneyEngine";
import { CustomPlayer, JourneyState, SeasonResult, Club } from "../types";
import { CLUBS, ALL_35_ATTRIBUTES } from "../data/db";
import { resolveClubInfo, getCountryForLeague, getLeagueProfile } from "../utils/clubUtils";
import {
  calculateOvr,
  getPotentialValue,
  getPotentialTier,
  getOvrBenchmark,
  syncAttributesToTargetOvr,
  selectRealisticTransferClub,
  getPositionKeyAttributesForProgression,
} from "../utils/ovrSystem";
import { generateRealisticAttributes } from "../utils/attributeGenerator";
import { getEraAdjustedClubs, getTopRivalsForYear } from "../engine/SimulationEngine";
import { getRivalClubAndLeague, getRivalRoleAndPos } from "../utils/awardsSystem";
import { getGameStorage } from "../utils/storage";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export interface PresetProfile {
  name: string;
  label: string;
  position: string;
  archetype: string;
  targetOvr: number;
  potential: number;
  age: number;
  height: number;
  weight: number;
  bodyShape: "Lean" | "Average" | "Stocky" | "Muscular";
  clubTier: 1 | 2 | 3 | 4;
  leagueStyle: string;
  managerStyle: string;
  consistency: number;
  injuryRisk: number;
  secretCareerType: "none" | "genius" | "bloomer" | "flop" | "injury_prone";
  traits: string[];
  description: string;
  careerLoyaltyMode?: "one_club_man" | "flexible" | "journeyman";
  category?: "forward" | "midfield" | "defense_gk" | "prospect";
}

const PRESETS: PresetProfile[] = [
  {
    name: "lamine_phenom",
    label: "⚡ 17yo 82 Generational Phenom RW",
    position: "WING",
    archetype: "Inside Forward / Inverted Winger",
    targetOvr: 82,
    potential: 95,
    age: 17,
    height: 178,
    weight: 68,
    bodyShape: "Lean",
    clubTier: 1,
    leagueStyle: "la_liga",
    managerStyle: "possession",
    consistency: 86,
    injuryRisk: 20,
    secretCareerType: "genius",
    traits: ["Speedster", "Finesse Shot", "Technical Dribbler", "Playmaker"],
    description: "Generational teenage wing wizard with 95 potential and extraordinary playmaking flair.",
    category: "prospect",
  },
  {
    name: "haaland_cyborg",
    label: "🤖 21yo 88 Cyborg Striker",
    position: "ST",
    archetype: "Target Man / Physical Giant",
    targetOvr: 88,
    potential: 94,
    age: 21,
    height: 194,
    weight: 88,
    bodyShape: "Muscular",
    clubTier: 1,
    leagueStyle: "premier_league",
    managerStyle: "attacking",
    consistency: 90,
    injuryRisk: 22,
    secretCareerType: "genius",
    traits: ["Power Header", "Speedster", "Finesse Shot"],
    description: "Unstoppable physical phenomenon with lethal penalty-box goalscoring instincts.",
    category: "forward",
  },
  {
    name: "palmer_mastermind",
    label: "🎩 22yo 85 Cold Mastermind CAM",
    position: "CAM",
    archetype: "Visionary Playmaker / No. 10",
    targetOvr: 85,
    potential: 92,
    age: 22,
    height: 189,
    weight: 74,
    bodyShape: "Lean",
    clubTier: 1,
    leagueStyle: "premier_league",
    managerStyle: "possession",
    consistency: 88,
    injuryRisk: 18,
    secretCareerType: "genius",
    traits: ["Finesse Shot", "Playmaker", "Long Passer", "Leadership"],
    description: "Ice-cold attacking playmaker capable of unlocking low blocks and deciding finals.",
    category: "midfield",
  },
  {
    name: "wirtz_maestro",
    label: "🎨 21yo 87 German Maestro CAM",
    position: "CAM",
    archetype: "Visionary Playmaker / No. 10",
    targetOvr: 87,
    potential: 94,
    age: 21,
    height: 177,
    weight: 71,
    bodyShape: "Lean",
    clubTier: 1,
    leagueStyle: "bundesliga",
    managerStyle: "possession",
    consistency: 89,
    injuryRisk: 22,
    secretCareerType: "genius",
    traits: ["Playmaker", "Technical Dribbler", "Finesse Shot"],
    description: "Creative genius with world-class vision and supreme central chance creation.",
    category: "midfield",
  },
  {
    name: "shadow_striker_cam",
    label: "🗡️ 23yo 84 Shadow Striker CAM",
    position: "CAM",
    archetype: "Shadow Striker / Second Striker",
    targetOvr: 84,
    potential: 90,
    age: 23,
    height: 181,
    weight: 75,
    bodyShape: "Average",
    clubTier: 1,
    leagueStyle: "serie_a",
    managerStyle: "counter",
    consistency: 84,
    injuryRisk: 20,
    secretCareerType: "none",
    traits: ["Finesse Shot", "Speedster"],
    description: "Late-arriving goal-threat No. 10 who attacks the box behind the main striker.",
    category: "midfield",
  },
  {
    name: "classic_riyadh_10",
    label: "🎼 25yo 86 Pure Silk Classic No. 10",
    position: "CAM",
    archetype: "Classic Number 10 / Architect",
    targetOvr: 86,
    potential: 90,
    age: 25,
    height: 176,
    weight: 70,
    bodyShape: "Lean",
    clubTier: 1,
    leagueStyle: "la_liga",
    managerStyle: "possession",
    consistency: 85,
    injuryRisk: 19,
    secretCareerType: "none",
    traits: ["Playmaker", "Long Passer", "Technical Dribbler"],
    description: "Pass-first central orchestrator prioritizing 15+ assists and tempo control over shooting.",
    category: "midfield",
  },
  {
    name: "gyokeres_power",
    label: "🇸🇪 25yo 84 Unstoppable Power ST",
    position: "ST",
    archetype: "Target Man / Physical Giant",
    targetOvr: 84,
    potential: 89,
    age: 25,
    height: 187,
    weight: 86,
    bodyShape: "Muscular",
    clubTier: 2,
    leagueStyle: "primeira_liga",
    managerStyle: "counter",
    consistency: 88,
    injuryRisk: 15,
    secretCareerType: "bloomer",
    traits: ["Power Header", "Speedster", "Relentless"],
    description: "Relentless channel-running striker dominating Liga Portugal before an elite move.",
    category: "forward",
  },
  {
    name: "bellingham_engine",
    label: "💎 20yo 87 Complete Engine CM",
    position: "CM",
    archetype: "Box-to-Box Engine",
    targetOvr: 87,
    potential: 94,
    age: 20,
    height: 186,
    weight: 78,
    bodyShape: "Average",
    clubTier: 1,
    leagueStyle: "la_liga",
    managerStyle: "gegenpress",
    consistency: 88,
    injuryRisk: 18,
    secretCareerType: "genius",
    traits: ["Relentless", "Leadership", "Playmaker", "Power Header"],
    description: "Dominant box-to-box midfielder controlling matches from penalty box to penalty box.",
    category: "midfield",
  },
  {
    name: "pedri_orchestrator",
    label: "🧭 21yo 86 Tempo Controller CM",
    position: "CM",
    archetype: "Deep-Lying Playmaker / Controller",
    targetOvr: 86,
    potential: 93,
    age: 21,
    height: 174,
    weight: 67,
    bodyShape: "Lean",
    clubTier: 1,
    leagueStyle: "la_liga",
    managerStyle: "possession",
    consistency: 86,
    injuryRisk: 32,
    secretCareerType: "genius",
    traits: ["Playmaker", "Long Passer", "Technical Dribbler"],
    description: "Press-resistant midfield metronome with elite vision and line-breaking passes.",
    category: "midfield",
  },
  {
    name: "rodri_anchor",
    label: "⚓ 25yo 89 Imperial Regista CDM",
    position: "CDM",
    archetype: "Deep-Lying Playmaker / Anchor",
    targetOvr: 89,
    potential: 93,
    age: 25,
    height: 191,
    weight: 82,
    bodyShape: "Muscular",
    clubTier: 1,
    leagueStyle: "premier_league",
    managerStyle: "possession",
    consistency: 94,
    injuryRisk: 16,
    secretCareerType: "none",
    traits: ["Defensive Anchor", "Long Passer", "Leadership", "Playmaker"],
    description: "Untouchable defensive shield and tempo setter who dictates every phase of play.",
    category: "midfield",
  },
  {
    name: "destroyer_cdm",
    label: "🛡️ 22yo 81 Pitbull Ball-Winner CDM",
    position: "CDM",
    archetype: "Ball-Winning Destroyer",
    targetOvr: 81,
    potential: 88,
    age: 22,
    height: 178,
    weight: 76,
    bodyShape: "Stocky",
    clubTier: 2,
    leagueStyle: "premier_league",
    managerStyle: "gegenpress",
    consistency: 84,
    injuryRisk: 22,
    secretCareerType: "none",
    traits: ["Defensive Anchor", "Dives Into Tackles", "Relentless"],
    description: "Relentless ball-winning midfielder who racks up tackles and interceptions.",
    category: "midfield",
  },
  {
    name: "wonderkid",
    label: "🌟 18yo 76 Prolific Wonderkid ST",
    position: "ST",
    archetype: "Speedster / Advanced Forward",
    targetOvr: 76,
    potential: 91,
    age: 18,
    height: 180,
    weight: 73,
    bodyShape: "Lean",
    clubTier: 2,
    leagueStyle: "bundesliga",
    managerStyle: "gegenpress",
    consistency: 78,
    injuryRisk: 24,
    secretCareerType: "genius",
    traits: ["Speedster", "Finesse Shot"],
    description: "Young prolific striker developing at a Europa-level Bundesliga club.",
    category: "prospect",
  },
  {
    name: "ajax_academy_gem",
    label: "🌱 16yo 66 Eredivisie Academy Gem CAM",
    position: "CAM",
    archetype: "Visionary Playmaker / No. 10",
    targetOvr: 66,
    potential: 89,
    age: 16,
    height: 175,
    weight: 65,
    bodyShape: "Lean",
    clubTier: 2,
    leagueStyle: "eredivisie",
    managerStyle: "possession",
    consistency: 74,
    injuryRisk: 20,
    secretCareerType: "none",
    traits: ["Technical Dribbler", "Playmaker"],
    description: "Raw 16-year-old youth graduate starting at 66 OVR with an 89 POT ceiling.",
    category: "prospect",
  },
  {
    name: "lisbon_wing_prospect",
    label: "🦅 17yo 70 Lisbon Flair Winger",
    position: "WING",
    archetype: "Traditional Winger / Crosser",
    targetOvr: 70,
    potential: 88,
    age: 17,
    height: 177,
    weight: 67,
    bodyShape: "Lean",
    clubTier: 2,
    leagueStyle: "primeira_liga",
    managerStyle: "attacking",
    consistency: 75,
    injuryRisk: 22,
    secretCareerType: "none",
    traits: ["Speedster", "Technical Dribbler"],
    description: "Electric teenage touchline winger learning end-product in Portugal.",
    category: "prospect",
  },
  {
    name: "ligue1_raw_wonderkid",
    label: "⚡ 18yo 73 Ligue 1 Raw Athlete ST",
    position: "ST",
    archetype: "Speedster / Advanced Forward",
    targetOvr: 73,
    potential: 90,
    age: 18,
    height: 184,
    weight: 77,
    bodyShape: "Lean",
    clubTier: 3,
    leagueStyle: "ligue_1",
    managerStyle: "counter",
    consistency: 74,
    injuryRisk: 23,
    secretCareerType: "none",
    traits: ["Speedster"],
    description: "Explosive counter-attacking forward breaking through at a mid-table French side.",
    category: "prospect",
  },
  {
    name: "lower_tier_grinder",
    label: "⛏️ 19yo 64 Tier-4 Underdog Striker",
    position: "ST",
    archetype: "Poacher / Clinical Finisher",
    targetOvr: 64,
    potential: 83,
    age: 19,
    height: 181,
    weight: 76,
    bodyShape: "Average",
    clubTier: 4,
    leagueStyle: "premier_league",
    managerStyle: "direct",
    consistency: 76,
    injuryRisk: 20,
    secretCareerType: "bloomer",
    traits: ["Relentless"],
    description: "Humble lower-tier striker fighting to earn stepping-stone transfers to the top flight.",
    category: "prospect",
  },
  {
    name: "false9_creator",
    label: "🦊 23yo 85 False 9 Link-Up CF",
    position: "ST",
    archetype: "False 9 / Complete Forward",
    targetOvr: 85,
    potential: 91,
    age: 23,
    height: 179,
    weight: 73,
    bodyShape: "Lean",
    clubTier: 1,
    leagueStyle: "la_liga",
    managerStyle: "possession",
    consistency: 84,
    injuryRisk: 20,
    secretCareerType: "none",
    traits: ["Playmaker", "Technical Dribbler", "Finesse Shot"],
    description: "Deep-dropping forward who blends 18–25 goals with double-digit assists.",
    category: "forward",
  },
  {
    name: "fox_in_box_poacher",
    label: "🎯 24yo 83 Clinical Box Poacher ST",
    position: "ST",
    archetype: "Poacher / Fox in the Box",
    targetOvr: 83,
    potential: 87,
    age: 24,
    height: 180,
    weight: 75,
    bodyShape: "Average",
    clubTier: 2,
    leagueStyle: "serie_a",
    managerStyle: "counter",
    consistency: 85,
    injuryRisk: 18,
    secretCareerType: "none",
    traits: ["Finesse Shot", "Power Header"],
    description: "Pure penalty-box finisher with minimal build-up play but lethal conversion.",
    category: "forward",
  },
  {
    name: "byline_crosser_wing",
    label: "🎯 23yo 83 Touchline Whipped Crosser RW",
    position: "WING",
    archetype: "Traditional Winger / Crosser",
    targetOvr: 83,
    potential: 88,
    age: 23,
    height: 178,
    weight: 71,
    bodyShape: "Lean",
    clubTier: 2,
    leagueStyle: "premier_league",
    managerStyle: "attacking",
    consistency: 83,
    injuryRisk: 20,
    secretCareerType: "none",
    traits: ["Speedster", "Playmaker"],
    description: "Classic wide winger built to beat fullbacks and supply high-volume assists.",
    category: "forward",
  },
  {
    name: "saliba_cb",
    label: "🧱 22yo 85 Rolls-Royce Stopper CB",
    position: "CB",
    archetype: "Stopper / Defense Leader",
    targetOvr: 85,
    potential: 92,
    age: 22,
    height: 192,
    weight: 85,
    bodyShape: "Muscular",
    clubTier: 1,
    leagueStyle: "premier_league",
    managerStyle: "possession",
    consistency: 88,
    injuryRisk: 18,
    secretCareerType: "none",
    traits: ["Defensive Anchor", "Power Header", "Leadership"],
    description: "Cool, calm, and composed central defender commanding an elite back line.",
    category: "defense_gk",
  },
  {
    name: "ball_playing_libero",
    label: "🛡️ 20yo 80 Ball-Playing Libero CB",
    position: "CB",
    archetype: "Ball-Playing Defender",
    targetOvr: 80,
    potential: 90,
    age: 20,
    height: 188,
    weight: 81,
    bodyShape: "Average",
    clubTier: 1,
    leagueStyle: "la_liga",
    managerStyle: "possession",
    consistency: 83,
    injuryRisk: 21,
    secretCareerType: "none",
    traits: ["Long Passer", "Defensive Anchor"],
    description: "Modern progressive center-back with 90+ pass accuracy and elite anticipation.",
    category: "defense_gk",
  },
  {
    name: "attacking_wingback",
    label: "🚀 22yo 84 Overlapping Wing-Back RB",
    position: "RB",
    archetype: "Attacking Full-Back / Wing-Back",
    targetOvr: 84,
    potential: 90,
    age: 22,
    height: 180,
    weight: 74,
    bodyShape: "Lean",
    clubTier: 1,
    leagueStyle: "bundesliga",
    managerStyle: "gegenpress",
    consistency: 84,
    injuryRisk: 23,
    secretCareerType: "none",
    traits: ["Speedster", "Relentless", "Long Passer"],
    description: "High-octane modern wing-back contributing 8–14 assists per campaign.",
    category: "defense_gk",
  },
  {
    name: "late_bloomer",
    label: "🌺 23yo 74 Hidden Gem / Late Bloomer ST",
    position: "ST",
    archetype: "Poacher / Clinical Finisher",
    targetOvr: 74,
    potential: 88,
    age: 23,
    height: 183,
    weight: 76,
    bodyShape: "Average",
    clubTier: 3,
    leagueStyle: "eredivisie",
    managerStyle: "counter",
    consistency: 80,
    injuryRisk: 18,
    secretCareerType: "bloomer",
    traits: ["Finesse Shot", "Relentless"],
    description: "Underrated 23yo forward set to peak late between ages 25 and 29.",
    category: "forward",
  },
  {
    name: "one_club_captain",
    label: "❤️ 20yo 79 One-Club Academy Captain CM",
    position: "CM",
    archetype: "Box-to-Box Engine",
    targetOvr: 79,
    potential: 89,
    age: 20,
    height: 182,
    weight: 76,
    bodyShape: "Average",
    clubTier: 2,
    leagueStyle: "serie_a",
    managerStyle: "possession",
    consistency: 88,
    injuryRisk: 16,
    secretCareerType: "none",
    careerLoyaltyMode: "one_club_man",
    traits: ["Leadership", "Relentless", "Long Passer"],
    description: "Devoted hometown midfielder locked into a One-Club Legend loyalty trajectory.",
    category: "midfield",
  },
  {
    name: "mercurial_journeyman",
    label: "✈️ 22yo 80 Globetrotting Journeyman LW",
    position: "WING",
    archetype: "Inside Forward / Inverted Winger",
    targetOvr: 80,
    potential: 87,
    age: 22,
    height: 179,
    weight: 72,
    bodyShape: "Lean",
    clubTier: 2,
    leagueStyle: "ligue_1",
    managerStyle: "counter",
    consistency: 76,
    injuryRisk: 24,
    secretCareerType: "none",
    careerLoyaltyMode: "journeyman",
    traits: ["Speedster", "Technical Dribbler"],
    description: "Restless flair winger who seeks new leagues and clubs every 1–2 seasons.",
    category: "forward",
  },
  {
    name: "elite_gk",
    label: "🧤 22yo 84 World-Class Wall GK",
    position: "GK",
    archetype: "Shot-Stopper",
    targetOvr: 84,
    potential: 92,
    age: 22,
    height: 195,
    weight: 88,
    bodyShape: "Average",
    clubTier: 1,
    leagueStyle: "serie_a",
    managerStyle: "defensive",
    consistency: 88,
    injuryRisk: 14,
    secretCareerType: "genius",
    traits: ["Leadership"],
    description: "Commanding shot-stopping wall capable of playing into his late 30s.",
    category: "defense_gk",
  },
  {
    name: "glass_cannon",
    label: "💥 21yo 81 High-Risk Glass Cannon RW",
    position: "WING",
    archetype: "Inside Forward / Inverted Winger",
    targetOvr: 81,
    potential: 93,
    age: 21,
    height: 175,
    weight: 69,
    bodyShape: "Lean",
    clubTier: 2,
    leagueStyle: "premier_league",
    managerStyle: "attacking",
    consistency: 78,
    injuryRisk: 68,
    secretCareerType: "injury_prone",
    traits: ["Speedster", "Finesse Shot", "Technical Dribbler", "Injury Prone"],
    description: "World-class natural talent whose POT realization is threatened by recurring injuries.",
    category: "forward",
  },
  {
    name: "goat_superstar",
    label: "👑 26yo 93 Prime Superstar Forward",
    position: "ST",
    archetype: "Complete No. 9 / Superstar",
    targetOvr: 93,
    potential: 96,
    age: 26,
    height: 185,
    weight: 81,
    bodyShape: "Muscular",
    clubTier: 1,
    leagueStyle: "la_liga",
    managerStyle: "attacking",
    consistency: 93,
    injuryRisk: 15,
    secretCareerType: "genius",
    traits: ["Finesse Shot", "Power Header", "Playmaker", "Speedster", "Technical Dribbler", "Leadership"],
    description: "Peak generational forward chasing European Golden Shoes and Ballon d'Ors.",
    category: "forward",
  },
];

const AVAILABLE_TRAITS = [
  "Finesse Shot",
  "Power Header",
  "Playmaker",
  "Speedster",
  "Technical Dribbler",
  "Leadership",
  "Relentless",
  "Long Passer",
  "Defensive Anchor",
  "Dives Into Tackles",
  "Injury Prone",
];

const LEAGUE_NAMES_MAP: Record<string, string> = {
  premier_league: "Premier League",
  la_liga: "La Liga",
  serie_a: "Serie A",
  bundesliga: "Bundesliga",
  ligue_1: "Ligue 1",
  eredivisie: "Eredivisie",
  primeira_liga: "Primeira Liga",
  mls: "MLS",
  saudi: "Saudi Pro League",
};

const SIM_LAB_STORAGE_KEY = "legacy_sim_tester_state_v1";

export const SeasonSimTesterModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const savedLabState = React.useMemo(() => {
    try {
      const raw = getGameStorage().getItem(SIM_LAB_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  // Config state (hydrated from localStorage if available)
  const [playerName, setPlayerName] = useState<string>(savedLabState?.playerName || "Tester Player");
  const [position, setPosition] = useState<string>(savedLabState?.position || "ST");
  const [archetype, setArchetype] = useState<string>(savedLabState?.archetype || "Speedster / Advanced Forward");
  const [targetOvr, setTargetOvr] = useState<number>(savedLabState?.targetOvr ?? 82);
  const [potential, setPotential] = useState<number>(savedLabState?.potential ?? 92);
  const [age, setAge] = useState<number>(savedLabState?.age ?? 22);
  const [startYear, setStartYear] = useState<number>(savedLabState?.startYear ?? 2026);
  const [height, setHeight] = useState<number>(savedLabState?.height ?? 182);
  const [weight, setWeight] = useState<number>(savedLabState?.weight ?? 76);
  const [bodyShape, setBodyShape] = useState<"Lean" | "Average" | "Stocky" | "Muscular">(savedLabState?.bodyShape || "Average");
  const [preferredFoot, setPreferredFoot] = useState<"Right" | "Left" | "Both">(savedLabState?.preferredFoot || "Right");
  const [personality, setPersonality] = useState<string>(savedLabState?.personality || "Professional");
  const [careerLoyaltyMode, setCareerLoyaltyMode] = useState<
    "one_club_man" | "flexible" | "journeyman"
  >(savedLabState?.careerLoyaltyMode || "flexible");
  
  const [clubTier, setClubTier] = useState<1 | 2 | 3 | 4>(savedLabState?.clubTier ?? 1);
  const [leagueStyle, setLeagueStyle] = useState<string>(savedLabState?.leagueStyle || "premier_league");
  const [selectedClubName, setSelectedClubName] = useState<string>(savedLabState?.selectedClubName || "");
  const [europeanComp, setEuropeanComp] = useState<"champions_league" | "europa_league" | "conference_league" | "none">(savedLabState?.europeanComp || "champions_league");
  
  const [managerStyle, setManagerStyle] = useState<string>(savedLabState?.managerStyle || "attacking");
  const [managerTrust, setManagerTrust] = useState<number>(savedLabState?.managerTrust ?? 85);
  const [fitness, setFitness] = useState<number>(savedLabState?.fitness ?? 100);
  const [morale, setMorale] = useState<number>(savedLabState?.morale ?? 90);
  const [fansRel, setFansRel] = useState<number>(savedLabState?.fansRel ?? 85);
  const [teammatesRel, setTeammatesRel] = useState<number>(savedLabState?.teammatesRel ?? 85);
  const [consistency, setConsistency] = useState<number>(savedLabState?.consistency ?? 80);
  const [injuryRisk, setInjuryRisk] = useState<number>(savedLabState?.injuryRisk ?? 25);
  const [longevity, setLongevity] = useState<number>(savedLabState?.longevity ?? 72);
  const [secretCareerType, setSecretCareerType] = useState<
    "none" | "genius" | "bloomer" | "flop" | "injury_prone"
  >(savedLabState?.secretCareerType || "none");
  const [selectedTraits, setSelectedTraits] = useState<string[]>(savedLabState?.selectedTraits || ["Finesse Shot", "Speedster"]);

  // Fine-tuner attribute offsets & 35-attribute overrides
  const [paceAttr, setPaceAttr] = useState<number>(savedLabState?.paceAttr ?? 82);
  const [shootingAttr, setShootingAttr] = useState<number>(savedLabState?.shootingAttr ?? 82);
  const [passingAttr, setPassingAttr] = useState<number>(savedLabState?.passingAttr ?? 78);
  const [dribblingAttr, setDribblingAttr] = useState<number>(savedLabState?.dribblingAttr ?? 80);
  const [defendingAttr, setDefendingAttr] = useState<number>(savedLabState?.defendingAttr ?? 50);
  const [physicalAttr, setPhysicalAttr] = useState<number>(savedLabState?.physicalAttr ?? 78);
  const [gkAttr, setGkAttr] = useState<number>(savedLabState?.gkAttr ?? 10);
  const [customAttrOverrides, setCustomAttrOverrides] = useState<Record<string, number>>(savedLabState?.customAttrOverrides || {});
  const [selectedAttrCategory, setSelectedAttrCategory] = useState<string>("Attacking");
  const [attrViewMode, setAttrViewMode] = useState<"peak" | "final">("peak");
  const [presetCategoryFilter, setPresetCategoryFilter] = useState<
    "all" | "prospect" | "forward" | "midfield" | "defense_gk"
  >("all");
  const [showHistoricalDb, setShowHistoricalDb] = useState<boolean>(false);

  const [simMode, setSimMode] = useState<
    "1_season" | "3_seasons" | "5_seasons" | "10_seasons" | "full_career" | "batch_10" | "batch_50"
  >(savedLabState?.simMode || "1_season");

  const [activeConfigTab, setActiveConfigTab] = useState<
    "presets" | "profile" | "biometrics" | "league" | "tactics" | "attributes"
  >(savedLabState?.activeConfigTab || "presets");

  const [activeResultTab, setActiveResultTab] = useState<
    "overview" | "competition" | "stats" | "insights" | "attributes" | "logs"
  >(savedLabState?.activeResultTab || "overview");

  // Output State
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedDetailedSeason, setSelectedDetailedSeason] = useState<SeasonResult | null>(null);
  const [selectedAwardSeasonIdx, setSelectedAwardSeasonIdx] = useState<number | null>(null);
  const [simResults, setSimResults] = useState<{
    seasons: SeasonResult[];
    initialPlayerOvr: number;
    peakPlayerOvr: number;
    finalPlayerOvr: number;
    initialPot: number;
    finalPot: number;
    initialAttributes: Record<string, number>;
    peakAttributes: Record<string, number>;
    finalAttributes: Record<string, number>;
    batchRuns?: SeasonResult[];
  } | null>(savedLabState?.simResults || null);

  // Persist Sim Lab configuration & latest simulation results across browser refreshes
  useEffect(() => {
    try {
      const payload = {
        playerName,
        position,
        archetype,
        targetOvr,
        potential,
        age,
        startYear,
        height,
        weight,
        bodyShape,
        preferredFoot,
        personality,
        careerLoyaltyMode,
        clubTier,
        leagueStyle,
        selectedClubName,
        europeanComp,
        managerStyle,
        managerTrust,
        fitness,
        morale,
        fansRel,
        teammatesRel,
        consistency,
        injuryRisk,
        longevity,
        secretCareerType,
        selectedTraits,
        paceAttr,
        shootingAttr,
        passingAttr,
        dribblingAttr,
        defendingAttr,
        physicalAttr,
        gkAttr,
        customAttrOverrides,
        simMode,
        activeConfigTab,
        activeResultTab,
        simResults,
      };
      getGameStorage().setItem(SIM_LAB_STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }, [
    playerName,
    position,
    archetype,
    targetOvr,
    potential,
    age,
    startYear,
    height,
    weight,
    bodyShape,
    preferredFoot,
    personality,
    careerLoyaltyMode,
    clubTier,
    leagueStyle,
    selectedClubName,
    europeanComp,
    managerStyle,
    managerTrust,
    fitness,
    morale,
    fansRel,
    teammatesRel,
    consistency,
    injuryRisk,
    longevity,
    secretCareerType,
    selectedTraits,
    paceAttr,
    shootingAttr,
    passingAttr,
    dribblingAttr,
    defendingAttr,
    physicalAttr,
    gkAttr,
    customAttrOverrides,
    simMode,
    activeConfigTab,
    activeResultTab,
    simResults,
  ]);

  if (!isOpen) return null;

  const toggleTrait = (traitName: string) => {
    setSelectedTraits((prev) =>
      prev.includes(traitName)
        ? prev.filter((t) => t !== traitName)
        : [...prev, traitName]
    );
  };

  const applyPreset = (preset: PresetProfile) => {
    setPosition(preset.position);
    setArchetype(preset.archetype);
    setTargetOvr(preset.targetOvr);
    setPotential(preset.potential || Math.min(99, preset.targetOvr + 8));
    setAge(preset.age);
    setHeight(preset.height);
    setWeight(preset.weight);
    setBodyShape(preset.bodyShape);
    setClubTier(preset.clubTier);
    setLeagueStyle(preset.leagueStyle);
    setManagerStyle(preset.managerStyle);
    setConsistency(preset.consistency);
    setInjuryRisk(preset.injuryRisk);
    setLongevity(preset.name === "goat_superstar" || preset.name === "lamine_phenom" ? 88 : preset.secretCareerType === "injury_prone" ? 56 : 72);
    setSecretCareerType(preset.secretCareerType);
    setSelectedTraits(preset.traits);
    setCareerLoyaltyMode((preset as any).careerLoyaltyMode || (preset.name === "one_club_captain" ? "one_club_man" : "flexible"));

    // Sync fine tuning sliders based on preset
    const val = preset.targetOvr;
    setPaceAttr(val);
    setShootingAttr(val);
    setPassingAttr(val);
    setDribblingAttr(val);
    setDefendingAttr(preset.position === "CB" || preset.position === "CDM" ? val : 50);
    setPhysicalAttr(val);
    setGkAttr(preset.position === "GK" ? val : 10);
    setCustomAttrOverrides({});
  };

  const createPlayerProfile = (): CustomPlayer => {
    // Generate realistic position/archetype attributes
    const attributes = generateRealisticAttributes(position, archetype, targetOvr);

    // Apply fine tuning slider deltas if adjusted
    const deltaPace = paceAttr - targetOvr;
    const deltaShooting = shootingAttr - targetOvr;
    const deltaPassing = passingAttr - targetOvr;
    const deltaDribbling = dribblingAttr - targetOvr;
    const deltaDefending = defendingAttr - (position === "CB" || position === "CDM" ? targetOvr : 50);
    const deltaPhysical = physicalAttr - targetOvr;
    const deltaGk = gkAttr - (position === "GK" ? targetOvr : 10);

    const hasMacroDeltas =
      deltaPace !== 0 ||
      deltaShooting !== 0 ||
      deltaPassing !== 0 ||
      deltaDribbling !== 0 ||
      deltaDefending !== 0 ||
      deltaPhysical !== 0 ||
      (position === "GK" && deltaGk !== 0);

    if (deltaPace !== 0) {
      attributes.pace = Math.min(99, Math.max(15, attributes.pace + deltaPace));
      attributes.acceleration = Math.min(99, Math.max(15, attributes.acceleration + deltaPace));
    }
    if (deltaShooting !== 0) {
      attributes.finishing = Math.min(99, Math.max(15, attributes.finishing + deltaShooting));
      attributes.shotPower = Math.min(99, Math.max(15, attributes.shotPower + deltaShooting));
      attributes.longShots = Math.min(99, Math.max(15, attributes.longShots + deltaShooting));
      attributes.volleys = Math.min(99, Math.max(15, (attributes.volleys || attributes.finishing) + deltaShooting));
    }
    if (deltaPassing !== 0) {
      attributes.passing = Math.min(99, Math.max(15, attributes.passing + deltaPassing));
      attributes.longPassing = Math.min(99, Math.max(15, (attributes.longPassing || attributes.passing) + deltaPassing));
      attributes.vision = Math.min(99, Math.max(15, attributes.vision + deltaPassing));
      attributes.crossing = Math.min(99, Math.max(15, attributes.crossing + deltaPassing));
    }
    if (deltaDribbling !== 0) {
      attributes.dribbling = Math.min(99, Math.max(15, attributes.dribbling + deltaDribbling));
      attributes.ballControl = Math.min(99, Math.max(15, attributes.ballControl + deltaDribbling));
      attributes.agility = Math.min(99, Math.max(15, attributes.agility + deltaDribbling));
      attributes.balance = Math.min(99, Math.max(15, (attributes.balance || attributes.agility) + deltaDribbling));
    }
    if (deltaDefending !== 0) {
      attributes.defensiveAwareness = Math.min(99, Math.max(10, attributes.defensiveAwareness + deltaDefending));
      attributes.tackling = Math.min(99, Math.max(10, attributes.tackling + deltaDefending));
      attributes.slidingTackle = Math.min(99, Math.max(10, (attributes.slidingTackle || attributes.tackling) + deltaDefending));
      attributes.interceptions = Math.min(99, Math.max(10, attributes.interceptions + deltaDefending));
    }
    if (deltaPhysical !== 0) {
      attributes.strength = Math.min(99, Math.max(15, attributes.strength + deltaPhysical));
      attributes.stamina = Math.min(99, Math.max(15, attributes.stamina + deltaPhysical));
      attributes.jumping = Math.min(99, Math.max(15, (attributes.jumping || 68) + deltaPhysical));
      attributes.aggression = Math.min(99, Math.max(15, (attributes.aggression || 65) + deltaPhysical));
    }
    if (deltaGk !== 0 && position === "GK") {
      attributes.gkDiving = Math.min(99, Math.max(15, (attributes.gkDiving || targetOvr) + deltaGk));
      attributes.gkReflexes = Math.min(99, Math.max(15, (attributes.gkReflexes || targetOvr) + deltaGk));
      attributes.gkPositioning = Math.min(99, Math.max(15, (attributes.gkPositioning || targetOvr) + deltaGk));
      attributes.gkHandling = Math.min(99, Math.max(15, (attributes.gkHandling || targetOvr) + deltaGk));
      attributes.gkKicking = Math.min(99, Math.max(15, (attributes.gkKicking || targetOvr) + deltaGk));
    }

    // Apply any individual 35-attribute manual overrides
    Object.entries(customAttrOverrides).forEach(([k, val]) => {
      (attributes as any)[k] = Math.min(99, Math.max(10, val));
    });

    // If no manual overrides were applied, ensure starting attributes calibrate directly to targetOvr
    if (!hasMacroDeltas && Object.keys(customAttrOverrides).length === 0) {
      syncAttributesToTargetOvr({ attributes, position }, targetOvr, Math.max(targetOvr + 2, potential));
    }

    const calcOvr = calculateOvr(attributes, position);
    const effPot = Math.min(99, Math.max(calcOvr + 1, potential));

    return {
      name: playerName || "Tester Player",
      nation: "England",
      position: position || "ST",
      archetype,
      careerLoyaltyMode,
      traits: selectedTraits,
      height,
      weight,
      bodyShape: bodyShape === "Muscular" ? "Stocky" : (bodyShape as any),
      personality: personality as any,
      preferredFoot,
      attributes,
      ovr: calcOvr,
      potentialTier: getPotentialTier(effPot),
      hiddenAttributes: {
        consistency,
        injuryRisk,
        leadership: 80,
        clutchFactor: 80,
        bigMatchPerformance: 80,
        longevity,
        professionalism: 82,
        loyalty: careerLoyaltyMode === "one_club_man" ? 99 : careerLoyaltyMode === "journeyman" ? 45 : 75,
        dynamicPotential: effPot,
        basePotential: effPot,
      },
      draftHistory: {} as any,
      chemistryBonuses: [],
      chemistryScore: 85,
      secretCareerType: secretCareerType as any,
      startYear: startYear || 2026,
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
      },
      careerSeasons: [],
      goatScore: 0,
      recordsBroken: [],
    };
  };

  const createJourneyState = (player: CustomPlayer): JourneyState => {
    const eraClubs = getEraAdjustedClubs(player.startYear || startYear || 2026);
    const targetLeagueName = LEAGUE_NAMES_MAP[leagueStyle] || "Premier League";

    let chosenClub: Club | undefined;
    if (selectedClubName) {
      chosenClub = eraClubs.find(
        (c) => c?.name?.toLowerCase() === selectedClubName.toLowerCase()
      );
    }

    if (!chosenClub || (chosenClub.league && chosenClub.league.toLowerCase() !== targetLeagueName.toLowerCase())) {
      const matchingClubs = eraClubs.filter(
        (c) => c?.league?.toLowerCase() === targetLeagueName.toLowerCase() && (c.tier || 1) === clubTier
      );
      if (matchingClubs.length > 0) {
        chosenClub = matchingClubs[0];
      } else {
        const anyTierInLeague = eraClubs.filter(
          (c) => c?.league?.toLowerCase() === targetLeagueName.toLowerCase()
        );
        chosenClub = anyTierInLeague.length > 0 ? anyTierInLeague[0] : eraClubs[0];
      }
    }

    const club: Club = {
      ...chosenClub,
      league: chosenClub.league || targetLeagueName,
      country: chosenClub.country || getCountryForLeague(chosenClub.league || targetLeagueName),
    };

    return {
      year: player.startYear || startYear || 2026,
      age: age,
      ovr: calculateOvr(player.attributes, player.position || "ST"),
      club,
      manager: {
        name: "Test Manager",
        style: managerStyle || "attacking",
        weight: 85,
      },
      fitness,
      morale,
      managerRel: managerTrust,
      fansRel: fansRel,
      teammatesRel: teammatesRel,
      contractYearsLeft: 4,
      currentWage: 120,
      careerSeasons: [],
      historyEvents: [],
      usedScenarios: [],
      isRetired: false,
      reputation: 80,
      money: 1000,
      fans: 10000,
      aura: 50,
    };
  };

  const handleRunSimulation = () => {
    setIsSimulating(true);
    setSelectedAwardSeasonIdx(null);

    setTimeout(() => {
      const basePlayer = createPlayerProfile();
      const baseState = createJourneyState(basePlayer);

      const initialPlayerOvr = calculateOvr(basePlayer.attributes, position);
      const initialPot = getPotentialValue(basePlayer);
      const initialAttributes = { ...basePlayer.attributes };

      if (simMode === "batch_10" || simMode === "batch_50") {
        const batchCount = simMode === "batch_50" ? 50 : 10;
        const batchSeasons: SeasonResult[] = [];
        for (let i = 0; i < batchCount; i++) {
          const p = JSON.parse(JSON.stringify(basePlayer));
          const s = JSON.parse(JSON.stringify(baseState));
          p.careerLoyaltyMode = careerLoyaltyMode;
          const res = simulateJourneySingleSeason(p, s);
          batchSeasons.push(res.season);
        }

        const finalPlayerOvr = calculateOvr(
          batchSeasons[0].attributes || basePlayer.attributes,
          position
        );

        setSimResults({
          seasons: [batchSeasons[0]],
          initialPlayerOvr,
          peakPlayerOvr: Math.max(initialPlayerOvr, finalPlayerOvr),
          finalPlayerOvr,
          initialPot,
          finalPot: initialPot,
          initialAttributes,
          peakAttributes: batchSeasons[0].attributes || initialAttributes,
          finalAttributes: batchSeasons[0].attributes || initialAttributes,
          batchRuns: batchSeasons,
        });
      } else {
        // Multi-season or single season sequential run
        let numSeasonsToSim = 1;
        if (simMode === "3_seasons") numSeasonsToSim = 3;
        if (simMode === "5_seasons") numSeasonsToSim = 5;
        if (simMode === "10_seasons") numSeasonsToSim = 10;
        if (simMode === "full_career") numSeasonsToSim = Math.max(1, 38 - age);

        const currentP = JSON.parse(JSON.stringify(basePlayer));
        let currentS = JSON.parse(JSON.stringify(baseState));
        const startingClubCopy = JSON.parse(JSON.stringify(currentS.club));
        const accumulatedSeasons: SeasonResult[] = [];
        let seasonsAtCurrentClub = 0;
        let peakPlayerOvr = initialPlayerOvr;
        let peakAttributes: Record<string, number> = { ...initialAttributes };

        for (let i = 0; i < numSeasonsToSim; i++) {
          currentP.careerLoyaltyMode = careerLoyaltyMode;
          if (careerLoyaltyMode === "one_club_man") {
            currentS.club = JSON.parse(JSON.stringify(startingClubCopy));
            currentS.parentClub = undefined;
            delete currentS.pendingTransfer;
            seasonsAtCurrentClub++;
          } else if (i > 0) {
            const currentAbility = calculateOvr(currentP.attributes, position);
            const activeClubs = getEraAdjustedClubs(currentS.year);
            const careerArc =
              careerLoyaltyMode === "journeyman"
                ? "journeyman"
                : secretCareerType === "bloomer"
                  ? "late_bloomer"
                  : "stepping_stone";
            const transferEval = selectRealisticTransferClub(currentS.club, activeClubs, {
              playerOvr: currentAbility,
              dynamicPot: getPotentialValue(currentP),
              age: currentS.age,
              year: currentS.year,
              careerArc,
              parentClub: currentS.parentClub,
            });
            if (transferEval.transferred && transferEval.nextClub && transferEval.nextClub.name !== currentS.club.name) {
              currentS.club = resolveClubInfo(transferEval.nextClub.name, CLUBS, currentS.year);
              seasonsAtCurrentClub = 1;
            } else {
              seasonsAtCurrentClub++;
            }
          } else {
            seasonsAtCurrentClub = 1;
          }

          const res = simulateJourneySingleSeason(currentP, currentS);
          if (careerLoyaltyMode === "one_club_man") {
            res.season.club = startingClubCopy.name;
            res.newState.club = JSON.parse(JSON.stringify(startingClubCopy));
            res.newState.parentClub = undefined;
            delete res.newState.pendingTransfer;
          }
          const seasonOvr = res.season.ovr ?? calculateOvr(currentP.attributes, position);
          if (seasonOvr >= peakPlayerOvr) {
            peakPlayerOvr = seasonOvr;
            peakAttributes = { ...(res.season.attributes || currentP.attributes) };
          }
          accumulatedSeasons.push(res.season);
          currentS = res.newState;
        }

        const finalPlayerOvr = calculateOvr(currentP.attributes, position);
        const finalPot = getPotentialValue(currentP);

        setSimResults({
          seasons: accumulatedSeasons,
          initialPlayerOvr,
          peakPlayerOvr: Math.max(peakPlayerOvr, finalPlayerOvr),
          finalPlayerOvr,
          initialPot,
          finalPot,
          initialAttributes,
          peakAttributes,
          finalAttributes: currentP.attributes,
        });
      }

      setIsSimulating(false);
    }, 150);
  };

  // Aggregated Stats Calculations
  const seasonsList = simResults?.seasons || [];
  const totalMatches = seasonsList.reduce((acc, s) => acc + (s.matches || 0), 0);
  const totalGoals = seasonsList.reduce((acc, s) => acc + (s.goals || 0), 0);
  const totalAssists = seasonsList.reduce((acc, s) => acc + (s.assists || 0), 0);
  const totalShots = seasonsList.reduce((acc, s) => acc + (s.shots || 0), 0);
  const totalShotsOnTarget = seasonsList.reduce((acc, s) => acc + (s.shotsOnTarget || 0), 0);
  const totalXG = seasonsList.reduce((acc, s) => acc + (s.xG || 0), 0);
  const totalXA = seasonsList.reduce((acc, s) => acc + (s.xA || 0), 0);
  const totalKeyPasses = seasonsList.reduce((acc, s) => acc + (s.keyPasses || 0), 0);
  const totalPasses = seasonsList.reduce((acc, s) => acc + (s.passes || Math.round((s.matches || 0) * 38)), 0);
  const totalCompletedPasses = seasonsList.reduce((acc, s) => acc + (s.completedPasses || Math.round((s.passes || Math.round((s.matches || 0) * 38)) * ((s.passAccuracy || 82) / 100))), 0);
  const totalDribbles = seasonsList.reduce((acc, s) => acc + (s.dribbles || Math.round((s.matches || 0) * 2.4)), 0);
  const totalCompletedDribbles = seasonsList.reduce((acc, s) => acc + (s.completedDribbles || Math.round((s.dribbles || Math.round((s.matches || 0) * 2.4)) * 0.62)), 0);
  const totalTackles = seasonsList.reduce((acc, s) => acc + (s.tackles || 0), 0);
  const totalTacklesWon = seasonsList.reduce((acc, s) => acc + (s.tacklesWon || Math.round((s.tackles || Math.round((s.matches || 0) * 1.5)) * 0.72)), 0);
  const totalInterceptions = seasonsList.reduce((acc, s) => acc + (s.interceptions || 0), 0);
  const totalClearances = seasonsList.reduce((acc, s) => acc + (s.clearances || Math.round((s.matches || 0) * 0.9)), 0);
  const totalRecoveries = seasonsList.reduce((acc, s) => acc + (s.recoveries || Math.round((s.matches || 0) * 2.8)), 0);
  const totalDuels = seasonsList.reduce((acc, s) => acc + (s.duels || Math.round((s.matches || 0) * 8.5)), 0);
  const totalDuelsWon = seasonsList.reduce((acc, s) => acc + (s.duelsWon || Math.round((s.duels || Math.round((s.matches || 0) * 8.5)) * 0.58)), 0);
  const totalCrosses = seasonsList.reduce((acc, s) => acc + (s.crosses || Math.round((s.matches || 0) * 1.4)), 0);
  const totalYellowCards = seasonsList.reduce((acc, s) => acc + (s.yellowCards || Math.round((s.matches || 0) * 0.08)), 0);
  const totalRedCards = seasonsList.reduce((acc, s) => acc + (s.redCards || 0), 0);
  const totalCleanSheets = seasonsList.reduce((acc, s) => acc + (s.cleanSheets || 0), 0);
  const totalSaves = seasonsList.reduce((acc, s) => acc + (s.saves || 0), 0);
  const totalGoalsConceded = seasonsList.reduce((acc, s) => acc + (s.goalsConceded || Math.round((s.matches || 0) * 1.1)), 0);

  const avgRating =
    totalMatches > 0
      ? (
          seasonsList.reduce(
            (acc, s) =>
              acc +
              (typeof s.averageRating === "number" && !isNaN(s.averageRating) && s.averageRating > 0
                ? s.averageRating
                : 7.2) *
                (s.matches || 1),
            0
          ) / totalMatches
        ).toFixed(2)
      : seasonsList.length > 0
      ? (
          seasonsList.reduce(
            (acc, s) =>
              acc +
              (typeof s.averageRating === "number" && !isNaN(s.averageRating) && s.averageRating > 0
                ? s.averageRating
                : 7.2),
            0
          ) / seasonsList.length
        ).toFixed(2)
      : "7.20";

  const allTrophies = seasonsList.flatMap((s) => s.trophies || []);
  const allAwards = seasonsList.flatMap((s) => s.individualAwards || []);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative w-full max-w-7xl h-[94dvh] sm:h-auto sm:max-h-[94dvh] paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto pb-safe"
        >
          {/* TOP HEADER BAR */}
          <div className="p-3.5 sm:p-5 border-b border-[var(--border-color)] bg-[var(--bg-tertiary)] flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-purple-600/15 border border-purple-500/35 text-purple-700 dark:text-purple-400 flex items-center justify-center shrink-0 shadow-inner">
                <FlaskConicalIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/35 text-purple-700 dark:text-purple-300 text-[10px] font-black uppercase tracking-wider">
                    SIM ENGINE SANDBOX
                  </span>
                  <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
                    Multi-Factor Football Mechanics Simulator
                  </span>
                </div>
                <h2 className="text-base sm:text-xl font-black font-display uppercase tracking-tight text-[var(--text-primary)] truncate">
                  Season Simulation & Formula Testing Lab
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowHistoricalDb(true)}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
                title="Verify 1950-Today Teams, Crests, Founding Years & Competition Formats"
              >
                <Globe className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span className="hidden sm:inline">1950–Today DB & Formats</span>
                <span className="sm:hidden">1950+ DB</span>
              </button>

              <button
                onClick={onClose}
                aria-label="Close Test Sandbox"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl paper-darker hover:paper-bg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
                title="Close Test Sandbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* MAIN CONTENT GRID */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 overscroll-y-contain touch-pan-y" style={{ WebkitOverflowScrolling: "touch" }}>
            {/* LEFT CONFIGURATION PANEL (5 COLUMNS) */}
            <div className="lg:col-span-5 space-y-4">
              {/* CONFIG TABS HEADER */}
              <div className="flex gap-1 p-1 rounded-xl paper-darker border border-[var(--border-color)] overflow-x-auto scrollbar-none">
                <button
                  onClick={() => setActiveConfigTab("presets")}
                  className={`min-h-[40px] flex-1 py-1.5 px-2.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                    activeConfigTab === "presets"
                      ? "bg-purple-600 text-white shadow"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Cpu className="w-3 h-3 inline mr-1" />
                  Presets
                </button>
                <button
                  onClick={() => setActiveConfigTab("profile")}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                    activeConfigTab === "profile"
                      ? "bg-purple-600 text-white shadow"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <User className="w-3 h-3 inline mr-1" />
                  Profile
                </button>
                <button
                  onClick={() => setActiveConfigTab("biometrics")}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                    activeConfigTab === "biometrics"
                      ? "bg-purple-600 text-white shadow"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Dumbbell className="w-3 h-3 inline mr-1" />
                  Physicality
                </button>
                <button
                  onClick={() => setActiveConfigTab("league")}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                    activeConfigTab === "league"
                      ? "bg-purple-600 text-white shadow"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Globe className="w-3 h-3 inline mr-1" />
                  League
                </button>
                <button
                  onClick={() => setActiveConfigTab("tactics")}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                    activeConfigTab === "tactics"
                      ? "bg-purple-600 text-white shadow"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <BrainCircuit className="w-3 h-3 inline mr-1" />
                  Tactics
                </button>
                <button
                  onClick={() => setActiveConfigTab("attributes")}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                    activeConfigTab === "attributes"
                      ? "bg-purple-600 text-white shadow"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Sliders className="w-3 h-3 inline mr-1" />
                  Attributes
                </button>
              </div>

              {/* CONFIG TAB CONTENTS */}
              <div className="paper-bg p-4 rounded-xl border border-[var(--border-color)] space-y-4 min-h-[360px]">
                {/* PRESETS TAB */}
                {activeConfigTab === "presets" && (() => {
                  const filteredPresets = PRESETS.filter((p) =>
                    presetCategoryFilter === "all" ? true : p.category === presetCategoryFilter
                  );
                  return (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[10px] font-black text-purple-400 uppercase tracking-widest">
                          Archetype & Career Dossiers ({filteredPresets.length} / {PRESETS.length})
                        </label>
                        <span className="text-[9px] text-[var(--text-faint)] font-bold uppercase tracking-wider">
                          Click to Load Profile
                        </span>
                      </div>

                      {/* Category Filter Strip */}
                      <div className="flex flex-wrap gap-1 p-1 rounded-lg paper-darker border border-[var(--border-color)]">
                        {[
                          { id: "all", label: `All (${PRESETS.length})` },
                          { id: "prospect", label: "Wonderkids & Youth" },
                          { id: "forward", label: "ST / Wingers" },
                          { id: "midfield", label: "CAM / CM / CDM" },
                          { id: "defense_gk", label: "CB / FB / GK" },
                        ].map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setPresetCategoryFilter(cat.id as any)}
                            className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                              presetCategoryFilter === cat.id
                                ? "bg-purple-600 text-white"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
                        {filteredPresets.map((p) => (
                          <button
                            key={p.name}
                            onClick={() => applyPreset(p)}
                            className="p-2.5 rounded-lg border border-[var(--border-color)] paper-darker hover:border-purple-500/60 text-left transition-all cursor-pointer group flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="font-bold text-xs text-[var(--text-primary)] group-hover:text-purple-300 truncate">
                                  {p.label}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[8px] font-black uppercase text-[var(--text-secondary)] shrink-0">
                                  {p.position}
                                </span>
                              </div>
                              <div className="text-[10px] text-[var(--text-muted)] mt-1 line-clamp-2 leading-snug">
                                {p.description}
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-1.5 mt-2 pt-1.5 border-t border-[var(--border-color)]/60 text-[9px] font-extrabold tabular-nums">
                              <div className="flex items-center gap-1.5">
                                <span className="text-amber-400">{p.targetOvr} OVR</span>
                                <span className="text-[var(--text-faint)]">→</span>
                                <span className="text-purple-400">{p.potential} POT</span>
                              </div>
                              <span className="uppercase text-sky-400 truncate max-w-[95px]">
                                {p.leagueStyle.replace("_", " ")}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* PROFILE TAB */}
                {activeConfigTab === "profile" && (
                  <div className="space-y-3.5">
                    <h3 className="text-xs font-black uppercase tracking-widest text-purple-400 flex items-center gap-2">
                      <User className="w-4 h-4" /> Identity & Position
                    </h3>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                          Name
                        </label>
                        <input
                          type="text"
                          value={playerName}
                          onChange={(e) => setPlayerName(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                          Position
                        </label>
                        <select
                          value={position}
                          onChange={(e) => setPosition(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                        >
                          <option value="ST">ST - Striker</option>
                          <option value="WING">WING - Goalscoring Winger</option>
                          <option value="CAM">CAM - Attacking Midfielder</option>
                          <option value="CM">CM - Central Midfielder</option>
                          <option value="CDM">CDM - Defensive Midfielder</option>
                          <option value="CB">CB - Center Back</option>
                          <option value="LB">LB / RB - Full Back</option>
                          <option value="GK">GK - Goalkeeper</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                        Archetype / Style
                      </label>
                      <select
                        value={archetype}
                        onChange={(e) => setArchetype(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                      >
                        <option value="Speedster / Advanced Forward">Speedster / Advanced Forward</option>
                        <option value="Poacher / Fox in the Box">Poacher / Fox in the Box</option>
                        <option value="Target Man / Physical Giant">Target Man / Physical Giant</option>
                        <option value="Inside Forward / Inverted Winger">Inside Forward / Inverted Winger</option>
                        <option value="Traditional Winger / Crosser">Traditional Winger / Crosser</option>
                        <option value="Visionary Playmaker / No. 10">Visionary Playmaker / No. 10</option>
                        <option value="Box-to-Box Engine">Box-to-Box Engine</option>
                        <option value="Deep-Lying Playmaker / Regista">Deep-Lying Playmaker / Regista</option>
                        <option value="Destroyer / Ball Winner">Destroyer / Ball Winner</option>
                        <option value="Stopper / Defense Leader">Stopper / Defense Leader</option>
                        <option value="Attack-Minded Wing-Back">Attack-Minded Wing-Back</option>
                        <option value="Shot-Stopper">Shot-Stopper (GK)</option>
                        <option value="Sweeper Keeper">Sweeper Keeper (GK)</option>
                        <option value="Complete No. 9 / Superstar">Complete No. 9 / Superstar</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-1">
                      <div>
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="font-bold text-[var(--text-secondary)]">Target OVR:</span>
                          <span className="font-black text-amber-500 text-sm">{targetOvr}</span>
                        </div>
                        <input
                          type="range"
                          min={55}
                          max={99}
                          value={targetOvr}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setTargetOvr(val);
                            setPaceAttr(val);
                            setShootingAttr(val);
                            setPassingAttr(val);
                            setDribblingAttr(val);
                            setDefendingAttr(position === "CB" || position === "CDM" ? val : 50);
                            setPhysicalAttr(val);
                            setGkAttr(position === "GK" ? val : 10);
                          }}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="font-bold text-[var(--text-secondary)]">Potential:</span>
                          <span className="font-black text-purple-400 text-sm">{potential} POT</span>
                        </div>
                        <input
                          type="range"
                          min={65}
                          max={99}
                          value={potential}
                          onChange={(e) => setPotential(Number(e.target.value))}
                          className="w-full accent-purple-500 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="font-bold text-[var(--text-secondary)]">Age:</span>
                          <span className="font-black text-blue-400 text-sm">{age} yrs</span>
                        </div>
                        <input
                          type="range"
                          min={16}
                          max={40}
                          value={age}
                          onChange={(e) => setAge(Number(e.target.value))}
                          className="w-full accent-blue-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <div>
                        <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                          Personality
                        </label>
                        <select
                          value={personality}
                          onChange={(e) => setPersonality(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                        >
                          <option value="Professional">Professional (Reliable)</option>
                          <option value="Maverick">Maverick (Unpredictable)</option>
                          <option value="Leader">Leader (Team Elevator)</option>
                          <option value="Ambitious">Ambitious (Driven)</option>
                          <option value="Loyalist">Loyalist (Stable)</option>
                          <option value="Showboat">Showboat (Flamboyant)</option>
                          <option value="Temperamental">Temperamental (Volatile)</option>
                          <option value="Enigma">Enigma (Rare Genius)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                          Career Trajectory
                        </label>
                        <select
                          value={secretCareerType}
                          onChange={(e) => setSecretCareerType(e.target.value as any)}
                          className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                        >
                          <option value="none">Normal Progression</option>
                          <option value="genius">Genius (+6 Potential)</option>
                          <option value="bloomer">Late Bloomer (+5 Growth Surge)</option>
                          <option value="flop">Struggling Flop (-12 Penalty)</option>
                          <option value="injury_prone">Injury Prone (-6 Penalty)</option>
                        </select>
                      </div>
                    </div>

                    {/* Starting Year / Historical & Future Era Selector */}
                    <div className="p-3 rounded-xl border border-amber-500/30 paper-darker space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5 text-amber-400" /> Starting Era / Year ({startYear})
                        </label>
                        <span className="text-[9px] font-black text-amber-300 px-1.5 py-0.5 rounded bg-amber-500/20 tabular-nums">
                          {startYear < 1970
                            ? "Classic Vintage Era"
                            : startYear < 1995
                              ? "Retro Tactical Era"
                              : startYear < 2008
                                ? "Galácticos / Golden 2000s"
                                : startYear <= 2022
                                  ? "Messi vs Ronaldo Era"
                                  : startYear <= 2029
                                    ? "Modern 2026+ Era"
                                    : "Future Next-Gen Era"}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1956}
                        max={2040}
                        value={startYear}
                        onChange={(e) => setStartYear(Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                      <div className="flex flex-wrap gap-1">
                        {[
                          { yr: 1958, label: "1958 Pelé" },
                          { yr: 1974, label: "1974 Cruyff" },
                          { yr: 1986, label: "1986 Maradona" },
                          { yr: 1998, label: "1998 R9/Zizou" },
                          { yr: 2012, label: "2012 Messi/CR7" },
                          { yr: 2026, label: "2026 Modern" },
                          { yr: 2035, label: "2035 Future" },
                        ].map((era) => (
                          <button
                            key={era.yr}
                            type="button"
                            onClick={() => setStartYear(era.yr)}
                            className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-all cursor-pointer tabular-nums ${
                              startYear === era.yr
                                ? "bg-amber-500 text-slate-950 border-amber-400 font-black"
                                : "paper-bg text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {era.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Career Loyalty & Transfer Policy Option */}
                    <div className="p-3 rounded-xl border border-indigo-500/30 paper-darker space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-indigo-400" /> Transfer & Career Loyalty Policy
                        </label>
                        <span className="text-[9px] text-indigo-300 font-bold px-1.5 py-0.5 rounded bg-indigo-500/20">
                          {careerLoyaltyMode === "one_club_man" ? "One-Club Legend" : careerLoyaltyMode === "flexible" ? "Flexible Moves" : "Journeyman"}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: "one_club_man", label: "🛡️ One-Club", desc: "Never leave club" },
                          { id: "flexible", label: "⚖️ Flexible", desc: "Standard moves" },
                          { id: "journeyman", label: "✈️ Journeyman", desc: "Frequent moves" },
                        ].map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setCareerLoyaltyMode(mode.id as any)}
                            className={`p-2 rounded-lg border text-left transition-all ${
                              careerLoyaltyMode === mode.id
                                ? "bg-indigo-500/25 border-indigo-500 text-indigo-300 font-bold"
                                : "paper-bg border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            <div className="text-[11px] font-bold truncate">{mode.label}</div>
                            <div className="text-[9px] opacity-75 leading-tight">{mode.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* BIOMETRICS & PHYSICALITY TAB */}
                {activeConfigTab === "biometrics" && (
                  <div className="space-y-3.5">
                    <h3 className="text-xs font-black uppercase tracking-widest text-purple-400 flex items-center gap-2">
                      <Dumbbell className="w-4 h-4" /> Physicality, Biometrics & Traits
                    </h3>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="font-bold text-[var(--text-secondary)]">Height:</span>
                          <span className="font-black text-purple-400 text-xs">{height} cm</span>
                        </div>
                        <input
                          type="range"
                          min={160}
                          max={205}
                          value={height}
                          onChange={(e) => setHeight(Number(e.target.value))}
                          className="w-full accent-purple-500 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="font-bold text-[var(--text-secondary)]">Weight:</span>
                          <span className="font-black text-sky-400 text-xs">{weight} kg</span>
                        </div>
                        <input
                          type="range"
                          min={55}
                          max={105}
                          value={weight}
                          onChange={(e) => setWeight(Number(e.target.value))}
                          className="w-full accent-sky-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                          Body Shape Frame
                        </label>
                        <select
                          value={bodyShape}
                          onChange={(e) => setBodyShape(e.target.value as any)}
                          className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                        >
                          <option value="Lean">Lean (Speed & Agility +5)</option>
                          <option value="Average">Average (Balanced)</option>
                          <option value="Stocky">Stocky (Strength +5, Agility -5)</option>
                          <option value="Muscular">Muscular (Physical Dominance +8)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                          Preferred Foot
                        </label>
                        <select
                          value={preferredFoot}
                          onChange={(e) => setPreferredFoot(e.target.value as any)}
                          className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                        >
                          <option value="Right">Right Footed</option>
                          <option value="Left">Left Footed</option>
                          <option value="Both">Both / Weak Foot 5★</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1.5">
                        Special Traits ({selectedTraits.length} Selected)
                      </label>
                      <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto p-1.5 paper-darker rounded-lg border border-[var(--border-color)]">
                        {AVAILABLE_TRAITS.map((t) => {
                          const isSel = selectedTraits.includes(t);
                          return (
                            <button
                              key={t}
                              onClick={() => toggleTrait(t)}
                              className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-all cursor-pointer ${
                                isSel
                                  ? "bg-purple-600 text-white border-purple-400"
                                  : "bg-[var(--bg-primary)] text-[var(--text-muted)] border-[var(--border-color)] hover:border-purple-500/40"
                              }`}
                            >
                              {t}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* LEAGUE & COMPETITION TAB */}
                {activeConfigTab === "league" && (
                  <div className="space-y-3.5">
                    <h3 className="text-xs font-black uppercase tracking-widest text-purple-400 flex items-center gap-2">
                      <Globe className="w-4 h-4" /> Club Tier & League Dynamics
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                          League Style & Region
                        </label>
                        <select
                          value={leagueStyle}
                          onChange={(e) => {
                            setLeagueStyle(e.target.value);
                            setSelectedClubName("");
                          }}
                          className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                        >
                          <option value="premier_league">Premier League (High Physical & Pace)</option>
                          <option value="la_liga">La Liga (Technical & Possession)</option>
                          <option value="serie_a">Serie A (Tactical Low-Block)</option>
                          <option value="bundesliga">Bundesliga (Fast Gegenpress / Transitions)</option>
                          <option value="ligue_1">Ligue 1 (Athletic Physical Battles)</option>
                          <option value="eredivisie">Eredivisie (High Attacking / Youth)</option>
                          <option value="primeira_liga">Primeira Liga (Technical & Fast Wingers)</option>
                          <option value="mls">MLS (Open Offensive Play)</option>
                          <option value="saudi">Saudi Pro League (Star Dominance)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                          Club Tier Level
                        </label>
                        <select
                          value={clubTier}
                          onChange={(e) => {
                            setClubTier(Number(e.target.value) as any);
                            setSelectedClubName("");
                          }}
                          className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                        >
                          <option value={1}>Tier 1 (Super Club / UCL)</option>
                          <option value={2}>Tier 2 (Europa / Top 6)</option>
                          <option value={3}>Tier 3 (Mid-Table Division)</option>
                          <option value={4}>Tier 4 (Lower / Relegation)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                        Select Specific Club (2026/2027 Database)
                      </label>
                      <select
                        value={selectedClubName}
                        onChange={(e) => {
                          const name = e.target.value;
                          setSelectedClubName(name);
                          if (name) {
                            const found = getEraAdjustedClubs(2026).find((c) => c.name === name);
                            if (found && found.tier) {
                              setClubTier(found.tier as any);
                            }
                          }
                        }}
                        className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                      >
                        <option value="">Auto-select by Tier ({clubTier}) & League</option>
                        {getEraAdjustedClubs(2026)
                          .filter(
                            (c) =>
                              c?.league?.toLowerCase() ===
                              (LEAGUE_NAMES_MAP[leagueStyle] || "Premier League").toLowerCase()
                          )
                          .map((c) => (
                            <option key={c.id || c.name} value={c.name}>
                              {c.name} — Tier {c.tier || 1} ({c.league})
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                        European Competition Tier
                      </label>
                      <select
                        value={europeanComp}
                        onChange={(e) => setEuropeanComp(e.target.value as any)}
                        className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                      >
                        <option value="champions_league">UEFA Champions League (+12-14 Matches)</option>
                        <option value="europa_league">UEFA Europa League (+10-12 Matches)</option>
                        <option value="conference_league">UEFA Conference League (+8-10 Matches)</option>
                        <option value="none">Domestic Competitions Only (No Europe)</option>
                      </select>
                    </div>

                    <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] text-xs space-y-1">
                      <span className="font-extrabold text-amber-400 flex items-center gap-1.5 text-[11px]">
                        <Info className="w-3.5 h-3.5" /> Simulation Impact Notice
                      </span>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        League style modifies tactical pressing and goal conversion factors. European competitions add high-pressure continental fixtures against world-class opposition.
                      </p>
                    </div>
                  </div>
                )}

                {/* TACTICS & MANAGER TAB */}
                {activeConfigTab === "tactics" && (
                  <div className="space-y-3.5">
                    <h3 className="text-xs font-black uppercase tracking-widest text-purple-400 flex items-center gap-2">
                      <BrainCircuit className="w-4 h-4" /> Manager Tactics & Hidden Factors
                    </h3>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                          Tactical System
                        </label>
                        <select
                          value={managerStyle}
                          onChange={(e) => setManagerStyle(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-md paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-purple-500"
                        >
                          <option value="attacking">Attacking Heavy</option>
                          <option value="gegenpress">Gegenpress High Tempo</option>
                          <option value="possession">Possession / Tiki-Taka</option>
                          <option value="counter">Direct Counter Attack</option>
                          <option value="defensive">Defensive Low Block</option>
                          <option value="direct">Direct Long Ball</option>
                        </select>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] font-extrabold text-[var(--text-muted)] mb-1">
                          <span>Manager Trust</span>
                          <span className="text-emerald-400 font-black">{managerTrust}%</span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={100}
                          value={managerTrust}
                          onChange={(e) => setManagerTrust(Number(e.target.value))}
                          className="w-full accent-emerald-500 cursor-pointer mt-1"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-1">
                      <div>
                        <div className="flex justify-between text-[10px] font-extrabold text-[var(--text-muted)] mb-1">
                          <span>Consistency</span>
                          <span className="text-purple-400 font-black">{consistency}%</span>
                        </div>
                        <input
                          type="range"
                          min={30}
                          max={99}
                          value={consistency}
                          onChange={(e) => setConsistency(Number(e.target.value))}
                          className="w-full accent-purple-500 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] font-extrabold text-[var(--text-muted)] mb-1">
                          <span>Longevity</span>
                          <span className="text-amber-400 font-black">{longevity}</span>
                        </div>
                        <input
                          type="range"
                          min={40}
                          max={99}
                          value={longevity}
                          onChange={(e) => setLongevity(Number(e.target.value))}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] font-extrabold text-[var(--text-muted)] mb-1">
                          <span>Injury Risk</span>
                          <span className="text-rose-400 font-black">{injuryRisk}%</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={90}
                          value={injuryRisk}
                          onChange={(e) => setInjuryRisk(Number(e.target.value))}
                          className="w-full accent-rose-500 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* ATTRIBUTES FINE TUNER TAB */}
                {activeConfigTab === "attributes" && (() => {
                  const livePreviewPlayer = createPlayerProfile();
                  const categories = ["Attacking", "Playmaking & Skill", "Physical", "Mental", "Defensive", "Goalkeeping"];
                  return (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-black uppercase tracking-widest text-purple-400 flex items-center gap-2">
                          <Sliders className="w-4 h-4" /> 35-Attribute Calibration & Live OVR
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-400 text-[10px] font-black">
                          Live {position} OVR: {livePreviewPlayer.ovr}
                        </span>
                      </div>

                      {/* Macro Category Sliders */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11px] p-2.5 rounded-lg paper-darker border border-[var(--border-color)]">
                        <div>
                          <div className="flex justify-between mb-0.5 font-bold">
                            <span>Pace / Accel</span>
                            <span className="text-amber-400">{paceAttr}</span>
                          </div>
                          <input
                            type="range"
                            min={40}
                            max={99}
                            value={paceAttr}
                            onChange={(e) => setPaceAttr(Number(e.target.value))}
                            className="w-full accent-amber-500 cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between mb-0.5 font-bold">
                            <span>Shooting</span>
                            <span className="text-emerald-400">{shootingAttr}</span>
                          </div>
                          <input
                            type="range"
                            min={40}
                            max={99}
                            value={shootingAttr}
                            onChange={(e) => setShootingAttr(Number(e.target.value))}
                            className="w-full accent-emerald-500 cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between mb-0.5 font-bold">
                            <span>Passing / Vision</span>
                            <span className="text-sky-400">{passingAttr}</span>
                          </div>
                          <input
                            type="range"
                            min={40}
                            max={99}
                            value={passingAttr}
                            onChange={(e) => setPassingAttr(Number(e.target.value))}
                            className="w-full accent-sky-500 cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between mb-0.5 font-bold">
                            <span>Dribbling</span>
                            <span className="text-purple-400">{dribblingAttr}</span>
                          </div>
                          <input
                            type="range"
                            min={40}
                            max={99}
                            value={dribblingAttr}
                            onChange={(e) => setDribblingAttr(Number(e.target.value))}
                            className="w-full accent-purple-500 cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between mb-0.5 font-bold">
                            <span>Defending</span>
                            <span className="text-blue-400">{defendingAttr}</span>
                          </div>
                          <input
                            type="range"
                            min={10}
                            max={99}
                            value={defendingAttr}
                            onChange={(e) => setDefendingAttr(Number(e.target.value))}
                            className="w-full accent-blue-500 cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between mb-0.5 font-bold">
                            <span>Physical</span>
                            <span className="text-orange-400">{physicalAttr}</span>
                          </div>
                          <input
                            type="range"
                            min={40}
                            max={99}
                            value={physicalAttr}
                            onChange={(e) => setPhysicalAttr(Number(e.target.value))}
                            className="w-full accent-orange-500 cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* 35 Individual Attribute Category Tabs */}
                      <div className="flex flex-wrap gap-1">
                        {categories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedAttrCategory(cat)}
                            className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                              selectedAttrCategory === cat
                                ? "bg-purple-600 text-white border-purple-400"
                                : "paper-darker text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                        {Object.keys(customAttrOverrides).length > 0 && (
                          <button
                            type="button"
                            onClick={() => setCustomAttrOverrides({})}
                            className="ml-auto px-2 py-1 rounded text-[9px] font-black uppercase bg-rose-500/20 text-rose-300 border border-rose-500/40 cursor-pointer"
                          >
                            Reset Overrides
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 max-h-[175px] overflow-y-auto pr-1">
                        {ALL_35_ATTRIBUTES.filter((a) => a.category === selectedAttrCategory).map((attrMeta) => {
                          const val = (livePreviewPlayer.attributes as any)[attrMeta.key] ?? 70;
                          return (
                            <div
                              key={attrMeta.key}
                              className="p-2 rounded-lg paper-darker border border-[var(--border-color)] text-[10px]"
                            >
                              <div className="flex justify-between font-bold mb-1">
                                <span className="text-[var(--text-secondary)] truncate">{attrMeta.label}</span>
                                <span className="font-black text-purple-300">{val}</span>
                              </div>
                              <input
                                type="range"
                                min={10}
                                max={99}
                                value={val}
                                onChange={(e) =>
                                  setCustomAttrOverrides((prev) => ({
                                    ...prev,
                                    [attrMeta.key]: Number(e.target.value),
                                  }))
                                }
                                className="w-full accent-purple-500 cursor-pointer"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* SIMULATION MODE SELECTOR & RUN BUTTON */}
              <div className="paper-bg p-4 rounded-xl border border-[var(--border-color)] space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-purple-400 flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5" /> Simulation Length / Monte Carlo Mode
                </label>

                <div className="grid grid-cols-3 sm:grid-cols-7 gap-1.5">
                  {[
                    { id: "1_season", label: "1 Season" },
                    { id: "3_seasons", label: "3 Seasons" },
                    { id: "5_seasons", label: "5 Seasons" },
                    { id: "10_seasons", label: "10 Seasons" },
                    { id: "full_career", label: "Full Career" },
                    { id: "batch_10", label: "10x Batch" },
                    { id: "batch_50", label: "50x Monte" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setSimMode(m.id as any)}
                      className={`py-2 px-1 rounded-lg border text-[10px] font-bold transition-all cursor-pointer text-center ${
                        simMode === m.id
                          ? "bg-purple-600 text-white border-purple-400 shadow-md font-black"
                          : "paper-darker text-[var(--text-secondary)] border-[var(--border-color)] hover:border-purple-500/40"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleRunSimulation}
                  disabled={isSimulating}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-purple-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSimulating ? (
                    <>
                      <RotateCcw className="w-4 h-4 animate-spin" />
                      <span>Simulating Formulas...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Run Season Simulation Engine</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* RIGHT RESULTS PANEL (7 COLUMNS) */}
            <div className="lg:col-span-7 space-y-4 flex flex-col">
              {!simResults ? (
                <div className="h-full min-h-[420px] paper-bg rounded-xl border border-[var(--border-color)] p-8 flex flex-col items-center justify-center text-center my-auto">
                  <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center mb-4">
                    <FlaskConicalIcon className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-black text-[var(--text-primary)] font-display uppercase mb-2">
                    Ready for Simulation Analysis
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] max-w-md leading-relaxed mb-6">
                    Adjust profile, biometrics, league dynamics, tactics or attributes on the left, then click <strong className="text-purple-400">Run Season Simulation Engine</strong> to analyze multi-layered outcomes.
                  </p>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full paper-darker border border-[var(--border-color)] text-[11px] text-[var(--text-secondary)] font-semibold">
                    <Info className="w-3.5 h-3.5 text-blue-400" />
                    <span>Uses exact game engine & layered match simulator logic</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* RESULTS NAVIGATION TABS */}
                  <div className="flex gap-1 p-1 rounded-xl paper-darker border border-[var(--border-color)] overflow-x-auto">
                    <button
                      onClick={() => setActiveResultTab("overview")}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                        activeResultTab === "overview"
                          ? "bg-purple-600 text-white shadow"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <BarChart3 className="w-3 h-3 inline mr-1" />
                      Overview
                    </button>
                    <button
                      onClick={() => setActiveResultTab("competition")}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                        activeResultTab === "competition"
                          ? "bg-purple-600 text-white shadow"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <Trophy className="w-3 h-3 inline mr-1" />
                      League & Awards
                    </button>
                    <button
                      onClick={() => setActiveResultTab("stats")}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                        activeResultTab === "stats"
                          ? "bg-purple-600 text-white shadow"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <PieChart className="w-3 h-3 inline mr-1" />
                      Detailed Stats
                    </button>
                    <button
                      onClick={() => setActiveResultTab("insights")}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                        activeResultTab === "insights"
                          ? "bg-purple-600 text-white shadow"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <BrainCircuit className="w-3 h-3 inline mr-1" />
                      Engine Insights
                    </button>
                    <button
                      onClick={() => setActiveResultTab("attributes")}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                        activeResultTab === "attributes"
                          ? "bg-purple-600 text-white shadow"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <Activity className="w-3 h-3 inline mr-1" />
                      Attributes
                    </button>
                    <button
                      onClick={() => setActiveResultTab("logs")}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                        activeResultTab === "logs"
                          ? "bg-purple-600 text-white shadow"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <FileText className="w-3 h-3 inline mr-1" />
                      Season Logs
                    </button>
                  </div>

                  {/* OVERVIEW TAB */}
                  {activeResultTab === "overview" && (
                    <div className="space-y-4">
                      {/* SUMMARY METRICS CARDS */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div className="paper-bg p-3 rounded-xl border border-[var(--border-color)] text-center">
                          <span className="text-[9px] font-black uppercase text-[var(--text-muted)] tracking-wider block">
                            Avg Season Rating
                          </span>
                          <p className="text-2xl font-black text-amber-400 font-display mt-0.5">
                            {avgRating}
                          </p>
                          <span className="text-[10px] text-[var(--text-faint)]">
                            {totalMatches} Matches Played
                          </span>
                        </div>

                        <div className="paper-bg p-3 rounded-xl border border-[var(--border-color)] text-center">
                          <span className="text-[9px] font-black uppercase text-[var(--text-muted)] tracking-wider block">
                            Total Goals
                          </span>
                          <p className="text-2xl font-black text-emerald-400 font-display mt-0.5">
                            {totalGoals}
                          </p>
                          <span className="text-[10px] text-[var(--text-faint)]">
                            {(totalGoals / Math.max(1, totalMatches)).toFixed(2)} G/Match
                          </span>
                        </div>

                        <div className="paper-bg p-3 rounded-xl border border-[var(--border-color)] text-center">
                          <span className="text-[9px] font-black uppercase text-[var(--text-muted)] tracking-wider block">
                            Total Assists
                          </span>
                          <p className="text-2xl font-black text-sky-400 font-display mt-0.5">
                            {totalAssists}
                          </p>
                          <span className="text-[10px] text-[var(--text-faint)]">
                            {(totalAssists / Math.max(1, totalMatches)).toFixed(2)} A/Match
                          </span>
                        </div>

                        <div className="paper-bg p-3 rounded-xl border border-[var(--border-color)] text-center">
                          <span className="text-[9px] font-black uppercase text-[var(--text-muted)] tracking-wider block">
                            OVR Progression (Peak / Final)
                          </span>
                          <div className="flex items-center justify-center gap-1 mt-0.5 tabular-nums">
                            <span className="text-sm font-bold text-[var(--text-secondary)]">
                              {simResults.initialPlayerOvr}
                            </span>
                            <ChevronRight className="w-3 h-3 text-amber-400" />
                            <span className="text-xl font-black text-amber-400 font-display" title="Peak OVR Reached">
                              {simResults.peakPlayerOvr}
                            </span>
                            {simResults.finalPlayerOvr !== simResults.peakPlayerOvr && (
                              <>
                                <ChevronRight className="w-3 h-3 text-purple-400" />
                                <span className="text-base font-black text-purple-400 font-display" title="Final OVR">
                                  {simResults.finalPlayerOvr}
                                </span>
                              </>
                            )}
                          </div>
                          <span className="text-[9px] font-bold text-emerald-400 tabular-nums">
                            Peak +{Math.max(0, simResults.peakPlayerOvr - simResults.initialPlayerOvr)} OVR • POT {simResults.finalPot}
                          </span>
                        </div>
                      </div>

                      {/* OVR BENCHMARK PEER COMPARISON */}
                      {(() => {
                        const bench = getOvrBenchmark(simResults.finalPlayerOvr, position);
                        return (
                          <div className="paper-bg p-3.5 rounded-xl border border-[var(--border-color)] space-y-2">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className="text-[10px] font-black uppercase tracking-wider text-purple-400">
                                Global OVR Level Comparison
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${bench.colorClass}`}>
                                {bench.shortBadge}
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--text-tertiary)] italic">
                              "{bench.description}"
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                              <div className="bg-[var(--bg-secondary)] p-2 rounded border border-[var(--border-color)]">
                                <span className="font-bold text-amber-400 block mb-0.5">Comparable Greats:</span>
                                <span className="text-[var(--text-secondary)] font-medium">{bench.comparableGreats.slice(0, 3).join(", ")}</span>
                              </div>
                              <div className="bg-[var(--bg-secondary)] p-2 rounded border border-[var(--border-color)]">
                                <span className="font-bold text-sky-400 block mb-0.5">Comparable Team Tier:</span>
                                <span className="text-[var(--text-secondary)] font-medium">{bench.comparableTeams.join(", ")}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {/* TROPHIES & INDIVIDUAL HONORS */}
                      <div className="paper-bg p-4 rounded-xl border border-[var(--border-color)] space-y-2">
                        <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                          <Trophy className="w-4 h-4" /> Trophies & Major Accolades
                        </h4>
                        {allTrophies.length === 0 && allAwards.length === 0 ? (
                          <p className="text-xs text-[var(--text-faint)] italic">
                            No trophies or individual awards won during this simulation run.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {Object.entries(allTrophies.reduce((acc, t) => { acc[t] = (acc[t] || 0) + 1; return acc; }, {} as Record<string, number>)).sort((a, b) => b[1] - a[1]).map(([t, count], idx) => (
                              <AwardBadge key={`t-${idx}`} award={count > 1 ? `${count}x ${t}` : t} size="sm" />
                            ))}
                            {Object.entries(allAwards.reduce((acc, a) => { acc[a] = (acc[a] || 0) + 1; return acc; }, {} as Record<string, number>)).sort((a, b) => b[1] - a[1]).map(([a, count], idx) => (
                              <AwardBadge key={`a-${idx}`} award={count > 1 ? `${count}x ${a}` : a} size="sm" />
                            ))}
                          </div>
                        )}
                      </div>

                      {/* BATCH MONTE CARLO P10 / MEDIAN / P90 ANALYSIS IF APPLICABLE */}
                      {simResults.batchRuns && simResults.batchRuns.length > 0 && (() => {
                        const runs = simResults.batchRuns;
                        const n = runs.length;
                        const getPct = (arr: number[], p: number) => {
                          const sorted = [...arr].sort((a, b) => a - b);
                          return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
                        };
                        const goalsArr = runs.map((r) => r.goals || 0);
                        const assistsArr = runs.map((r) => r.assists || 0);
                        const ratingsArr = runs.map((r) => r.averageRating || 7.0);
                        const bdoWins = runs.filter((r) => (r.individualAwards || []).some((a) => a.toLowerCase().includes("ballon d'or"))).length;
                        const leagueWins = runs.filter((r) => (r.trophies || []).length > 0).length;

                        return (
                          <div className="paper-bg p-4 rounded-xl border border-amber-500/30 space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                                <BarChart3 className="w-4 h-4" /> {n}-Run Monte Carlo Distribution (P10 / Median / P90)
                              </h4>
                              <span className="text-[10px] font-bold text-purple-300">
                                {Math.round((leagueWins / n) * 100)}% Trophy Win Rate • {Math.round((bdoWins / n) * 100)}% Ballon d'Or Rate
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-2.5 text-center">
                              <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)]">
                                <span className="text-[9px] text-[var(--text-muted)] uppercase font-bold block">
                                  Goals (P10 / P50 / P90)
                                </span>
                                <span className="text-sm font-black text-emerald-400 mt-0.5 block">
                                  {getPct(goalsArr, 0.1)} / {getPct(goalsArr, 0.5)} / {getPct(goalsArr, 0.9)}
                                </span>
                                <span className="text-[9px] text-[var(--text-faint)]">
                                  Range: {Math.min(...goalsArr)}–{Math.max(...goalsArr)}
                                </span>
                              </div>
                              <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)]">
                                <span className="text-[9px] text-[var(--text-muted)] uppercase font-bold block">
                                  Assists (P10 / P50 / P90)
                                </span>
                                <span className="text-sm font-black text-sky-400 mt-0.5 block">
                                  {getPct(assistsArr, 0.1)} / {getPct(assistsArr, 0.5)} / {getPct(assistsArr, 0.9)}
                                </span>
                                <span className="text-[9px] text-[var(--text-faint)]">
                                  Range: {Math.min(...assistsArr)}–{Math.max(...assistsArr)}
                                </span>
                              </div>
                              <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)]">
                                <span className="text-[9px] text-[var(--text-muted)] uppercase font-bold block">
                                  Rating (P10 / P50 / P90)
                                </span>
                                <span className="text-sm font-black text-amber-400 mt-0.5 block">
                                  {getPct(ratingsArr, 0.1).toFixed(2)} / {getPct(ratingsArr, 0.5).toFixed(2)} / {getPct(ratingsArr, 0.9).toFixed(2)}
                                </span>
                                <span className="text-[9px] text-[var(--text-faint)]">
                                  Mean: {(ratingsArr.reduce((a, b) => a + b, 0) / n).toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* LEAGUE TABLE, GOLDEN BOOT & BALLON D'OR SIM PREVIEW TAB */}
                  {activeResultTab === "competition" && (() => {
                    // Default to the player's best Ballon d'Or / highest-OVR season in multi-season runs so peak years are showcased first
                    let bestSeasonIdx = 0;
                    let bestSeasonScore = -1;
                    seasonsList.forEach((s, idx) => {
                      const wonBdo = (s.individualAwards || []).some((a) => a.toLowerCase().includes("ballon d'or"));
                      const sc = (wonBdo ? 1000 : 0) + (s.ovr || 80) * 4 + (s.goals || 0) * 1.5 + (s.assists || 0) * 1.2 + (s.cleanSheets || 0) * 1.1;
                      if (sc > bestSeasonScore) {
                        bestSeasonScore = sc;
                        bestSeasonIdx = idx;
                      }
                    });

                    const activeIdx =
                      selectedAwardSeasonIdx !== null && selectedAwardSeasonIdx < seasonsList.length
                        ? selectedAwardSeasonIdx
                        : bestSeasonIdx;
                    const targetSeason = seasonsList[activeIdx] || seasonsList[0];
                    const simYear = targetSeason?.year || startYear || 2026;
                    const userClubName = targetSeason?.club || createJourneyState(createPlayerProfile()).club.name;
                    const targetLeagueName = targetSeason?.league || LEAGUE_NAMES_MAP[leagueStyle] || "Premier League";
                    const lProfile = getLeagueProfile(targetLeagueName, simYear, clubTier, 82);
                    const totalGames = lProfile.baseMatches || 38;

                    // Gather clubs in the same league from era database
                    const eraClubs = getEraAdjustedClubs(simYear);
                    let leagueClubs = eraClubs.filter(
                      (c) => (c.league || "").toLowerCase() === targetLeagueName.toLowerCase()
                    );
                    if (!leagueClubs.some((c) => c.name === userClubName)) {
                      const foundUser = eraClubs.find((c) => c.name === userClubName);
                      if (foundUser) leagueClubs = [foundUser, ...leagueClubs];
                    }
                    leagueClubs = leagueClubs.slice(0, (lProfile as any).teams || 20);

                    const wonLeague = (targetSeason?.trophies || []).some(
                      (t) =>
                        t.toLowerCase().includes(targetLeagueName.toLowerCase()) ||
                        t.toLowerCase().includes("league") ||
                        t.toLowerCase().includes("title") ||
                        t.toLowerCase().includes("scudetto") ||
                        t.toLowerCase().includes("liga") ||
                        t.toLowerCase().includes("bundesliga")
                    );

                    // Build deterministic simulated standings grounded in club reputation, tier & player impact
                    const tableRows = leagueClubs.map((club, idx) => {
                      const isUserClub = club.name.toLowerCase() === userClubName.toLowerCase();
                      const rep = club.reputation || (club.tier === 1 ? 90 : club.tier === 2 ? 82 : 75);
                      const playerImpactBoost = isUserClub
                        ? Math.round(((targetSeason?.goals || 0) * 0.35 + (targetSeason?.assists || 0) * 0.25 + ((targetSeason?.averageRating || 7.0) - 7.0) * 8))
                        : 0;
                      const hashSeed = ((club.name.charCodeAt(0) * 13 + idx * 7 + simYear * 3) % 11) - 5;
                      const rawPts = Math.round(
                        (totalGames / 38) * (42 + (rep - 70) * 1.65 + playerImpactBoost * 0.55 + hashSeed)
                      );
                      const pts = Math.max(22, Math.min(totalGames * 3 - 8, rawPts));
                      const wins = Math.min(totalGames, Math.max(4, Math.round(pts / 3.35)));
                      const draws = Math.min(totalGames - wins, Math.max(0, pts - wins * 3));
                      const losses = Math.max(0, totalGames - wins - draws);
                      const finalPts = wins * 3 + draws;
                      const gf = Math.max(
                        isUserClub ? (targetSeason?.goals || 15) + 22 : 26,
                        Math.round(wins * 2.15 + draws * 1.0 + (isUserClub ? (targetSeason?.goals || 0) * 0.35 : 0))
                      );
                      const ga = Math.max(18, Math.round(losses * 1.85 + draws * 1.0 + (95 - rep) * 0.55));
                      return {
                        clubName: club.name,
                        tier: club.tier,
                        isUserClub,
                        played: totalGames,
                        wins,
                        draws,
                        losses,
                        gf,
                        ga,
                        gd: gf - ga,
                        pts: finalPts + (isUserClub && wonLeague ? 12 : 0),
                      };
                    });

                    tableRows.sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
                    if (wonLeague && tableRows.length > 1 && !tableRows[0].isUserClub) {
                      const uIdx = tableRows.findIndex((r) => r.isUserClub);
                      if (uIdx > 0) {
                        const [uRow] = tableRows.splice(uIdx, 1);
                        uRow.pts = tableRows[0].pts + 2;
                        tableRows.unshift(uRow);
                      }
                    }

                    // Format position-aware stat line for Ballon d'Or contenders
                    const formatCandidateStatSummary = (c: {
                      position?: string;
                      goals?: number;
                      assists?: number;
                      cleanSheets?: number;
                      keyPasses?: number;
                      saves?: number;
                      savePercentage?: number;
                      tackles?: number;
                      interceptions?: number;
                      averageRating?: number;
                    }) => {
                      const posCode = (c.position || "ST").toUpperCase();
                      const avgR = (c.averageRating || 7.35).toFixed(2);
                      if (posCode === "GK") {
                        return `${c.cleanSheets ?? 18} CS • ${c.savePercentage ?? 79}% SV • ${avgR} Avg`;
                      }
                      if (["CB", "LB", "RB", "LWB", "RWB"].includes(posCode)) {
                        const gaText = (c.goals || 0) + (c.assists || 0) >= 6 ? ` • ${c.goals || 0}G/${c.assists || 0}A` : "";
                        return `${c.cleanSheets ?? 17} CS • ${c.tackles ?? 95} TCK${gaText} • ${avgR} Avg`;
                      }
                      if (["CDM", "DM"].includes(posCode)) {
                        return `${c.goals ?? 4}G / ${c.assists ?? 7}A • ${c.cleanSheets ?? 16} CS • ${c.tackles ?? 98} TCK • ${avgR} Avg`;
                      }
                      if (["CM", "CAM", "AM", "LM", "RM"].includes(posCode)) {
                        const kpText = c.keyPasses ? ` • ${c.keyPasses} KP` : "";
                        return `${c.goals ?? 10}G / ${c.assists ?? 14}A${kpText} • ${avgR} Avg`;
                      }
                      const g = c.goals ?? 24;
                      const a = c.assists ?? 9;
                      return `${g}G / ${a}A (${g + a} G+A) • ${avgR} Avg`;
                    };

                    // Sync Ballon d'Or Top 6 directly from the engine's season.ballonDorRanking
                    const rawBdoRanking = targetSeason?.ballonDorRanking || [];
                    const worldStars = getTopRivalsForYear(simYear, playerName, 8);

                    const ballonDorRace =
                      rawBdoRanking.length > 0
                        ? rawBdoRanking.slice(0, 6).map((entry) => {
                            const isUser =
                              entry.isPlayer ||
                              entry.name.trim().toLowerCase() === (playerName || "Tester Player").trim().toLowerCase();
                            const resolvedClub = isUser
                              ? userClubName
                              : entry.club || getRivalClubAndLeague(entry.name, simYear).club;
                            const resolvedPos = isUser
                              ? targetSeason.position || position
                              : entry.position || getRivalRoleAndPos(entry.name).position;
                            const cGoals = isUser ? targetSeason.goals : entry.goals;
                            const cAssists = isUser ? targetSeason.assists : entry.assists;
                            const cCs = isUser ? targetSeason.cleanSheets : entry.cleanSheets;
                            const cKp = isUser ? targetSeason.keyPasses : entry.keyPasses;
                            const cTck = isUser ? targetSeason.tackles : entry.tackles;
                            const cSvPct = isUser ? targetSeason.savePercentage : entry.savePercentage;
                            const cAvg = isUser ? targetSeason.averageRating : entry.averageRating;
                            const cTrophies = isUser ? targetSeason.trophies || [] : entry.trophies || [];

                            return {
                              name: entry.name,
                              club: resolvedClub,
                              position: resolvedPos,
                              score: entry.points,
                              trophies: cTrophies,
                              summary: formatCandidateStatSummary({
                                position: resolvedPos,
                                goals: cGoals,
                                assists: cAssists,
                                cleanSheets: cCs,
                                keyPasses: cKp,
                                tackles: cTck,
                                savePercentage: cSvPct,
                                averageRating: cAvg,
                              }),
                              isUser,
                            };
                          })
                        : [
                            {
                              name: playerName || "Tester Player",
                              club: userClubName,
                              position,
                              score: Math.round((targetSeason?.ovr || 84) * 8.5),
                              trophies: targetSeason?.trophies || [],
                              summary: formatCandidateStatSummary({
                                position,
                                goals: targetSeason?.goals,
                                assists: targetSeason?.assists,
                                cleanSheets: targetSeason?.cleanSheets,
                                keyPasses: targetSeason?.keyPasses,
                                tackles: targetSeason?.tackles,
                                savePercentage: targetSeason?.savePercentage,
                                averageRating: targetSeason?.averageRating,
                              }),
                              isUser: true,
                            },
                            ...worldStars.slice(0, 5).map((star, i) => {
                              const rClub = getRivalClubAndLeague(star.name, simYear).club;
                              const rPos = getRivalRoleAndPos(star.name).position;
                              const rGoals = rPos === "GK" ? 0 : ["CB", "RB", "LB"].includes(rPos) ? 3 : ["CM", "CDM", "CAM"].includes(rPos) ? 11 : Math.max(18, Math.round((star.rating - 64) * 0.9 - i * 2));
                              const rAssists = rPos === "GK" ? 0 : ["CB"].includes(rPos) ? 2 : ["CM", "CAM"].includes(rPos) ? 15 : Math.max(6, 13 - i);
                              return {
                                name: star.name,
                                club: rClub,
                                position: rPos,
                                score: Math.round(star.rating * 8.8 - i * 32),
                                trophies: i === 0 ? ["Champions League"] : [],
                                summary: formatCandidateStatSummary({
                                  position: rPos,
                                  goals: rGoals,
                                  assists: rAssists,
                                  cleanSheets: 18 - i,
                                  tackles: 96 - i * 5,
                                  keyPasses: 78 - i * 6,
                                  averageRating: 7.82 - i * 0.09,
                                }),
                                isUser: false,
                              };
                            }),
                          ].sort((a, b) => b.score - a.score);

                    // Golden Boot Top 5 Race (calibrated to league forwards + user)
                    const userLeagueGoals = Math.max(
                      0,
                      Math.round((targetSeason?.goals || 0) * (totalGames / Math.max(totalGames, targetSeason?.matches || totalGames)))
                    );
                    const attackingStars = worldStars.filter((s) => {
                      const posCheck = getRivalRoleAndPos(s.name).position;
                      return ["ST", "LW", "RW", "CAM"].includes(posCheck);
                    });
                    const goldenBootPool = attackingStars.length >= 4 ? attackingStars : worldStars;
                    const goldenBootRace = [
                      ...(position !== "GK"
                        ? [
                            {
                              name: playerName || "Tester Player",
                              club: userClubName,
                              goals: userLeagueGoals,
                              assists: Math.round((targetSeason?.assists || 0) * 0.72),
                              isUser: true,
                            },
                          ]
                        : []),
                      ...goldenBootPool.slice(0, 5).map((star, i) => {
                        const starClubInfo = getRivalClubAndLeague(star.name, simYear, targetLeagueName);
                        const resolvedLeagueClub =
                          starClubInfo.league.toLowerCase() === targetLeagueName.toLowerCase()
                            ? starClubInfo.club
                            : leagueClubs[(i + 1) % Math.max(1, leagueClubs.length)]?.name || starClubInfo.club;
                        const wave = Math.round(Math.sin(simYear * 1.7 + i * 2.3) * 3);
                        return {
                          name: star.name,
                          club: resolvedLeagueClub,
                          goals: Math.max(15, Math.round(21 + Math.max(0, star.rating - 83) * 0.85 - i * 2 + wave)),
                          assists: Math.max(4, 10 - i + (simYear % 3)),
                          isUser: false,
                        };
                      }),
                    ].sort((a, b) => b.goals - a.goals || b.assists - a.assists);

                    return (
                      <div className="space-y-4">
                        {/* Season Selector Strip for Multi-Season Runs */}
                        {seasonsList.length > 1 && (
                          <div className="paper-bg p-2.5 rounded-xl border border-[var(--border-color)] flex items-center justify-between gap-2 overflow-x-auto">
                            <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)] shrink-0">
                              Inspect Campaign:
                            </span>
                            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                              {seasonsList.map((s, idx) => {
                                const isSel = idx === activeIdx;
                                const wonBdoThisYear = (s.individualAwards || []).some((a) =>
                                  a.toLowerCase().includes("ballon d'or")
                                );
                                return (
                                  <button
                                    key={s.year}
                                    type="button"
                                    onClick={() => setSelectedAwardSeasonIdx(idx)}
                                    className={`px-2 py-1 rounded text-[10px] font-black tabular-nums border transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                                      isSel
                                        ? "bg-amber-500 text-slate-950 border-amber-400"
                                        : "paper-darker text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                                    }`}
                                  >
                                    <span>{s.year}</span>
                                    <span className="text-[8px] opacity-80">({s.ovr} OVR)</span>
                                    {wonBdoThisYear && <span title="Won Ballon d'Or">👑</span>}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Golden Boot & Ballon d'Or Dual Preview */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="paper-bg p-3.5 rounded-xl border border-[var(--border-color)] space-y-2">
                            <div className="flex items-center justify-between">
                              <h4 className="text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                                <Award className="w-3.5 h-3.5" /> Official Ballon d'Or Standings ({simYear})
                              </h4>
                              <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase">
                                Era-Calibrated
                              </span>
                            </div>
                            <div className="space-y-1.5">
                              {ballonDorRace.slice(0, 6).map((cand, idx) => (
                                <div
                                  key={`${cand.name}-${idx}`}
                                  className={`p-2 rounded-lg border flex items-center justify-between text-xs tabular-nums ${
                                    cand.isUser
                                      ? "bg-purple-500/20 border-purple-400 text-[var(--text-primary)] font-black"
                                      : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)]"
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black shrink-0 ${
                                        idx === 0
                                          ? "bg-amber-500 text-slate-950"
                                          : idx === 1
                                            ? "bg-slate-300 text-slate-950"
                                            : idx === 2
                                              ? "bg-amber-700 text-white"
                                              : "bg-slate-800 text-slate-300"
                                      }`}
                                    >
                                      #{idx + 1}
                                    </span>
                                    <div className="truncate">
                                      <div className="font-bold truncate flex items-center gap-1.5">
                                        <span className="truncate">{cand.name}</span>
                                        <span className="px-1 py-0.2 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[8px] font-black uppercase text-[var(--text-muted)] shrink-0">
                                          {cand.position}
                                        </span>
                                        {cand.trophies && cand.trophies.length > 0 && (
                                          <span
                                            className="px-1 py-0.2 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[8px] font-black shrink-0"
                                            title={cand.trophies.join(", ")}
                                          >
                                            🏆 {cand.trophies[0].replace("Champions League", "UCL").replace("European Cup", "EC").replace(" Title", "")}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[9px] text-[var(--text-muted)] truncate">
                                        <strong className="text-[var(--text-secondary)]">{cand.club}</strong> • {cand.summary}
                                      </div>
                                    </div>
                                  </div>
                                  <span className="text-[11px] font-black text-amber-400 shrink-0 ml-2">
                                    {cand.score} pts
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="paper-bg p-3.5 rounded-xl border border-[var(--border-color)] space-y-2">
                            <h4 className="text-[11px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                              <Target className="w-3.5 h-3.5" /> {targetLeagueName} Golden Boot Race ({simYear})
                            </h4>
                            <div className="space-y-1.5">
                              {goldenBootRace.slice(0, 6).map((scorer, idx) => (
                                <div
                                  key={`${scorer.name}-${idx}`}
                                  className={`p-2 rounded-lg border flex items-center justify-between text-xs tabular-nums ${
                                    scorer.isUser
                                      ? "bg-emerald-500/20 border-emerald-400 text-[var(--text-primary)] font-black"
                                      : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)]"
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black shrink-0 ${
                                        idx === 0 ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-300"
                                      }`}
                                    >
                                      #{idx + 1}
                                    </span>
                                    <div className="truncate">
                                      <div className="font-bold truncate">{scorer.name}</div>
                                      <div className="text-[9px] text-[var(--text-muted)]">{scorer.club}</div>
                                    </div>
                                  </div>
                                  <span className="text-[11px] font-black text-emerald-400 shrink-0 ml-2">
                                    {scorer.goals}G ({scorer.assists}A)
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Simulated Domestic League Table */}
                        <div className="paper-bg p-3.5 rounded-xl border border-[var(--border-color)] space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="text-[11px] font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                              <Globe className="w-3.5 h-3.5" /> {targetLeagueName} Simulated Standings ({simYear}/{(simYear + 1).toString().slice(-2)})
                            </h4>
                            <span className="text-[10px] text-[var(--text-muted)] font-bold">
                              {tableRows.length} Clubs • {totalGames} Matchdays
                            </span>
                          </div>
                          <div className="max-h-[240px] overflow-y-auto border border-[var(--border-color)] rounded-lg">
                            <table className="w-full text-left border-collapse text-[11px] tabular-nums">
                              <thead className="sticky top-0 paper-darker border-b border-[var(--border-color)] text-[9px] uppercase font-black text-[var(--text-muted)]">
                                <tr>
                                  <th className="py-1.5 px-2">#</th>
                                  <th className="py-1.5 px-2">Club</th>
                                  <th className="py-1.5 px-1.5 text-center">MP</th>
                                  <th className="py-1.5 px-1.5 text-center">W</th>
                                  <th className="py-1.5 px-1.5 text-center">D</th>
                                  <th className="py-1.5 px-1.5 text-center">L</th>
                                  <th className="py-1.5 px-1.5 text-center">GD</th>
                                  <th className="py-1.5 px-2 text-right">PTS</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border-color)]">
                                {tableRows.map((row, idx) => (
                                  <tr
                                    key={`${row.clubName}-${idx}`}
                                    className={
                                      row.isUserClub
                                        ? "bg-purple-500/20 font-black text-[var(--text-primary)]"
                                        : "hover:paper-darker text-[var(--text-secondary)]"
                                    }
                                  >
                                    <td className="py-1.5 px-2 font-black">
                                      <span
                                        className={
                                          idx === 0
                                            ? "text-amber-400"
                                            : idx < 4
                                              ? "text-emerald-400"
                                              : idx >= tableRows.length - 3
                                                ? "text-rose-400"
                                                : ""
                                        }
                                      >
                                        {idx + 1}
                                      </span>
                                    </td>
                                    <td className="py-1.5 px-2 truncate max-w-[140px]">
                                      {row.clubName}
                                      {row.isUserClub && (
                                        <span className="ml-1.5 px-1.5 py-0.2 rounded bg-purple-600 text-white text-[8px] uppercase font-black">
                                          YOU
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-1.5 px-1.5 text-center">{row.played}</td>
                                    <td className="py-1.5 px-1.5 text-center text-emerald-400">{row.wins}</td>
                                    <td className="py-1.5 px-1.5 text-center">{row.draws}</td>
                                    <td className="py-1.5 px-1.5 text-center text-rose-400">{row.losses}</td>
                                    <td className="py-1.5 px-1.5 text-center">
                                      {row.gd >= 0 ? `+${row.gd}` : row.gd}
                                    </td>
                                    <td className="py-1.5 px-2 text-right font-black text-amber-400">
                                      {row.pts}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* STATS TAB */}
                  {activeResultTab === "stats" && (
                    <div className="paper-bg p-4 rounded-xl border border-[var(--border-color)] space-y-4">
                      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                        <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-2">
                          <PieChart className="w-4 h-4" /> Multi-Dimensional Career & Season Analytics
                        </h4>
                        <span className="text-[10px] text-[var(--text-faint)] font-bold">
                          {totalMatches} Matches • {position} Position Benchmark
                        </span>
                      </div>

                      {/* 1. Attacking Grid */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                          🎯 Attacking & Goal Threat
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Goals / xG
                            </span>
                            <span className="text-sm font-black text-emerald-400 mt-0.5 block">
                              {totalGoals} G / {totalXG.toFixed(1)} xG
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              {(totalGoals - totalXG) >= 0 ? `+${(totalGoals - totalXG).toFixed(1)} over xG` : `${(totalGoals - totalXG).toFixed(1)} under xG`}
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Shots (On Target)
                            </span>
                            <span className="text-sm font-black text-white mt-0.5 block">
                              {totalShots} ({totalShotsOnTarget})
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              {totalShots > 0 ? `${((totalShotsOnTarget / totalShots) * 100).toFixed(1)}% SoT` : "--"}
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Conversion Rate
                            </span>
                            <span className="text-sm font-black text-amber-400 mt-0.5 block">
                              {totalShots > 0 ? `${((totalGoals / totalShots) * 100).toFixed(1)}%` : "0%"}
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              {totalMatches > 0 ? (totalGoals / totalMatches).toFixed(2) : 0} goals/match
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Shots / Match
                            </span>
                            <span className="text-sm font-black text-sky-400 mt-0.5 block">
                              {totalMatches > 0 ? (totalShots / totalMatches).toFixed(2) : "0.00"}
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              Shot frequency
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 2. Passing & Playmaking Grid */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-blue-400">
                          ⚡ Playmaking, Vision & Passing
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Assists / xA
                            </span>
                            <span className="text-sm font-black text-blue-400 mt-0.5 block">
                              {totalAssists} A / {totalXA.toFixed(1)} xA
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              {totalMatches > 0 ? (totalAssists / totalMatches).toFixed(2) : 0} assists/match
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Key Passes
                            </span>
                            <span className="text-sm font-black text-purple-400 mt-0.5 block">
                              {totalKeyPasses}
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              {totalMatches > 0 ? (totalKeyPasses / totalMatches).toFixed(1) : 0} per match
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Pass Accuracy
                            </span>
                            <span className="text-sm font-black text-emerald-400 mt-0.5 block">
                              {totalPasses > 0 ? Math.round((totalCompletedPasses / totalPasses) * 100) : 82}%
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              {totalCompletedPasses} / {totalPasses}
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Crosses
                            </span>
                            <span className="text-sm font-black text-amber-400 mt-0.5 block">
                              {totalCrosses}
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              Wing delivery
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 3. Defending, Duels & Discipline Grid */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                          🛡️ Defensive Output, Duels & Possession
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Tackles (Won)
                            </span>
                            <span className="text-sm font-black text-sky-400 mt-0.5 block">
                              {totalTackles} ({totalTacklesWon})
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              {totalTackles > 0 ? Math.round((totalTacklesWon / totalTackles) * 100) : 72}% win rate
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Interceptions & Clear
                            </span>
                            <span className="text-sm font-black text-purple-400 mt-0.5 block">
                              {totalInterceptions} / {totalClearances}
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              {totalRecoveries} recoveries
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Dribbles (Completed)
                            </span>
                            <span className="text-sm font-black text-emerald-400 mt-0.5 block">
                              {totalDribbles} ({totalCompletedDribbles})
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              {totalDribbles > 0 ? Math.round((totalCompletedDribbles / totalDribbles) * 100) : 62}% success
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                            <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">
                              Cards & Discipline
                            </span>
                            <span className="text-sm font-black text-yellow-400 mt-0.5 block">
                              {totalYellowCards} Y <span className="text-slate-500">/</span> <span className="text-rose-400">{totalRedCards} R</span>
                            </span>
                            <span className="text-[9px] text-[var(--text-faint)]">
                              {totalCleanSheets} clean sheets
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Goalkeeping Extra if GK or Saves */}
                      {(position === "GK" || totalSaves > 0) && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-sky-400">
                            🧤 Goalkeeping Specialist Metrics
                          </span>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                              <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">Total Saves</span>
                              <span className="text-sm font-black text-sky-400 mt-0.5 block">{totalSaves}</span>
                              <span className="text-[9px] text-[var(--text-faint)]">{totalMatches > 0 ? (totalSaves / totalMatches).toFixed(1) : 0}/match</span>
                            </div>
                            <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                              <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">Clean Sheets</span>
                              <span className="text-sm font-black text-amber-400 mt-0.5 block">{totalCleanSheets}</span>
                              <span className="text-[9px] text-[var(--text-faint)]">{totalMatches > 0 ? `${Math.round((totalCleanSheets / totalMatches) * 100)}%` : ""}</span>
                            </div>
                            <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                              <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">Goals Conceded</span>
                              <span className="text-sm font-black text-rose-400 mt-0.5 block">{totalGoalsConceded}</span>
                              <span className="text-[9px] text-[var(--text-faint)]">{totalMatches > 0 ? (totalGoalsConceded / totalMatches).toFixed(2) : 0}/game</span>
                            </div>
                            <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-center">
                              <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">Save %</span>
                              <span className="text-sm font-black text-emerald-400 mt-0.5 block">78.5%</span>
                              <span className="text-[9px] text-[var(--text-faint)]">Efficiency</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* INSIGHTS TAB */}
                  {activeResultTab === "insights" && (
                    <div className="paper-bg p-4 rounded-xl border border-[var(--border-color)] space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-2">
                        <BrainCircuit className="w-4 h-4" /> Simulation Engine Mathematical Breakdown
                      </h4>

                      <div className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        <div className="p-3 rounded-lg paper-darker border border-[var(--border-color)]">
                          <strong className="text-purple-300 font-extrabold block mb-0.5">
                            🎯 Finishing & Composure Driver
                          </strong>
                          At {simResults.initialAttributes.finishing || 80} Finishing and {simResults.initialAttributes.composure || 80} Composure, goal output was calculated using non-linear conversion formulas weighted by archetype ({archetype}).
                        </div>

                        <div className="p-3 rounded-lg paper-darker border border-[var(--border-color)]">
                          <strong className="text-sky-300 font-extrabold block mb-0.5">
                            🏋️ Physicality & Biometrics ({height}cm / {weight}kg / {bodyShape})
                          </strong>
                          Frame size and body shape directly impacted aerial duel win probability and physical hold-up efficiency against defender press resistance.
                        </div>

                        <div className="p-3 rounded-lg paper-darker border border-[var(--border-color)]">
                          <strong className="text-amber-300 font-extrabold block mb-0.5">
                            🌍 League & Competition Environment ({leagueStyle.replace('_', ' ').toUpperCase()})
                          </strong>
                          League tactical intensity and squad tier ({clubTier}) set expected opponent difficulty, modifying xG delivery and total playable fixtures ({totalMatches} total games).
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ATTRIBUTES EVOLUTION TAB */}
                  {activeResultTab === "attributes" && (() => {
                    const targetAttrs = attrViewMode === "peak" ? simResults.peakAttributes : simResults.finalAttributes;
                    const posKeyBuckets = getPositionKeyAttributesForProgression(position);
                    const posKeys = [...posKeyBuckets.primary, ...posKeyBuckets.secondary];
                    const displayKeys = Array.from(
                      new Set([
                        ...posKeys,
                        "pace",
                        "acceleration",
                        "finishing",
                        "passing",
                        "dribbling",
                        "composure",
                        "vision",
                        "stamina",
                        "strength",
                        "defensiveAwareness",
                        "tackling",
                      ])
                    ).slice(0, 16);

                    return (
                      <div className="paper-bg p-4 rounded-xl border border-[var(--border-color)] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs font-black uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
                            <Activity className="w-4 h-4 text-purple-400" /> Positional Attributes Evolution ({position})
                          </h4>
                          <div className="flex items-center gap-1 p-0.5 rounded-lg paper-darker border border-[var(--border-color)]">
                            <button
                              type="button"
                              onClick={() => setAttrViewMode("peak")}
                              className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider cursor-pointer ${
                                attrViewMode === "peak"
                                  ? "bg-amber-500 text-slate-950"
                                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              Peak OVR ({simResults.peakPlayerOvr})
                            </button>
                            <button
                              type="button"
                              onClick={() => setAttrViewMode("final")}
                              className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider cursor-pointer ${
                                attrViewMode === "final"
                                  ? "bg-purple-600 text-white"
                                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              End of Run ({simResults.finalPlayerOvr})
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {displayKeys.map((attr) => {
                            const start = simResults.initialAttributes[attr] || 70;
                            const end = targetAttrs[attr] || start;
                            const delta = end - start;
                            const isPrimaryPosKey = posKeyBuckets.primary.includes(attr);
                            return (
                              <div
                                key={attr}
                                className={`p-2 rounded-lg paper-darker border flex items-center justify-between tabular-nums ${
                                  isPrimaryPosKey ? "border-amber-500/40" : "border-[var(--border-color)]"
                                }`}
                              >
                                <span className="text-[10px] font-bold uppercase text-[var(--text-secondary)] truncate mr-1">
                                  {attr}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                  <span className="text-[10px] text-[var(--text-muted)]">{start}→</span>
                                  <span className="text-xs font-black text-[var(--text-primary)]">
                                    {end}
                                  </span>
                                  {delta !== 0 && (
                                    <span
                                      className={`text-[10px] font-bold ${
                                        delta > 0 ? "text-emerald-400" : "text-rose-400"
                                      }`}
                                    >
                                      ({delta > 0 ? `+${delta}` : delta})
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* SEASON LOGS TAB */}
                  {activeResultTab === "logs" && (() => {
                    const topPosKeys = getPositionKeyAttributesForProgression(position).primary.slice(0, 3);
                    const totalNatMatches = seasonsList.reduce((acc, s) => acc + (s.nationalMatches || 0), 0);
                    const totalNatGoals = seasonsList.reduce((acc, s) => acc + (s.nationalGoals || 0), 0);
                    const totalNatAssists = seasonsList.reduce((acc, s) => acc + (s.nationalAssists || 0), 0);
                    const grandTotalApps = totalMatches + totalNatMatches;
                    const grandTotalGoals = totalGoals + totalNatGoals;
                    const grandTotalAssists = totalAssists + totalNatAssists;
                    const grandTotalGA = grandTotalGoals + grandTotalAssists;
                    const peakOvrInRun = simResults.peakPlayerOvr;

                    const posUpper = (position || "ST").toUpperCase();
                    const posStatHeaderLabel =
                      posUpper === "GK"
                        ? "GK Metrics (CS / SV / SV%)"
                        : posUpper === "CB"
                          ? "CB Metrics (CS / TCK / INT)"
                          : ["LB", "RB", "LWB", "RWB"].includes(posUpper)
                            ? "FB Metrics (CS / TCK / CRS)"
                            : ["CDM", "DM"].includes(posUpper)
                              ? "CDM Metrics (TCK / INT / CS)"
                              : posUpper === "CM"
                                ? "CM Metrics (KP / PAS% / TCK)"
                                : ["CAM", "AM"].includes(posUpper)
                                  ? "CAM Metrics (KP / BCC / PAS%)"
                                  : ["LW", "RW", "WING", "LM", "RM"].includes(posUpper)
                                    ? "Wing Metrics (DRB / KP / xG)"
                                    : "ST Metrics (xG / CONV% / MOTM)";

                    return (
                      <div className="paper-bg p-4 rounded-xl border border-[var(--border-color)] space-y-3">
                        {/* Editorial Dossier Header & Combined / Split Career Summary Strip */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-color)]">
                          <div>
                            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                              <FileText className="w-4 h-4 text-amber-500" /> Career Season-by-Season Technical Dossier ({position})
                            </h4>
                            <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                              Combined Total G+A, Club & International splits, and position-calibrated metrics • Peak {peakOvrInRun} OVR / {simResults.initialPot} POT
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-black tabular-nums">
                            <span className="px-2 py-1 rounded bg-purple-500/15 border border-purple-500/40 text-purple-300">
                              Total: <strong className="text-white">{grandTotalGA} G+A</strong> ({grandTotalGoals}G / {grandTotalAssists}A in {grandTotalApps} Apps)
                            </span>
                            <span className="px-2 py-1 rounded paper-darker border border-[var(--border-color)] text-[var(--text-secondary)]">
                              Club: <strong className="text-[var(--text-primary)]">{totalMatches}</strong> Apps (<span className="text-emerald-400">{totalGoals}G</span> / <span className="text-sky-400">{totalAssists}A</span> • {totalGoals + totalAssists} G+A)
                            </span>
                            <span className="px-2 py-1 rounded paper-darker border border-[var(--border-color)] text-[var(--text-secondary)]">
                              Int'l: <strong className="text-[var(--text-primary)]">{totalNatMatches}</strong> Caps (<span className="text-amber-400">{totalNatGoals}G</span> / <span className="text-sky-400">{totalNatAssists}A</span> • {totalNatGoals + totalNatAssists} G+A)
                            </span>
                            {posUpper === "GK" && (
                              <span className="px-2 py-1 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300">
                                GK: <strong>{totalCleanSheets} CS</strong> • <strong>{totalSaves} SV</strong> • {totalGoalsConceded} GC
                              </span>
                            )}
                            {["CB", "LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(posUpper) && (
                              <span className="px-2 py-1 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
                                Def: <strong>{totalCleanSheets} CS</strong> • <strong>{totalTackles} TCK</strong> • <strong>{totalInterceptions} INT</strong>
                              </span>
                            )}
                            {["CM", "CAM", "AM", "LM", "RM"].includes(posUpper) && (
                              <span className="px-2 py-1 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300">
                                Playmaking: <strong>{totalKeyPasses} KP</strong> • <strong>{totalPasses > 0 ? Math.round((totalCompletedPasses / totalPasses) * 100) : 84}% PAS</strong> • <strong>{totalCompletedDribbles} DRB</strong>
                              </span>
                            )}
                            {["ST", "CF", "LW", "RW", "WING"].includes(posUpper) && (
                              <span className="px-2 py-1 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                                Attack: <strong>{totalXG.toFixed(1)} xG</strong> • <strong>{totalShots > 0 ? Math.round((totalGoals / totalShots) * 100) : 18}% CONV</strong> • <strong>{totalCompletedDribbles} DRB</strong>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="overflow-x-auto border border-[var(--border-color)] rounded-lg">
                          <table className="w-full text-left border-collapse text-xs tabular-nums">
                            <thead>
                              <tr className="paper-darker border-b border-[var(--border-color)] text-[9px] uppercase tracking-wider text-[var(--text-muted)] font-black">
                                <th className="py-2.5 px-2">Season / Age</th>
                                <th className="py-2.5 px-2">Club & Role</th>
                                <th className="py-2.5 px-2">OVR / POT</th>
                                <th className="py-2.5 px-2">Total G+A</th>
                                <th className="py-2.5 px-2">Club (Apps • G/A)</th>
                                <th className="py-2.5 px-2">Int'l (Caps • G/A)</th>
                                <th className="py-2.5 px-2">{posStatHeaderLabel}</th>
                                <th className="py-2.5 px-2">Key Pos Attrs</th>
                                <th className="py-2.5 px-2 text-center">Rating & Honors</th>
                                <th className="py-2.5 px-2 text-right">Dossier</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-color)]">
                              {seasonsList.map((s, idx) => {
                                const sAttrs = s.attributes || {};
                                const prevSeason = idx > 0 ? seasonsList[idx - 1] : null;
                                const clubChanged = prevSeason && prevSeason.club !== s.club;
                                const isPeakSeason = (s.ovr || 0) === peakOvrInRun && peakOvrInRun > simResults.initialPlayerOvr;
                                const seasonPot = s.potential ?? simResults.initialPot;
                                const ratingVal =
                                  typeof s.averageRating === "number" && !isNaN(s.averageRating)
                                    ? s.averageRating
                                    : 7.2;
                                const trophyCount = (s.trophies || []).length;
                                const awardCount = (s.individualAwards || []).length;
                                const wonBdoSeason = (s.individualAwards || []).some((a) =>
                                  a.toLowerCase().includes("ballon d'or")
                                );
                                const wonGoldenShoeSeason = (s.individualAwards || []).some((a) =>
                                  a.toLowerCase().includes("golden shoe")
                                );
                                const wonGoldenBootSeason = (s.individualAwards || []).some(
                                  (a) =>
                                    a === "Golden Boot" ||
                                    (a.toLowerCase().includes("golden boot") &&
                                      !a.toLowerCase().includes("world cup") &&
                                      !a.toLowerCase().includes("champions league") &&
                                      !a.toLowerCase().includes("euro") &&
                                      !a.toLowerCase().includes("copa"))
                                );
                                const roleShort = s.squadRole
                                  ? s.squadRole.replace("First Team ", "").replace("Crucial ", "")
                                  : "Starter";

                                const clubApps = s.matches || 0;
                                const clubG = s.goals || 0;
                                const clubA = s.assists || 0;
                                const intlApps = s.nationalMatches || 0;
                                const intlG = s.nationalGoals || 0;
                                const intlA = s.nationalAssists || 0;
                                const seasonTotalApps = clubApps + intlApps;
                                const seasonTotalG = clubG + intlG;
                                const seasonTotalA = clubA + intlA;
                                const seasonTotalGA = seasonTotalG + seasonTotalA;

                                // Position-specific metrics for this season
                                const sCleanSheets = s.cleanSheets || 0;
                                const sSaves = s.saves ?? (posUpper === "GK" ? Math.round(clubApps * 3.1) : 0);
                                const sSavePct = s.savePercentage ?? (posUpper === "GK" ? 78 : 0);
                                const sGoalsConceded = s.goalsConceded ?? Math.max(0, Math.round(clubApps * 1.1 - sCleanSheets * 0.9));
                                const sTackles = s.tackles ?? Math.round(clubApps * 2.1);
                                const sInterceptions = s.interceptions ?? Math.round(clubApps * 1.6);
                                const sClearances = s.clearances ?? Math.round(clubApps * 2.4);
                                const sCrosses = s.completedCrosses ?? s.crosses ?? Math.round(clubApps * 1.2);
                                const sKeyPasses = s.keyPasses ?? Math.round(clubApps * 1.5);
                                const sBigChances = s.bigChancesCreated ?? Math.round(sKeyPasses * 0.35);
                                const sPassAcc = s.passAccuracy ?? 84;
                                const sDribbles = s.completedDribbles ?? s.dribbles ?? Math.round(clubApps * 1.6);
                                const sXG = typeof s.xG === "number" ? s.xG : Number((clubG * 0.88).toFixed(1));
                                const sShots = s.shots || Math.max(clubG, Math.round(clubApps * 2.4));
                                const sConv = s.shotConversionPercent ?? (sShots > 0 ? Math.round((clubG / sShots) * 100) : 0);
                                const sMotms = s.motms ?? Math.round(clubApps * 0.14);

                                return (
                                  <tr
                                    key={idx}
                                    className={`transition-colors ${
                                      wonBdoSeason
                                        ? "bg-amber-500/10 hover:bg-amber-500/15"
                                        : isPeakSeason
                                          ? "bg-amber-500/5 hover:bg-amber-500/10"
                                          : "hover:paper-darker"
                                    }`}
                                  >
                                    {/* 1. Season & Age */}
                                    <td className="py-2 px-2 whitespace-nowrap">
                                      <div className="font-black text-[var(--text-primary)] flex items-center gap-1">
                                        <span>{s.year}</span>
                                        <span className="text-[10px] font-bold text-[var(--text-muted)]">
                                          ({s.age}yo)
                                        </span>
                                      </div>
                                      {clubChanged && (
                                        <span className="inline-block mt-0.5 px-1 py-0.2 rounded bg-sky-500/15 border border-sky-500/40 text-sky-400 text-[8px] font-black uppercase">
                                          ↗ Move
                                        </span>
                                      )}
                                    </td>

                                    {/* 2. Club, League & Squad Role */}
                                    <td className="py-2 px-2 max-w-[140px]">
                                      <div
                                        className="font-bold text-[var(--text-primary)] truncate"
                                        title={`${s.club} (${s.league || ""})`}
                                      >
                                        {s.club}
                                      </div>
                                      <div className="flex items-center gap-1 text-[9px] text-[var(--text-muted)] truncate">
                                        <span className="truncate">{s.league || "League"}</span>
                                        <span>•</span>
                                        <span className="font-semibold text-[var(--text-secondary)]">
                                          {roleShort}
                                        </span>
                                      </div>
                                    </td>

                                    {/* 3. OVR & POT Ceiling */}
                                    <td className="py-2 px-2 whitespace-nowrap">
                                      <div className="flex items-center gap-1">
                                        <span className="font-black text-sm text-amber-400">
                                          {s.ovr ?? "--"}
                                        </span>
                                        <span className="text-[10px] font-bold text-[var(--text-muted)]">
                                          / {seasonPot}
                                        </span>
                                        {s.ovrChange !== undefined && s.ovrChange !== 0 && (
                                          <span
                                            className={`px-1 py-0.2 rounded text-[9px] font-black ${
                                              s.ovrChange > 0
                                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                                : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                                            }`}
                                          >
                                            {s.ovrChange > 0 ? `+${s.ovrChange}` : s.ovrChange}
                                          </span>
                                        )}
                                      </div>
                                      {isPeakSeason && (
                                        <span className="text-[8px] font-black uppercase tracking-wider text-amber-400/90 block">
                                          ★ Peak OVR
                                        </span>
                                      )}
                                    </td>

                                    {/* 4. Total G+A (Combined Club + International) */}
                                    <td className="py-2 px-2 whitespace-nowrap">
                                      <div className="flex items-center gap-1">
                                        <span className="px-1.5 py-0.5 rounded bg-purple-500/20 border border-purple-500/40 text-purple-300 font-black text-xs">
                                          {seasonTotalGA} G+A
                                        </span>
                                      </div>
                                      <span className="block text-[9px] text-[var(--text-muted)] mt-0.5">
                                        <strong className="text-emerald-400">{seasonTotalG}G</strong> / <strong className="text-sky-400">{seasonTotalA}A</strong> ({seasonTotalApps > 0 ? (seasonTotalGA / seasonTotalApps).toFixed(2) : "0.00"}/gm)
                                      </span>
                                    </td>

                                    {/* 5. Detailed Club Breakdown (Apps + Club G/A) */}
                                    <td className="py-2 px-2 whitespace-nowrap">
                                      <div className="flex items-center gap-1">
                                        <span className="font-black text-[var(--text-primary)] text-[11px]">
                                          {clubApps}
                                        </span>
                                        <span className="text-[9px] text-[var(--text-muted)]">Apps</span>
                                        <span className="px-1 py-0.2 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-black text-[10px]">
                                          {clubG}G
                                        </span>
                                        <span className="px-1 py-0.2 rounded bg-sky-500/15 border border-sky-500/30 text-sky-400 font-black text-[10px]">
                                          {clubA}A
                                        </span>
                                      </div>
                                      <span className="block text-[8px] text-[var(--text-muted)] mt-0.5">
                                        {s.starts !== undefined ? `${s.starts}S / ${s.subs || 0}B • ` : ""}
                                        {clubG + clubA} Club G+A
                                      </span>
                                    </td>

                                    {/* 6. Detailed International Breakdown (Caps + Intl G/A) */}
                                    <td className="py-2 px-2 whitespace-nowrap">
                                      {intlApps > 0 ? (
                                        <div>
                                          <div className="flex items-center gap-1">
                                            <span className="font-black text-[var(--text-primary)] text-[11px]">
                                              {intlApps}
                                            </span>
                                            <span className="text-[9px] text-[var(--text-muted)]">Caps</span>
                                            <span className="px-1 py-0.2 rounded bg-amber-500/15 border border-amber-500/30 text-amber-400 font-black text-[10px]">
                                              {intlG}G
                                            </span>
                                            <span className="px-1 py-0.2 rounded bg-sky-500/15 border border-sky-500/30 text-sky-400 font-black text-[10px]">
                                              {intlA}A
                                            </span>
                                          </div>
                                          <span className="block text-[8px] text-[var(--text-muted)] mt-0.5">
                                            {intlG + intlA} Int'l G+A
                                            {s.year % 4 === 2 ? " • 🏆 WC Yr" : s.year % 4 === 0 ? " • 🌍 Cont. Yr" : ""}
                                          </span>
                                        </div>
                                      ) : (
                                        <span className="text-[10px] text-[var(--text-faint)]">0 Caps</span>
                                      )}
                                    </td>

                                    {/* 7. Position-Specific Stats Column */}
                                    <td className="py-2 px-2 whitespace-nowrap">
                                      {posUpper === "GK" ? (
                                        <div>
                                          <div className="flex items-center gap-1">
                                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-black text-[10px]">
                                              {sCleanSheets} CS
                                            </span>
                                            <span className="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 font-black text-[10px]">
                                              {sSaves} SV
                                            </span>
                                          </div>
                                          <span className="block text-[8px] text-[var(--text-muted)] mt-0.5">
                                            {sSavePct}% Save • {sGoalsConceded} GC
                                          </span>
                                        </div>
                                      ) : posUpper === "CB" ? (
                                        <div>
                                          <div className="flex items-center gap-1">
                                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-black text-[10px]">
                                              {sCleanSheets} CS
                                            </span>
                                            <span className="px-1 py-0.5 rounded paper-darker border border-[var(--border-color)] text-sky-400 font-black text-[10px]">
                                              {sTackles} TCK
                                            </span>
                                          </div>
                                          <span className="block text-[8px] text-[var(--text-muted)] mt-0.5">
                                            {sInterceptions} INT • {sClearances} CLR
                                          </span>
                                        </div>
                                      ) : ["LB", "RB", "LWB", "RWB"].includes(posUpper) ? (
                                        <div>
                                          <div className="flex items-center gap-1">
                                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-black text-[10px]">
                                              {sCleanSheets} CS
                                            </span>
                                            <span className="px-1 py-0.5 rounded paper-darker border border-[var(--border-color)] text-sky-400 font-black text-[10px]">
                                              {sTackles} TCK
                                            </span>
                                          </div>
                                          <span className="block text-[8px] text-[var(--text-muted)] mt-0.5">
                                            {sInterceptions} INT • {sCrosses} CRS
                                          </span>
                                        </div>
                                      ) : ["CDM", "DM"].includes(posUpper) ? (
                                        <div>
                                          <div className="flex items-center gap-1">
                                            <span className="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 font-black text-[10px]">
                                              {sTackles} TCK
                                            </span>
                                            <span className="px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300 font-black text-[10px]">
                                              {sInterceptions} INT
                                            </span>
                                          </div>
                                          <span className="block text-[8px] text-[var(--text-muted)] mt-0.5">
                                            {sCleanSheets} CS • {sPassAcc}% PAS
                                          </span>
                                        </div>
                                      ) : posUpper === "CM" ? (
                                        <div>
                                          <div className="flex items-center gap-1">
                                            <span className="px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300 font-black text-[10px]">
                                              {sKeyPasses} KP
                                            </span>
                                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-black text-[10px]">
                                              {sPassAcc}% PAS
                                            </span>
                                          </div>
                                          <span className="block text-[8px] text-[var(--text-muted)] mt-0.5">
                                            {sTackles} TCK • {sInterceptions} INT
                                          </span>
                                        </div>
                                      ) : ["CAM", "AM"].includes(posUpper) ? (
                                        <div>
                                          <div className="flex items-center gap-1">
                                            <span className="px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300 font-black text-[10px]">
                                              {sKeyPasses} KP
                                            </span>
                                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-black text-[10px]">
                                              {sBigChances} BCC
                                            </span>
                                          </div>
                                          <span className="block text-[8px] text-[var(--text-muted)] mt-0.5">
                                            {sPassAcc}% PAS • {sDribbles} DRB
                                          </span>
                                        </div>
                                      ) : ["LW", "RW", "WING", "LM", "RM"].includes(posUpper) ? (
                                        <div>
                                          <div className="flex items-center gap-1">
                                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-black text-[10px]">
                                              {sDribbles} DRB
                                            </span>
                                            <span className="px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300 font-black text-[10px]">
                                              {sKeyPasses} KP
                                            </span>
                                          </div>
                                          <span className="block text-[8px] text-[var(--text-muted)] mt-0.5">
                                            {sXG.toFixed(1)} xG • {sConv}% CONV
                                          </span>
                                        </div>
                                      ) : (
                                        <div>
                                          <div className="flex items-center gap-1">
                                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-black text-[10px]">
                                              {sXG.toFixed(1)} xG
                                            </span>
                                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-black text-[10px]">
                                              {sConv}% CONV
                                            </span>
                                          </div>
                                          <span className="block text-[8px] text-[var(--text-muted)] mt-0.5">
                                            {s.shotsOnTarget ?? Math.round(sShots * 0.48)} SoT • {sMotms} MOTM
                                          </span>
                                        </div>
                                      )}
                                    </td>

                                    {/* 8. Key Positional Attributes */}
                                    <td className="py-2 px-2 whitespace-nowrap">
                                      <div className="flex items-center gap-1">
                                        {topPosKeys.map((k) => (
                                          <span
                                            key={k}
                                            className="px-1 py-0.5 rounded paper-darker border border-[var(--border-color)] text-[9px] font-mono font-bold text-[var(--text-secondary)]"
                                          >
                                            {k.slice(0, 3).toUpperCase()}{" "}
                                            <strong className="text-[var(--text-primary)]">
                                              {sAttrs[k] ?? "--"}
                                            </strong>
                                          </span>
                                        ))}
                                      </div>
                                    </td>

                                    {/* 9. Rating & Honors */}
                                    <td className="py-2 px-2 text-center whitespace-nowrap">
                                      <div className="flex items-center justify-center gap-1 flex-wrap">
                                        <span
                                          className={`px-1.5 py-0.5 rounded font-black text-[10px] border ${
                                            ratingVal >= 7.8
                                              ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                                              : ratingVal >= 7.2
                                                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                                                : "bg-purple-500/15 border-purple-500/30 text-purple-300"
                                          }`}
                                        >
                                          {ratingVal.toFixed(2)}
                                        </span>
                                        {wonBdoSeason && (
                                          <span
                                            className="px-1 py-0.5 rounded bg-amber-500 text-slate-950 text-[8px] font-black uppercase"
                                            title="Ballon d'Or Winner"
                                          >
                                            👑 BDO
                                          </span>
                                        )}
                                        {wonGoldenShoeSeason && (
                                          <span
                                            className="px-1 py-0.5 rounded bg-yellow-500/25 border border-yellow-500/50 text-yellow-300 text-[8px] font-black uppercase"
                                            title="European Golden Shoe Winner"
                                          >
                                            👟 Shoe
                                          </span>
                                        )}
                                        {wonGoldenBootSeason && (
                                          <span
                                            className="px-1 py-0.5 rounded bg-emerald-500/25 border border-emerald-500/50 text-emerald-300 text-[8px] font-black uppercase"
                                            title={`${s.league || "League"} Golden Boot Winner`}
                                          >
                                            ⚽ GB
                                          </span>
                                        )}
                                      </div>
                                      {(trophyCount > 0 || awardCount > 0) && (
                                        <div className="flex items-center justify-center gap-1 mt-0.5 flex-wrap">
                                          {trophyCount > 0 && (
                                            <span
                                              className="text-[8px] font-black text-amber-400"
                                              title={(s.trophies || []).join(", ")}
                                            >
                                              🏆{trophyCount}
                                            </span>
                                          )}
                                          {awardCount > 0 && (
                                            <span
                                              className="text-[8px] font-black text-purple-300"
                                              title={(s.individualAwards || []).join(", ")}
                                            >
                                              🎖️{awardCount}
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </td>

                                    {/* 10. Action */}
                                    <td className="py-2 px-2 text-right whitespace-nowrap">
                                      <button
                                        type="button"
                                        onClick={() => setSelectedDetailedSeason(s)}
                                        className="px-2 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] uppercase rounded flex items-center gap-1 ml-auto cursor-pointer transition-colors"
                                      >
                                        <BarChart2 className="w-3 h-3" /> View
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {selectedDetailedSeason && (
          <DetailedSeasonStatsModal
            season={selectedDetailedSeason}
            playerName={playerName || "Tester Player"}
            playerNation="England"
            playerClub={createJourneyState(createPlayerProfile()).club}
            isOpen={!!selectedDetailedSeason}
            onClose={() => setSelectedDetailedSeason(null)}
          />
        )}

        <HistoricalDatabaseModal
          isOpen={showHistoricalDb}
          onClose={() => setShowHistoricalDb(false)}
          initialYear={startYear}
        />
      </div>
    </AnimatePresence>
  );
};

function FlaskConicalIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
      <path d="M8.5 2h7" />
      <path d="M7 16h10" />
    </svg>
  );
}
