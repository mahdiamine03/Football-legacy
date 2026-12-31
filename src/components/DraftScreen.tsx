import { getGameStorage } from "../utils/storage";
import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ATTRIBUTES, getRandomSeasons, getAllSeasons } from "../data/db";
import {
  CustomPlayer,
  AttributeName,
  HistoricalPlayerSeason,
  HiddenAttributes,
} from "../types";
import {
  ChevronRight,
  Sparkles,
  User,
  Globe2,
  Zap,
  ArrowUpRight,
  Search,
  Database,
  X,
  Award,
  BarChart3,
  Star,
  Compass,
} from "lucide-react";
import { NATION_CODES, getNationFlagUrl } from "../utils/logos";
import { RealPlayerImage } from "./RealPlayerImage";
import { ClubLogo } from "./ClubLogo";
import { determineArchetype } from "../data/chemistry";
import { playSound } from "../utils/audio";
import { useTutorial } from "./tutorials/TutorialContext";
import { SpotlightTourOverlay } from "./tutorials/SpotlightTourOverlay";
import { buildDraftSteps, TOUR_INTROS } from "./tutorials/tutorialScripts";

function seedRandom(seedStr: string) {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = (Math.imul(31, h) + seedStr.charCodeAt(i)) | 0;
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const getInitialDraftStats = (
  position: string,
): Partial<Record<AttributeName, number>> => {
  const normPos = (position || "ST").toUpperCase();
  const isWinger = [
    "LW",
    "RW",
    "WING",
    "WINGER",
    "LM",
    "RM",
    "LF",
    "RF",
  ].includes(normPos);
  const isAttacker = [
    "ST",
    "CF",
    "STRIKER",
    "LW",
    "RW",
    "LF",
    "RF",
    "CAM",
    "AM",
    "WING",
    "WINGER",
  ].includes(normPos);
  const isMidfielder = ["CM", "LM", "RM", "CDM", "DM", "CAM", "AM"].includes(normPos);
  const isFullback = ["LB", "RB", "LWB", "RWB", "FB"].includes(normPos);

  let baseMap: Partial<Record<AttributeName, number>>;
  if (isWinger) {
    baseMap = {
      pace: 75,
      acceleration: 75,
      dribbling: 74,
      agility: 74,
      balance: 72,
      ballControl: 73,
      crossing: 70,
      finishing: 68,
      positioning: 68,
      vision: 68,
      passing: 68,
      shotPower: 66,
      longShots: 65,
      curve: 70,
      stamina: 68,
      reactions: 68,
      composure: 65,
      heading: 52,
      freeKicks: 60,
      penalties: 62,
      defensiveAwareness: 35,
      tackling: 35,
      slidingTackle: 30,
      interceptions: 35,
      strength: 58,
    };
  } else if (isAttacker) {
    baseMap = {
      finishing: 74,
      positioning: 72,
      pace: 72,
      acceleration: 72,
      dribbling: 70,
      ballControl: 70,
      shotPower: 70,
      longShots: 66,
      heading: 68,
      jumping: 66,
      volleys: 62,
      crossing: 58,
      passing: 62,
      vision: 62,
      agility: 68,
      balance: 66,
      reactions: 68,
      composure: 66,
      freeKicks: 58,
      penalties: 68,
      defensiveAwareness: 30,
      tackling: 30,
      slidingTackle: 28,
      interceptions: 30,
      strength: 66,
      stamina: 68,
    };
  } else if (isMidfielder) {
    baseMap = {
      passing: 73,
      vision: 72,
      ballControl: 72,
      dribbling: 70,
      longPassing: 70,
      pace: 66,
      acceleration: 66,
      stamina: 72,
      finishing: 58,
      longShots: 66,
      positioning: 65,
      agility: 68,
      balance: 68,
      reactions: 68,
      composure: 68,
      heading: 55,
      freeKicks: 62,
      penalties: 60,
      defensiveAwareness: 60,
      tackling: 60,
      slidingTackle: 55,
      interceptions: 60,
      strength: 62,
    };
  } else if (isFullback) {
    baseMap = {
      pace: 74,
      acceleration: 74,
      stamina: 73,
      crossing: 70,
      defensiveAwareness: 68,
      tackling: 68,
      slidingTackle: 66,
      interceptions: 68,
      dribbling: 66,
      ballControl: 66,
      agility: 68,
      balance: 66,
      passing: 65,
      longPassing: 64,
      reactions: 66,
      composure: 64,
      strength: 62,
      heading: 58,
      jumping: 62,
      finishing: 42,
      longShots: 50,
      freeKicks: 50,
      penalties: 45,
    };
  } else if (normPos === "GK") {
    baseMap = {
      gkDiving: 72,
      gkHandling: 72,
      gkPositioning: 72,
      gkReflexes: 72,
      gkKicking: 68,
      jumping: 70,
      strength: 65,
      reactions: 70,
      finishing: 15,
      longShots: 20,
      vision: 45,
      crossing: 25,
      dribbling: 30,
      freeKicks: 25,
      penalties: 35,
      tackling: 25,
      defensiveAwareness: 30,
    };
  } else {
    // CB / Central Defender
    baseMap = {
      defensiveAwareness: 72,
      tackling: 72,
      slidingTackle: 70,
      interceptions: 70,
      strength: 72,
      heading: 70,
      jumping: 70,
      pace: 65,
      acceleration: 65,
      stamina: 68,
      aggression: 70,
      reactions: 68,
      composure: 66,
      passing: 60,
      longPassing: 62,
      ballControl: 60,
      dribbling: 50,
      finishing: 35,
      longShots: 40,
      vision: 50,
      crossing: 45,
      freeKicks: 30,
      penalties: 40,
    };
  }

  // Apply organic individual spread (-5 to +5) so initial baselines are never identical clones
  const varied: Partial<Record<AttributeName, number>> = {};
  for (const [k, v] of Object.entries(baseMap)) {
    if (typeof v === "number") {
      const jitter = Math.round((Math.random() - 0.5) * 10);
      varied[k as AttributeName] = Math.max(12, Math.min(86, v + jitter));
    }
  }
  return varied;
};

interface Props {
  onComplete: (player: CustomPlayer) => void;
  targetPosition?: string;
  targetName?: string;
  targetArchetype?: string;
  selectedGuide?: string;
  targetHeight?: number;
  targetWeight?: number;
  targetBodyShape?: "Lean" | "Average" | "Stocky";
  onCancel?: () => void;
}

export function DraftScreen({
  onComplete,
  targetPosition = "ST",
  targetName = "Unknown",
  targetArchetype = "Balanced",
  selectedGuide = "None",
  targetHeight,
  targetWeight,
  targetBodyShape,
  onCancel,
}: Props) {
  const draftableAttributes = useMemo(() => {
    const normPos = (targetPosition || "ST").toUpperCase();
    const isAttacker = [
      "ST",
      "CF",
      "STRIKER",
      "LW",
      "RW",
      "LF",
      "RF",
      "CAM",
      "AM",
      "WING",
    ].includes(normPos);
    const isMidfielder = ["CM", "LM", "RM", "CDM", "DM"].includes(normPos);

    const LABELS: Record<AttributeName, string> = {
      finishing: "Finishing",
      volleys: "Volleys",
      shotPower: "Shot Power",
      longShots: "Long Shots",
      passing: "Passing",
      longPassing: "Long Passing",
      curve: "Curve",
      vision: "Vision",
      dribbling: "Dribbling",
      ballControl: "Ball Control",
      agility: "Agility",
      balance: "Balance",
      reactions: "Reactions",
      composure: "Composure",
      pace: "Pace",
      acceleration: "Acceleration",
      strength: "Strength",
      stamina: "Stamina",
      jumping: "Jumping",
      aggression: "Aggression",
      heading: "Heading",
      positioning: "Positioning",
      crossing: "Crossing",
      freeKicks: "Free Kicks",
      penalties: "Penalties",
      defensiveAwareness: "Defensive Awareness",
      tackling: "Stand Tackle",
      slidingTackle: "Sliding Tackle",
      interceptions: "Interceptions",
      gkDiving: "Diving",
      gkHandling: "Handling",
      gkKicking: "Kicking",
      gkPositioning: "GK Positioning",
      gkReflexes: "Reflexes",
    };

    let keys: AttributeName[] = [];
    if (isAttacker) {
      keys = [
        "finishing",
        "longShots",
        "volleys",
        "shotPower",
        "positioning",
        "pace",
        "acceleration",
        "dribbling",
        "ballControl",
        "agility",
        "passing",
        "vision",
        "stamina",
        "balance",
        "composure",
      ];
      if (targetArchetype === "Target Man") {
        keys = [
          "finishing", "heading", "strength", "shotPower", "volleys",
          "positioning", "ballControl", "dribbling", "passing", "stamina",
          "jumping", "aggression", "composure", "reactions", "balance"
        ];
      } else if (targetArchetype === "Speed Demon") {
        keys = [
          "pace", "acceleration", "dribbling", "agility", "balance",
          "finishing", "positioning", "ballControl", "passing", "vision",
          "crossing", "stamina", "shotPower", "reactions", "composure"
        ];
      }
    } else if (isMidfielder) {
      keys = [
        "passing",
        "vision",
        "crossing",
        "ballControl",
        "dribbling",
        "longPassing",
        "stamina",
        "pace",
        "agility",
        "longShots",
        "positioning",
        "interceptions",
        "tackling",
        "defensiveAwareness",
        "composure",
      ];
      if (targetArchetype === "Engine" || targetArchetype === "Box-to-Box") {
        keys = [
          "stamina", "passing", "vision", "tackling", "defensiveAwareness",
          "interceptions", "strength", "pace", "longShots", "ballControl",
          "dribbling", "aggression", "reactions", "composure", "positioning"
        ];
      } else if (targetArchetype === "Playmaker" || targetArchetype === "Maestro") {
        keys = [
          "passing", "vision", "longPassing", "curve", "freeKicks",
          "ballControl", "dribbling", "agility", "balance", "composure",
          "longShots", "stamina", "positioning", "crossing", "reactions"
        ];
      }
    } else if (targetPosition === "GK") {
      keys = [
        "gkDiving",
        "gkHandling",
        "gkKicking",
        "gkReflexes",
        "gkPositioning",
        "reactions",
        "jumping",
        "strength",
        "agility",
        "vision",
        "longPassing",
        "passing",
        "composure",
        "balance",
        "pace",
      ];
    } else {
      // Defender
      keys = [
        "defensiveAwareness",
        "tackling",
        "slidingTackle",
        "interceptions",
        "strength",
        "heading",
        "jumping",
        "aggression",
        "pace",
        "acceleration",
        "stamina",
        "passing",
        "ballControl",
        "reactions",
        "composure",
      ];
    }

    return keys.map((key) => ({
      key,
      label: LABELS[key] || key,
    }));
  }, [targetPosition, targetArchetype]);

  const [currentStep, setCurrentStep] = useState(0);
  const [draftedStats, setDraftedStats] = useState<
    Partial<Record<AttributeName, number>>
  >(() => {
    return getInitialDraftStats(targetPosition);
  });
  const [draftHistory, setDraftHistory] = useState<
    Partial<Record<AttributeName, HistoricalPlayerSeason>>
  >({});

  const computedStats = useMemo(() => {
    const stats = { ...draftedStats } as Record<AttributeName, number>;

    // Height adjustments
    let heightBonus = 0;
    if (targetHeight && targetHeight > 190) heightBonus = 3;
    else if (targetHeight && targetHeight < 175) heightBonus = -2;

    if (heightBonus !== 0) {
      if (stats.heading) stats.heading += heightBonus * 2;
      if (stats.strength) stats.strength += heightBonus * 2;
      if (stats.agility) stats.agility -= heightBonus * 2;
    }

    // Weight / Body shape adjustments
    let weightPenalty = 0;
    if (targetWeight && targetWeight >= 90)
      weightPenalty = Math.floor((targetWeight - 85) / 5) * 2;
    if (targetWeight && targetWeight <= 65) weightPenalty = -2; // lighter = slightly faster

    if (weightPenalty > 0) {
      if (stats.pace) stats.pace -= weightPenalty;
      if (stats.acceleration) stats.acceleration -= weightPenalty;
      if (stats.agility) stats.agility -= weightPenalty;
      if (stats.strength) stats.strength += weightPenalty;
    } else if (weightPenalty < 0) {
      if (stats.pace) stats.pace -= weightPenalty; // adds pace
      if (stats.acceleration) stats.acceleration -= weightPenalty;
      if (stats.agility) stats.agility -= weightPenalty;
      if (stats.strength) stats.strength += weightPenalty; // reduces strength
    }

    if (targetBodyShape === "Stocky") {
      if (stats.strength) stats.strength += 3;
      if (stats.agility) stats.agility -= 2;
      if (stats.acceleration) stats.acceleration -= 2;
    } else if (targetBodyShape === "Lean") {
      if (stats.agility) stats.agility += 3;
      if (stats.acceleration) stats.acceleration += 3;
      if (stats.strength) stats.strength -= 3;
    }

    // Archetype bonuses (replaces App.tsx trait bonuses)
    if (targetArchetype && targetArchetype !== "Balanced") {
      if (targetArchetype === "Complete Forward") {
        if (stats.finishing) stats.finishing += 4;
        if (stats.strength) stats.strength += 3;
        if (stats.heading) stats.heading += 3;
      } else if (targetArchetype === "Playmaker") {
        if (stats.passing) stats.passing += 4;
        if (stats.vision) stats.vision += 4;
        if (stats.ballControl) stats.ballControl += 4;
      } else if (targetArchetype === "Engine") {
        if (stats.stamina) stats.stamina += 6;
        if (stats.tackling) stats.tackling += 4;
        if (stats.defensiveAwareness) stats.defensiveAwareness += 3;
      } else if (targetArchetype === "Speed Demon") {
        if (stats.pace) stats.pace += 5;
        if (stats.acceleration) stats.acceleration += 5;
        if (stats.agility) stats.agility += 4;
      } else if (targetArchetype === "Defensive Anchor") {
        if (stats.defensiveAwareness) stats.defensiveAwareness += 5;
        if (stats.tackling) stats.tackling += 5;
        if (stats.strength) stats.strength += 4;
      } else if (targetArchetype === "Poacher") {
        if (stats.finishing) stats.finishing += 6;
        if (stats.positioning) stats.positioning += 6;
        if (stats.agility) stats.agility += 3;
      } else if (targetArchetype === "Target Man") {
        if (stats.heading) stats.heading += 6;
        if (stats.strength) stats.strength += 6;
        if (stats.finishing) stats.finishing += 3;
      } else if (targetArchetype === "Maestro") {
        if (stats.freeKicks) stats.freeKicks += 8;
        if (stats.crossing) stats.crossing += 5;
        if (stats.longShots) stats.longShots += 4;
      }
    }

    Object.keys(stats).forEach((k) => {
      stats[k as AttributeName] = Math.max(
        1,
        Math.min(99, stats[k as AttributeName] || 50),
      );
    });

    return stats as Partial<Record<AttributeName, number>>;
  }, [
    draftedStats,
    targetHeight,
    targetWeight,
    targetBodyShape,
    targetArchetype,
  ]);

  // Restore draft state on mount/init if name matches
  useEffect(() => {
    const savedPlayerName = getGameStorage().getItem("legacy_draft_player_name");
    if (savedPlayerName === targetName) {
      const savedStep = getGameStorage().getItem("legacy_draft_current_step");
      const savedDraftedStats = getGameStorage().getItem("legacy_drafted_stats");
      const savedDraftHistory = getGameStorage().getItem("legacy_draft_history");

      try {
        if (savedStep) setCurrentStep(Number(savedStep));
        if (savedDraftedStats) {
          const loadedStats = JSON.parse(savedDraftedStats);
          setDraftedStats({
            ...getInitialDraftStats(targetPosition),
            ...loadedStats,
          });
        }
        if (savedDraftHistory) setDraftHistory(JSON.parse(savedDraftHistory));
      } catch (e) {
        console.error("Failed to load saved draft state", e);
      }
    }
  }, [targetName, targetPosition]);

  // Persist draft state on transitions
  useEffect(() => {
    getGameStorage().setItem("legacy_draft_player_name", targetName);
    getGameStorage().setItem("legacy_draft_current_step", currentStep.toString());
    getGameStorage().setItem("legacy_drafted_stats", JSON.stringify(draftedStats));
    getGameStorage().setItem("legacy_draft_history", JSON.stringify(draftHistory));
  }, [currentStep, draftedStats, draftHistory, targetName]);

  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedCard, setSelectedCard] =
    useState<HistoricalPlayerSeason | null>(null);
  const [synergyMsg, setSynergyMsg] = useState<string | null>(null);

  const [isDatabaseOpen, setIsDatabaseOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDbPlayer, setSelectedDbPlayer] =
    useState<HistoricalPlayerSeason | null>(null);

  const { triggerFirstTimeTour, openTour } = useTutorial();
  const draftTourSteps = useMemo(() => buildDraftSteps(), []);
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => triggerFirstTimeTour("draft"), 350);
    return () => {
      clearTimeout(timer);
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
    };
  }, [triggerFirstTimeTour]);

  const dbSeasons = useMemo(() => {
    return getAllSeasons();
  }, []);

  const filteredDbSeasons = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      // Returns a nice selection of elite players by default, shuffled so it's not the exact same 30 every time
      const elite = dbSeasons.filter(
        (s) => s.rarity === "Legendary" || s.rarity === "Epic",
      );
      return elite.sort(() => 0.5 - Math.random()).slice(0, 30);
    }
    return dbSeasons
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.club.toLowerCase().includes(q) ||
          s.nation.toLowerCase().includes(q) ||
          s.year.toString().includes(q) ||
          s.archetype.toLowerCase().includes(q),
      )
      .slice(0, 50);
  }, [searchQuery, dbSeasons]);

  const currentAttribute = draftableAttributes[currentStep];

  const currentOptions = useMemo(() => {
    if (!currentAttribute) return [];

    const historyValues = Object.values(draftHistory).filter(
      Boolean,
    ) as HistoricalPlayerSeason[];
    const activeClubs = historyValues.map((h) => h.club).filter(Boolean);
    const activeNations = historyValues.map((h) => h.nation).filter(Boolean);
    const draftedNames = new Set(historyValues.map((h) => h.name));

    // Track chosen players for the current 8 options to avoid duplicate players on the card board
    const usedIds = new Set<string>();
    const usedNames = new Set<string>();
    const tempSelections: { season: HistoricalPlayerSeason; tier: string }[] =
      [];

    // Local helper to grab a player matching a condition, with generic fallback
    const grabPlayer = (
      predicate: (s: HistoricalPlayerSeason) => boolean,
      sortByAttr = false,
    ): HistoricalPlayerSeason => {
      let pool = dbSeasons.filter(
        (s) =>
          !usedIds.has(s.id) &&
          !usedNames.has(s.name) &&
          !draftedNames.has(s.name) &&
          predicate(s),
      );

      // Filter draft card options dynamically so candidate pools align with chosen play positions
      if (pool.length > 3) {
        const normPos = (targetPosition || "ST").toUpperCase();
        const isAttacker = [
          "ST",
          "CF",
          "STRIKER",
          "LW",
          "RW",
          "LF",
          "RF",
          "CAM",
          "AM",
          "WING",
        ].includes(normPos);
        const isMidfielder = ["CM", "LM", "RM", "CDM", "DM"].includes(normPos);
        const isDefenderOrGK = [
          "CB",
          "LB",
          "RB",
          "LWB",
          "RWB",
          "GK",
          "FB",
        ].includes(normPos);

        let preferredArchetypes: string[] = [];
        if (isAttacker) preferredArchetypes = ["ST", "LW", "RW", "AM"];
        else if (isMidfielder) preferredArchetypes = ["CM", "DM", "AM", "FB"];
        else if (isDefenderOrGK) preferredArchetypes = ["CB", "FB", "GK", "DM"];

        const posPool = pool.filter((s) =>
          preferredArchetypes.includes(s.archetype || ""),
        );
        if (posPool.length >= 2) {
          pool = posPool;
        }
      }

      if (pool.length === 0) {
        pool = dbSeasons.filter(
          (s) =>
            !usedIds.has(s.id) &&
            !usedNames.has(s.name) &&
            !draftedNames.has(s.name),
        );
      }
      if (pool.length === 0) {
        pool = dbSeasons.filter(
          (s) => !usedIds.has(s.id) && !usedNames.has(s.name),
        );
      }
      if (pool.length === 0) {
        pool = dbSeasons.filter((s) => !usedIds.has(s.id));
      }
      if (pool.length === 0) {
        pool = dbSeasons; // hard fallback
      }

      const attrKey = currentAttribute.key;
      let chosen: HistoricalPlayerSeason;

      if (sortByAttr && pool.length > 0) {
        const sorted = [...pool].sort(
          (a, b) => (b.attributes[attrKey] || 0) - (a.attributes[attrKey] || 0),
        );
        const sliceLen = Math.min(
          Math.max(60, Math.floor(sorted.length * 0.5)),
          sorted.length,
        );
        const index = Math.floor(Math.pow(Math.random(), 1.5) * sliceLen);
        chosen = sorted[index] || sorted[0];
      } else if (pool.length > 0) {
        const index = Math.floor(Math.random() * pool.length);
        chosen = pool[index];
      } else {
        // Absolute fallback if everything fails
        chosen = dbSeasons[Math.floor(Math.random() * dbSeasons.length)];
      }

      if (chosen) {
        usedIds.add(chosen.id);
        usedNames.add(chosen.name);
      }
      return chosen;
    };

    const guideIsDraftRarity = selectedGuide === "Draft Rarity";

    // 1. Slot 0: Legendary Peak Icon (Golden/Legendary) - guarantees 1 super-card
    const s0 = grabPlayer(
      (s) => s.rarity === "Legendary" || s.rarity === "Epic",
      true,
    );
    tempSelections.push({ season: s0, tier: "Legendary" });

    // 2. Slot 1: Category Specialist Part 1 (Epic/Purple) - extremely high target attribute
    const s1 = grabPlayer(
      (s) => s.attributes[currentAttribute.key] >= 82,
      true,
    );
    tempSelections.push({ season: s1, tier: "Specialist" });

    // 3. Slot 2: Synergy Spark Link (guarantees a candidate with shared club/nation from history if matches exist, else standard pro)
    const s2 = grabPlayer(
      (s) => activeClubs.includes(s.club) || activeNations.includes(s.nation),
      false,
    );
    tempSelections.push({ season: s2, tier: "Synergy" });

    // 4. Slot 3: Category Specialist Part 2 (Epic)
    const s3 = grabPlayer(
      (s) => s.attributes[currentAttribute.key] >= 78,
      true,
    );
    tempSelections.push({ season: s3, tier: "Specialist" });

    // 5. Slot 4: Underdog Prospect (Common) -> Upgrade if Rarity Guide chosen
    const s4 = grabPlayer(
      (s) =>
        guideIsDraftRarity
          ? s.rarity === "Epic" || s.rarity === "Rare"
          : s.rarity === "Rare" || s.rarity === "Epic" || s.rarity === "Common",
      !guideIsDraftRarity,
    );
    tempSelections.push({
      season: s4,
      tier: guideIsDraftRarity ? "Specialist" : "Prospect",
    });

    // 6. Slot 5: Cult Hero / Volatile Maverick (Uncommon/Rare) - highly polarized
    const s5 = grabPlayer(
      (s) =>
        s.name === "Michu" ||
        s.name === "Adel Taarabt" ||
        s.name === "Hatem Ben Arfa" ||
        s.name === "Papiss Cissé" ||
        s.name === "Grafite" ||
        s.name === "Jay-Jay Okocha" ||
        s.rarity === "Epic" ||
        s.rarity === "Rare" ||
        s.rarity === "Legendary",
      false,
    );
    tempSelections.push({ season: s5, tier: "Wildcard" });

    // 7. Slot 6: Secondary Chemistry Spark Link (To provide tactical safety and link variety)
    const s6 = grabPlayer(
      (s) =>
        (activeClubs.includes(s.club) || activeNations.includes(s.nation)) &&
        (s.rarity === "Legendary" ||
          s.rarity === "Epic" ||
          s.rarity === "Rare"),
      false,
    );
    tempSelections.push({ season: s6, tier: "Synergy" });

    // 8. Slot 7: Standard Pro Player -> Upgrade if Rarity Guide chosen
    const s7 = grabPlayer(
      (s) =>
        guideIsDraftRarity
          ? s.rarity === "Legendary" || s.rarity === "Epic"
          : s.rarity === "Epic" || s.rarity === "Rare",
      true,
    );
    tempSelections.push({
      season: s7,
      tier: guideIsDraftRarity ? "Legendary" : "Standard",
    });

    // 9. Slot 8: Additional Specialist (Broader category)
    const s8 = grabPlayer(
      (s) => s.attributes[currentAttribute.key] >= 80,
      true,
    );
    tempSelections.push({ season: s8, tier: "Specialist" });

    // 10. Slot 9: Common / Benchmark player -> Elevated to Standard Pro
    const s9 = grabPlayer(
      (s) => s.rarity === "Rare" || s.rarity === "Epic",
      false,
    );
    tempSelections.push({ season: s9, tier: "Prospect" });

    // 11. Slot 10: Another highly rated random player
    const s10 = grabPlayer(
      (s) =>
        s.rarity === "Legendary" || s.rarity === "Epic" || s.rarity === "Rare",
      false,
    );
    tempSelections.push({ season: s10, tier: "Wildcard" });

    // 12. Slot 11: Top 50 global wildcard
    const s11 = grabPlayer(
      (s) => s.rarity === "Legendary" || s.rarity === "Epic",
      false,
    );
    tempSelections.push({ season: s11, tier: "Standard" });

    // Helper for precise scale interpolation
    const lerp = (
      val: number,
      srcMin: number,
      srcMax: number,
      dstMin: number,
      dstMax: number,
    ) => {
      const clampedSrc = Math.max(srcMin, Math.min(srcMax, val));
      const pct = (clampedSrc - srcMin) / (srcMax - srcMin || 1);
      return Math.round(dstMin + pct * (dstMax - dstMin));
    };

    const mapped = tempSelections.map(({ season, tier }) => {
      const scaledAtts = { ...season.attributes };

      Object.keys(scaledAtts).forEach((key) => {
        const valRaw = (scaledAtts as any)[key];
        const numVal = typeof valRaw === "number" ? valRaw : 70;
        const isCurrentKey = key === currentAttribute.key;

        let maxCap = 82;

        if (tier === "Legendary") {
          maxCap = 82;
        } else if (tier === "Specialist") {
          maxCap = 77;
        } else if (tier === "Synergy") {
          maxCap = 74;
        } else if (tier === "Wildcard") {
          maxCap = 76;
        } else if (tier === "Prospect") {
          maxCap = 65;
        } else {
          maxCap = 72; // Standard
        }

        if (guideIsDraftRarity) {
          maxCap = Math.min(maxCap + 4, 88);
        }

        const normPos = (targetPosition || "ST").toUpperCase();
        const isAttacker = [
          "ST",
          "CF",
          "STRIKER",
          "LW",
          "RW",
          "LF",
          "RF",
          "CAM",
          "AM",
          "WING",
        ].includes(normPos);
        const isMidfielder = ["CM", "LM", "RM"].includes(normPos);
        const isDefenderOrGK = [
          "CB",
          "LB",
          "RB",
          "LWB",
          "RWB",
          "CDM",
          "DM",
          "GK",
          "FB",
        ].includes(normPos);

        const attKeys = [
          "finishing",
          "longShots",
          "positioning",
          "penalties",
          "volleys",
          "shotPower",
        ];
        const dribKeys = [
          "dribbling",
          "ballControl",
          "agility",
          "balance",
          "reactions",
          "composure",
        ];
        const defKeys = [
          "defensiveAwareness",
          "tackling",
          "slidingTackle",
          "interceptions",
        ];
        const phyKeys = ["strength", "heading", "jumping", "aggression"];

        // Keep attributes accurate to real life historic database
        (scaledAtts as any)[key] = numVal;
      });

      return {
        ...season,
        attributes: scaledAtts,
        rarity:
          tier === "Legendary"
            ? "Legendary"
            : tier === "Specialist"
              ? "Epic"
              : tier === "Synergy"
                ? "Rare"
                : tier === "Wildcard"
                  ? "Rare"
                  : "Common",
      } as HistoricalPlayerSeason;
    });

    // Stable seeded shuffle so list options don't jumps on incidental highlights or clicks, but are beautifully shuffled!
    const seed = `${currentAttribute?.key}_${currentStep}_${targetName}_${Object.keys(draftHistory || {}).length}`;
    const rng = seedRandom(seed);
    const shuffled = [...mapped];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const temp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = temp;
    }
    return shuffled;
  }, [
    currentStep,
    currentAttribute,
    draftHistory,
    dbSeasons,
    targetName,
    targetPosition,
  ]);

  // Live Stats
  const calculateGroupAvg = (keys: AttributeName[]) => {
    let sum = 0;
    let count = 0;
    keys.forEach((k) => {
      if (computedStats[k]) {
        sum += computedStats[k]!;
        count++;
      }
    });
    return count > 0 ? Math.round(sum / count) : 0;
  };

  const statGroups = {
    Pace: calculateGroupAvg(["pace", "acceleration"]),
    Shooting: calculateGroupAvg([
      "finishing",
      "longShots",
      "positioning",
      "penalties",
    ]),
    Passing: calculateGroupAvg(["passing", "vision", "crossing", "freeKicks"]),
    Dribbling: calculateGroupAvg(["dribbling", "ballControl", "agility"]),
    Defense: calculateGroupAvg(["defensiveAwareness", "tackling"]),
    Physical: calculateGroupAvg(["strength", "stamina", "heading"]),
  };

  const overall =
    statGroups.Pace ||
    statGroups.Shooting ||
    statGroups.Passing ||
    statGroups.Dribbling ||
    statGroups.Defense ||
    statGroups.Physical
      ? Math.round(
          Object.values(statGroups).reduce((a, b) => a + b, 0) /
            (Object.values(statGroups).filter((v) => v > 0).length || 1),
        )
      : 0;

  const currentArchetype = determineArchetype(computedStats as any); // Partial is fine for estimate

  const handleSelect = (season: HistoricalPlayerSeason) => {
    if (isSelecting) return;

    setSelectedCard(season);
    setIsSelecting(true);

    const val = season.attributes[currentAttribute.key];

    // Check synergy
    const synergies: string[] = [];
    Object.values(draftHistory).forEach((past: any) => {
      if (!past) return;
      if (past.club === season.club)
        synergies.push(`${season.name} + ${past.name} (Club Link)`);
      else if (past.nation === season.nation)
        synergies.push(`${season.name} + ${past.name} (Nation Link)`);
    });

    if (synergies.length > 0) {
      setSynergyMsg(`NEW SYNERGY: ${synergies[0]}`);
      playSound("milestone");
    } else {
      setSynergyMsg(null);
      playSound("draft_card");
    }

    if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
    stepTimerRef.current = setTimeout(() => {
      const finalStats = {
        ...draftedStats,
        [currentAttribute.key]: val,
      } as Record<AttributeName, number>;
      const finalHistory = {
        ...draftHistory,
        [currentAttribute.key]: season,
      } as Record<AttributeName, HistoricalPlayerSeason>;

      setDraftedStats(finalStats);
      setDraftHistory(finalHistory);

      setSelectedCard(null);
      setSynergyMsg(null);
      setIsSelecting(false);

      if (currentStep < draftableAttributes.length - 1) {
        setCurrentStep((s) => s + 1);
      } else {
        if (true) {
          const finalStats = {
            ...draftedStats,
            [currentAttribute.key]: val,
          } as Record<AttributeName, number>;
          const finalHistory = {
            ...draftHistory,
            [currentAttribute.key]: season,
          } as Record<AttributeName, HistoricalPlayerSeason>;

          if (true) {
            playSound("completed");
            const numPicks = draftableAttributes.length;
            let totalHidden: HiddenAttributes = {
              leadership: 0,
              clutchFactor: 0,
              consistency: 0,
              bigMatchPerformance: 0,
              longevity: 0,
              injuryRisk: 0,
            };

            const dnaCounts: Record<string, number> = {};

            let ironmanPickCount = 0;
            Object.values(finalHistory).forEach((s) => {
              totalHidden.leadership += s.attributes.leadership;
              totalHidden.clutchFactor += s.attributes.clutchFactor;
              totalHidden.consistency += s.attributes.consistency;
              totalHidden.bigMatchPerformance +=
                s.attributes.bigMatchPerformance;
              totalHidden.longevity += s.attributes.longevity;
              totalHidden.injuryRisk += s.attributes.injuryRisk;
              if ((s.attributes.longevity || 60) >= 85) {
                ironmanPickCount++;
              }

              if (s.name) {
                dnaCounts[s.name] = (dnaCounts[s.name] || 0) + 1;
              }
            });

            Object.keys(totalHidden).forEach((k) => {
              (totalHidden as any)[k] = Math.round(
                (totalHidden as any)[k] / numPicks,
              );
            });

            // Calibrate drafted longevity: reserve 85+ strictly when the user drafted a majority of ironman legends
            if (ironmanPickCount < Math.ceil(numPicks * 0.5)) {
              totalHidden.longevity = Math.min(76, Math.max(46, Math.round(totalHidden.longevity + (Math.random() * 10 - 5))));
            } else {
              totalHidden.longevity = Math.min(96, Math.max(82, Math.round(totalHidden.longevity + (Math.random() * 6 - 3))));
            }

            const sortedDna = Object.entries(dnaCounts)
              .map(([name, count]) => ({
                name,
                percentage: Math.round((count / numPicks) * 100),
              }))
              .sort((a, b) => b.percentage - a.percentage)
              .slice(0, 5) // top 5 DNA components
              .filter((d) => d.percentage > 0);

            // Clean up saved drafting states since draft is complete
            getGameStorage().removeItem("legacy_draft_player_name");
            getGameStorage().removeItem("legacy_draft_current_step");
            getGameStorage().removeItem("legacy_drafted_stats");
            getGameStorage().removeItem("legacy_draft_history");

            const allKeys: AttributeName[] = [
              "finishing", "longShots", "volleys", "shotPower",
              "passing", "longPassing", "curve", "vision", "crossing", "freeKicks",
              "dribbling", "ballControl", "agility", "balance", "reactions", "composure",
              "pace", "acceleration", "strength", "stamina", "jumping", "aggression",
              "heading", "positioning", "penalties",
              "defensiveAwareness", "tackling", "slidingTackle", "interceptions",
              "gkDiving", "gkHandling", "gkPositioning", "gkReflexes", "gkKicking",
            ];
            allKeys.forEach((k) => {
              if (finalStats[k] === undefined) {
                // Organic position-aware fallbacks with wide variance so no two drafted players have identical non-drafted attributes
                const attKeys = [
                  "finishing",
                  "longShots",
                  "positioning",
                  "penalties",
                  "volleys",
                  "shotPower",
                ];
                const defKeys = ["defensiveAwareness", "tackling", "slidingTackle", "interceptions"];
                const normPos = (targetPosition || "ST").toUpperCase();
                const isAttacker = [
                  "ST",
                  "CF",
                  "STRIKER",
                  "LW",
                  "RW",
                  "LF",
                  "RF",
                  "CAM",
                  "AM",
                  "WING",
                ].includes(normPos);
                const isDefenderOrGK = [
                  "CB",
                  "LB",
                  "RB",
                  "LWB",
                  "RWB",
                  "GK",
                  "FB",
                ].includes(normPos);

                if (isAttacker) {
                  if (defKeys.includes(k)) {
                    finalStats[k] = Math.floor(Math.random() * 26) + 18; // 18-43
                  } else if (attKeys.includes(k) || ["dribbling", "ballControl", "agility", "pace", "acceleration", "composure"].includes(k)) {
                    finalStats[k] = Math.floor(Math.random() * 18) + 60; // 60-77
                  } else {
                    finalStats[k] = Math.floor(Math.random() * 22) + 46; // 46-67
                  }
                } else if (isDefenderOrGK) {
                  if (attKeys.includes(k)) {
                    finalStats[k] = Math.floor(Math.random() * 26) + 18; // 18-43
                  } else if (defKeys.includes(k) || ["strength", "heading", "jumping", "aggression"].includes(k)) {
                    finalStats[k] = Math.floor(Math.random() * 18) + 60; // 60-77
                  } else {
                    finalStats[k] = Math.floor(Math.random() * 22) + 46; // 46-67
                  }
                } else {
                  // Midfielders
                  if (defKeys.includes(k) || attKeys.includes(k)) {
                    finalStats[k] = Math.floor(Math.random() * 22) + 50; // 50-71
                  } else {
                    finalStats[k] = Math.floor(Math.random() * 22) + 54; // 54-75
                  }
                }

                // Allow archetype to warp fallback stats with organic variation
                const archBoost = 12 + Math.floor(Math.random() * 10);
                if (
                  targetArchetype === "Speed Demon" &&
                  ["pace", "acceleration", "agility"].includes(k)
                )
                  finalStats[k] += archBoost;
                if (
                  targetArchetype === "Target Man" &&
                  ["heading", "strength", "jumping"].includes(k)
                )
                  finalStats[k] += archBoost;
                if (
                  targetArchetype === "Engine" &&
                  ["stamina", "aggression", "tackling"].includes(k)
                )
                  finalStats[k] += archBoost;
                if (
                  targetArchetype === "Playmaker" &&
                  ["passing", "vision", "longPassing", "curve"].includes(k)
                )
                  finalStats[k] += archBoost;
                if (
                  targetArchetype === "Dribbling Wizard" &&
                  ["dribbling", "ballControl", "curve", "agility"].includes(k)
                )
                  finalStats[k] += archBoost;
                if (
                  targetArchetype === "Box-to-Box" &&
                  ["stamina", "passing", "tackling", "longShots", "interceptions"].includes(k)
                )
                  finalStats[k] += Math.round(archBoost * 0.85);
                if (
                  targetArchetype === "Sweeper Keeper" &&
                  ["gkPositioning", "reactions", "gkKicking", "passing"].includes(k)
                )
                  finalStats[k] += archBoost;

                // Apply caps safely
                finalStats[k] = Math.max(12, Math.min(97, finalStats[k]));
              }
            });

            onComplete({
              name: "",
              nation: "",
              attributes: finalStats,
              hiddenAttributes: totalHidden,
              draftHistory: finalHistory,
              chemistryBonuses: [],
              chemistryScore: 0,
              archetype: "",
              careerStats: null as any,
              careerSeasons: [],
              goatScore: 0,
              recordsBroken: [],
              dna: sortedDna,
            });
          }
        }
      }
    }, 200);
  };

  const progress = (currentStep / draftableAttributes.length) * 100;

  if (!currentAttribute) return null;

  return (
    <div className="flex-1 flex flex-col pt-3 sm:pt-4 pb-24 md:pb-10 w-full relative min-h-[100dvh] bg-transparent">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-50"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-40"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgoJPHJlY3Qgd2lkdGg9IjQiIGhlaWdodD0iNCIgZmlsbD0iI2ZmZiIgZmlsbC1vcGFjaXR5PSIwLjA1Ii8+Cjwvc3ZnPg==')] opacity-10"></div>
        <div className="absolute inset-0  from-transparent  "></div>
      </div>

      {/* Top Banner */}
      <div data-tour="draft-header" className="mb-3 sm:mb-4 paper-darker p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-[var(--border-color)] w-full shadow-2xl flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-6 relative z-20 px-3 sm:px-6">
        <div className="flex items-center gap-3.5 sm:gap-6 w-full md:w-auto">
          <div className="relative shrink-0">
            <div className="w-14 h-14 sm:w-20 sm:h-20 paper-darker rounded-full border-2 border-[var(--border-color)] flex items-center justify-center overflow-hidden">
              <User className="w-8 h-8 sm:w-12 sm:h-12 text-[var(--text-faint)] opacity-50" />
            </div>
            <div data-tour="draft-ovr-badge" className="absolute -bottom-1.5 -right-1.5 sm:-bottom-2 sm:-right-2 bg-indigo-600 text-white font-black text-sm sm:text-xl rounded-full w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center border-2 border-[var(--border-color)] shadow-lg">
              {overall || "-"}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[var(--text-muted)] font-bold uppercase tracking-widest text-[10px] sm:text-xs mb-0.5 sm:mb-1 truncate">
              {targetName} ({targetPosition})
            </p>
            <p className="text-lg sm:text-2xl font-black text-[var(--text-primary)] truncate">
              {overall > 0 ? currentArchetype : "Blind Draft Mode"}
            </p>
            <div data-tour="draft-chem-meter" className="flex items-center gap-2 sm:gap-3 mt-1">
              <div className="h-1.5 sm:h-2 w-24 sm:w-32 paper-darker rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{
                    width: `${Math.min((Object.keys(draftHistory || {}).length / draftableAttributes.length) * 100, 100)}%`,
                  }}
                />
              </div>
              <span className="text-[11px] sm:text-xs font-bold text-emerald-600 shrink-0">
                <Zap className="inline w-3 h-3 mr-0.5" /> Chem Meter
              </span>
              <span className="text-[10px] text-[var(--text-faint)] font-medium tracking-widest ml-2 uppercase hidden md:inline">
                Test your ball knowledge
              </span>
            </div>
          </div>
        </div>

        <div data-tour="draft-controls" className="text-center md:text-right flex flex-col items-center md:items-end w-full md:w-auto border-t md:border-t-0 border-[var(--border-color)]/40 pt-2 md:pt-0">
          <h2 className="text-xs sm:text-sm font-bold text-indigo-600 tracking-wider uppercase mb-1 drop-shadow-md">
            Drafting:{" "}
            <span className="text-[var(--text-primary)] paper-darker px-2 py-0.5 rounded">
              {currentAttribute.label}
            </span>
          </h2>
          <div className="text-[var(--text-muted)] font-mono text-xs sm:text-sm font-bold flex items-center justify-center gap-2 sm:gap-4">
            <span className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center">
              <span>
                Pick {currentStep + 1} of {draftableAttributes.length}
              </span>
              {onCancel && (
                <button
                  type="button"
                  data-tour="draft-exit-btn"
                  onClick={() => {
                    playSound("click");
                    onCancel();
                  }}
                  className="hidden md:flex paper-darker hover:bg-[var(--bg-tertiary)] hover:scale-105 active:scale-95 text-[var(--text-tertiary)] font-sans font-black tracking-wider text-[10px] uppercase px-3 py-1.5 min-h-[36px] rounded-full items-center gap-1 shadow-lg transition-all border border-[var(--border-color)] cursor-pointer"
                >
                  Exit Draft
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  openTour("draft");
                }}
                className="paper-bg hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-sans font-black tracking-wider text-[10px] uppercase px-3 py-1.5 min-h-[36px] rounded-full flex items-center gap-1.5 transition-all border border-[var(--border-color)] hover:border-[var(--theme-accent)] cursor-pointer whitespace-nowrap"
                title="Replay Legend Draft Tour"
              >
                <Compass className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                <span>Tour</span>
              </button>
              <button
                data-tour="draft-db-btn"
                onClick={() => {
                  playSound("click");
                  setIsDatabaseOpen(true);
                }}
                className="hidden md:flex bg-indigo-600/90 hover:bg-indigo-500 hover:scale-105 active:scale-95 text-white font-sans font-black tracking-wider text-[10px] uppercase px-3 py-1.5 min-h-[36px] rounded-full items-center gap-1.5 shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-all border border-[var(--border-color)] cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                Player DB (15,000+)
              </button>
            </span>
          </div>
        </div>
      </div>

      {/* Drafted Icons Track */}
      {Object.keys(draftHistory || {}).length > 0 && (
        <div
          onWheel={(e) => {
            if (e.deltaY !== 0) {
              e.currentTarget.scrollLeft += e.deltaY * 1.2;
            }
          }}
          className="w-full px-2 sm:px-4 mb-4 flex gap-2 overflow-x-auto pb-2 custom-scrollbar opacity-80 hover:opacity-100 transition-opacity"
        >
          {Object.entries(draftHistory).map(([key, seasonRaw]) => {
            const season = seasonRaw as HistoricalPlayerSeason | null;
            if (!season) return null;
            const attName =
              draftableAttributes.find((a) => a.key === key)?.label || key;
            return (
              <div
                key={key}
                className="flex flex-col items-center flex-shrink-0 min-w-[70px]"
              >
                <RealPlayerImage
                  name={season.name}
                  fallbackBg="1e293b"
                  rating={season.rating}
                  position={season.position}
                  className="w-10 h-10 rounded-full border-2 border-[var(--border-color)] object-cover mb-1"
                />
                <span className="text-[9px] font-bold text-[var(--text-tertiary)] truncate w-full text-center">
                  {season.name.split(" ").pop()}
                </span>
                <span className="text-[8px] uppercase tracking-widest text-indigo-600 font-bold">
                  {attName}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Center - Draft Cards */}
      <div data-tour="draft-cards" className="flex-1 flex flex-col items-center justify-center w-full px-4 mb-4 relative z-10">
        <AnimatePresence mode="wait">
          {synergyMsg && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-4 left-1/2 -translate-x-1/2 z-50 paper-darker border border-[var(--border-color)] text-[var(--text-secondary)] px-6 py-3 rounded-full font-black uppercase tracking-wider shadow-[0_0_30px_rgba(52,211,153,0.3)] flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-5 h-5" />
              {synergyMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className={`w-full grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6 ${isSelecting ? "pointer-events-none" : ""}`}
          >
            {currentOptions.map((season, i) => {
              const val = season.attributes[currentAttribute.key];
              const isSelected = selectedCard?.id === season.id;
              const hasSelected = !!selectedCard;

              // We keep cards in a sleek uniform 'Hidden' state during selection to prevent color bias.
              // Once any card is chosen, we reveal all styles to show the player what they pulled and what they missed!
              const r = hasSelected ? season.rarity : "Hidden";

              const rarityStyles: Record<string, string> = {
                Legendary:
                  " paper-bg  ",
                Epic: " paper-bg  ",
                Rare: " paper-bg  ",
                Common:
                  " paper-bg  ",
                Hidden:
                  " paper-bg  ",
              };

              const hasSynergyLink = Object.values(draftHistory).some(
                (past: any) => {
                  if (!past) return false;
                  return (
                    past.club === season.club || past.nation === season.nation
                  );
                },
              );

              const nationCode = NATION_CODES[season.nation] || "un";

              return (
                <motion.button
                  key={season.id + i}
                  variants={{
                    selected: {
                      scale: 1.08,
                      zIndex: 50,
                      opacity: 1,
                      transition: { duration: 0.5, ease: "easeOut" },
                    },
                    dimmed: {
                      opacity: 0.3,
                      scale: 0.95,
                      transition: { duration: 0.5, ease: "easeOut" },
                    },
                    normal: {
                      opacity: 1,
                      scale: 1,
                      transition: { duration: 0.4, ease: "easeOut" },
                    },
                  }}
                  animate={
                    isSelected ? "selected" : isSelecting ? "dimmed" : "normal"
                  }
                  whileHover={!isSelecting ? { scale: 1.05, y: -10 } : {}}
                  onClick={() => handleSelect(season)}
                  className={`card-container relative overflow-hidden group text-left rounded-xl sm:rounded-[2rem] transition-all shadow-2xl flex flex-col paper-darker border-2 
                      ${
                        r === "Legendary"
                          ? "border-[var(--border-color)] hover:border-[var(--border-color)] shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                          : r === "Epic"
                            ? "border-[var(--border-color)] hover:border-[var(--border-color)] shadow-[0_0_15px_rgba(168,85,247,0.15)]"
                            : r === "Rare"
                              ? "border-[var(--border-color)] hover:border-[var(--border-color)] shadow-[0_0_15px_rgba(14,165,233,0.15)]"
                              : r === "Common"
                                ? "border-[var(--border-color)] hover:border-[var(--border-color)]"
                                : "border-[var(--border-color)] hover:border-[var(--border-color)] shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(99,102,241,0.12)]"
                      }
                      min-h-[180px] sm:min-h-[320px]
                  `}
                >
                  <div
                    className={`absolute inset-0 transition-opacity ${rarityStyles[r]}`}
                  ></div>

                  {/* Photo Overlay Placeholder */}
                  <div className="absolute right-[-10%] bottom-[20%] opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity saturate-[0.2] group-hover:saturate-[0.8] drop-shadow-2xl">
                    <RealPlayerImage
                      name={season.name}
                      fallbackBg="1e293b"
                      className="w-32 h-32 sm:w-48 sm:h-48 rounded-full border-4 border-[var(--border-color)] mix-blend-overlay object-cover"
                    />
                  </div>

                  <div className="p-3 sm:p-5 flex-1 flex flex-col relative z-10 isolate h-full justify-between">
                    {/* Top of Card */}
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col items-center paper-darker p-2 sm:p-3 rounded-t-full border border-[var(--border-color)] min-w-[50px] sm:min-w-[70px] shadow-lg relative overflow-hidden group-hover:paper-darker transition-colors">
                        <div className="absolute inset-0  from-white/5 to-transparent"></div>
                        <span
                          className={`relative z-10 text-3xl sm:text-4xl font-display font-black leading-none drop-shadow-lg ${
                            hasSelected
                              ? r === "Legendary"
                                ? "text-amber-600 font-extrabold"
                                : r === "Epic"
                                  ? "text-purple-600 font-extrabold"
                                  : r === "Rare"
                                    ? "text-sky-600"
                                    : "text-[var(--text-secondary)]"
                              : "text-indigo-600/85 group-hover:text-indigo-700 font-semibold"
                          }`}
                        >
                          {hasSelected ? val : "?"}
                        </span>
                        <span className="relative z-10 text-[9px] uppercase font-bold tracking-widest text-[var(--text-muted)] mt-1 group-hover:text-[var(--text-secondary)]/70">
                          {currentAttribute.label.slice(0, 3)}
                        </span>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 pt-1">
                        <img
                          src={getNationFlagUrl(season.nation)}
                          alt={season.nation}
                          className="w-5 sm:w-6 h-auto box-content border shadow-sm rounded-sm"
                        />
                        <ClubLogo
                          clubName={season.club}
                          className="w-5 sm:w-6 h-5 sm:h-6 object-contain drop-shadow"
                        />
                      </div>
                    </div>

                    {/* Spacer */}
                    <div className="flex-1"></div>

                    {/* Bottom of Card */}
                    <div className="mt-auto relative z-20 w-full">
                      <div className="font-black text-lg sm:text-lg lg:text-xl leading-tight mb-1 font-display text-[var(--text-primary)] drop-shadow-md truncate text-shadow text-center">
                        {season.name.split(" ").pop()} '
                        {season.year.toString().slice(2)}
                      </div>
                      <div className="text-[9px] sm:text-[10px] font-bold text-center text-[var(--text-tertiary)] uppercase tracking-widest paper-darker py-1 rounded w-full  border border-[var(--border-color)] truncate px-1 shadow-sm">
                        {season.year} SEASON
                      </div>
                    </div>

                    {/* Highlight Trait (Hidden until selected in blind mode) */}
                    {hasSelected && season.attributes.clutchFactor > 85 && (
                      <div className="absolute top-2 right-2 flex gap-1">
                        <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold text-[var(--text-primary)] paper-darker border border-[var(--border-color)] px-2 py-0.5 rounded-full shadow-xs">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500/20" />
                          <span>Clutch</span>
                        </span>
                      </div>
                    )}
                    {hasSelected && season.attributes.longevity > 85 && (
                      <div className="absolute top-2 right-2 flex gap-1">
                        <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold text-[var(--text-primary)] paper-darker border border-[var(--border-color)] px-2 py-0.5 rounded-full shadow-xs">
                          <Zap className="w-3 h-3 text-sky-500" />
                          <span>Engine</span>
                        </span>
                      </div>
                    )}

                    {/* Tactical Synergy Match Indicator before selection */}
                    {!isSelected && !isSelecting && hasSynergyLink && (
                      <div className="absolute top-2 right-2 flex gap-1 z-30">
                        <span className="text-[8px] sm:text-[9px] text-emerald-700 paper-darker border border-[var(--border-color)] px-2.0 py-0.5 rounded-full font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(16,185,129,0.35)] flex items-center gap-0.5">
                          <Zap className="w-2.5 h-2.5 fill-emerald-400 text-emerald-600" />{" "}
                          Linked
                        </span>
                      </div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Summary Bar */}
      <div data-tour="draft-summary" className="paper-bg border border-[var(--border-color)] max-w-full w-full p-4 sm:p-5 rounded-xl shadow-sm relative z-20">
        <h3 className="text-center font-bold tracking-widest uppercase text-[11px] text-[var(--text-muted)] mb-3">
          Live Attribute Summary
        </h3>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 sm:gap-4">
          {Object.entries(statGroups).map(([group, val]) => (
            <div
              key={group}
              className="paper-darker border border-[var(--border-color)] rounded-xl p-2 sm:p-3 flex flex-col items-center justify-center relative overflow-hidden group shadow-inner"
            >
              <div
                className={`absolute inset-0 bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity`}
              ></div>
              <span className="text-[9px] sm:text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1 z-10">
                {group}
              </span>
              <span
                className={`text-xl sm:text-2xl font-black font-display z-10 ${val > 0 ? "text-[var(--text-primary)]" : "text-[var(--text-faint)]"}`}
              >
                {val || "-"}
              </span>
              {val > 85 && (
                <Sparkles className="w-3 h-3 text-amber-600 absolute top-2 right-2" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Database Browser Slide-Over Component */}
      <AnimatePresence>
        {isDatabaseOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex justify-end"
          >
            {/* Main Sheet Container */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="w-full max-w-5xl h-[100dvh] paper-darker border-l border-[var(--border-color)] flex flex-col relative shadow-xl overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 border-b border-[var(--border-color)] flex items-center justify-between paper-darker shrink-0 select-none">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-600/20 text-indigo-600 rounded-xl border border-[var(--border-color)]">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black font-display text-[var(--text-primary)]">
                      Historical Player Index
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] font-medium">
                      Search and browse {dbSeasons.length.toLocaleString()}{" "}
                      individual player career seasons
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsDatabaseOpen(false);
                    setSearchQuery("");
                    setSelectedDbPlayer(null);
                  }}
                  className="p-2 hover:paper-darker rounded-full transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Eras / Categories Filter */}
              <div className="px-6 py-3 paper-darker border-b border-[var(--border-color)] flex items-center justify-between gap-4 flex-wrap shrink-0 select-none">
                <div className="flex gap-1.5 flex-wrap">
                  {[
                    "Pele",
                    "Messi",
                    "Ronaldo",
                    "Maradona",
                    "Cruyff",
                    "Milan",
                    "Madrid",
                    "Barcelona",
                    "United",
                    "Arsenal",
                    "Bayern",
                  ].map((term) => (
                    <button
                      key={term}
                      onClick={() => setSearchQuery(term)}
                      className="text-[10px] font-bold px-2.5 py-1 paper-darker hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] rounded-full border border-[var(--border-color)] transition-all select-none"
                    >
                      {term}
                    </button>
                  ))}
                </div>
                <div className="text-[10px] font-mono text-[var(--text-faint)] font-semibold tracking-wider font-semibold">
                  FOUND: {filteredDbSeasons.length} RECORDS shown
                </div>
              </div>

              {/* Split Content Screen */}
              <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                {/* Left Side: List of Players */}
                <div className={`w-full md:w-1/2 flex-col border-r border-[var(--border-color)] h-full overflow-hidden ${selectedDbPlayer ? "hidden md:flex" : "flex"}`}>
                  {/* Search box */}
                  <div className="p-3 sm:p-4 paper-darker border-b border-[var(--border-color)] sticky top-0 z-10">
                    <div className="relative">
                      <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3.5" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                          }
                        }}
                        placeholder="Search by name, year, club, country, archetype..."
                        className="w-full paper-darker text-[var(--text-primary)] font-sans text-sm pl-10 pr-4 py-3 rounded-2xl border border-[var(--border-color)] focus:border-[var(--border-color)] focus:ring-1 focus:ring-indigo-500/50 focus:outline-none transition-all placeholder:text-[var(--text-faint)] font-medium shadow-inner"
                      />
                    </div>
                  </div>

                  {/* Results List */}
                  <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 custom-scrollbar">
                    {filteredDbSeasons.length === 0 ? (
                      <div className="py-20 text-center text-[var(--text-faint)] select-none">
                        <Database className="w-12 h-12 text-[var(--text-faint)] mx-auto mb-3 opacity-50" />
                        <p className="font-bold text-sm">
                          No historical seasons match "{searchQuery}"
                        </p>
                        <p className="text-xs text-[var(--text-faint)] mt-1">
                          Try searching another era, year, or superstar!
                        </p>
                      </div>
                    ) : (
                      filteredDbSeasons.map((season) => {
                        const isSelected = selectedDbPlayer?.id === season.id;
                        return (
                          <div
                            key={season.id}
                            onClick={() => setSelectedDbPlayer(season)}
                            className={`p-3 rounded-2xl cursor-pointer border transition-all flex items-center justify-between gap-3 ${
                              isSelected
                                ? "bg-indigo-600/20 border-[var(--border-color)] shadow-lg shadow-indigo-500/5"
                                : "paper-darker border-[var(--border-color)] hover:paper-darker hover:border-[var(--border-color)]"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <RealPlayerImage
                                name={season.name}
                                fallbackBg="0f172a"
                                rating={season.rating}
                                position={season.position}
                                className="w-9 h-9 rounded-full border border-[var(--border-color)] flex-shrink-0 object-cover"
                              />
                              <div className="min-w-0">
                                <div className="font-bold text-sm text-[var(--text-primary)] truncate flex items-center gap-1.5">
                                  {season.name}
                                  {season.rarity === "Legendary" && (
                                    <span className="bg-amber-500/20 text-amber-600 border border-[var(--border-color)] text-[8px] font-extrabold px-1 rounded">
                                      LEGEND
                                    </span>
                                  )}
                                  {season.rarity === "Epic" && (
                                    <span className="bg-purple-500/20 text-purple-600 border border-[var(--border-color)] text-[8px] font-extrabold px-1 rounded">
                                      EPIC
                                    </span>
                                  )}
                                  {season.rarity === "Rare" && (
                                    <span className="bg-blue-500/20 text-blue-600 border border-[var(--border-color)] text-[8px] font-extrabold px-1 rounded">
                                      RARE
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 truncate mt-0.5">
                                  <span className="font-bold text-[var(--text-faint)] font-mono text-[10px] paper-darker px-1.5 py-0.5 rounded border border-[var(--border-color)]">
                                    {season.year}
                                  </span>
                                  <span>{season.club}</span>
                                </div>
                              </div>
                            </div>

                            <div className="text-right flex-shrink-0">
                              <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 paper-darker border border-[var(--border-color)] rounded text-indigo-600">
                                {season.archetype}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Right Side: Visual Card Display */}
                <div className={`w-full md:w-1/2 paper-darker p-4 sm:p-6 flex-col justify-start md:justify-center items-center overflow-y-auto custom-scrollbar ${selectedDbPlayer ? "flex" : "hidden md:flex"}`}>
                  {selectedDbPlayer ? (
                    <motion.div
                      key={selectedDbPlayer.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="w-full max-w-sm flex flex-col gap-4 sm:gap-6"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedDbPlayer(null)}
                        className="md:hidden self-start px-3.5 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 shadow-sm"
                      >
                        <span>← Back to Player List</span>
                      </button>
                      {/* Interactive Visual Stat Card */}
                      <div className=" paper-bg   rounded-[2.5rem] p-6 border-2 border-[var(--border-color)] shadow-2xl relative overflow-hidden group">
                        <div className="absolute inset-0 bg-radial-gradient paper-bg to-transparent opacity-50 z-0"></div>

                        <div className="relative z-10 flex justify-between items-start mb-4">
                          <span className="font-mono text-xs font-bold paper-darker px-2.5 py-1 border border-[var(--border-color)] text-[var(--text-muted)] rounded-full">
                            {selectedDbPlayer.year} SEASON
                          </span>
                          <span
                            className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                              selectedDbPlayer.rarity === "Legendary"
                                ? "paper-darker text-amber-600 border-[var(--border-color)]"
                                : selectedDbPlayer.rarity === "Epic"
                                  ? "paper-darker text-purple-600 border-[var(--border-color)]"
                                  : "paper-darker text-[var(--text-muted)] border-[var(--border-color)]"
                            }`}
                          >
                            {selectedDbPlayer.rarity}
                          </span>
                        </div>

                        {/* Player Header Info */}
                        <div className="flex items-center gap-4 relative z-10 mb-6">
                          <RealPlayerImage
                            name={selectedDbPlayer.name}
                            fallbackBg="0f172a"
                            className="w-16 h-16 rounded-full border-2 border-[var(--border-color)] shadow-inner object-cover"
                          />
                          <div>
                            <h4 className="text-2xl font-black font-display text-[var(--text-primary)] leading-tight">
                              {selectedDbPlayer.name}
                            </h4>
                            <p className="text-[var(--text-muted)] text-xs flex items-center gap-2 font-medium mt-0.5">
                              <span>{selectedDbPlayer.nation}</span>
                              <span className="text-[var(--text-faint)]">•</span>
                              <span>{selectedDbPlayer.club}</span>
                            </p>
                          </div>
                        </div>

                        {/* Attribute Grid */}
                        <div className="grid grid-cols-2 gap-3 relative z-10">
                          {Object.entries(selectedDbPlayer.attributes)
                            .slice(0, 10)
                            .map(([key, val]) => (
                              <div
                                key={key}
                                className="paper-darker border border-[var(--border-color)] rounded-xl p-2.5 flex justify-between items-center px-4"
                              >
                                <span className="text-[var(--text-muted)] text-[10px] uppercase font-black tracking-wider">
                                  {key.replace(/([A-Z])/g, " $1")}
                                </span>
                                <span className="text-[var(--text-primary)] font-mono font-black text-sm">
                                  {val as number}
                                </span>
                              </div>
                            ))}
                        </div>
                      </div>

                      {/* Technical Blueprint Info Footer */}
                      <div className="paper-darker border border-[var(--border-color)] rounded-2xl p-4 text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="text-[var(--text-faint)] font-bold">
                            POS ARCHETYPE
                          </span>
                          <span className="text-indigo-600 font-black tracking-widest uppercase">
                            {selectedDbPlayer.archetype}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--text-faint)] font-bold">
                            DATABASE IDENTIFIER
                          </span>
                          <span className="text-[var(--text-muted)] font-mono font-medium">
                            {selectedDbPlayer.id}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--text-faint)] font-bold">
                            GROWTH POTENTIAL
                          </span>
                          <span className="text-emerald-600 font-extrabold flex items-center gap-0.5">
                            HIGH (Draft-ready)
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="text-center text-[var(--text-faint)] py-20 max-w-xs">
                      <BarChart3 className="w-16 h-16 text-[var(--text-faint)] mx-auto mb-4" />
                      <p className="font-bold text-sm text-[var(--text-primary)] mb-1 select-none">
                        Click a season to inspect attributes
                      </p>
                      <p className="text-xs text-[var(--text-faint)] leading-relaxed select-none">
                        Select any historical season from the left sidebar to
                        analyze positioning, physical, and technical ratings.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="md:hidden sticky-mobile-bar paper-darker border-t border-[var(--border-color)] px-3 pt-2 flex items-center gap-2 shadow-lg">
        {onCancel && (
          <button
            type="button"
            onClick={() => {
              playSound("click");
              onCancel();
            }}
            className="min-h-[44px] px-4 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-secondary)] font-bold text-xs cursor-pointer"
          >
            Exit
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            playSound("click");
            setIsDatabaseOpen(true);
          }}
          className="min-h-[44px] flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer"
        >
          <Database className="w-4 h-4 shrink-0" />
          <span>Player DB ({dbSeasons.length.toLocaleString()})</span>
        </button>
      </div>

      <SpotlightTourOverlay
        tourId="draft"
        tourTitle="Legend Draft Tour"
        steps={draftTourSteps}
        intro={TOUR_INTROS.draft}
      />
    </div>
  );
}
