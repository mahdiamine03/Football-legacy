import React, { useState, useMemo, useEffect, useRef } from "react";
import { scrollAppTo } from "../utils/scroll";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Search,
  Trophy,
  Calendar,
  Shield,
  MapPin,
  Sparkles,
  Award,
  Star,
  TrendingUp,
  History,
  BookOpen,
  Clock,
  Crown,
  ChevronDown,
  ChevronUp,
  Bookmark,
  BookmarkCheck,
  Grid,
  List,
  Copy,
  Check,
  X,
  BarChart3,
  Flame,
  Globe,
  Zap,
  Medal,
} from "lucide-react";
import { INITIAL_RECORDS } from "../data/recordsBook";
import { checkMuseumAndRecordsAchievements } from "../data/achievements";
import { CustomPlayer, FootballRecord } from "../types";
import { getGameStorage } from "../utils/storage";

interface Props {
  onBack: () => void;
}

type FilterCategory =
  | "all"
  | "broken"
  | "career"
  | "seasonal"
  | "club"
  | "league"
  | "international"
  | "transfer"
  | "longevity"
  | "award"
  | "legacy"
  | "bookmarked";

type SortOption = "default" | "value-desc" | "name-asc" | "closest";

interface UserPeakStat {
  value: number;
  playerName: string;
  isRecordBroken: boolean;
  brokenYear?: number;
}

const BOOKMARKS_KEY = "world_records_bookmarks";

function loadSavedBookmarks(): Set<string> {
  try {
    const raw = getGameStorage().getItem(BOOKMARKS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function loadHallOfFame(): CustomPlayer[] {
  try {
    const raw = getGameStorage().getItem("legacy_hall_of_fame");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function computeLegendMetricForRecord(
  record: FootballRecord,
  legends: CustomPlayer[],
): UserPeakStat | null {
  if (legends.length === 0) return null;

  let best: UserPeakStat | null = null;
  const isLowerBetter = record.id === "long_youngest_bdo";

  const consider = (val: number, playerName: string, isBroken: boolean, brokenYear?: number) => {
    if (!Number.isFinite(val) || val <= 0) return;
    if (!best) {
      best = { value: val, playerName, isRecordBroken: isBroken, brokenYear };
      return;
    }
    const beatsCurrent = isLowerBetter ? val < best.value : val > best.value;
    if (beatsCurrent || (isBroken && !best.isRecordBroken)) {
      best = {
        value: beatsCurrent ? val : best.value,
        playerName: beatsCurrent ? playerName : best.playerName,
        isRecordBroken: best.isRecordBroken || isBroken,
        brokenYear: brokenYear ?? best.brokenYear,
      };
    }
  };

  for (const player of legends) {
    const seasons = (player.careerSeasons || []).filter((s) => s.club !== "Past Career Summary");
    const bookEntry = (player.recordsBook || []).find((r) => r.id === record.id);
    const brokenByBook = Boolean(bookEntry?.brokenByPlayer);
    const brokenByList = Boolean(
      (player.recordsBroken || []).some(
        (name) => name.toLowerCase() === record.name.toLowerCase(),
      ),
    );
    const isBroken = brokenByBook || brokenByList;

    if (brokenByBook && bookEntry) {
      consider(
        bookEntry.playerValueAtBreak ?? bookEntry.value,
        player.name,
        true,
        bookEntry.brokenYear,
      );
      continue;
    }

    const stats = player.careerStats;
    let val = 0;

    switch (record.id) {
      case "career_goals":
        val = stats?.totalGoals || 0;
        break;
      case "career_assists":
        val = stats?.totalAssists || 0;
        break;
      case "career_appearances":
        val = stats?.totalMatches || 0;
        break;
      case "career_trophies":
        val =
          (stats?.leagueTitles || 0) +
          (stats?.championsLeagues || 0) +
          (stats?.worldCups || 0) +
          (stats?.continentalCups || 0) +
          (stats?.domesticCups || 0);
        break;
      case "career_clean_sheets":
        val = stats?.totalCleanSheets || 0;
        break;
      case "career_league_titles":
        val = stats?.leagueTitles || 0;
        break;
      case "career_ucl_goals":
        val = Math.round((stats?.totalGoals || 0) * 0.16);
        break;
      case "career_ucl_assists":
        val = Math.round((stats?.totalAssists || 0) * 0.14);
        break;
      case "season_goals":
        val = seasons.reduce((m, s) => Math.max(m, s.goals || 0), 0);
        break;
      case "season_assists":
        val = seasons.reduce((m, s) => Math.max(m, s.assists || 0), 0);
        break;
      case "season_matches":
        val = seasons.reduce((m, s) => Math.max(m, s.matches || 0), 0);
        break;
      case "season_rating":
        val =
          stats?.highestSeasonRating ||
          seasons.reduce((m, s) => Math.max(m, s.averageRating || 0), 0);
        break;
      case "season_motm":
        val = seasons.reduce((m, s) => Math.max(m, s.motms || 0), 0);
        break;
      case "season_clean_sheets":
        val = seasons.reduce((m, s) => Math.max(m, s.cleanSheets || 0), 0);
        break;
      case "award_ballondor":
      case "award_fifa_the_best":
        val = stats?.ballonDors || 0;
        break;
      case "award_golden_boots":
        val = stats?.goldenBoots || 0;
        break;
      case "award_golden_shoe_euro":
        val = stats?.europeanGoldenShoes || 0;
        break;
      case "intl_goals":
        val = stats?.nationalGoals || 0;
        break;
      case "intl_caps":
        val = stats?.nationalMatches || 0;
        break;
      case "intl_worldcup_titles":
        val = stats?.worldCups || 0;
        break;
      case "legacy_goat_score":
        val = player.goatScore || 0;
        break;
      case "long_top_tier_seasons":
        val = seasons.length;
        break;
      default:
        val = isBroken ? record.value : 0;
        break;
    }

    if (val > 0 || isBroken) {
      consider(val || record.value, player.name, isBroken, bookEntry?.brokenYear);
    }
  }

  return best;
}

export default function WorldRecordsScreen({ onBack }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>("all");

  useEffect(() => {
    scrollAppTo(0, 0);
  }, [selectedCategory]);
  const [sortOption, setSortOption] = useState<SortOption>("default");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => loadSavedBookmarks());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(30);
  const [hallOfFame] = useState<CustomPlayer[]>(() => loadHallOfFame());

  // Evaluate achievements for broken records & Hall of Fame immortality
  useEffect(() => {
    const brokenTotal = hallOfFame.reduce((acc, p) => {
      const fromBook = (p.recordsBook || []).filter((r) => r.brokenByPlayer).length;
      const fromList = (p.recordsBroken || []).length;
      return acc + Math.max(fromBook, fromList);
    }, 0);

    checkMuseumAndRecordsAchievements({
      brokenRecordsCount: brokenTotal,
      hallOfFame,
    });
  }, [hallOfFame]);

  useEffect(() => {
    setVisibleCount(30);
  }, [searchTerm, selectedCategory, sortOption]);

  // Persist bookmarked target records
  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      try {
        getGameStorage().setItem(BOOKMARKS_KEY, JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  };

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Copy target record details to clipboard
  const copyRecordTarget = (record: FootballRecord, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const text = `${record.name}: ${record.holder} (${record.value} ${record.unit})`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(record.id);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedId(null), 2000);
  };

  // Map Hall of Fame peak & broken records against every World Record
  const recordPeaks = useMemo(() => {
    const map = new Map<string, UserPeakStat | null>();
    INITIAL_RECORDS.forEach((rec) => {
      map.set(rec.id, computeLegendMetricForRecord(rec, hallOfFame));
    });
    return map;
  }, [hallOfFame]);

  const brokenByPlayerIds = useMemo(() => {
    const set = new Set<string>();
    recordPeaks.forEach((peak, id) => {
      if (peak?.isRecordBroken) set.add(id);
    });
    return set;
  }, [recordPeaks]);

  // Compute Category Counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: INITIAL_RECORDS.length,
      broken: brokenByPlayerIds.size,
      bookmarked: bookmarkedIds.size,
    };
    INITIAL_RECORDS.forEach((rec) => {
      counts[rec.category] = (counts[rec.category] || 0) + 1;
    });
    return counts;
  }, [bookmarkedIds, brokenByPlayerIds]);

  // Top Record Holders Summary Data (dynamically incorporates user's broken records)
  const topHolders = useMemo(() => {
    const holderCounts: Record<string, number> = {};
    INITIAL_RECORDS.forEach((rec) => {
      const peak = recordPeaks.get(rec.id);
      const effectiveHolder =
        peak?.isRecordBroken ? peak.playerName : rec.holder.split("/")[0].trim();
      holderCounts[effectiveHolder] = (holderCounts[effectiveHolder] || 0) + 1;
    });
    return Object.entries(holderCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [recordPeaks]);

  const categories: {
    value: FilterCategory;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      value: "all",
      label: "All Records",
      icon: <BookOpen className="w-3.5 h-3.5" />,
    },
    ...(brokenByPlayerIds.size > 0
      ? [
          {
            value: "broken" as FilterCategory,
            label: "Held by You",
            icon: <Medal className="w-3.5 h-3.5 text-emerald-500" />,
          },
        ]
      : []),
    {
      value: "career",
      label: "Career All-Time",
      icon: <Trophy className="w-3.5 h-3.5 text-amber-500" />,
    },
    {
      value: "seasonal",
      label: "Single Season",
      icon: <Calendar className="w-3.5 h-3.5 text-emerald-500" />,
    },
    {
      value: "club",
      label: "Club Specific",
      icon: <Shield className="w-3.5 h-3.5 text-indigo-500" />,
    },
    {
      value: "league",
      label: "League Specific",
      icon: <Star className="w-3.5 h-3.5 text-sky-500" />,
    },
    {
      value: "international",
      label: "International",
      icon: <MapPin className="w-3.5 h-3.5 text-red-500" />,
    },
    {
      value: "transfer",
      label: "Transfers",
      icon: <TrendingUp className="w-3.5 h-3.5 text-teal-500" />,
    },
    {
      value: "longevity",
      label: "Longevity",
      icon: <Clock className="w-3.5 h-3.5 text-purple-500" />,
    },
    {
      value: "award",
      label: "Awards",
      icon: <Award className="w-3.5 h-3.5 text-pink-500" />,
    },
    {
      value: "legacy",
      label: "Immortal Legacy",
      icon: <Crown className="w-3.5 h-3.5 text-amber-500" />,
    },
    {
      value: "bookmarked",
      label: "Saved Targets",
      icon: <Bookmark className="w-3.5 h-3.5 text-amber-400" />,
    },
  ];

  const getCategoryTheme = (cat: FootballRecord["category"]) => {
    switch (cat) {
      case "career":
        return {
          icon: <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
          accent: "text-amber-700 dark:text-amber-400",
        };
      case "seasonal":
        return {
          icon: <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
          accent: "text-emerald-700 dark:text-emerald-400",
        };
      case "club":
        return {
          icon: <Shield className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />,
          accent: "text-indigo-700 dark:text-indigo-400",
        };
      case "league":
        return {
          icon: <Star className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />,
          accent: "text-sky-700 dark:text-sky-400",
        };
      case "international":
        return {
          icon: <MapPin className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />,
          accent: "text-red-700 dark:text-red-400",
        };
      case "transfer":
        return {
          icon: <TrendingUp className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />,
          accent: "text-teal-700 dark:text-teal-400",
        };
      case "longevity":
        return {
          icon: <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />,
          accent: "text-purple-700 dark:text-purple-400",
        };
      case "award":
        return {
          icon: <Award className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />,
          accent: "text-pink-700 dark:text-pink-400",
        };
      case "legacy":
        return {
          icon: <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
          accent: "text-amber-700 dark:text-amber-400",
        };
      default:
        return {
          icon: <BookOpen className="w-3.5 h-3.5 text-[var(--text-muted)]" />,
          accent: "text-[var(--text-secondary)]",
        };
    }
  };

  // Filter and Sort Records
  const filteredRecords = useMemo(() => {
    let records = INITIAL_RECORDS.filter((record) => {
      const peak = recordPeaks.get(record.id);
      const matchesCategory =
        selectedCategory === "all"
          ? true
          : selectedCategory === "broken"
          ? Boolean(peak?.isRecordBroken)
          : selectedCategory === "bookmarked"
          ? bookmarkedIds.has(record.id)
          : record.category === selectedCategory;

      const query = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !query ||
        record.name.toLowerCase().includes(query) ||
        record.holder.toLowerCase().includes(query) ||
        (peak?.playerName && peak.playerName.toLowerCase().includes(query)) ||
        record.description.toLowerCase().includes(query) ||
        (record.scope && record.scope.toLowerCase().includes(query)) ||
        (record.previousHolders &&
          record.previousHolders.some((ph) =>
            ph.holder.toLowerCase().includes(query)
          ));

      return matchesCategory && matchesSearch;
    });

    if (sortOption === "value-desc") {
      records = [...records].sort((a, b) => b.value - a.value);
    } else if (sortOption === "name-asc") {
      records = [...records].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOption === "closest") {
      records = [...records].sort((a, b) => {
        const peakA = recordPeaks.get(a.id);
        const peakB = recordPeaks.get(b.id);
        const pctA = peakA
          ? a.id === "long_youngest_bdo"
            ? (a.value / Math.max(1, peakA.value)) * 100
            : (peakA.value / Math.max(1, a.value)) * 100
          : -1;
        const pctB = peakB
          ? b.id === "long_youngest_bdo"
            ? (b.value / Math.max(1, peakB.value)) * 100
            : (peakB.value / Math.max(1, b.value)) * 100
          : -1;
        return pctB - pctA;
      });
    }

    return records;
  }, [searchTerm, selectedCategory, sortOption, bookmarkedIds, recordPeaks]);

  const quickSearchChips = [
    "Cristiano Ronaldo",
    "Lionel Messi",
    "Pelé",
    "Champions League",
    "World Cup",
  ];

  const careerGoalsPeak = recordPeaks.get("career_goals");
  const careerAssistsPeak = recordPeaks.get("career_assists");

  return (
    <div
      id="world-records-screen"
      className="min-h-[calc(100dvh-4.5rem)] text-[var(--text-primary)] w-full relative pb-16"
    >
      <div className="w-full max-w-full py-2 sm:py-4 relative z-10">
        {/* Navigation Bar & Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            id="wr-back-btn"
            onClick={onBack}
            className="group flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors px-3.5 py-2 min-h-[42px] rounded-lg paper-bg hover:paper-darker border border-[var(--border-color)] shadow-xs self-start cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span className="font-semibold text-xs tracking-wide">Main Menu</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
            <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Global Benchmarks Archive</span>
          </div>
        </div>

        {/* Hero Header Title */}
        <header className="mb-7 border-b border-[var(--border-color)] pb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] uppercase font-display">
                World Records Book
              </h1>
              <p className="text-[var(--text-muted)] text-xs sm:text-sm mt-0.5 max-w-2xl font-medium">
                {hallOfFame.length > 0
                  ? `Benchmarking your ${hallOfFame.length} Hall of Fame legend${hallOfFame.length === 1 ? "" : "s"} against official football history.`
                  : "The pinnacle milestones across football history. Compare your drafted player's career against these legendary benchmarks."}
              </p>
            </div>
          </div>

          {/* Leaders At A Glance Metric Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between text-[var(--text-muted)] text-[10px] uppercase font-bold tracking-wider mb-1">
                <span>Total Records</span>
                <Globe className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <div className="text-xl font-black text-[var(--text-primary)] font-mono tabular-nums">
                {INITIAL_RECORDS.length}{" "}
                <span className="text-xs font-normal text-[var(--text-muted)] font-sans">
                  Milestones
                </span>
              </div>
            </div>

            <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between text-[var(--text-muted)] text-[10px] uppercase font-bold tracking-wider mb-1">
                <span>Broken by Your Legends</span>
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                {brokenByPlayerIds.size}{" "}
                <span className="text-xs font-normal text-[var(--text-muted)] font-sans">
                  / {INITIAL_RECORDS.length} Claimed
                </span>
              </div>
            </div>

            <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between text-[var(--text-muted)] text-[10px] uppercase font-bold tracking-wider mb-1">
                <span>Goals Standard</span>
                <Flame className="w-3.5 h-3.5 text-red-500" />
              </div>
              <div className="text-xl font-black text-amber-500 font-mono tabular-nums truncate">
                {careerGoalsPeak?.isRecordBroken ? careerGoalsPeak.value : 938}{" "}
                <span className="text-xs font-normal text-[var(--text-muted)] font-sans">
                  {careerGoalsPeak?.isRecordBroken
                    ? `(${careerGoalsPeak.playerName})`
                    : careerGoalsPeak
                    ? `(Your Best: ${careerGoalsPeak.value})`
                    : "(C. Ronaldo)"}
                </span>
              </div>
            </div>

            <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between text-[var(--text-muted)] text-[10px] uppercase font-bold tracking-wider mb-1">
                <span>Assists Standard</span>
                <Zap className="w-3.5 h-3.5 text-sky-500" />
              </div>
              <div className="text-xl font-black text-sky-500 font-mono tabular-nums truncate">
                {careerAssistsPeak?.isRecordBroken ? careerAssistsPeak.value : 388}{" "}
                <span className="text-xs font-normal text-[var(--text-muted)] font-sans">
                  {careerAssistsPeak?.isRecordBroken
                    ? `(${careerAssistsPeak.playerName})`
                    : careerAssistsPeak
                    ? `(Your Best: ${careerAssistsPeak.value})`
                    : "(L. Messi)"}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Top Record Holders Highlight Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs uppercase font-extrabold tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-500" />
              Most World Records Held
            </h2>
            <span className="text-[11px] text-[var(--text-faint)] font-mono">
              Click any holder to filter
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {topHolders.map(([holderName, count], idx) => (
              <button
                type="button"
                key={`${holderName}-${idx}`}
                onClick={() => setSearchTerm(holderName)}
                className="group text-left cursor-pointer paper-bg hover:paper-darker border border-[var(--border-color)] hover:border-amber-500/50 rounded-xl p-3 transition-all flex items-center justify-between shadow-sm"
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[10px] font-mono font-bold text-amber-500 tabular-nums">
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-primary)] group-hover:text-amber-500 transition-colors truncate block">
                      {holderName}
                    </span>
                  </div>
                  <span className="text-[10px] text-[var(--text-muted)] block font-medium tabular-nums">
                    {count} World {count === 1 ? "Record" : "Records"}
                  </span>
                </div>
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-500 flex items-center justify-center font-bold text-xs shrink-0 font-mono tabular-nums">
                  {count}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filtering Controls */}
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
              <input
                id="wr-search-input"
                type="text"
                placeholder="Search records, holders (Messi, Ronaldo...), leagues, competitions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full paper-bg border border-[var(--border-color)] focus:border-amber-500 rounded-xl pl-10 pr-9 py-3 text-[var(--text-primary)] text-xs sm:text-sm outline-none transition-all placeholder:text-[var(--text-muted)] font-medium"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-full paper-darker cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <select
                id="wr-sort-select"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                className="paper-bg border border-[var(--border-color)] text-[var(--text-primary)] text-xs rounded-xl px-3 py-3 font-semibold outline-none transition-colors cursor-pointer"
              >
                <option value="default">Default Order</option>
                <option value="value-desc">Highest Record Value</option>
                <option value="name-asc">Alphabetical (A-Z)</option>
                {hallOfFame.length > 0 && (
                  <option value="closest">Closest to Your HoF Peak</option>
                )}
              </select>

              <div className="flex items-center paper-darker border border-[var(--border-color)] rounded-xl p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-amber-500 text-slate-950 font-bold"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                  title="Grid View"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    viewMode === "list"
                      ? "bg-amber-500 text-slate-950 font-bold"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                  title="List View"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Search Tags */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
            <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold shrink-0">
              Quick Filter:
            </span>
            {quickSearchChips.map((chip) => (
              <button
                type="button"
                key={chip}
                onClick={() => setSearchTerm(searchTerm === chip ? "" : chip)}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg border text-[11px] font-medium transition-all shrink-0 cursor-pointer ${
                  searchTerm === chip
                    ? "bg-amber-500/20 border-amber-500/50 text-amber-700 dark:text-amber-400 font-bold"
                    : "paper-bg border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-amber-500/30"
                }`}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Category Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const count = categoryCounts[cat.value] || 0;
              const isSelected = selectedCategory === cat.value;
              return (
                <button
                  type="button"
                  key={cat.value}
                  id={`cat-filter-${cat.value}`}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl border font-bold text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? "bg-amber-500 border-amber-500 text-slate-950 font-extrabold shadow-sm"
                      : "paper-bg hover:paper-darker border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {cat.icon}
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] font-mono tabular-nums ${
                      isSelected ? "text-slate-950/80 font-black" : "text-[var(--text-faint)]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Counter Bar */}
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-4 px-1">
          <span>
            Showing <strong className="text-[var(--text-primary)] font-mono tabular-nums">{filteredRecords.length}</strong>{" "}
            {filteredRecords.length === 1 ? "record" : "records"}
            {selectedCategory !== "all" && (
              <>
                {" "}
                in <span className="text-amber-500 capitalize font-semibold">{selectedCategory}</span>
              </>
            )}
          </span>
          {bookmarkedIds.size > 0 && (
            <button
              type="button"
              onClick={() => setSelectedCategory("bookmarked")}
              className="text-amber-500 flex items-center gap-1 font-medium hover:underline cursor-pointer"
            >
              <Bookmark className="w-3 h-3" />
              <span className="tabular-nums">
                {bookmarkedIds.size} saved {bookmarkedIds.size === 1 ? "target" : "targets"}
              </span>
            </button>
          )}
        </div>

        {/* Records Display Grid/List */}
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 gap-4"
              : "flex flex-col gap-3"
          }
        >
          {filteredRecords.length > 0 ? (
            filteredRecords.slice(0, visibleCount).map((record) => {
              const theme = getCategoryTheme(record.category);
              const isExpanded = expandedRecordId === record.id;
              const isBookmarked = bookmarkedIds.has(record.id);
              const peak = recordPeaks.get(record.id);
              const isHeldByUser = Boolean(peak?.isRecordBroken);
              const isLowerBetter = record.id === "long_youngest_bdo";

              const effectiveHolder = isHeldByUser && peak ? peak.playerName : record.holder;
              const effectiveValue =
                isHeldByUser && peak && (isLowerBetter ? peak.value < record.value : peak.value > record.value)
                  ? peak.value
                  : record.value;

              const progressPct = peak
                ? isLowerBetter
                  ? peak.value <= record.value
                    ? 100
                    : Math.max(0, Math.min(99, Math.round((record.value / peak.value) * 100)))
                  : Math.max(0, Math.min(100, Math.round((peak.value / Math.max(1, record.value)) * 100)))
                : 0;

              return (
                <article
                  key={record.id}
                  id={`record-card-${record.id}`}
                  className={`cv-auto group paper-bg border rounded-2xl p-5 flex flex-col justify-between transition-colors relative ${
                    isHeldByUser
                      ? "border-emerald-500/50"
                      : isBookmarked
                      ? "border-amber-500/50"
                      : "border-[var(--border-color)] hover:border-amber-500/40"
                  }`}
                >
                  <div>
                    {/* Top Metadata Row */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono uppercase tracking-wider">
                        <span className={`inline-flex items-center gap-1.5 font-extrabold ${theme.accent}`}>
                          {theme.icon}
                          <span>{record.category}</span>
                        </span>
                        {record.scope && (
                          <>
                            <span aria-hidden="true" className="text-[var(--text-faint)]">
                              ·
                            </span>
                            <span className="text-[var(--text-muted)] font-semibold">
                              {record.scope}
                            </span>
                          </>
                        )}
                        {isHeldByUser && (
                          <>
                            <span aria-hidden="true" className="text-[var(--text-faint)]">
                              ·
                            </span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-black">
                              Record Shattered
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => copyRecordTarget(record, e)}
                          title="Copy target benchmark"
                          className="p-1.5 rounded-lg paper-darker hover:paper-bg text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-color)] transition-colors cursor-pointer"
                        >
                          {copiedId === record.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => toggleBookmark(record.id, e)}
                          title={isBookmarked ? "Remove Target" : "Save Target"}
                          className={`p-1.5 rounded-lg transition-colors border cursor-pointer ${
                            isBookmarked
                              ? "bg-amber-500/20 text-amber-500 border-amber-500/30"
                              : "paper-darker hover:paper-bg text-[var(--text-muted)] hover:text-amber-500 border-[var(--border-color)]"
                          }`}
                        >
                          {isBookmarked ? (
                            <BookmarkCheck className="w-3.5 h-3.5 text-amber-500" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Record Title & Description */}
                    <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] uppercase tracking-tight group-hover:text-amber-500 transition-colors mb-1.5 font-sans">
                      {record.name}
                    </h3>
                    <p className="text-[var(--text-muted)] text-xs leading-relaxed mb-4 font-normal">
                      {record.description}
                    </p>

                    {/* Current Holder & Value Banner */}
                    <div className="paper-darker border border-[var(--border-color)] rounded-xl p-3.5 mb-3 flex items-center justify-between gap-3">
                      <div className="min-w-0 flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 ${
                            isHeldByUser
                              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-500"
                              : "bg-amber-500/10 border-amber-500/30 text-amber-500"
                          }`}
                        >
                          <Crown className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[9px] text-[var(--text-faint)] uppercase font-bold tracking-wider block mb-0.5">
                            {isHeldByUser ? "YOUR HALL OF FAME HOLDER" : "ALL-TIME HOLDER"}
                          </span>
                          <span
                            className={`font-extrabold text-xs sm:text-sm truncate block font-sans ${
                              isHeldByUser
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-[var(--text-primary)]"
                            }`}
                          >
                            {effectiveHolder}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[9px] text-amber-500/90 uppercase font-bold tracking-wider block mb-0.5">
                          WORLD BENCHMARK
                        </span>
                        <span
                          className={`font-black text-base sm:text-lg font-mono tabular-nums ${
                            isHeldByUser ? "text-emerald-500" : "text-amber-500"
                          }`}
                        >
                          {effectiveValue}{" "}
                          <span className="text-xs font-medium text-[var(--text-muted)] font-sans">
                            {record.unit}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* User Legend Comparison Bar */}
                    {peak && (
                      <div className="px-3 py-2.5 rounded-xl border border-[var(--border-color)] paper-bg mb-3 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                          <span className="text-[var(--text-muted)] flex items-center gap-1.5 truncate">
                            <BarChart3 className="w-3 h-3 text-[var(--theme-accent)] shrink-0" />
                            <span className="truncate">
                              Your Best: <strong className="text-[var(--text-primary)]">{peak.playerName}</strong>
                            </span>
                          </span>
                          <span
                            className={`font-bold shrink-0 ${
                              isHeldByUser ? "text-emerald-500" : "text-[var(--theme-accent)]"
                            }`}
                          >
                            {peak.value} {record.unit} ({progressPct}%)
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full overflow-hidden paper-darker">
                          <div
                            className={`h-full transition-all duration-300 ${
                              isHeldByUser ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Expandable Historic Timeline */}
                  {((record.previousHolders && record.previousHolders.length > 0) || isHeldByUser) && (
                    <div className="mt-1 pt-3 border-t border-[var(--border-color)]">
                      <button
                        type="button"
                        onClick={() => setExpandedRecordId(isExpanded ? null : record.id)}
                        className="w-full flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors py-1 cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
                          <History className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          Breakthrough History ({(record.previousHolders?.length || 0) + (isHeldByUser ? 1 : 0)}{" "}
                          {(record.previousHolders?.length || 0) + (isHeldByUser ? 1 : 0) === 1
                            ? "earlier holder"
                            : "earlier holders"}
                          )
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[var(--text-muted)]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
                        )}
                      </button>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden mt-3 pt-2 pl-2 border-l border-[var(--border-color)] space-y-2.5 ml-1.5"
                          >
                            {isHeldByUser && (
                              <div className="relative pl-3 text-xs">
                                <div className="absolute left-[-13px] top-[5px] w-1.5 h-1.5 rounded-full bg-amber-500 border border-[var(--bg-primary)]" />
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[var(--text-primary)] font-semibold">
                                    {record.holder}
                                  </span>
                                  <span className="text-amber-500 font-mono text-[11px] tabular-nums">
                                    {record.value} {record.unit}
                                  </span>
                                </div>
                                <span className="text-[10px] text-emerald-500 block mt-0.5 font-medium">
                                  Surpassed by {peak?.playerName}
                                  {peak?.brokenYear ? ` in ${peak.brokenYear}` : ""}
                                </span>
                              </div>
                            )}
                            {(record.previousHolders || []).map((prev) => (
                              <div
                                key={`${prev.holder}-${prev.year}`}
                                className="relative pl-3 text-xs"
                              >
                                <div className="absolute left-[-13px] top-[5px] w-1.5 h-1.5 rounded-full bg-[var(--border-color)] border border-[var(--bg-primary)]" />
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[var(--text-primary)] font-semibold">
                                    {prev.holder}
                                  </span>
                                  <span className="text-amber-500 font-mono text-[11px] tabular-nums">
                                    {prev.value} {record.unit}
                                  </span>
                                </div>
                                {prev.year && (
                                  <span className="text-[10px] text-[var(--text-muted)] block mt-0.5 font-medium">
                                    Established in {prev.year}
                                  </span>
                                )}
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </article>
              );
            })
          ) : (
            <div className="col-span-full py-16 text-center border border-dashed border-[var(--border-color)] rounded-2xl paper-bg">
              <BookOpen className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3" />
              <p className="text-[var(--text-primary)] font-bold text-sm mb-1">
                No Matching World Records Found
              </p>
              <p className="text-[var(--text-muted)] text-xs max-w-sm mx-auto">
                Try searching for specific legends like &ldquo;Messi&rdquo;, &ldquo;Ronaldo&rdquo;, &ldquo;Pelé&rdquo;, or pick another category tab.
              </p>
              {(searchTerm || selectedCategory !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("all");
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </div>
        {filteredRecords.length > visibleCount && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 30)}
              className="px-5 py-2.5 rounded-xl paper-bg border border-[var(--border-color)] hover:border-amber-500/60 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              Load More Records ({filteredRecords.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
