import React, { useState, useEffect } from "react";
import { scrollAppTo } from "../utils/scroll";
import { TrophyRoom } from "./TrophyRoom";
import { Mail, AlertTriangle, ArrowRightLeft } from "lucide-react";
import { CareerScreen } from "./CareerScreen";
import { motion, AnimatePresence } from "motion/react";
import { CustomPlayer, SeasonResult } from "../types";
import {
  TOP_50_GOALS,
  TOP_50_ASSISTS,
  TOP_50_TROPHIES,
  TOP_10_BALLON_DOR,
} from "../data/rankings";
import {
  Trophy,
  ChevronLeft,
  ChevronRight,
  Star,
  Crown,
  Hash,
  Award,
  Sparkles,
  Users,
  Coins,
  Heart,
  Newspaper,
  Shield,
  Activity,
  Calendar,
  X,
  Eye,
  BookOpen,
  Globe,
  Medal,
  Notebook,
  Grid,
  Trash2,
  Upload,
  Download,
  Flame,
} from "lucide-react";
import { SemanticIcon } from "./SemanticIcon";
import { NATION_CODES, getNationFlagUrl } from "../utils/logos";
import { RealPlayerImage } from "./RealPlayerImage";
import { PlayerAvatar } from "./PlayerAvatar";

import { WikipediaTab } from "./WikipediaTab";
import { CardCollectionTab } from "./CardCollectionTab";
import { MagazineArchiveTab } from "./MagazineArchiveTab";
import { SocialHistoryTab } from "./SocialHistoryTab";
import { RealVsWhatIfComparison } from "./RealVsWhatIfComparison";
import { Museum3DView } from "./Museum3DView";
import { GOAT_EXAMPLE_PLAYER } from "../data/goatExamplePlayer";

const getStableMotm = (se: any): number => {
  if (typeof se.motms === "number") return se.motms;
  // Deterministic estimate based on matches played, goals, assists and averageRating
  const ratingFactor = Math.max(0, (se.averageRating || 6.5) - 6.0);
  const baseMotm = Math.floor((se.matches || 0) * 0.08 * ratingFactor);
  const goalAssistsFactor = Math.floor(
    ((se.goals || 0) + (se.assists || 0) * 0.5) * 0.15,
  );
  return Math.min(se.matches || 15, Math.max(0, baseMotm + goalAssistsFactor));
};

const getSeasonIntro = (se: any, si: number, player: any) => {
  const position = player.position || "player";
  const introTemplates = [
    `The annals of football history will record Season ${si + 1} at ${se.club} as a masterclass in adaptation. Competing in ${se.league}, the ${position} made ${se.matches} key appearances, registering ${se.goals} goals and ${se.assists} assists.`,
    `Year ${se.year} brought a fierce competitive schedule for ${player.name} in the colors of ${se.club}. Across ${se.matches} intense matchweeks in ${se.league}, the talented ${position} anchored the tactical blueprint with ${se.goals} goals and ${se.assists} assists.`,
    `A captivating campaign unfolded for ${player.name} during their stint with ${se.club}. Serving as a core driver in ${se.league}, they delivered ${se.goals} goals alongside ${se.assists} assists over ${se.matches} fixtures.`,
    `Season ${si + 1} represented a highly intensive phase of tactical work at ${se.club}. Battling through the rigors of ${se.league}, our featured ${position} proved indispensable in ${se.matches} lineups, directly contributing to ${se.goals + se.assists} goals.`,
    `Looking through the archives of ${se.year}, ${player.name}'s journey with ${se.club} stands out as a focal point. Over ${se.matches} games in ${se.league}, them adding a crucial dimension yielded ${se.goals} goals and ${se.assists} assists.`,
  ];

  const templateIdx = (se.year + si) % introTemplates.length;
  return introTemplates[templateIdx];
};

const getEventIntro = (se: any, si: number) => {
  const intros = [
    "Key developments highlighted by pitchside correspondents:",
    "Correspondents highlighted these campaign moments:",
    "Chronicle insights from the training ground and locker rooms:",
    "Notable milestones logged during this seasonal run:",
    "Crucial events reported from the stadium corridors:",
  ];
  return intros[(se.year + si) % intros.length];
};

interface Props {
  hallOfFame: CustomPlayer[];
  onBack: () => void;
  onDeletePlayer?: (player: CustomPlayer) => void;
  onImportPlayer?: (player: CustomPlayer) => void;
}

type TabType =
  | "summary"
  | "shirts"
  | "inbox"
  | "memorabilia"
  | "trophies"
  | "awards"
  | "records"
  | "headlines"
  | "timestream"
  | "social"
  | "wiki"
  | "matches"
  | "magazines"
  | "cards";

interface ShirtSpell {
  club: string;
  league: string;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  seasonsCount: number;
  goals: number;
  assists: number;
  matches: number;
  trophies: string[];
  individualAwards: string[];
  bgColor: string;
  textColor: string;
  stripeColor?: string;
  pattern: "stripes" | "halves" | "sleeves" | "solid";
  shirtNumber?: number;
}

// Club Colors & Jersey pattern configuration helper
const getClubTheme = (
  clubName: string,
): {
  bgColor: string;
  textColor: string;
  stripeColor?: string;
  pattern: "stripes" | "halves" | "sleeves" | "solid";
} => {
  const name = clubName.toLowerCase();

  if (name.includes("real madrid") || name.includes("madrid")) {
    return {
      bgColor: "#f8fafc",
      textColor: "#1e3a8a",
      stripeColor: "#fbbf24",
      pattern: "solid",
    };
  }
  if (name.includes("barcelona") || name.includes("catalonia")) {
    return {
      bgColor: "#991b1b",
      textColor: "#fbbf24",
      stripeColor: "#1d4ed8",
      pattern: "stripes",
    };
  }
  if (name.includes("arsenal")) {
    return {
      bgColor: "#dc2626",
      textColor: "#ffffff",
      stripeColor: "#ffffff",
      pattern: "sleeves",
    };
  }
  if (
    name.includes("manchester united") ||
    name.includes("man utd") ||
    name.includes("manchester utd")
  ) {
    return {
      bgColor: "#da291c",
      textColor: "#ffffff",
      stripeColor: "#fbbf24",
      pattern: "solid",
    };
  }
  if (name.includes("manchester city") || name.includes("man city")) {
    return {
      bgColor: "#7dd3fc",
      textColor: "#1e293b",
      stripeColor: "#ffffff",
      pattern: "sleeves",
    };
  }
  if (name.includes("chelsea")) {
    return {
      bgColor: "#1d4ed8",
      textColor: "#ffffff",
      stripeColor: "#ffffff",
      pattern: "solid",
    };
  }
  if (name.includes("liverpool")) {
    return {
      bgColor: "#b91c1c",
      textColor: "#ffffff",
      stripeColor: "#facc15",
      pattern: "solid",
    };
  }
  if (
    name.includes("bayern") ||
    name.includes("münchen") ||
    name.includes("munich")
  ) {
    return {
      bgColor: "#dc2626",
      textColor: "#ffffff",
      stripeColor: "#ffffff",
      pattern: "solid",
    };
  }
  if (name.includes("dortmund")) {
    return {
      bgColor: "#facc15",
      textColor: "#111827",
      stripeColor: "#111827",
      pattern: "solid",
    };
  }
  if (name.includes("juventus")) {
    return {
      bgColor: "#111827",
      textColor: "#ffffff",
      stripeColor: "#e2e8f0",
      pattern: "stripes",
    };
  }
  if (name.includes("milan") && !name.includes("inter")) {
    return {
      bgColor: "#b91c1c",
      textColor: "#111827",
      stripeColor: "#111827",
      pattern: "stripes",
    };
  }
  if (
    name.includes("inter milan") ||
    name.includes("internazionale") ||
    name.includes("inter")
  ) {
    return {
      bgColor: "#1d4ed8",
      textColor: "#111827",
      stripeColor: "#111827",
      pattern: "stripes",
    };
  }
  if (
    name.includes("paris") ||
    name.includes("psg") ||
    name.includes("saint-germain")
  ) {
    return {
      bgColor: "#0f172a",
      textColor: "#f8fafc",
      stripeColor: "#ef4444",
      pattern: "stripes",
    };
  }
  if (name.includes("atlético") || name.includes("atletico")) {
    return {
      bgColor: "#dc2626",
      textColor: "#ffffff",
      stripeColor: "#1d4ed8",
      pattern: "stripes",
    };
  }
  if (name.includes("ajax")) {
    return {
      bgColor: "#ffffff",
      textColor: "#ef4444",
      stripeColor: "#ef4444",
      pattern: "stripes",
    };
  }
  if (name.includes("porto")) {
    return {
      bgColor: "#1d4ed8",
      textColor: "#ffffff",
      stripeColor: "#ffffff",
      pattern: "stripes",
    };
  }
  if (name.includes("benfica")) {
    return {
      bgColor: "#ef4444",
      textColor: "#ffffff",
      stripeColor: "#ffffff",
      pattern: "solid",
    };
  }
  if (name.includes("sporting")) {
    return {
      bgColor: "#15803d",
      textColor: "#ffffff",
      stripeColor: "#ffffff",
      pattern: "stripes",
    };
  }

  // Hash generated unique colors for lesser known teams
  let hashCode = 0;
  for (let i = 0; i < clubName.length; i++) {
    hashCode = clubName.charCodeAt(i) + ((hashCode << 5) - hashCode);
  }
  const colors = [
    "#1d4ed8",
    "#16a34a",
    "#dc2626",
    "#7c3aed",
    "#0d9488",
    "#2563eb",
    "#d97706",
    "#db2777",
  ];
  const colorIndex = Math.abs(hashCode) % colors.length;

  const stripeColors = ["#facc15", "#ffffff", "#000000", "#60a5fa", "#f8fafc"];
  const stripeIndex = Math.abs(hashCode + 1) % stripeColors.length;

  const patterns: ("stripes" | "halves" | "sleeves" | "solid")[] = [
    "solid",
    "stripes",
    "sleeves",
  ];
  const pattern = patterns[Math.abs(hashCode) % patterns.length];

  return {
    bgColor: colors[colorIndex],
    textColor:
      stripeColors[stripeIndex] === colors[colorIndex]
        ? "#ffffff"
        : stripeColors[stripeIndex],
    stripeColor: stripeColors[(stripeIndex + 1) % stripeColors.length],
    pattern,
  };
};

const getNationTheme = (
  nationName: string,
): {
  bgColor: string;
  textColor: string;
  stripeColor?: string;
  pattern: "stripes" | "halves" | "sleeves" | "solid";
} => {
  const n = nationName.toLowerCase();
  if (n.includes("brazil"))
    return {
      bgColor: "#eab308",
      textColor: "#166534",
      stripeColor: "#166534",
      pattern: "sleeves",
    };
  if (n.includes("france"))
    return {
      bgColor: "#1d4ed8",
      textColor: "#ffffff",
      stripeColor: "#ef4444",
      pattern: "solid",
    };
  if (n.includes("argentina"))
    return {
      bgColor: "#bae6fd",
      textColor: "#0369a1",
      stripeColor: "#0369a1",
      pattern: "stripes",
    };
  if (n.includes("england"))
    return {
      bgColor: "#f8fafc",
      textColor: "#0f172a",
      stripeColor: "#1d4ed8",
      pattern: "solid",
    };
  if (n.includes("germany"))
    return {
      bgColor: "#f8fafc",
      textColor: "#00af87",
      stripeColor: "#000000",
      pattern: "solid",
    };
  if (n.includes("italy"))
    return {
      bgColor: "#2563eb",
      textColor: "#ffffff",
      stripeColor: "#ffffff",
      pattern: "solid",
    };
  if (n.includes("spain"))
    return {
      bgColor: "#b91c1c",
      textColor: "#eab308",
      stripeColor: "#eab308",
      pattern: "solid",
    };
  if (n.includes("portugal"))
    return {
      bgColor: "#9d174d",
      textColor: "#16a34a",
      stripeColor: "#16a34a",
      pattern: "solid",
    };
  if (n.includes("netherlands") || n.includes("holland"))
    return {
      bgColor: "#ea580c",
      textColor: "#ffffff",
      stripeColor: "#1e293b",
      pattern: "solid",
    };
  if (n.includes("belgium"))
    return {
      bgColor: "#b91c1c",
      textColor: "#0f172a",
      stripeColor: "#eab308",
      pattern: "solid",
    };
  if (n.includes("croatia"))
    return {
      bgColor: "#f8fafc",
      textColor: "#b91c1c",
      stripeColor: "#b91c1c",
      pattern: "stripes",
    };
  return {
    bgColor: "#475569",
    textColor: "#f8fafc",
    stripeColor: "#334155",
    pattern: "solid",
  };
};

const getJerseyNumber = (pos?: string): number => {
  const p = (pos || "ST").toUpperCase();
  if (["ST", "CF"].includes(p)) return 9;
  if (["LW", "RW", "LM", "RM"].includes(p)) return 7;
  if (["CAM", "AM"].includes(p)) return 10;
  if (["CM", "DM", "CDM"].includes(p)) return 8;
  if (["CB", "LB", "RB", "DF"].includes(p)) return 4;
  if (["GK"].includes(p)) return 1;
  return 10;
};

// Generates aggregated spells at clubs for Shirts Display
const getShirtSpells = (player: CustomPlayer): ShirtSpell[] => {
  const spells: ShirtSpell[] = [];
  if (!player.careerSeasons || player.careerSeasons.length === 0) return spells;

  const defaultNum = getJerseyNumber(player.position);
  let currentSpell: any = null;

  player.careerSeasons.forEach((season, idx) => {
    const clubName = season.club;
    const leagueName = season.league;

    if (idx === 0) {
      currentSpell = {
        club: clubName,
        league: leagueName,
        startAge: season.age,
        endAge: season.age,
        startYear: season.year,
        endYear: season.year,
        seasonsCount: 1,
        goals: season.goals,
        assists: season.assists,
        matches: season.matches,
        trophies: [...season.trophies],
        individualAwards: [...season.individualAwards],
        shirtNumber: season.shirtNumber || defaultNum,
        ...getClubTheme(clubName),
      };
    } else if (currentSpell && currentSpell.club === clubName) {
      currentSpell.endAge = season.age;
      currentSpell.endYear = season.year;
      currentSpell.seasonsCount += 1;
      currentSpell.goals += season.goals;
      currentSpell.assists += season.assists;
      currentSpell.matches += season.matches;
      if (season.shirtNumber) {
        currentSpell.shirtNumber = season.shirtNumber;
      }
      season.trophies.forEach((t) => {
        if (!currentSpell.trophies.includes(t)) {
          currentSpell.trophies.push(t);
        }
      });
      season.individualAwards.forEach((a) => {
        if (!currentSpell.individualAwards.includes(a)) {
          currentSpell.individualAwards.push(a);
        }
      });
    } else {
      spells.push(currentSpell);
      currentSpell = {
        club: clubName,
        league: leagueName,
        startAge: season.age,
        endAge: season.age,
        startYear: season.year,
        endYear: season.year,
        seasonsCount: 1,
        goals: season.goals,
        assists: season.assists,
        matches: season.matches,
        trophies: [...season.trophies],
        individualAwards: [...season.individualAwards],
        shirtNumber: season.shirtNumber || defaultNum,
        ...getClubTheme(clubName),
      };
    }
  });

  if (currentSpell) {
    spells.push(currentSpell);
  }

  return spells;
};

export default function HallOfFameScreen({
  hallOfFame,
  onBack,
  onDeletePlayer,
  onImportPlayer,
}: Props) {
  const [selectedPlayer, setSelectedPlayer] = useState<CustomPlayer | null>(
    null,
  );

  const getPlayerJerseyNumber = (player: CustomPlayer | null): number => {
    if (!player) return 10;
    if (!player.careerSeasons || player.careerSeasons.length === 0)
      return getJerseyNumber(player.position);

    // Find highest frequency shirt number, fallback to last known
    const numCounts: Record<number, number> = {};
    let lastNum: number | undefined;

    player.careerSeasons.forEach((s) => {
      if (s.shirtNumber) {
        numCounts[s.shirtNumber] = (numCounts[s.shirtNumber] || 0) + 1;
        lastNum = s.shirtNumber;
      }
    });

    if (Object.keys(numCounts).length === 0)
      return getJerseyNumber(player.position);

    let bestNum = lastNum!;
    let maxCount = 0;
    Object.entries(numCounts).forEach(([numStr, count]) => {
      if (count > maxCount) {
        maxCount = count;
        bestNum = parseInt(numStr, 10);
      }
    });

    return bestNum;
  };

  const getDeterministicNationStats = (player: CustomPlayer) => {
    const cs = player.careerStats as any;
    const hasRecordedIntl =
      (typeof cs?.nationalMatches === "number" && cs.nationalMatches > 0) ||
      (typeof cs?.nationalGoals === "number" && cs.nationalGoals > 0) ||
      (typeof cs?.nationalAssists === "number" && cs.nationalAssists > 0);
    if (hasRecordedIntl) {
      return {
        matches: cs.nationalMatches || 0,
        goals: cs.nationalGoals || 0,
        assists: cs.nationalAssists || 0,
      };
    }

    const getSeed = (offset: number): number => {
      let hash = 0;
      const combined =
        player.name + (player.nation || "UnknownCountry") + offset.toString();
      for (let i = 0; i < combined.length; i++) {
        hash = combined.charCodeAt(i) + ((hash << 5) - hash);
      }
      return Math.abs(hash % 1000) / 1000;
    };

    const seedMatches = getSeed(11);
    const seedGoals = getSeed(22);
    const seedAssists = getSeed(33);

    const matchRatio = 0.11 + seedMatches * 0.04;
    const matches = Math.max(
      15,
      Math.min(
        195,
        Math.floor((player.careerStats?.totalMatches || 300) * matchRatio),
      ),
    );

    let goals = 0;
    let assists = 0;
    const pos = player.position || "ST";

    const playerGoals = player.careerStats?.totalGoals || 0;
    const playerAssists = player.careerStats?.totalAssists || 0;

    if (["ST", "CF"].includes(pos)) {
      const goalRatio = 0.38 + seedGoals * 0.22;
      goals = Math.min(
        playerGoals,
        Math.min(139, Math.floor(matches * goalRatio)),
      );

      const assistRatio = 0.06 + seedAssists * 0.08;
      assists = Math.min(
        playerAssists,
        Math.min(45, Math.floor(matches * assistRatio)),
      );
    } else if (["RW", "LW"].includes(pos)) {
      const goalRatio = 0.22 + seedGoals * 0.23;
      goals = Math.min(
        playerGoals,
        Math.min(115, Math.floor(matches * goalRatio)),
      );

      const assistRatio = 0.12 + seedAssists * 0.14;
      assists = Math.min(
        playerAssists,
        Math.min(55, Math.floor(matches * assistRatio)),
      );
    } else if (["AM", "CAM", "LM", "RM"].includes(pos)) {
      const goalRatio = 0.12 + seedGoals * 0.18;
      goals = Math.min(
        playerGoals,
        Math.min(65, Math.floor(matches * goalRatio)),
      );

      const assistRatio = 0.14 + seedAssists * 0.16;
      assists = Math.min(
        playerAssists,
        Math.min(60, Math.floor(matches * assistRatio)),
      );
    } else if (["CM"].includes(pos)) {
      const goalRatio = 0.05 + seedGoals * 0.1;
      goals = Math.min(
        playerGoals,
        Math.min(35, Math.floor(matches * goalRatio)),
      );

      const assistRatio = 0.1 + seedAssists * 0.14;
      assists = Math.min(
        playerAssists,
        Math.min(50, Math.floor(matches * assistRatio)),
      );
    } else if (["CDM", "DM"].includes(pos)) {
      const goalRatio = 0.02 + seedGoals * 0.05;
      goals = Math.min(
        playerGoals,
        Math.min(15, Math.floor(matches * goalRatio)),
      );

      const assistRatio = 0.03 + seedAssists * 0.07;
      assists = Math.min(
        playerAssists,
        Math.min(25, Math.floor(matches * assistRatio)),
      );
    } else if (["CB", "LB", "RB", "LWB", "RWB"].includes(pos)) {
      const goalRatio = 0.02 + seedGoals * 0.04;
      goals = Math.min(
        playerGoals,
        Math.min(15, Math.floor(matches * goalRatio)),
      );

      const assistRatio = 0.03 + seedAssists * 0.07;
      assists = Math.min(
        playerAssists,
        Math.min(25, Math.floor(matches * assistRatio)),
      );
    } else {
      goals = 0;
      assists = seedAssists < 0.1 ? 1 : 0;
    }

    if (goals > playerGoals) goals = playerGoals;
    if (assists > playerAssists) assists = playerAssists;

    return { goals, assists, matches };
  };

  const [activeTab, setActiveTab] = useState<TabType>("shirts");

  useEffect(() => {
    scrollAppTo(0, 0);
  }, [activeTab]);
  const [show3DMuseumPlayer, setShow3DMuseumPlayer] = useState<CustomPlayer | null>(null);
  const [selectedMuseumTrophy, setSelectedMuseumTrophy] = useState<
    string | null
  >(null);
  const [inspectSpellShirt, setInspectSpellShirt] = useState<ShirtSpell | null>(
    null,
  );
  const [playerToDelete, setPlayerToDelete] = useState<CustomPlayer | null>(
    null,
  );
  const [selectedStatCat, setSelectedStatCat] = useState<
    "goals" | "assists" | "intlGoals" | "trophies" | "bdor"
  >("goals");
  const [importFeedback, setImportFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [showCompareModal, setShowCompareModal] = useState(false);
  const [compareIdxA, setCompareIdxA] = useState(0);
  const [compareIdxB, setCompareIdxB] = useState(1);

  // Default sorting of legacies
  const sortedHallOfFame = [...hallOfFame].sort(
    (a, b) => b.goatScore - a.goatScore,
  );

  // Pool of comparable legends (user Hall of Fame + GOAT Benchmark when >= 1 user legend exists)
  const comparableLegends: CustomPlayer[] =
    sortedHallOfFame.length >= 2
      ? sortedHallOfFame
      : sortedHallOfFame.length === 1
        ? [sortedHallOfFame[0], GOAT_EXAMPLE_PLAYER]
        : [];

  useEffect(() => {
    if (!showCompareModal && !playerToDelete && !inspectSpellShirt) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (playerToDelete) setPlayerToDelete(null);
        else if (inspectSpellShirt) setInspectSpellShirt(null);
        else if (showCompareModal) setShowCompareModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showCompareModal, playerToDelete, inspectSpellShirt]);

  const getMuseumTabs = (player: CustomPlayer | null) => {
    if (!player) return [];
    return [
      ...(player.whatIfBaselineStats
        ? [
            {
              id: "timestream" as TabType,
              label: "Timestream Analysis",
              icon: "🧭",
              desc: "Reality vs simulated changes",
              activeStyle:
                "bg-amber-500/10 border-[var(--border-color)] text-amber-600 font-bold",
            },
          ]
        : []),
      {
        id: "summary" as TabType,
        label: "Career Synopsis",
        icon: "chart",
        desc: "Season-by-season path summary",
        activeStyle:
          "bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400 font-bold",
      },
      {
        id: "shirts" as TabType,
        label: "Shirts Cabinet",
        icon: "shield",
        desc: "Clubs, eras & numbers",
        activeStyle:
          "bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400 font-bold",
      },
      {
        id: "memorabilia" as TabType,
        label: "Memorabilia Case",
        icon: "award",
        desc: "Signed items & contracts",
        activeStyle:
          "bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400 font-bold",
      },
      {
        id: "inbox" as TabType,
        label: "Career Inbox",
        icon: "document",
        desc: "Emails & news archive",
        activeStyle:
          "bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400 font-bold",
      },
      {
        id: "trophies" as TabType,
        label: "Trophies & Honors",
        icon: "trophy",
        desc: "Interactive silverware & awards",
        activeStyle:
          "bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400 font-bold",
      },
      {
        id: "records" as TabType,
        label: "Hall of Records",
        icon: "book",
        desc: "Broken records & historic feats",
        activeStyle:
          "bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400 font-bold",
      },
      {
        id: "social" as TabType,
        label: "Social & Debate",
        icon: "globe",
        desc: "Pundits debate & fan responses",
        activeStyle:
          "bg-purple-500/10 border-purple-500/40 text-purple-600 dark:text-purple-400 font-bold",
      },
      {
        id: "matches" as TabType,
        label: "Signature Matches",
        icon: "flame",
        desc: "Top performances & stats",
        activeStyle:
          "bg-rose-500/10 border-rose-500/40 text-rose-600 dark:text-rose-400 font-bold",
      },
      {
        id: "magazines" as TabType,
        label: "Magazine Cover",
        icon: "newspaper",
        desc: "Official vintage news coverage",
        activeStyle:
          "bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-bold",
      },
      {
        id: "cards" as TabType,
        label: "Card Collection",
        icon: "layers",
        desc: "Collectible timeline cards",
        activeStyle:
          "bg-cyan-500/12 border-cyan-500/40 text-cyan-600 dark:text-cyan-400 font-bold",
      },
      {
        id: "wiki" as TabType,
        label: "Wikipedia Entry",
        icon: "🌐",
        desc: "Historical biographical records",
        activeStyle:
          "bg-amber-500/10 border-[var(--border-color)] text-amber-600 font-bold shadow-[0_0_15px_rgba(245,158,11,0.15)]",
      },
      {
        id: "headlines" as TabType,
        label: "Press Archives",
        icon: "🗞️",
        desc: "Breaking news & headlines",
        activeStyle:
          "bg-amber-500/10 border-[var(--border-color)] text-amber-600 font-bold shadow-[0_0_15px_rgba(245,158,11,0.15)]",
      },
    ];
  };

  const handleExportPlayer = (playerToExport: CustomPlayer) => {
    const dataStr = JSON.stringify(playerToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `career_${playerToExport.name.replace(/\s+/g, "_").toLowerCase()}_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content) as CustomPlayer;
        if (
          parsed &&
          typeof parsed.name === "string" &&
          typeof parsed.goatScore === "number" &&
          onImportPlayer
        ) {
          onImportPlayer(parsed);
          setImportFeedback({
            type: "success",
            message: `Successfully imported career for ${parsed.name}.`,
          });
        } else {
          setImportFeedback({
            type: "error",
            message: "Invalid career file format.",
          });
        }
      } catch (error) {
        setImportFeedback({
          type: "error",
          message: "Failed to read or parse the career JSON file.",
        });
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  const handlePlayerClick = (p: CustomPlayer) => {
    setSelectedPlayer(p);
    setActiveTab("shirts");
    setSelectedMuseumTrophy(null);
    setInspectSpellShirt(null);
  };

  const clearExhibition = () => {
    setSelectedPlayer(null);
  };

  const getGoatTierLabel = (score: number) => {
    if (score > 14000) return "The Undisputed GOAT";
    if (score > 10000) return "Mount Rushmore Legend";
    if (score > 7500) return "All-Time Great";
    if (score > 5000) return "Legendary Elite";
    if (score > 2500) return "World Class Stalwart";
    return "Cult Hero Icon";
  };

  // SVG Shirt Component
  const renderSvgShirt = (
    spellClub: string,
    theme: {
      bgColor: string;
      stripeColor?: string;
      textColor: string;
      pattern: string;
    },
    number: number,
    sizeClass = "w-24 h-24 sm:w-28 sm:h-28",
  ) => {
    return (
      <svg
        viewBox="0 0 120 120"
        className={`${sizeClass} drop-shadow-[0_10px_15px_rgba(0,0,0,0.6)] select-none filter transition-transform`}
      >
        <defs>
          <pattern
            id={`stripes-${spellClub}-${hashCode(spellClub)}`}
            width="20"
            height="120"
            patternUnits="userSpaceOnUse"
          >
            <rect width="10" height="120" fill={theme.bgColor} />
            <rect
              x="10"
              width="10"
              height="120"
              fill={theme.stripeColor || theme.textColor}
            />
          </pattern>
        </defs>

        {/* Metal Coat Hanger */}
        <path
          d="M48,18 C48,11 72,11 72,18"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2.5"
        />
        <path
          d="M60,11 C55,7 65,3 60,0.5"
          fill="none"
          stroke="#64748b"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Shirt body */}
        <path
          d="M30,30 L15,40 L25,55 L35,50 L35,105 L85,105 L85,50 L95,55 L105,40 L90,30 C90,30 80,35 60,35 C40,35 30,30 30,30 Z"
          fill={
            theme.pattern === "stripes"
              ? `url(#stripes-${spellClub}-${hashCode(spellClub)})`
              : theme.bgColor
          }
          stroke={theme.stripeColor || "rgba(255,255,255,0.15)"}
          strokeWidth="1.5"
        />

        {/* sleeves overlay */}
        {theme.pattern === "sleeves" && (
          <>
            <path
              d="M30,30 L15,40 L25,55 L35,50 Z"
              fill={theme.stripeColor || "#ffffff"}
            />
            <path
              d="M85,50 L95,55 L105,40 L90,30 Z"
              fill={theme.stripeColor || "#ffffff"}
            />
          </>
        )}

        {/* Collar design */}
        <path d="M50,30 C50,37 70,37 70,30 L60,35 Z" fill="#0f172a" />

        {/* Number print */}
        <text
          x="60"
          y="76"
          textAnchor="middle"
          fill={theme.textColor}
          className="font-mono"
          fontSize="24"
          fontWeight="900"
          letterSpacing="-1"
          style={{ textShadow: "1px 1px 2px rgba(0,0,0,0.4)" }}
        >
          {number}
        </text>

        {/* Sponsor/Logo badge */}
        <circle
          cx="60"
          cy="46"
          r="3.5"
          fill={theme.stripeColor || "#fbbf24"}
          opacity="0.8"
        />
      </svg>
    );
  };

  function hashCode(str: string) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
  }

  return (
    <div className="w-full min-h-[100dvh] flex flex-col p-3 md:p-6 relative pb-20">
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-40"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-30"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgoJPHJlY3Qgd2lkdGg9IjQiIGhlaWdodD0iNCIgZmlsbD0iI2ZmZiIgZmlsbC1vcGFjaXR5PSIwLjA1Ii8+Cjwvc3ZnPg==')] opacity-10"></div>
      </div>

      {/* Inline Import Status Banner */}
      <AnimatePresence>
        {importFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`mb-4 px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-xs font-bold ${
              importFeedback.type === "success"
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300"
            }`}
          >
            <span>{importFeedback.message}</span>
            <button
              type="button"
              onClick={() => setImportFeedback(null)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Header based on perspective */}
      {!selectedPlayer ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 mb-6 sm:mb-10">
          <div className="flex items-start sm:items-center gap-3 sm:gap-6">
            <button
              type="button"
              onClick={onBack}
              className="group flex items-center gap-2 sm:gap-3 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all duration-300 px-3.5 sm:px-5 py-2.5 min-h-[44px] rounded-2xl paper-darker border border-[var(--border-color)] shadow-sm shrink-0"
            >
              <div className="paper-darker group-hover:bg-indigo-500/20 p-1.5 rounded-lg transition-colors">
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300" />
              </div>
              <span className="font-bold text-sm tracking-wide hidden sm:block">
                Lobby
              </span>
            </button>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black font-display text-[var(--text-primary)] uppercase tracking-tighter flex items-center gap-2.5">
                <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-amber-600 dark:text-amber-400 shrink-0" />{" "}
                <span className="truncate">World Football Museum</span>
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1.5 font-medium tracking-wide">
                Enter the custom-gilded wings preserving the legends of your generated careers.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {comparableLegends.length >= 2 && (
              <button
                onClick={() => {
                  setCompareIdxA(0);
                  setCompareIdxB(1);
                  setShowCompareModal(true);
                }}
                className="paper-darker hover:bg-[var(--bg-tertiary)] text-amber-700 dark:text-amber-400 border border-amber-500/40 font-black px-4 py-2.5 min-h-[44px] rounded-xl flex items-center gap-2 transition-all shadow-lg text-xs sm:text-sm cursor-pointer"
              >
                <ArrowRightLeft className="w-4 h-4" /> Compare Legends
              </button>
            )}
            <button
              onClick={() => setShow3DMuseumPlayer(GOAT_EXAMPLE_PLAYER)}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black px-4 py-2.5 min-h-[44px] rounded-xl flex items-center gap-2 transition-all shadow-lg text-xs sm:text-sm border border-amber-300 cursor-pointer"
            >
              <Trophy className="w-4 h-4" /> Preview GOAT Museum
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="paper-darker hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-color)] font-bold px-4 py-2.5 min-h-[44px] rounded-xl flex items-center gap-2 transition-all shadow-lg text-xs sm:text-sm"
            >
              <Upload className="w-4 h-4" /> Import Career
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportFile}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-color)] pb-5 mb-6">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={clearExhibition}
              className="px-3.5 py-2.5 min-h-[44px] paper-darker border border-[var(--border-color)] hover:bg-[var(--bg-tertiary)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all flex items-center gap-1.5 font-black text-xs uppercase tracking-wider shadow-inner"
            >
              <ChevronLeft className="w-4 h-4" /> Back to Lobby
            </button>
            <button
              type="button"
              onClick={() => setShow3DMuseumPlayer(selectedPlayer)}
              className="px-3.5 py-2.5 min-h-[44px] bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-lg border border-amber-300 cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5" /> Explore 3D Museum
            </button>
            <button
              type="button"
              onClick={() => handleExportPlayer(selectedPlayer)}
              className="px-3.5 py-2.5 min-h-[44px] paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl text-emerald-700 dark:text-emerald-400 transition-all flex items-center gap-1.5 font-black text-xs uppercase tracking-wider shadow-inner"
              title="Export Career"
            >
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <button
              type="button"
              onClick={() => setPlayerToDelete(selectedPlayer)}
              className="px-3.5 py-2.5 min-h-[44px] paper-darker hover:bg-rose-500/10 border border-[var(--border-color)] rounded-xl text-rose-700 dark:text-rose-400 transition-all flex items-center gap-1.5 font-black text-xs uppercase tracking-wider shadow-inner"
              title="Dismantle Exhibition"
            >
              <Trash2 className="w-3.5 h-3.5" /> Dismantle
            </button>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] sm:text-xs uppercase font-mono tracking-widest text-amber-700 dark:text-amber-400 font-bold">
                Museum Wing #{hashCode(selectedPlayer.name) % 100}
              </span>
              <h1 className="text-sm sm:text-xl font-black text-[var(--text-primary)] uppercase tracking-tight font-display line-clamp-1">
                {selectedPlayer.name} Exhibition
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-[var(--border-color)] px-3 py-1.5 rounded-full text-xs font-mono font-black shadow-md uppercase">
              GOAT Score: {selectedPlayer.goatScore.toLocaleString()}
            </span>
            <span className="hidden leading-none xs:block bg-yellow-500 text-slate-950 px-3 py-1.5 font-bold text-[10px] rounded-full uppercase tracking-wider font-mono">
              Class of{" "}
              {selectedPlayer.careerSeasons?.length
                ? selectedPlayer.careerSeasons[
                    selectedPlayer.careerSeasons.length - 1
                  ].year
                : new Date().getFullYear()}
            </span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 paper-darker border border-[var(--border-color)] rounded-2xl sm:rounded-[2rem] p-3 sm:p-4 md:p-8 shadow-2xl overflow-y-auto custom-scrollbar flex flex-col min-h-[70vh]">
        {/* 1. LOBBY VIEW (List of player exhibition halls) */}
        {!selectedPlayer ? (
          sortedHallOfFame.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-10 sm:p-16 md:p-24 text-center h-full my-auto">
              <div className="relative mb-8">
                <Crown className="w-24 h-24 sm:w-28 sm:h-28 text-[var(--text-faint)] relative z-10" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[var(--text-faint)] uppercase tracking-widest font-display">
                No Exhibition Halls Curated
              </h2>
              <p className="text-[var(--text-faint)] mt-4 max-w-md mx-auto text-base sm:text-lg">
                Conduct choice-driven careers and retire your players. They will
                be transferred here into their dedicated premium museum exhibits
                for eternity.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {sortedHallOfFame.map((player, idx) => {
                const isTop1 = idx === 0;
                const spells = getShirtSpells(player);
                const primaryClubSymbol =
                  spells[0]?.club || "Academy Foundations";

                return (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.6,
                      ease: [0.23, 1, 0.32, 1],
                      delay: idx * 0.04,
                    }}
                    key={`${player.name}-${idx}`}
                    onClick={() => handlePlayerClick(player)}
                    className={`group relative overflow-hidden flex flex-col rounded-2xl border cursor-pointer ${isTop1 ? "paper-bg border-[var(--border-color)] shadow-[0_0_40px_rgba(245,158,11,0.08)]" : "paper-darker border-[var(--border-color)]"} p-0 transition-all hover:-translate-y-1.5 duration-300 hover:shadow-2xl`}
                  >
                    {/* Top Header graphic area */}
                    <div className="h-24 w-full relative overflow-visible paper-bg">
                      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNikiLz48L3N2Zz4=')] opacity-50 border-b border-[var(--border-color)]"></div>
                      {isTop1 && (
                        <Crown className="absolute right-14 top-4 w-12 h-12 text-amber-600 dark:text-amber-400/20 -rotate-12" />
                      )}

                      <div className="absolute -bottom-10 left-6 z-20">
                        {player.avatar ? (
                          <div
                            className={`w-20 h-20 shrink-0 flex items-center justify-center overflow-hidden paper-darker border-4 border-[var(--border-color)] rounded-full shadow-2xl`}
                          >
                            <PlayerAvatar
                              playerName={player.name}
                              avatarOpts={player.avatar}
                              size={64}
                              nationName={player.nation}
                            />
                          </div>
                        ) : (
                          <div className="w-20 h-20 shrink-0 flex items-center justify-center paper-darker border-4 border-[var(--border-color)] rounded-full shadow-xl">
                            <RealPlayerImage
                              name={player.name}
                              fallbackBg="transparent"
                              position={player.position}
                              className="w-16 h-16 object-cover filter sepia-[0.1]"
                            />
                          </div>
                        )}
                      </div>

                      {/* Delete button inside card (always accessible on mobile touchscreens) */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPlayerToDelete(player);
                        }}
                        className="absolute top-3 right-3 min-w-[36px] min-h-[36px] flex items-center justify-center paper-bg border border-[var(--border-color)] rounded-lg text-[var(--text-muted)] hover:text-rose-600 transition-all duration-200 z-30 opacity-100 md:opacity-0 md:group-hover:opacity-100"
                        title="Erase Legend from Museum"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="relative z-10 flex flex-col h-full pt-14 px-6 pb-6">
                      <div className="flex justify-between items-start mb-4 gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <div
                              className={`flex items-center justify-center px-1.5 py-0.5 rounded text-[9px] font-black font-mono tracking-wider ${isTop1 ? "bg-amber-500 text-slate-950" : "paper-darker text-[var(--text-muted)]"}`}
                            >
                              RANK #{idx + 1}
                            </div>
                            <span className="text-[9px] font-bold text-[var(--text-faint)] tracking-widest uppercase font-mono">
                              {getGoatTierLabel(player.goatScore)}
                            </span>
                          </div>

                          <h3
                            className={`text-xl sm:text-2xl font-display font-black text-[var(--text-primary)] truncate tracking-tight transition-colors flex flex-col ${isTop1 ? "group-hover:text-amber-700" : "group-hover:text-[var(--text-tertiary)]"}`}
                          >
                            <span>{player.name}</span>
                            {player.nickname && (
                              <span className="text-[10px] text-amber-600 mt-0.5 uppercase tracking-widest font-black">
                                "{player.nickname}"
                              </span>
                            )}
                          </h3>

                          <div className="flex flex-wrap items-center gap-1.5 mt-2">
                            {player.nation ? (
                              <div className="flex items-center justify-center w-4 h-4 rounded-full overflow-hidden border border-[var(--border-color)] paper-darker">
                                <img
                                  src={getNationFlagUrl(player.nation)}
                                  className="w-full h-full object-cover"
                                  alt={player.nation}
                                />
                              </div>
                            ) : null}
                            <span className="paper-darker border border-[var(--border-color)] text-[var(--text-tertiary)] px-2 py-0.5 rounded text-[9px] font-bold tracking-widest uppercase">
                              {player.position || "ST"}
                            </span>
                            <span
                              className={`${isTop1 ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 border-[var(--border-color)]" : "paper-darker text-[var(--text-muted)] border-[var(--border-color)]"} border px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase truncate max-w-[124px]`}
                            >
                              {player.archetype}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Primary Club */}
                      <div className="flex items-center gap-3 paper-darker p-3 rounded-xl border border-[var(--border-color)] mb-5">
                        <Shield className="w-5 h-5 text-[var(--text-faint)]" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[9px] font-bold text-[var(--text-faint)] uppercase tracking-widest font-mono">
                            Defining Era
                          </span>
                          <span className="text-sm font-bold text-[var(--text-tertiary)] truncate">
                            {primaryClubSymbol}
                          </span>
                        </div>
                      </div>

                      {/* Stat Highlights Panel */}
                      <div className="grid grid-cols-4 gap-2 mb-5 mt-auto">
                        <div className="paper-darker border border-[var(--border-color)] p-2.5 rounded-lg flex flex-col items-center justify-center text-center shadow-inner">
                          <span className="text-[8px] text-[var(--text-faint)] font-bold uppercase tracking-widest">
                            Mat
                          </span>
                          <span className="text-sm text-[var(--text-secondary)] font-mono font-black">
                            {player.careerStats.totalMatches}
                          </span>
                        </div>
                        <div className="paper-darker border border-[var(--border-color)] p-2.5 rounded-lg flex flex-col items-center justify-center text-center shadow-inner font-mono">
                          <span className="text-[8px] text-[var(--text-faint)] font-bold uppercase tracking-widest">
                            Gls
                          </span>
                          <span className="text-sm text-emerald-600 font-black">
                            {player.careerStats.totalGoals}
                          </span>
                        </div>
                        <div className="paper-darker border border-[var(--border-color)] p-2.5 rounded-lg flex flex-col items-center justify-center text-center shadow-inner font-mono">
                          <span className="text-[8px] text-[var(--text-faint)] font-bold uppercase tracking-widest">
                            Ast
                          </span>
                          <span className="text-sm text-sky-600 font-black">
                            {player.careerStats.totalAssists}
                          </span>
                        </div>
                        <div
                          className={`border p-2.5 rounded-lg flex flex-col items-center justify-center text-center shadow-inner font-mono ${player.careerStats.ballonDors > 0 ? "paper-darker border-[var(--border-color)]" : "paper-darker border-[var(--border-color)]"}`}
                        >
                          <span
                            className={`text-[8px] ${player.careerStats.ballonDors > 0 ? "text-amber-600 dark:text-amber-400" : "text-[var(--text-faint)]"} font-bold uppercase tracking-widest`}
                          >
                            B'dOr
                          </span>
                          <span
                            className={`text-sm font-black ${player.careerStats.ballonDors > 0 ? "text-amber-600" : "text-[var(--text-muted)]"}`}
                          >
                            {player.careerStats.ballonDors}
                          </span>
                        </div>
                      </div>

                      {/* Enter Exhibition Button */}
                      <div className="border-t border-[var(--border-color)] pt-4 flex items-center justify-between text-[var(--text-muted)] font-black uppercase text-[10px] tracking-widest group-hover:text-amber-600 transition-colors">
                        <span className="flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5 stroke-[2.5]" /> Open
                          Exhibition Hall
                        </span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )
        ) : (
          // 2. DETAILED PLAYER EXHIBITION WING
          <div className="flex-1 flex flex-col">
            {/* Legend Showcase Header Frame */}
            <div className="paper-bg border border-[var(--border-color)] rounded-[2rem] p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8 mb-8 relative overflow-hidden">

              {selectedPlayer.avatar ? (
                <div className="w-24 h-24 sm:w-32 sm:h-32 shrink-0 flex items-center justify-center overflow-hidden paper-darker border-4 border-[var(--border-color)] shadow-2xl rounded-2xl p-0 relative transform rotate-1">
                  <PlayerAvatar
                    playerName={selectedPlayer.name}
                    avatarOpts={selectedPlayer.avatar}
                    size={110}
                    nationName={selectedPlayer.nation}
                    className="w-[120%] h-[120%] object-cover object-top translate-y-1"
                  />
                </div>
              ) : (
                <RealPlayerImage
                  name={selectedPlayer.name}
                  fallbackBg="transparent"
                  position={selectedPlayer.position}
                  className="w-24 h-24 sm:w-32 sm:h-32 object-cover shrink-0 drop-shadow-2xl border-4 border-[var(--border-color)] shadow-2xl rounded-2xl paper-darker p-0 transform -rotate-1 filter sepia-[0.1]"
                />
              )}

              <div className="flex-1 text-center md:text-left z-10">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                  <span className="bg-amber-500 text-slate-950 font-black px-3 py-1.5 text-[10px] rounded uppercase tracking-widest font-mono shadow-lg shadow-amber-500/20">
                    {getGoatTierLabel(selectedPlayer.goatScore)}
                  </span>
                  <span className="paper-darker text-[var(--text-tertiary)] border border-[var(--border-color)] px-3 py-1.5 text-[10px] font-black rounded uppercase tracking-widest">
                    {selectedPlayer.archetype}
                  </span>
                  <span className="paper-darker text-[var(--text-muted)] border border-[var(--border-color)] px-3 py-1.5 text-[10px] font-black rounded uppercase tracking-widest font-mono">
                    Jersey #{getPlayerJerseyNumber(selectedPlayer)}
                  </span>
                </div>
                <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-[var(--text-primary)] font-display uppercase tracking-tight leading-none mb-2 drop-shadow-lg flex flex-col">
                  <span>{selectedPlayer.name}</span>
                  {selectedPlayer.nickname && (
                    <span className="text-xl sm:text-2xl text-amber-600 mt-2 uppercase tracking-widest font-black">
                      "{selectedPlayer.nickname}"
                    </span>
                  )}
                </h2>
                <p className="text-[var(--text-muted)] text-sm md:text-base leading-relaxed max-w-2xl font-sans paper-darker p-3 rounded-lg border border-[var(--border-color)] mb-3">
                  {selectedPlayer.storyline?.description ||
                    `${selectedPlayer.name} is a footballing masterpiece, executing a Choice journey of ${selectedPlayer.careerSeasons?.length || 0} seasons, retiring with a legacy valuation of ${selectedPlayer.goatScore.toLocaleString()} ranking points.`}
                </p>
                {selectedPlayer.postRetirementDestiny && (
                  <div className="max-w-2xl p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 mb-3 text-left">
                    <div className="flex items-center gap-2 text-[10px] font-mono font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">
                      <Crown className="w-3.5 h-3.5 shrink-0" />
                      <span>Life After Football • {selectedPlayer.postRetirementDestiny.title}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {selectedPlayer.postRetirementDestiny.summary}
                    </p>
                  </div>
                )}
              </div>

              {/* High level counters */}
              <div className="flex gap-5 border-t md:border-t-0 md:border-l border-[var(--border-color)] pt-4 md:pt-0 md:pl-8 shrink-0 w-full md:w-auto self-stretch items-center justify-center paper-darker rounded-2xl md:rounded-none md:rounded-r-[2rem] p-4">
                <div className="text-center">
                  <span className="block text-[9px] text-[var(--text-faint)] uppercase tracking-widest font-bold font-mono mb-1">
                    GOALS
                  </span>
                  <span className="block text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-400 font-mono leading-none drop-shadow-md">
                    {selectedPlayer.careerStats.totalGoals}
                  </span>
                </div>
                <div className="w-[1px] h-10 bg-[var(--border-color)]"></div>
                <div className="text-center">
                  <span className="block text-[9px] text-[var(--text-faint)] uppercase tracking-widest font-bold font-mono mb-1">
                    WORLD CUPS
                  </span>
                  <span className="block text-2xl font-black text-amber-700 dark:text-amber-400 font-mono leading-none">
                    {selectedPlayer.careerStats.worldCups}
                  </span>
                </div>
                <div className="w-[1px] h-6 bg-[var(--border-color)]"></div>
                <div className="text-center">
                  <span className="block text-[8px] text-[var(--text-faint)] uppercase tracking-widest font-bold font-mono">
                    B'DORS
                  </span>
                  <span className="block text-2xl font-black text-amber-700 dark:text-amber-400 font-mono leading-none">
                    {selectedPlayer.careerStats.ballonDors}
                  </span>
                </div>
              </div>
            </div>

            {/* Exhibition Gallery Split Layout */}
            <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 items-start w-full">
              {/* Horizontal Carousel Cabinets Navigation - Visible on SM/MD screens only */}
              <div
                onWheel={(e) => {
                  if (e.deltaY !== 0) {
                    e.currentTarget.scrollLeft += e.deltaY * 1.2;
                  }
                }}
                className="lg:hidden flex overflow-x-auto scrollbar-none whitespace-nowrap gap-2 border-b border-[var(--border-color)] pb-2.5 mb-4 min-w-0 w-full select-none"
              >
                {getMuseumTabs(selectedPlayer).map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center shrink-0 break-keep gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl font-black text-[10px] sm:text-xs uppercase tracking-widest border transition-all ${
                        isActive
                          ? tab.id === "timestream"
                            ? "paper-bg text-[var(--text-primary)] border-[var(--text-primary)] shadow-md"
                            : tab.id === "social"
                              ? "bg-purple-600 text-white border-purple-500 shadow-md"
                              : tab.id === "matches"
                                ? "bg-rose-600 text-white border-rose-500 shadow-md"
                                : tab.id === "magazines"
                                  ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md"
                                  : tab.id === "cards"
                                    ? "bg-cyan-500 text-slate-950 border-cyan-400 shadow-md"
                                    : "bg-amber-500 text-slate-950 border-amber-400 shadow-md"
                          : "paper-darker text-[var(--text-muted)] hover:text-[var(--text-primary)] border-[var(--border-color)]"
                      }`}
                    >
                      <SemanticIcon icon={tab.icon} className="w-3.5 h-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Left Sidebar Navigation - Visible on desktop (LG+ screens) */}
              <div className="hidden lg:flex w-72 shrink-0 flex-col gap-2 paper-bg border border-[var(--border-color)] p-4 rounded-xl sticky top-14 shadow-xs">
                <div className="px-2.5 pb-3 border-b border-[var(--border-color)] mb-1">
                  <div className="text-[10px] text-amber-600 dark:text-amber-400 font-bold uppercase tracking-widest">
                    Museum Archives
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1 font-sans">
                    Browse the records of this Legend
                  </div>
                </div>
                <div className="flex flex-col gap-1 overflow-y-auto max-h-[70vh] pr-1 custom-scrollbar">
                  {getMuseumTabs(selectedPlayer).map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`group text-left p-2.5 rounded-xl border flex items-start gap-3 transition-all duration-150 cursor-pointer ${
                          isActive
                            ? tab.activeStyle
                            : "paper-darker hover:bg-[var(--bg-tertiary)] border-transparent hover:border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                        }`}
                      >
                        <SemanticIcon icon={tab.icon} className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0 leading-tight">
                          <div
                            className={`text-xs uppercase tracking-wider font-bold truncate ${isActive ? "text-inherit" : "font-sans text-[var(--text-tertiary)]"}`}
                          >
                            {tab.label}
                          </div>
                          <div
                            className={`text-[10px] mt-0.5 truncate font-sans ${isActive ? "text-inherit opacity-85" : "text-[var(--text-faint)] group-hover:text-[var(--text-muted)]"}`}
                          >
                            {tab.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CABINET CONTENTS */}
              <div className="flex-1 min-w-0 w-full flex flex-col justify-start">
                {/* CABINET 📊: CAREER SUMMARY PATH */}
                {activeTab === "summary" && (
                  <div className="w-full flex flex-col items-center animate-fadeIn paper-darker rounded-[2rem] border border-[var(--border-color)] p-2 sm:p-4">
                    <CareerScreen
                      player={selectedPlayer}
                      hideHeader={true}
                      isTimeTravel={
                        selectedPlayer.eraSettings?.visualEffects
                          ?.vintageColors || false
                      }
                      isSaved={true}
                    />
                  </div>
                )}

                {/* CABINET 🗺️: TIMESTREAM COMPARISON PANEL */}
                {activeTab === "timestream" &&
                  selectedPlayer.whatIfBaselineStats && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className=" paper-bg  to-transparent border border-[var(--border-color)] rounded-[2rem] p-6 mb-8 text-left relative overflow-hidden">
                        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 text-amber-600 dark:text-amber-400/10 font-bold text-9xl pointer-events-none select-none">
                          🗺️
                        </div>
                        <h3 className="text-xl sm:text-2xl font-black text-amber-700 dark:text-amber-400 uppercase tracking-tight font-display mb-1">
                          Timestream Convergence Report
                        </h3>
                        <p className="text-[var(--text-secondary)] text-xs sm:text-sm max-w-3xl leading-relaxed">
                          You are analyzing an alternate branch of history!
                          Click through the metrics below to observe how this
                          legend's choices, injuries, transfers, and
                          achievements diverged from the baseline real-world
                          dimension.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Side-by-Side Alternate Timeline Stats Vs Baseline */}
                        <div className="paper-darker border border-[var(--border-color)] rounded-[2rem] p-6">
                          <h4 className="text-sm font-black text-[var(--text-primary)] uppercase tracking-wider mb-4 pb-2 border-b border-[var(--border-color)] flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                            Alternate Timeline Stats (This Run)
                          </h4>
                          <div className="space-y-3 font-mono">
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-muted)]">
                                Total Career Matches
                              </span>
                              <span className="text-sm font-black text-[var(--text-secondary)]">
                                {selectedPlayer.careerStats.totalMatches}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-emerald-600 font-bold">
                                Total Goals Scored
                              </span>
                              <span className="text-lg font-black text-emerald-600">
                                {selectedPlayer.careerStats.totalGoals}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-muted)]">
                                Assists Provided
                              </span>
                              <span className="text-sm font-black text-[var(--text-secondary)]">
                                {selectedPlayer.careerStats.totalAssists}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-amber-600 font-bold">
                                Ballon d'Or Trophies
                              </span>
                              <span className="text-md font-black text-amber-600">
                                {selectedPlayer.careerStats.ballonDors}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-muted)]">
                                Champions League Titles
                              </span>
                              <span className="text-sm font-black text-[var(--text-primary)]">
                                {selectedPlayer.careerStats.championsLeagues}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-muted)]">
                                World Cup Trophies
                              </span>
                              <span className="text-sm font-black text-[var(--text-primary)]">
                                {selectedPlayer.careerStats.worldCups}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-muted)]">
                                League Champions Cups
                              </span>
                              <span className="text-sm font-black text-[var(--text-primary)]">
                                {selectedPlayer.careerStats.leagueTitles}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-indigo-600 font-bold">
                                Legendary Seasons
                              </span>
                              <span className="text-sm font-black text-indigo-600">
                                {selectedPlayer.careerStats.legendarySeasons ||
                                  0}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="paper-darker border border-[var(--border-color)] rounded-[2rem] p-6 relative opacity-85">
                          <h4 className="text-sm font-black text-[var(--text-muted)] uppercase tracking-wider mb-4 pb-2 border-b border-[var(--border-color)] flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
                            Historical Baseline Real-World Dimension
                          </h4>
                          <div className="space-y-3 font-mono">
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-faint)]">
                                Traditional Peer Matches
                              </span>
                              <span className="text-sm font-bold text-[var(--text-muted)]">
                                {selectedPlayer.whatIfBaselineStats
                                  .totalMatches || "N/A"}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-faint)]">
                                Traditional Goals Record
                              </span>
                              <span className="text-sm font-bold text-[var(--text-muted)]">
                                {selectedPlayer.whatIfBaselineStats.totalGoals}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-faint)]">
                                Traditional Assists Career
                              </span>
                              <span className="text-sm font-bold text-[var(--text-muted)]">
                                {
                                  selectedPlayer.whatIfBaselineStats
                                    .totalAssists
                                }
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-faint)]">
                                Ballon d'Or Record
                              </span>
                              <span className="text-sm font-bold text-[var(--text-muted)]">
                                {selectedPlayer.whatIfBaselineStats.ballonDors}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-faint)]">
                                Champions League Record
                              </span>
                              <span className="text-sm font-bold text-[var(--text-muted)]">
                                {
                                  selectedPlayer.whatIfBaselineStats
                                    .championsLeagues
                                }
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-faint)]">
                                World Cup Record
                              </span>
                              <span className="text-sm font-bold text-[var(--text-muted)]">
                                {selectedPlayer.whatIfBaselineStats.worldCups}
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-faint)]">
                                National League Titles
                              </span>
                              <span className="text-sm font-bold text-[var(--text-muted)]">
                                {
                                  selectedPlayer.whatIfBaselineStats
                                    .leagueTitles
                                }
                              </span>
                            </div>
                            <div className="flex justify-between items-center paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-faint)]">
                                Legendary Seasons
                              </span>
                              <span className="text-sm font-bold text-[var(--text-muted)]">
                                {selectedPlayer.whatIfBaselineStats
                                  .legendarySeasons || "N/A"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Summary timestream convergence rating */}
                      <div className="p-5 rounded-2xl border border-[var(--border-color)] paper-darker text-left">
                        <h4 className="text-xs font-black uppercase text-indigo-600 tracking-widest mb-2">
                          Timestream Divergence Index
                        </h4>
                        {(() => {
                          const runGoals =
                            selectedPlayer.careerStats.totalGoals;
                          const realGoals =
                            selectedPlayer.whatIfBaselineStats?.totalGoals || 0;
                          const diff = runGoals - realGoals;

                          if (diff > 150) {
                            return (
                              <p className="text-sm text-[var(--text-tertiary)] leading-relaxed font-sans">
                                📈{" "}
                                <strong className="text-emerald-600">
                                  MASSIVE DIVERGENCE:
                                </strong>{" "}
                                In this alternate timeline,{" "}
                                {selectedPlayer.name} massively outperformed
                                real-world history, accumulating{" "}
                                <span className="text-[var(--text-primary)] font-bold font-mono">
                                  +{diff}
                                </span>{" "}
                                more goals and triggering a wildly superior
                                legacy timeline!
                              </p>
                            );
                          } else if (diff > 30) {
                            return (
                              <p className="text-sm text-[var(--text-tertiary)] leading-relaxed font-sans">
                                📈{" "}
                                <strong className="text-emerald-600">
                                  SUPERIOR TIMELINE:
                                </strong>{" "}
                                {selectedPlayer.name} successfully pushed past
                                the limits of real history, reaching new peaks
                                with{" "}
                                <span className="text-[var(--text-primary)] font-bold font-mono">
                                  +{diff}
                                </span>{" "}
                                extra goals!
                              </p>
                            );
                          } else if (diff < -50) {
                            return (
                              <p className="text-sm text-[var(--text-tertiary)] leading-relaxed font-sans">
                                📉{" "}
                                <strong className="text-rose-600">
                                  TIMESTREAM CONVERGENCE GAP:
                                </strong>{" "}
                                Severe challenges or team disruptions in this
                                run resulted in{" "}
                                <span className="text-rose-600 font-bold font-mono">
                                  {diff}
                                </span>{" "}
                                fewer career goals than real history. Real-world
                                history held strong!
                              </p>
                            );
                          } else {
                            return (
                              <p className="text-sm text-[var(--text-tertiary)] leading-relaxed font-sans">
                                ⚖️{" "}
                                <strong className="text-indigo-700">
                                  HISTORIC CONVERGENCE:
                                </strong>{" "}
                                This alternate path closely mirrored real-world
                                statistics, confirming that history found a
                                natural center despite the alternate events.
                              </p>
                            );
                          }
                        })()}
                      </div>

                      {/* Full Wikipedia Verified Real Life vs What If Comparison */}
                      <div className="mt-6">
                        <RealVsWhatIfComparison player={selectedPlayer} scenarioName={selectedPlayer.whatIfTitle} />
                      </div>
                    </motion.div>
                  )}

                {/* CABINET A: SHIRTS PANEL */}
                {activeTab === "shirts" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    <div className="text-center max-w-md mx-auto mb-8">
                      <h3 className="text-2xl font-black text-[var(--text-primary)] uppercase tracking-tight font-display">
                        Jersey Timeline Exhibition
                      </h3>
                      <p className="text-[var(--text-faint)] text-xs mt-1">
                        Explore chronological club spells and national team
                        jerseys worn throughout this iconic superstar's
                        trajectory.
                      </p>
                    </div>

                    {/* Shirt Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 justify-center">
                      {/* National Team Special Shirt */}
                      {selectedPlayer.nation && (
                        <div
                          onClick={() => {
                            const text = selectedPlayer.nation;
                            const theme = getNationTheme(text);
                            const natStats =
                              getDeterministicNationStats(selectedPlayer);
                            setInspectSpellShirt({
                              club: `${selectedPlayer.nation} National Team`,
                              league: "World Football / International Match",
                              startAge:
                                selectedPlayer.careerSeasons?.[0]?.age || 17,
                              endAge:
                                selectedPlayer.careerSeasons?.[
                                  selectedPlayer.careerSeasons.length - 1
                                ]?.age || 38,
                              startYear:
                                selectedPlayer.careerSeasons?.[0]?.year || 2024,
                              endYear:
                                selectedPlayer.careerSeasons?.[
                                  selectedPlayer.careerSeasons.length - 1
                                ]?.year || 2045,
                              seasonsCount:
                                selectedPlayer.careerSeasons?.length || 0,
                              goals: natStats.goals,
                              assists: natStats.assists,
                              matches: natStats.matches,
                              trophies:
                                selectedPlayer.careerSeasons
                                  ?.flatMap((s) => s.trophies)
                                  .filter(
                                    (t) =>
                                      t.includes("World Cup") ||
                                      t.includes("international") ||
                                      t.includes("Euros") ||
                                      t.includes("Copa"),
                                  ) || [],
                              individualAwards: [],
                              bgColor: theme.bgColor,
                              textColor: theme.textColor,
                              stripeColor: theme.stripeColor,
                              pattern: theme.pattern,
                              shirtNumber:
                                getPlayerJerseyNumber(selectedPlayer),
                            });
                          }}
                          className="group paper-darker hover:paper-darker border border-[var(--border-color)] hover:border-[var(--border-color)] rounded-[2rem] p-6 flex flex-col items-center justify-between text-center relative pointer duration-300 transform hover:-translate-y-1 shadow-md cursor-pointer"
                        >
                          <span className="text-[8px] font-black uppercase text-amber-600 dark:text-amber-400/80 tracking-widest font-mono select-none">
                            National Exhibit
                          </span>
                          <div className="py-4 relative z-10">
                            {renderSvgShirt(
                              selectedPlayer.nation,
                              getNationTheme(selectedPlayer.nation),
                              getPlayerJerseyNumber(selectedPlayer),
                            )}
                          </div>
                          <div className="w-full">
                            <h4 className="font-black text-[var(--text-primary)] text-md truncate">
                              {selectedPlayer.nation}
                            </h4>
                            <span className="block text-[10px] text-[var(--text-faint)] font-mono font-bold uppercase tracking-widest mt-0.5">
                              La Selección
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Club shirts loop */}
                      {getShirtSpells(selectedPlayer).map((spell, i) => {
                        return (
                          <div
                            key={`${spell.club}-${i}`}
                            onClick={() => setInspectSpellShirt(spell)}
                            className="group paper-darker hover:paper-darker border border-[var(--border-color)] hover:border-[var(--border-color)] rounded-[2rem] p-6 flex flex-col items-center justify-between text-center relative duration-300 transform hover:-translate-y-1 shadow-md cursor-pointer"
                          >
                            <span className="text-[8px] font-black uppercase text-[var(--text-faint)] tracking-widest font-mono select-none">
                              SPELL #{i + 1}
                            </span>
                            <div className="py-4 relative z-10">
                              {renderSvgShirt(
                                spell.club,
                                spell,
                                spell.shirtNumber ||
                                  getPlayerJerseyNumber(selectedPlayer),
                              )}
                            </div>
                            <div className="w-full">
                              <h4 className="font-black text-[var(--text-primary)] text-md truncate">
                                {spell.club}
                              </h4>
                              <span className="block text-[9px] text-[var(--text-faint)] uppercase tracking-widest font-mono font-bold mt-0.5">
                                {spell.startYear} - {spell.endYear}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Shirt Detailed Inspector Modal/Drawer */}
                    <AnimatePresence>
                      {inspectSpellShirt && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
                          onClick={() => setInspectSpellShirt(null)}
                        >
                          <motion.div
                            initial={{ scale: 0.95, y: 15 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 15 }}
                            onClick={(e) => e.stopPropagation()}
                            className="paper-darker border border-[var(--border-color)] w-full max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[90dvh] overflow-y-auto pb-safe shadow-2xl relative"
                          >
                            {/* Close button */}
                            <button
                              onClick={() => setInspectSpellShirt(null)}
                              className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors z-20"
                              aria-label="Close shirt inspector"
                            >
                              <X className="w-5 h-5" />
                            </button>

                            <div className="p-5 sm:p-8 md:p-10 flex flex-col md:flex-row items-center md:items-stretch gap-6 sm:gap-8">
                              {/* Giant premium interactive hanging shirt */}
                              <div className="paper-darker rounded-[2rem] border border-[var(--border-color)] p-8 shrink-0 flex items-center justify-center relative overflow-hidden flex-col  paper-bg ">
                                <div className="absolute top-0 inset-x-0 h-4 bg-[var(--bg-tertiary)] opacity-40"></div>
                                {renderSvgShirt(
                                  inspectSpellShirt.club,
                                  inspectSpellShirt,
                                  inspectSpellShirt.shirtNumber ||
                                    getPlayerJerseyNumber(selectedPlayer),
                                  "w-36 h-36 sm:w-44 sm:h-44 hover:scale-105 duration-1000 rotate-1",
                                )}
                                <span className="mt-4 font-black font-mono text-[var(--text-faint)] text-[10px] uppercase tracking-widest">
                                  Exhibit Display Code #JG
                                  {inspectSpellShirt.seasonsCount}
                                </span>
                              </div>

                              <div className="flex-1 text-center md:text-left flex flex-col justify-between">
                                <div>
                                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400">
                                    {inspectSpellShirt.league}
                                  </span>
                                  <h3 className="text-3xl font-black text-[var(--text-primary)] uppercase tracking-tight font-display mb-1">
                                    {inspectSpellShirt.club}
                                  </h3>
                                  <p className="text-[var(--text-muted)] text-xs font-mono mb-4">
                                    Span: {inspectSpellShirt.seasonsCount}{" "}
                                    Season
                                    {inspectSpellShirt.seasonsCount > 1
                                      ? "s"
                                      : ""}{" "}
                                    (Ages {inspectSpellShirt.startAge} -{" "}
                                    {inspectSpellShirt.endAge}) • Years{" "}
                                    {inspectSpellShirt.startYear} -{" "}
                                    {inspectSpellShirt.endYear}
                                  </p>

                                  {/* Aggregated achievements on this shirt */}
                                  <div className="grid grid-cols-3 gap-3 mb-6">
                                    <div className="paper-darker p-3 rounded-2xl border border-[var(--border-color)]">
                                      <span className="block text-[8px] text-[var(--text-faint)] font-bold uppercase">
                                        Matches
                                      </span>
                                      <span className="block text-md font-black text-[var(--text-primary)] font-mono">
                                        {inspectSpellShirt.matches}
                                      </span>
                                    </div>
                                    <div className="paper-darker p-3 rounded-2xl border border-[var(--border-color)]">
                                      <span className="block text-[8px] text-[var(--text-faint)] font-bold uppercase">
                                        Goals
                                      </span>
                                      <span className="block text-md font-black text-emerald-600 font-mono">
                                        {inspectSpellShirt.goals}
                                      </span>
                                    </div>
                                    <div className="paper-darker p-3 rounded-2xl border border-[var(--border-color)]">
                                      <span className="block text-[8px] text-[var(--text-faint)] font-bold uppercase">
                                        Assists
                                      </span>
                                      <span className="block text-md font-black text-amber-600 dark:text-amber-400 font-mono">
                                        {inspectSpellShirt.assists}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div>
                                  {/* Honors gained under this shirt */}
                                  <h4 className="text-[9px] uppercase tracking-widest font-black text-[var(--text-muted)] mb-2 font-mono flex items-center justify-center md:justify-start gap-1">
                                    <Trophy className="w-3.5 h-3.5" /> Gained
                                    Honors in Spell
                                  </h4>
                                  {inspectSpellShirt.trophies.length > 0 ||
                                  inspectSpellShirt.individualAwards.length >
                                    0 ? (
                                    <div className="flex flex-wrap gap-1.5 justify-center md:justify-start max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
                                      {inspectSpellShirt.trophies.map(
                                        (tr, ti) => (
                                          <span
                                            key={ti}
                                            className="text-[10px] font-bold bg-amber-500/10 border border-[var(--border-color)] text-amber-700 px-2.5 py-1 rounded-lg uppercase tracking-wider"
                                          >
                                            {tr}
                                          </span>
                                        ),
                                      )}
                                      {inspectSpellShirt.individualAwards.map(
                                        (aw, ai) => (
                                          <span
                                            key={ai}
                                            className="text-[10px] font-bold bg-indigo-500/10 border border-[var(--border-color)] text-indigo-700 px-2.5 py-1 rounded-lg uppercase tracking-wider"
                                          >
                                            {aw}
                                          </span>
                                        ),
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-xs text-[var(--text-faint)] font-serif italic">
                                      No official trophies or awards verified in
                                      this brief spell cabinet.
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}

                {/* CABINET MEMORABILIA: FAN INTERACTIONS AND SIGNED SHIRTS */}
                {activeTab === "memorabilia" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    <div className="text-center max-w-md mx-auto mb-8">
                      <h3 className="text-2xl font-black text-[var(--text-primary)] uppercase tracking-tight font-display">
                        Personal Memorabilia
                      </h3>
                      <p className="text-[var(--text-faint)] text-xs mt-1">
                        A private collection of unforgettable fan encounters,
                        signed shirts, and heartfelt charitable milestones.
                      </p>
                    </div>

                    {!selectedPlayer.memorabilia ||
                    selectedPlayer.memorabilia.length === 0 ? (
                      <div className="p-12 border border-dashed border-[var(--border-color)] rounded-[2rem] text-center paper-darker">
                        <Users className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                        <h4 className="text-[var(--text-primary)] font-bold text-lg">
                          No Memorabilia Logged
                        </h4>
                        <p className="text-[var(--text-faint)] text-sm">
                          You did not collect any fan memorabilia during this
                          timeline run.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {selectedPlayer.memorabilia.map((item, idx) => (
                          <div
                            key={idx}
                            className="paper-darker border border-[var(--border-color)] rounded-3xl p-6 shadow-xl relative overflow-hidden group flex flex-col justify-between"
                          >
                            <div>
                              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-[40px] pointer-events-none group-hover:bg-indigo-500/20 transition-colors"></div>
                              <div className="flex justify-between items-start mb-4 relative z-10">
                                <div>
                                  <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider mb-1 block">
                                    {item.type === "shirt"
                                      ? "Signed Match Shirt"
                                      : item.type.replace("_", " ")}
                                  </span>
                                  <h4 className="text-[var(--text-primary)] font-bold font-display leading-tight">
                                    {item.title}
                                  </h4>
                                </div>
                                <span className="text-xs font-mono text-[var(--text-faint)] paper-darker px-2.5 py-1 rounded-md border border-[var(--border-color)]">
                                  {item.year}
                                </span>
                              </div>
                              <p className="text-[var(--text-muted)] text-xs leading-relaxed mb-4 relative z-10 font-sans">
                                {item.description}
                              </p>
                            </div>

                            {item.signatureDataUrl && (
                              <div
                                className={`rounded-xl relative flex items-center justify-center p-4 overflow-hidden mt-2 transition-transform hover:scale-[1.02] duration-300 h-64 shadow-2xl ${
                                  item.type === "contract"
                                    ? "bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-[inset_0_0_40px_rgba(0,0,0,0.05),0_4px_15px_rgba(0,0,0,0.3)] text-slate-900"
                                    : item.type === "signed_ball"
                                      ? "bg-radial paper-bg  border border-[var(--border-color)] shadow-inner"
                                      : item.type === "charity_plaque"
                                        ? " paper-bg   border-2 border-[var(--border-color)] shadow-[inset_0_0_30px_rgba(255,255,255,0.05)]"
                                        : item.type === "autograph_card"
                                          ? " paper-bg   border-2 border-[var(--border-color)] shadow-[0_0_30px_rgba(234,179,8,0.15)]"
                                          : " paper-bg  border border-[var(--border-color)] shadow-xl"
                                }`}
                              >
                                {item.type === "shirt" && (
                                  <>
                                    <div className="absolute inset-0 flex items-center justify-center opacity-60">
                                      <svg
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                        stroke="none"
                                        className="w-[180px] h-[180px] text-indigo-500/20 drop-shadow-2xl"
                                      >
                                        <path d="M12 2c-1.5 0-2.5.5-3.5 1.5l-6 4.5v3l2.5-1.5v11c0 1 1 1.5 2 1.5h10c1 0 2-.5 2-1.5v-11l2.5 1.5v-3l-6-4.5c-1-1-2-1.5-3.5-1.5z"></path>
                                      </svg>
                                    </div>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                      <span className="text-8xl font-sans font-black text-[var(--text-primary)]/10 select-none tracking-tighter shadow-black drop-shadow-lg">
                                        {item.shirtNumber ||
                                          ((selectedPlayer.careerStats
                                            .totalGoals || 0) > 300
                                            ? "10"
                                            : "9")}
                                      </span>
                                    </div>
                                  </>
                                )}

                                {item.type === "contract" && (
                                  <>
                                    <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]"></div>
                                    <div className="absolute top-0 left-0 w-full p-4 flex flex-col gap-2">
                                      <div className="flex justify-between items-center mb-2">
                                        <div className="h-3 w-1/4 bg-[var(--text-primary)]/80 rounded-sm"></div>
                                        <div className="h-8 w-8 rounded-full border-2 border-[var(--border-color)] flex items-center justify-center opacity-40 transform rotate-12">
                                          <span className="text-[8px] font-serif text-red-800 font-bold">
                                            SEAL
                                          </span>
                                        </div>
                                      </div>
                                      <div className="h-1.5 w-full bg-[var(--text-primary)]/80 rounded-sm"></div>
                                      <div className="h-1.5 w-11/12 bg-[var(--text-primary)]/80 rounded-sm"></div>
                                      <div className="h-1.5 w-full bg-[var(--text-primary)]/80 rounded-sm"></div>
                                      <div className="h-1.5 w-4/5 bg-[var(--text-primary)]/80 rounded-sm"></div>
                                    </div>
                                    <div className="bottom-4 right-4 absolute border-t border-[var(--border-color)] pt-1 w-32 text-center pointer-events-none">
                                      <span className="text-[8px] font-mono text-[var(--text-faint)] font-bold">
                                        AUTHORIZED SIGNATURE
                                      </span>
                                    </div>
                                    <span className="absolute opacity-[0.04] text-[var(--text-primary)] font-serif font-black text-6xl select-none pointer-events-none transform -rotate-12 tracking-widest">
                                      CONFIDENTIAL
                                    </span>
                                  </>
                                )}

                                {item.type === "signed_ball" && (
                                  <>
                                    <div className="absolute w-44 h-44 rounded-full bg-white shadow-[inset_0_-15px_30px_rgba(0,0,0,0.4),_0_10px_25px_rgba(0,0,0,0.6)] flex items-center justify-center opacity-90 pointer-events-none overflow-hidden">
                                      {/* Classic Telstar Pattern pentagons */}
                                      <div className="absolute w-12 h-12 bg-[var(--text-primary)]/80 [clip-path:polygon(50%_0%,_100%_38%,_81%_100%,_19%_100%,_0%_38%)]"></div>
                                      <div className="absolute w-10 h-10 bg-[var(--text-primary)]/80 [clip-path:polygon(50%_0%,_100%_38%,_81%_100%,_19%_100%,_0%_38%)] -top-2 -left-2 rotate-45 opacity-80"></div>
                                      <div className="absolute w-10 h-10 bg-[var(--text-primary)]/80 [clip-path:polygon(50%_0%,_100%_38%,_81%_100%,_19%_100%,_0%_38%)] bottom-0 -right-2 -rotate-12 opacity-80"></div>
                                      <div className="absolute inset-0 rounded-full border-[1.5px] border-[var(--border-color)] opacity-50 mix-blend-multiply"></div>
                                    </div>
                                    <div className="absolute w-44 h-44 rounded-full  from-white/40 via-transparent to-black/70 pointer-events-none mix-blend-overlay"></div>
                                  </>
                                )}

                                {item.type === "charity_plaque" && (
                                  <>
                                    <div className="absolute inset-2 border-2 border-dashed border-[var(--border-color)]  paper-bg  rounded-lg p-3 text-center pointer-events-none flex flex-col justify-between">
                                      <div className="text-[8px] font-mono font-bold text-zinc-600 uppercase tracking-widest">
                                        Official Plaque of Honor
                                      </div>
                                      <div className="text-[7px] text-zinc-500 uppercase mt-auto leading-tight">
                                        Presented to{" "}
                                        {selectedPlayer.name || "A. Talisman"}
                                      </div>
                                    </div>
                                    <div className="absolute top-4 left-4 w-1.5 h-1.5 rounded-full bg-zinc-600 border border-[var(--border-color)] opacity-60"></div>
                                    <div className="absolute top-4 right-4 w-1.5 h-1.5 rounded-full bg-zinc-600 border border-[var(--border-color)] opacity-60"></div>
                                    <div className="absolute bottom-4 left-4 w-1.5 h-1.5 rounded-full bg-zinc-600 border border-[var(--border-color)] opacity-60"></div>
                                    <div className="absolute bottom-4 right-4 w-1.5 h-1.5 rounded-full bg-zinc-600 border border-[var(--border-color)] opacity-60"></div>
                                  </>
                                )}

                                {item.type === "autograph_card" && (
                                  <>
                                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(234,179,8,0.1),transparent_80%)] rounded-xl"></div>
                                    <div className="absolute top-4 left-4 flex flex-col items-start gap-1">
                                      <div className="h-1 bg-yellow-500/40 w-12 rounded"></div>
                                      <span className="text-[9px] font-sans font-black text-yellow-600 uppercase tracking-widest">
                                        COLLECTOR'S EDITION
                                      </span>
                                    </div>
                                    <div className="absolute bottom-4 left-4 text-left font-serif opacity-30 select-none">
                                      <span className="text-3xl font-black italic block leading-none">
                                        A
                                      </span>
                                      <span className="text-[7px] font-sans font-bold uppercase tracking-wider block">
                                        GOLD CLASS
                                      </span>
                                    </div>
                                  </>
                                )}

                                <img
                                  src={item.signatureDataUrl}
                                  alt="Player signature"
                                  className={`relative z-10 w-full h-[120px] object-contain p-2 ${
                                    item.type === "contract"
                                      ? "filter drop-shadow-[0_0_1px_rgba(0,0,255,0.4)] hue-rotate-[220deg] saturate-200"
                                      : item.type === "charity_plaque"
                                        ? "filter drop-shadow-[0_0_4px_rgba(255,255,255,0.4)] invert brightness-125 saturate-150 text-[var(--text-secondary)]"
                                        : item.type === "autograph_card"
                                          ? "filter drop-shadow-[0_0_5px_rgba(234,179,8,0.5)] invert brightness-[1.8] saturate-150"
                                          : "filter drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] invert brightness-[1.8] contrast-150"
                                  }`}
                                />
                              </div>
                            )}

                            <div className="mt-4 pt-4 border-t border-[var(--border-color)] flex justify-between items-center relative z-10 text-[10px] text-[var(--text-faint)] font-mono font-bold uppercase tracking-wider">
                              <span>
                                Collected:{" "}
                                {new Date(
                                  item.dateCollected,
                                ).toLocaleDateString()}
                              </span>
                              <span className="text-emerald-500">
                                +{item.reputationBoost} REP
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {/* CABINET B: INTERACTIVE TROPHY ROOM */}
                {activeTab === "trophies" && (
                  <div className="w-full flex flex-col items-center animate-fadeIn">
                    <TrophyRoom
                      player={selectedPlayer}
                      isTimeTravel={
                        selectedPlayer.eraSettings?.visualEffects
                          ?.vintageColors || false
                      }
                    />
                  </div>
                )}

                {/* CABINET D: RECORDS PLAQUES & ALL-TIME LEADERBOARDS */}
                {activeTab === "records" &&
                  (() => {
                    const plGoals = selectedPlayer.careerStats.totalGoals || 0;
                    const plAssists =
                      selectedPlayer.careerStats.totalAssists || 0;
                    const plTrophies =
                      (selectedPlayer.careerStats.worldCups || 0) +
                      (selectedPlayer.careerStats.championsLeagues || 0) +
                      (selectedPlayer.careerStats.leagueTitles || 0) +
                      (selectedPlayer.careerStats.domesticCups || 0);
                    const plBdos = selectedPlayer.careerStats.ballonDors || 0;

                    let activeLeaderboard: {
                      name: string;
                      value: number;
                      highlight?: boolean;
                    }[] = [];
                    let metricSuffix = "";
                    let plVal = 0;
                    let catTitle = "";
                    let catIcon = <Trophy className="w-5 h-5 text-amber-600" />;
                    let limit = 50;

                    if (selectedStatCat === "goals") {
                      plVal = plGoals;
                      limit = 50;
                      const playerEntry = {
                        name: `${selectedPlayer.name} (You)`,
                        value: plGoals,
                        highlight: true,
                      };
                      activeLeaderboard = [...TOP_50_GOALS, playerEntry].sort(
                        (a, b) => b.value - a.value,
                      );
                      metricSuffix = "⚽ goals";
                      catTitle = "All-Time Top 50 Goalscorers";
                      catIcon = (
                        <Award className="w-5 h-5 text-emerald-600" />
                      );
                    } else if (selectedStatCat === "intlGoals") {
                      plVal = selectedPlayer.careerStats?.nationalGoals || 0;
                      limit = 50;
                      const playerEntry = {
                        name: `${selectedPlayer.name} (You)`,
                        value: plVal,
                        highlight: true,
                      };
                      
                      const TOP_50_INTL_GOALS = [
                        { name: "Cristiano Ronaldo", value: 128 },
                        { name: "Ali Daei", value: 109 },
                        { name: "Lionel Messi", value: 106 },
                        { name: "Sunil Chhetri", value: 94 },
                        { name: "Mokhtar Dahari", value: 89 },
                        { name: "Ferenc Puskás", value: 84 },
                        { name: "Ali Mabkhout", value: 85 },
                        { name: "Romelu Lukaku", value: 83 },
                        { name: "Robert Lewandowski", value: 82 },
                        { name: "Pelé", value: 77 },
                        { name: "Neymar", value: 79 }
                      ];
                      
                      activeLeaderboard = [...TOP_50_INTL_GOALS, playerEntry].sort(
                        (a, b) => b.value - a.value,
                      );
                      metricSuffix = "⚽ goals";
                      catTitle = "All-Time Top International Goalscorers";
                      catIcon = (
                        <Globe className="w-5 h-5 text-indigo-600" />
                      );
                    } else if (selectedStatCat === "assists") {
                      plVal = plAssists;
                      limit = 50;
                      const playerEntry = {
                        name: `${selectedPlayer.name} (You)`,
                        value: plAssists,
                        highlight: true,
                      };
                      activeLeaderboard = [...TOP_50_ASSISTS, playerEntry].sort(
                        (a, b) => b.value - a.value,
                      );
                      metricSuffix = "🅰️ assists";
                      catTitle = "All-Time Top 50 Playmakers";
                      catIcon = <Activity className="w-5 h-5 text-sky-600 dark:text-sky-400" />;
                    } else if (selectedStatCat === "trophies") {
                      plVal = plTrophies;
                      limit = 50;
                      const playerEntry = {
                        name: `${selectedPlayer.name} (You)`,
                        value: plTrophies,
                        highlight: true,
                      };
                      activeLeaderboard = [
                        ...TOP_50_TROPHIES,
                        playerEntry,
                      ].sort((a, b) => b.value - a.value);
                      metricSuffix = "trophies";
                      catTitle = "All-Time Top 50 Multi-Winners";
                      catIcon = <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
                    } else if (selectedStatCat === "bdor") {
                      plVal = plBdos;
                      limit = 10;
                      const playerEntry = {
                        name: `${selectedPlayer.name} (You)`,
                        value: plBdos,
                        highlight: true,
                      };
                      activeLeaderboard = [
                        ...TOP_10_BALLON_DOR,
                        playerEntry,
                      ].sort((a, b) => b.value - a.value);
                      metricSuffix = "Ballon d'Or";
                      catTitle = "All-Time Ballon d'Or Winners";
                      catIcon = (
                        <Crown className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      );
                    }

                    const playerRankIndex = activeLeaderboard.findIndex(
                      (item) => item.highlight,
                    );
                    const playerRank = playerRankIndex + 1;
                    const isPlayerInMainList = playerRankIndex < limit;

                    // threshold entry
                    const baselineEntry = activeLeaderboard[limit - 1];
                    const baselineValue = baselineEntry
                      ? baselineEntry.value
                      : 0;
                    const diffToEnter = baselineValue - plVal;

                    return (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                      >
                        <div className="text-center max-w-xl mx-auto mb-10">
                          <h3 className="text-2xl font-black text-[var(--text-primary)] uppercase tracking-tight font-display">
                            📜 Hall of Records & All-Time Rankings
                          </h3>
                          <p className="text-[var(--text-muted)] text-xs mt-1">
                            Shattered benchmarks, legendary leaderboards, and
                            historical milestones comparing your player with
                            global historical superstars.
                          </p>
                        </div>

                        {/* Main Dashboard Layout */}
                        <div className="w-full max-w-full grid grid-cols-1 lg:grid-cols-12 gap-6 pb-12">
                          {/* Left Column: Interactive Leaderboard Terminal (lg:col-span-7) */}
                          <div className="lg:col-span-7 paper-bg border border-[var(--border-color)] rounded-xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
                            <div>
                              <h4 className="text-lg font-black text-[var(--text-primary)] uppercase tracking-tight font-display mb-4 flex items-center gap-2">
                                {catIcon} {catTitle}
                              </h4>

                              {/* Subcategory selection tab buttons */}
                              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-5 gap-1.5 mb-5 paper-darker p-1.5 rounded-xl border border-[var(--border-color)]">
                                <button
                                  onClick={() => setSelectedStatCat("goals")}
                                  className={`py-2 px-2 min-h-[38px] text-[10px] sm:text-xs font-black uppercase text-center rounded-lg transition-all cursor-pointer ${selectedStatCat === "goals" ? "bg-emerald-500 text-slate-950 shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
                                >
                                  Goals
                                </button>
                                <button
                                  onClick={() => setSelectedStatCat("assists")}
                                  className={`py-2 px-2 min-h-[38px] text-[10px] sm:text-xs font-black uppercase text-center rounded-lg transition-all cursor-pointer ${selectedStatCat === "assists" ? "bg-sky-500 text-slate-950 shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
                                >
                                  Assists
                                </button>
                                <button
                                  onClick={() => setSelectedStatCat("intlGoals")}
                                  className={`py-2 px-2 min-h-[38px] text-[10px] sm:text-xs font-black uppercase text-center rounded-lg transition-all cursor-pointer ${selectedStatCat === "intlGoals" ? "bg-indigo-500 text-white shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
                                >
                                  Intl Goals
                                </button>
                                <button
                                  onClick={() => setSelectedStatCat("trophies")}
                                  className={`py-2 px-2 min-h-[38px] text-[10px] sm:text-xs font-black uppercase text-center rounded-lg transition-all cursor-pointer ${selectedStatCat === "trophies" ? "bg-amber-500 text-slate-950 shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
                                >
                                  Trophies
                                </button>
                                <button
                                  onClick={() => setSelectedStatCat("bdor")}
                                  className={`col-span-2 xs:col-span-1 py-2 px-2 min-h-[38px] text-[10px] sm:text-xs font-black uppercase text-center rounded-lg transition-all cursor-pointer ${selectedStatCat === "bdor" ? "bg-purple-600 text-white shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
                                >
                                  B. d'Or
                                </button>
                              </div>

                              {/* Leaderboard Table Panel */}
                              <div className="paper-darker border border-[var(--border-color)] rounded-xl p-2 max-h-[460px] overflow-y-auto custom-scrollbar space-y-1.5 focus:outline-none">
                                {activeLeaderboard
                                  .slice(
                                    0,
                                    limit + (isPlayerInMainList ? 0 : 1),
                                  )
                                  .map((entry, idx) => {
                                    const itemRank = idx + 1;
                                    const isUser = entry.highlight;
                                    const isRank1 = itemRank === 1;
                                    const isRank2 = itemRank === 2;
                                    const isRank3 = itemRank === 3;

                                    return (
                                      <div
                                        key={idx}
                                        className={`flex items-center justify-between p-3 rounded-lg transition-all border ${isUser ? "bg-amber-500/10 border-amber-500/35" : "paper-bg border-[var(--border-color)]"}`}
                                      >
                                        <div className="flex items-center gap-3">
                                          <span
                                            className={`w-7 h-7 flex items-center justify-center rounded-full text-[11px] font-black tabular-nums ${
                                              isRank1
                                                ? "bg-amber-400 text-slate-950"
                                                : isRank2
                                                  ? "bg-slate-300 text-slate-950"
                                                  : isRank3
                                                    ? "bg-amber-700 text-white"
                                                    : "paper-darker text-[var(--text-muted)]"
                                            }`}
                                          >
                                            {isRank1 ? (
                                              <Crown className="w-3.5 h-3.5" />
                                            ) : isRank2 || isRank3 ? (
                                              <Medal className="w-3.5 h-3.5" />
                                            ) : (
                                              `#${itemRank}`
                                            )}
                                          </span>
                                          <span
                                            className={`text-xs font-bold ${isUser ? "text-amber-600 dark:text-amber-400" : "text-[var(--text-secondary)]"}`}
                                          >
                                            {entry.name}
                                          </span>
                                        </div>
                                        <span
                                          className={`tabular-nums text-xs font-extrabold ${isUser ? "text-amber-700 dark:text-amber-400" : "text-[var(--text-muted)]"}`}
                                        >
                                          {entry.value} {metricSuffix}
                                        </span>
                                      </div>
                                    );
                                  })}
                              </div>
                            </div>

                            {/* Dynamic Bottom Showcase Badge */}
                            <div className="mt-5 paper-darker border border-[var(--border-color)] p-4 rounded-xl flex items-center justify-between gap-4">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-amber-500/10 border border-amber-500/25 rounded-lg flex items-center justify-center shrink-0">
                                  <Star className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                                </div>
                                <div>
                                  <span className="block text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
                                    World Standing
                                  </span>
                                  <h5 className="text-xs sm:text-sm font-black text-[var(--text-primary)] uppercase mt-0.5 leading-none">
                                    {isPlayerInMainList ? (
                                      <>Ranked #{playerRank} in the World!</>
                                    ) : (
                                      <>Ranked #{playerRank} All-Time</>
                                    )}
                                  </h5>
                                </div>
                              </div>
                              <div className="text-right">
                                {isPlayerInMainList ? (
                                  <span className="inline-flex items-center gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 font-bold text-[10px] uppercase px-2.5 py-1 rounded-full tracking-wider">
                                    <Flame className="w-3 h-3" />
                                    <span>Engraved Legend</span>
                                  </span>
                                ) : (
                                  <span className="block text-[10px] text-[var(--text-muted)] font-medium">
                                    Need{" "}
                                    <strong className="text-amber-700 dark:text-amber-400">
                                      {diffToEnter + 1}
                                    </strong>{" "}
                                    more to enter top {limit}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right Column: Historical Milestones & Shattered Timelines (lg:col-span-5) */}
                          <div className="lg:col-span-5 space-y-6">
                            <h4 className="text-lg font-black text-[var(--text-primary)] uppercase tracking-tight font-display flex items-center gap-2">
                              <Award className="w-5 h-5 text-emerald-600" />{" "}
                              Engraved Milestone Plaques
                            </h4>

                            <div className="space-y-4">
                              {selectedPlayer.recordsBroken &&
                              selectedPlayer.recordsBroken.length > 0 ? (
                                selectedPlayer.recordsBroken.map((rec, i) => (
                                  <div
                                    key={i}
                                    className=" paper-bg  border border-[var(--border-color)] p-5 rounded-2xl flex gap-3.5 items-start relative shadow-sm"
                                  >
                                    <div className="absolute top-2 right-2 p-1 text-emerald-500 font-mono font-bold text-[9px] tracking-wider uppercase paper-darker border border-[var(--border-color)] rounded">
                                      engraved
                                    </div>
                                    <div className="p-2 bg-emerald-500/10 border border-[var(--border-color)] rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                                      <Award className="w-4 h-4 text-emerald-600" />
                                    </div>
                                    <div className="pr-12">
                                      <span className="block text-[8px] font-mono font-bold text-emerald-500 uppercase tracking-widest leading-none">
                                        Global Milestone
                                      </span>
                                      <h5 className="text-xs font-black text-[var(--text-secondary)] uppercase mt-1 leading-snug">
                                        {rec}
                                      </h5>
                                      <span className="block text-[var(--text-faint)] text-[11px] leading-relaxed mt-1.5">
                                        Digitally cemented into the World League
                                        official annals.
                                      </span>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <>
                                  <div className="paper-bg border border-[var(--border-color)] p-5 rounded-2xl flex gap-3.5 items-start relative shadow-md">
                                    <div className="p-2 bg-emerald-500/10 border border-[var(--border-color)] rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                                      <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <div>
                                      <span className="block text-[8px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest leading-none">
                                        Career Benchmark
                                      </span>
                                      <h5 className="text-xs font-black text-[var(--text-secondary)] uppercase mt-1 leading-snug">
                                        Peak Market Value: $
                                        {Math.floor(
                                          (selectedPlayer.careerStats
                                            .totalGoals || 0) *
                                            0.45 +
                                            110,
                                        )}
                                        M
                                      </h5>
                                      <span className="block text-[var(--text-muted)] text-[11px] leading-relaxed mt-1.5">
                                        Cemented representing high market
                                        leverage under modern global division
                                        football.
                                      </span>
                                    </div>
                                  </div>
                                  <div className="paper-bg border border-[var(--border-color)] p-5 rounded-2xl flex gap-3.5 items-start relative shadow-md">
                                    <div className="p-2 bg-emerald-500/10 border border-[var(--border-color)] rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                                      <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <div>
                                      <span className="block text-[8px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest leading-none">
                                        Shattered Timeline
                                      </span>
                                      <h5 className="text-xs font-black text-[var(--text-secondary)] uppercase mt-1 leading-snug">
                                        {selectedPlayer.careerSeasons?.length ||
                                          20}{" "}
                                        Consecutive Seasons
                                      </h5>
                                      <span className="block text-[var(--text-muted)] text-[11px] leading-relaxed mt-1.5">
                                        Elite durability factor, conquering
                                        severe league structures over two
                                        decades.
                                      </span>
                                    </div>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })()}

                {/* CABINET E: SIGNATURE MATCHES */}
                {activeTab === "matches" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    <div className="text-center max-w-md mx-auto mb-8">
                      <h3 className="text-2xl font-black text-rose-600 dark:text-rose-400 uppercase tracking-tight font-display inline-flex items-center justify-center gap-2">
                        <Flame className="w-6 h-6 text-rose-500" />
                        <span>Signature Matches</span>
                      </h3>
                      <p className="text-[var(--text-muted)] text-xs mt-1">
                        The most iconic performances, clutch moments, and
                        legacy-defining matches from every season of their
                        career.
                      </p>
                    </div>

                    <div className="max-w-4xl mx-auto space-y-6 pb-12">
                      {(selectedPlayer.careerSeasons || [])
                        .filter(
                          (s) =>
                            s.club !== "Past Career Summary" &&
                            s.signatureMatch,
                        )
                        .map((se: SeasonResult, index: number) => {
                          const match = se.signatureMatch!;
                          return (
                            <motion.div
                              key={`match-${index}`}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="paper-darker border border-[var(--border-color)] rounded-2xl p-6 shadow-xl relative overflow-hidden group"
                            >
                              <div className="absolute top-0 right-0 p-4 opacity-10 blur-[1px] pointer-events-none transition-all group-hover:opacity-20 group-hover:blur-none">
                                <span className="text-6xl font-black italic">
                                  {match.rating}
                                </span>
                              </div>
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-[var(--border-color)] pb-4">
                                <div>
                                  <span className="text-rose-600 font-bold uppercase tracking-widest text-[10px] px-3 py-1 bg-rose-500/10 rounded-lg border border-[var(--border-color)] shadow-inner mr-3">
                                    {match.competition}
                                  </span>
                                  <span className="text-[var(--text-tertiary)] font-bold text-xs tracking-widest uppercase paper-darker px-3 py-1 rounded-lg border border-[var(--border-color)] shadow-inner">
                                    {se.year} • {se.club}
                                  </span>
                                </div>
                                <div className="mt-4 sm:mt-0 px-4 py-2 paper-darker border border-[var(--border-color)] rounded-xl flex items-center justify-center shadow-inner">
                                  <span className="font-mono font-black text-xl text-[var(--text-primary)]">
                                    {match.isHome
                                      ? `${se.club} ${match.homeScore} - ${match.awayScore} ${match.opponent}`
                                      : `${match.opponent} ${match.homeScore} - ${match.awayScore} ${se.club}`}
                                  </span>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <h4 className="text-[10px] uppercase font-bold text-[var(--text-faint)] mb-1">
                                    Significance
                                  </h4>
                                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed font-serif italic text-balance border-[var(--border-color)] border-[var(--border-color)] pl-3">
                                    "{match.significance}"
                                  </p>
                                </div>
                                <div className="flex flex-col items-start md:items-end">
                                  <h4 className="text-[10px] uppercase font-bold text-[var(--text-faint)] mb-1">
                                    Rating
                                  </h4>
                                  <div className="flex items-center gap-3">
                                    <span
                                      className={`text-xl font-black ${match.rating >= 9.0 ? "text-rose-600" : "text-amber-600"}`}
                                    >
                                      {match.rating.toFixed(2)}
                                    </span>
                                    <span className="text-sm font-bold text-amber-600 bg-amber-400/10 px-3 py-1 rounded-md border border-[var(--border-color)]">
                                      {match.performance}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Detailed Stats Panel */}
                              {match.goals !== undefined && (
                                <div className="mt-4 pt-4 border-t border-[var(--border-color)] grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-4 text-center">
                                  <div className="paper-darker rounded-lg py-2 border border-[var(--border-color)]">
                                    <div className="text-[10px] uppercase text-[var(--text-faint)]">
                                      Mins
                                    </div>
                                    <div className="text-sm font-bold text-[var(--text-secondary)]">
                                      {match.minutesPlayed}'
                                    </div>
                                  </div>
                                  <div className="paper-darker rounded-lg py-2 border border-[var(--border-color)]">
                                    <div className="text-[10px] uppercase text-[var(--text-faint)]">
                                      Goals
                                    </div>
                                    <div className="text-sm font-bold text-green-600">
                                      {match.goals}
                                    </div>
                                  </div>
                                  <div className="paper-darker rounded-lg py-2 border border-[var(--border-color)]">
                                    <div className="text-[10px] uppercase text-[var(--text-faint)]">
                                      Assists
                                    </div>
                                    <div className="text-sm font-bold text-emerald-600">
                                      {match.assists}
                                    </div>
                                  </div>
                                  <div className="paper-darker rounded-lg py-2 border border-[var(--border-color)]">
                                    <div className="text-[10px] uppercase text-[var(--text-faint)]">
                                      Shots
                                    </div>
                                    <div className="text-sm font-bold text-[var(--text-secondary)]">
                                      {match.shots}
                                    </div>
                                  </div>
                                  <div className="paper-darker rounded-lg py-2 border border-[var(--border-color)]">
                                    <div className="text-[10px] uppercase text-[var(--text-faint)]">
                                      Passes
                                    </div>
                                    <div className="text-sm font-bold text-[var(--text-secondary)]">
                                      {match.passes} ({match.passAccuracy}%)
                                    </div>
                                  </div>
                                  <div className="paper-darker rounded-lg py-2 border border-[var(--border-color)]">
                                    <div className="text-[10px] uppercase text-[var(--text-faint)]">
                                      Tackles
                                    </div>
                                    <div className="text-sm font-bold text-[var(--text-secondary)]">
                                      {match.tackles}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </motion.div>
                          );
                        })}
                      {!selectedPlayer.careerSeasons?.some(
                        (s) => s.signatureMatch,
                      ) && (
                        <div className="text-center text-[var(--text-faint)] p-10 paper-darker rounded-2xl border border-[var(--border-color)] border-dashed">
                          No signature matches recorded in the archives for this
                          era.
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* CABINET CARDS: CARD COLLECTION */}
                {activeTab === "cards" && (
                  <CardCollectionTab player={selectedPlayer} />
                )}

                {/* CABINET MAGAZINES: MAGAZINE ARCHIVE */}
                {activeTab === "magazines" && (
                  <MagazineArchiveTab player={selectedPlayer} />
                )}

                {activeTab === "inbox" && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-4xl mx-auto">
                    <div className="text-center max-w-md mx-auto mb-10">
                      <h3 className="text-2xl font-black text-[var(--text-primary)] uppercase tracking-tight font-display flex items-center justify-center gap-3">
                        <Mail className="w-8 h-8 text-amber-600 dark:text-amber-400" />
                        Career Inbox Archive
                      </h3>
                      <p className="text-[var(--text-faint)] text-xs mt-1">
                        The complete historical record of stage stats reviews, communications, national team selections, and medical reports.
                      </p>
                    </div>
                    <div className="paper-darker border border-[var(--border-color)] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[65dvh] sm:h-[65vh]">
                      <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {(!selectedPlayer.inbox || selectedPlayer.inbox.length === 0) ? (
                          <div className="flex flex-col items-center justify-center h-full text-[var(--text-faint)]">
                             <Mail className="w-12 h-12 mb-4 opacity-20" />
                             <p>No historical messages found for this player.</p>
                          </div>
                        ) : (
                          [...selectedPlayer.inbox].reverse().map(msg => (
                            <div key={msg.id} className="paper-darker border border-[var(--border-color)] p-5 rounded-2xl flex flex-col gap-4 hover:border-amber-500/40 transition-colors group">
                              <div className="flex items-start gap-4">
                                <div className="w-12 h-12 shrink-0 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-center group-hover:border-amber-500/50 transition-colors">
                                  {msg.type === 'injury' ? <AlertTriangle className="w-5 h-5 text-rose-500" /> :
                                   msg.type === 'transfer' ? <ArrowRightLeft className="w-5 h-5 text-blue-500" /> :
                                   msg.type === 'national' ? <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-400" /> :
                                   msg.type === 'stats' ? <Newspaper className="w-5 h-5 text-emerald-500" /> :
                                   msg.type === 'award' ? <Star className="w-5 h-5 text-amber-600 dark:text-amber-400" /> :
                                   <Mail className="w-5 h-5 text-[var(--text-muted)]" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex flex-col md:flex-row md:items-center justify-between mb-1 gap-1 md:gap-0">
                                    <span className="text-xs font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">{msg.sender}</span>
                                    <span className="text-[10px] text-[var(--text-faint)] font-mono uppercase paper-bg px-2 py-0.5 rounded border border-[var(--border-color)]">{msg.date}</span>
                                  </div>
                                  <h4 className="text-lg font-bold text-[var(--text-primary)] mb-2">{msg.subject}</h4>
                                  <div className="text-sm text-[var(--text-muted)] leading-relaxed whitespace-pre-wrap mb-3">{msg.content || msg.body}</div>

                                  {/* Render Stage Stats if present */}
                                  {msg.stageStats && msg.stageStats.length > 0 && (
                                    <div className="mt-3 p-3 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)] space-y-2">
                                      <div className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                                        <Newspaper className="w-3.5 h-3.5" /> Stage Stats Review
                                      </div>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {msg.stageStats.map((stg, idx) => (
                                          <div key={idx} className="p-2 rounded border border-[var(--border-color)] paper-bg text-xs">
                                            <div className="flex justify-between font-bold text-[var(--text-primary)] mb-1">
                                              <span>{stg.stageName}</span>
                                              <span className="text-emerald-500">Rating: {stg.avgRating}</span>
                                            </div>
                                            <div className="font-mono text-[10px] text-[var(--text-secondary)]">
                                              {stg.matches} M | <span className="text-emerald-400">{stg.goals} Goals</span> | <span className="text-blue-400">{stg.assists} Assists</span>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

{/* CABINET E: PRESS GALLERY HEADLINES ARCHIVES */}
                {activeTab === "headlines" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    <div className="text-center max-w-md mx-auto mb-8">
                      <h3 className="text-2xl font-black text-[var(--text-primary)] uppercase tracking-tight font-display inline-flex items-center justify-center gap-2">
                        <Newspaper className="w-6 h-6 text-amber-500" />
                        <span>Press Archives Corner</span>
                      </h3>
                      <p className="text-[var(--text-faint)] text-xs mt-1">
                        Sip tea inside the reading wing and browse historical
                        front pages confirming crucial milestones from each
                        individual season trajectory.
                      </p>
                    </div>

                    {/* Timeline of newspapers list */}
                    <div className="max-w-4xl mx-auto space-y-6 pb-12">
                      {(selectedPlayer.careerSeasons || [])
                        .filter((s) => s.club !== "Past Career Summary")
                        .map((se: SeasonResult, si: number) => {
                          // Filter out seasons
                          const storyArr = Array.isArray(se.story)
                            ? se.story
                            : typeof se.story === "string"
                              ? [se.story]
                              : [];
                          const eventsArr = Array.isArray(se.events)
                            ? se.events
                            : typeof se.events === "string"
                              ? [se.events]
                              : [];
                          const storyLines = [...storyArr, ...eventsArr].filter(
                            Boolean,
                          );
                          if (storyLines.length === 0) {
                            if (se.goals > 35) {
                              storyLines.push(
                                `Unstoppable scoring tear! Hammered home ${se.goals} goals to break opponent defensive codes.`,
                              );
                            } else if (se.assists > 15) {
                              storyLines.push(
                                `Supreme playmaking display! Orchestrated ${se.assists} lethal assists to crown team plays.`,
                              );
                            } else {
                              storyLines.push(
                                `Showcased incredible elite consistency, racking up ${se.matches} appearances for ${se.club}.`,
                              );
                            }
                            if (se.trophies && se.trophies.length > 0) {
                              storyLines.push(
                                `Secured major silverware this season, adding ${se.trophies.join(", ")} to the trophy cabinets.`,
                              );
                            }
                            if (
                              se.individualAwards &&
                              se.individualAwards.length > 0
                            ) {
                              storyLines.push(
                                `Individual brilliance rewarded globally with the ${se.individualAwards.join(", ")} honors.`,
                              );
                            }
                            if (se.averageRating > 7.8) {
                              storyLines.push(
                                `Dazzled analysts weekly with a magnificent ${se.averageRating} average match performance rating.`,
                              );
                            }
                          }

                          const uniqueStoryLines = Array.from(
                            new Set(storyLines),
                          ).slice(0, 3);
                          const seasonIntro = getSeasonIntro(
                            se,
                            si,
                            selectedPlayer,
                          );

                          return (
                            <div
                              key={si}
                              className="relative paper-bg border-b-[6px] sm:border-b-[8px] border-r-[6px] sm:border-r-[8px] border-[var(--border-color)] p-4 sm:p-6 text-[var(--text-primary)] font-serif transform rotate-0 hover:rotate-0 sm:rotate-1 sm:hover:rotate-0 transition-transform duration-300 shadow-xl overflow-hidden"
                            >
                              {/* Paper Header banner */}
                              <div className="border-b border-[var(--border-color)] pb-2 mb-3 flex flex-col sm:flex-row justify-between items-center sm:items-end gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] text-center sm:text-left select-none">
                                <span className="font-extrabold text-[var(--text-primary)]">
                                  THE SPORT CHRONICLES
                                </span>
                                <span>
                                  SPECIAL CORRESPONDENT • YEAR {se.year}
                                </span>
                                <span className="hidden sm:inline">
                                  COST: 10 CENTS
                                </span>
                              </div>

                              {/* Primary Headline */}
                              <h4
                                className="text-lg sm:text-2xl md:text-3xl font-black uppercase tracking-tight leading-tight text-center border-b border-[var(--border-color)] pb-3 mb-3 text-[var(--text-primary)]"
                                style={{
                                  fontFamily: "Playfair Display, serif",
                                }}
                              >
                                {se.isTransfer
                                  ? `REVENUE SHATTERED! ${selectedPlayer.name.toUpperCase()} RE-SIGNS IN RECORD TRANSITION`
                                  : se.trophies && se.trophies.length > 0
                                    ? `VICTORY EMPIRE! ${selectedPlayer.name.toUpperCase()} CROWNS GLORY WITH ${se.trophies[0].toUpperCase()}`
                                    : `${selectedPlayer.name.toUpperCase()} SHOWCASES ELITE COMBAT RATING OF ${se.averageRating}`}
                              </h4>

                              {/* Columns structure */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 font-serif text-[13px] sm:text-xs leading-[1.65] text-[var(--text-secondary)] text-left sm:text-justify animate-fadeIn">
                                <div className="md:col-span-2 space-y-2">
                                  <p>
                                    <span className="float-left text-4xl font-black leading-[30px] pr-2 pt-1 font-serif">
                                      {seasonIntro.charAt(0)}
                                    </span>
                                    {seasonIntro.slice(1)}
                                  </p>
                                  <p>{getEventIntro(se, si)}</p>
                                  <div className="paper-darker border border-[var(--border-color)] p-2.5 rounded italic text-[11px] leading-relaxed select-text space-y-1 paper-darker">
                                    {uniqueStoryLines.map((st, iIdx) => (
                                      <div
                                        key={iIdx}
                                        className="flex items-start gap-1 pb-1 last:pb-0 border-b border-dashed border-[var(--border-color)] last:border-0"
                                      >
                                        <span className="text-amber-700 font-bold shrink-0">
                                          •
                                        </span>
                                        <span>{st}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div className="border border-[var(--border-color)] p-3 paper-darker flex flex-col justify-between shrink-0 h-auto md:h-full mt-4 md:mt-0">
                                  <div>
                                    <span className="block text-[8px] font-bold uppercase tracking-widest text-[var(--text-faint)] border-b border-[var(--border-color)] pb-1 mb-2">
                                      Campaign Logs
                                    </span>
                                    <div className="space-y-1 font-mono text-[10px]">
                                      <div className="flex justify-between border-b border-[var(--border-color)] pb-0.5">
                                        <span>Matches</span>
                                        <span className="font-bold">
                                          {se.matches}
                                        </span>
                                      </div>
                                      <div className="flex justify-between border-b border-[var(--border-color)] pb-0.5 items-center">
                                        <span>Rating</span>
                                        <span
                                          className={`px-1 rounded-sm font-bold shadow-sm ${se.averageRating >= 9.0 ? "bg-sky-400 text-slate-950" : se.averageRating >= 8.0 ? "bg-blue-500 text-white" : se.averageRating >= 7.5 ? "bg-green-600 text-white" : se.averageRating >= 7.0 ? "bg-green-500 text-slate-950" : se.averageRating >= 6.5 ? "bg-yellow-500 text-slate-950" : se.averageRating >= 6.0 ? "bg-orange-500 text-slate-950" : "bg-red-500 text-white"}`}
                                        >
                                          {se.averageRating.toFixed(2)}
                                        </span>
                                      </div>
                                      <div className="flex justify-between border-b border-[var(--border-color)] pb-0.5">
                                        <span>MOTMs</span>
                                        <span className="font-bold">
                                          {typeof se.motms === "number"
                                            ? se.motms
                                            : getStableMotm(se)}
                                        </span>
                                      </div>
                                      {se.daysInjured && se.daysInjured > 0 ? (
                                        <div className="flex justify-between border-b border-[var(--border-color)] pb-0.5 text-rose-700 dark:text-rose-400">
                                          <span>Injured Days</span>
                                          <span className="font-bold">
                                            {se.daysInjured}d
                                          </span>
                                        </div>
                                      ) : null}
                                    </div>
                                  </div>
                                  <div className="pt-4 mt-4 border-t border-[var(--border-color)] border-double text-[9px] italic text-[var(--text-faint)] font-serif leading-snug">
                                    "A pivotal chapter confirming their
                                    relentless trajectory towards World Football
                                    Museum status."
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </motion.div>
                )}

                {/* CABINET 📱: SOCIAL ARCHIVE */}
                {activeTab === "social" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="h-full pb-8"
                  >
                    <SocialHistoryTab player={selectedPlayer} />
                  </motion.div>
                )}

                {/* CABINET WIKI: WIKIPEDIA PAGE */}
                {activeTab === "wiki" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="h-full"
                  >
                    <WikipediaTab player={selectedPlayer} />
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. CONFIRMATION MODAL OVERLAY */}
      <AnimatePresence>
        {playerToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-lg paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-3xl p-5 sm:p-8 pb-safe shadow-2xl relative overflow-hidden text-center"
            >
              {/* Glow accent */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-red-500/10 rounded-full blur-3xl pointer-events-none"></div>

              <div className="w-16 h-16 bg-red-500/10 border border-[var(--border-color)] text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(239,68,68,0.15)]">
                <Trash2 className="w-8 h-8" />
              </div>

              <h3 className="text-2xl sm:text-3xl font-display font-black text-[var(--text-primary)] uppercase tracking-tight mb-3">
                Erase Legend from History?
              </h3>
              <p className="text-[var(--text-muted)] text-sm leading-relaxed mb-8">
                You are about to dismantle the museum exhibit of{" "}
                <span className="text-[var(--text-primary)] font-semibold">
                  {playerToDelete.name}
                </span>
                .<br />
                This will forever strike their{" "}
                <span className="text-emerald-700 dark:text-emerald-400 font-mono font-bold">
                  {playerToDelete.careerStats?.totalGoals || 0} goals
                </span>{" "}
                and{" "}
                <span className="text-amber-700 dark:text-amber-400 font-mono font-bold">
                  {(playerToDelete.goatScore || 0).toLocaleString()} GOAT points
                </span>{" "}
                from the archives. This decision cannot be undone.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (onDeletePlayer) {
                      onDeletePlayer(playerToDelete);
                    }
                    if (
                      selectedPlayer &&
                      selectedPlayer.name === playerToDelete.name &&
                      selectedPlayer.goatScore === playerToDelete.goatScore
                    ) {
                      setSelectedPlayer(null);
                    }
                    setPlayerToDelete(null);
                  }}
                  className="flex-1 py-3.5 min-h-[44px] bg-red-600 hover:bg-red-500 border border-red-500/40 text-white font-bold rounded-xl uppercase tracking-widest text-xs transition-all active:scale-95 shadow-md"
                >
                  Confirm Deletion
                </button>
                <button
                  type="button"
                  onClick={() => setPlayerToDelete(null)}
                  className="flex-1 py-3.5 min-h-[44px] paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl text-[var(--text-primary)] font-bold uppercase tracking-widest text-xs transition-all active:scale-95"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {show3DMuseumPlayer && (
        <Museum3DView
          player={show3DMuseumPlayer}
          onClose={() => setShow3DMuseumPlayer(null)}
        />
      )}

      {/* 4. HEAD-TO-HEAD LEGEND COMPARISON MODAL */}
      <AnimatePresence>
        {showCompareModal && comparableLegends.length >= 2 && (() => {
          const pA = comparableLegends[Math.min(compareIdxA, comparableLegends.length - 1)];
          const pB = comparableLegends[Math.min(compareIdxB, comparableLegends.length - 1)];
          const intlA = getDeterministicNationStats(pA);
          const intlB = getDeterministicNationStats(pB);
          const matchesA = Math.max(1, pA.careerStats?.totalMatches || 1);
          const matchesB = Math.max(1, pB.careerStats?.totalMatches || 1);
          const peakRatingA = Math.max(
            0,
            ...(pA.careerSeasons || []).map((s) => s.averageRating || 0),
          );
          const peakRatingB = Math.max(
            0,
            ...(pB.careerSeasons || []).map((s) => s.averageRating || 0),
          );

          const rows: {
            label: string;
            valA: number;
            valB: number;
            format?: (v: number) => string;
          }[] = [
            { label: "GOAT Legacy Score", valA: pA.goatScore || 0, valB: pB.goatScore || 0, format: (v) => v.toLocaleString() },
            { label: "Career Goals", valA: pA.careerStats?.totalGoals || 0, valB: pB.careerStats?.totalGoals || 0, format: (v) => v.toLocaleString() },
            { label: "Career Assists", valA: pA.careerStats?.totalAssists || 0, valB: pB.careerStats?.totalAssists || 0, format: (v) => v.toLocaleString() },
            { label: "Career Appearances", valA: pA.careerStats?.totalMatches || 0, valB: pB.careerStats?.totalMatches || 0, format: (v) => v.toLocaleString() },
            { label: "Goals per Game", valA: Number(((pA.careerStats?.totalGoals || 0) / matchesA).toFixed(2)), valB: Number(((pB.careerStats?.totalGoals || 0) / matchesB).toFixed(2)), format: (v) => v.toFixed(2) },
            {
              label: "Major Trophies",
              valA:
                (pA.careerStats?.leagueTitles || 0) +
                (pA.careerStats?.championsLeagues || 0) +
                (pA.careerStats?.domesticCups || 0) +
                (pA.careerStats?.worldCups || 0) +
                (pA.careerStats?.continentalCups || 0),
              valB:
                (pB.careerStats?.leagueTitles || 0) +
                (pB.careerStats?.championsLeagues || 0) +
                (pB.careerStats?.domesticCups || 0) +
                (pB.careerStats?.worldCups || 0) +
                (pB.careerStats?.continentalCups || 0),
            },
            { label: "Champions Leagues", valA: pA.careerStats?.championsLeagues || 0, valB: pB.careerStats?.championsLeagues || 0 },
            { label: "World Cups", valA: pA.careerStats?.worldCups || 0, valB: pB.careerStats?.worldCups || 0 },
            { label: "Ballon d'Ors", valA: pA.careerStats?.ballonDors || 0, valB: pB.careerStats?.ballonDors || 0 },
            { label: "International Caps", valA: intlA.matches, valB: intlB.matches },
            { label: "International Goals", valA: intlA.goals, valB: intlB.goals },
            { label: "Peak Season Rating", valA: Number(peakRatingA.toFixed(2)), valB: Number(peakRatingB.toFixed(2)), format: (v) => (v > 0 ? v.toFixed(2) : "—") },
            { label: "Records Broken", valA: pA.recordsBroken?.length || 0, valB: pB.recordsBroken?.length || 0 },
          ];

          const winsA = rows.filter((r) => r.valA > r.valB).length;
          const winsB = rows.filter((r) => r.valB > r.valA).length;

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCompareModal(false)}
              className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.96, y: 16 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.96, y: 16 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-3xl paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl max-h-[92vh] overflow-y-auto custom-scrollbar space-y-5"
              >
                <div className="flex items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
                  <div>
                    <span className="text-[10px] font-mono font-black uppercase tracking-widest text-amber-700 dark:text-amber-400 block">
                      Hall of Fame Head-to-Head
                    </span>
                    <h3 className="text-xl sm:text-2xl font-display font-black text-[var(--text-primary)] uppercase tracking-tight">
                      Compare Legends
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCompareModal(false)}
                    className="min-w-[40px] min-h-[40px] rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                    aria-label="Close comparison"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-center">
                  <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 font-bold block">
                      Legend A
                    </label>
                    <select
                      value={compareIdxA}
                      onChange={(e) => setCompareIdxA(Number(e.target.value))}
                      className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-amber-500"
                    >
                      {comparableLegends.map((pl, idx) => (
                        <option key={`${pl.name}_${idx}`} value={idx}>
                          {pl.name} ({pl.position} • {pl.goatScore.toLocaleString()} GOAT)
                        </option>
                      ))}
                    </select>
                    <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between">
                      <span>{pA.nation} • {pA.position}</span>
                      <span className="font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400">
                        {winsA} categories won
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const prevA = compareIdxA;
                      setCompareIdxA(compareIdxB);
                      setCompareIdxB(prevA);
                    }}
                    title="Swap Legends"
                    className="mx-auto w-10 h-10 rounded-full paper-darker border border-[var(--border-color)] hover:border-amber-500/50 flex items-center justify-center text-[var(--text-secondary)] hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                  </button>

                  <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-sky-700 dark:text-sky-400 font-bold block">
                      Legend B
                    </label>
                    <select
                      value={compareIdxB}
                      onChange={(e) => setCompareIdxB(Number(e.target.value))}
                      className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-sky-500"
                    >
                      {comparableLegends.map((pl, idx) => (
                        <option key={`${pl.name}_${idx}`} value={idx}>
                          {pl.name} ({pl.position} • {pl.goatScore.toLocaleString()} GOAT)
                        </option>
                      ))}
                    </select>
                    <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between">
                      <span>{pB.nation} • {pB.position}</span>
                      <span className="font-mono tabular-nums font-bold text-sky-700 dark:text-sky-400">
                        {winsB} categories won
                      </span>
                    </div>
                  </div>
                </div>

                {/* Comparison Stat Ledger */}
                <div className="rounded-2xl paper-darker border border-[var(--border-color)] overflow-hidden">
                  <div className="grid grid-cols-3 px-4 py-2.5 border-b border-[var(--border-color)] text-[10px] font-mono font-black uppercase tracking-wider text-[var(--text-muted)]">
                    <span className="truncate text-amber-700 dark:text-amber-400">{pA.name}</span>
                    <span className="text-center">Metric</span>
                    <span className="text-right truncate text-sky-700 dark:text-sky-400">{pB.name}</span>
                  </div>
                  <div className="divide-y divide-[var(--border-color)]/60">
                    {rows.map((r) => {
                      const aWins = r.valA > r.valB;
                      const bWins = r.valB > r.valA;
                      const fmt = r.format || ((v: number) => String(v));
                      return (
                        <div key={r.label} className="grid grid-cols-3 items-center px-4 py-2.5 text-xs">
                          <span
                            className={`font-mono tabular-nums font-bold ${
                              aWins ? "text-emerald-700 dark:text-emerald-400 font-black" : "text-[var(--text-secondary)]"
                            }`}
                          >
                            {fmt(r.valA)}
                          </span>
                          <span className="text-center text-[11px] font-semibold text-[var(--text-muted)]">
                            {r.label}
                          </span>
                          <span
                            className={`text-right font-mono tabular-nums font-bold ${
                              bWins ? "text-emerald-700 dark:text-emerald-400 font-black" : "text-[var(--text-secondary)]"
                            }`}
                          >
                            {fmt(r.valB)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
