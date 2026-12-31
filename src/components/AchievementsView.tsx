import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  Binoculars,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Landmark,
  Layers,
  Search,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import {
  ACHIEVEMENT_MODE_META,
  ACHIEVEMENTS,
  AchievementDef,
  AchievementMode,
  getAchievementPoints,
  getGlobalProfile,
  getUnlockedAchievements,
} from "../data/achievements";
import { AchievementIcon } from "./AchievementIcon";

type ModeFilter = "all" | AchievementMode;
type StatusFilter = "all" | "unlocked" | "locked";
type SortOption = "default" | "unlocked_first" | "points_desc" | "alpha";

const CATEGORY_LABELS: Record<string, string> = {
  all: "All Tiers",
  gameplay: "Common & Gameplay",
  progress: "Progress Milestones",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
  mythic: "Mythic",
  wealth: "Wealth & Empire",
  drama: "Drama & Scandals",
  era: "Eras & Time",
  secret: "Secret & Ultra Secret",
};

const MODE_ORDER: AchievementMode[] = [
  "journey",
  "agent",
  "scout",
  "quiz",
  "draft",
  "timelines",
  "museum_records",
  "global",
];

const getModeIcon = (mode: ModeFilter) => {
  switch (mode) {
    case "journey":
      return Trophy;
    case "agent":
      return Briefcase;
    case "scout":
      return Binoculars;
    case "quiz":
      return BookOpen;
    case "draft":
      return Layers;
    case "timelines":
      return Clock;
    case "museum_records":
      return Landmark;
    case "global":
      return Globe;
    default:
      return Sparkles;
  }
};

export const AchievementsView: React.FC = () => {
  const [unlocked, setUnlocked] = useState(() => getUnlockedAchievements());
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMode, setSelectedMode] = useState<ModeFilter>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("default");

  useEffect(() => {
    const refresh = () => {
      setUnlocked([...getUnlockedAchievements()]);
    };
    window.addEventListener("achievement_unlocked", refresh);
    return () => window.removeEventListener("achievement_unlocked", refresh);
  }, []);

  const globalProfile = getGlobalProfile();

  const unlockedMap = useMemo(() => {
    const map = new Map<string, number>();
    unlocked.forEach((u) => map.set(u.id, u.unlockedAt));
    return map;
  }, [unlocked]);

  const { totalUnlockedCount, completionPercent, earnedPoints, totalPoints, modeBreakdown } =
    useMemo(() => {
      let earned = 0;
      let possible = 0;
      let count = 0;

      const perMode: Record<
        AchievementMode,
        { total: number; unlocked: number; points: number; maxPoints: number }
      > = {
        journey: { total: 0, unlocked: 0, points: 0, maxPoints: 0 },
        agent: { total: 0, unlocked: 0, points: 0, maxPoints: 0 },
        scout: { total: 0, unlocked: 0, points: 0, maxPoints: 0 },
        quiz: { total: 0, unlocked: 0, points: 0, maxPoints: 0 },
        draft: { total: 0, unlocked: 0, points: 0, maxPoints: 0 },
        timelines: { total: 0, unlocked: 0, points: 0, maxPoints: 0 },
        museum_records: { total: 0, unlocked: 0, points: 0, maxPoints: 0 },
        global: { total: 0, unlocked: 0, points: 0, maxPoints: 0 },
      };

      ACHIEVEMENTS.forEach((a) => {
        const pts = getAchievementPoints(a.category);
        possible += pts;
        perMode[a.mode].total += 1;
        perMode[a.mode].maxPoints += pts;

        if (unlockedMap.has(a.id)) {
          count += 1;
          earned += pts;
          perMode[a.mode].unlocked += 1;
          perMode[a.mode].points += pts;
        }
      });

      const pct = ACHIEVEMENTS.length > 0 ? Math.round((count / ACHIEVEMENTS.length) * 100) : 0;
      return {
        totalUnlockedCount: count,
        completionPercent: pct,
        earnedPoints: earned,
        totalPoints: possible,
        modeBreakdown: perMode,
      };
    }, [unlockedMap]);

  const recentUnlocks = useMemo(() => {
    return [...unlocked]
      .sort((a, b) => b.unlockedAt - a.unlockedAt)
      .slice(0, 3)
      .map((u) => {
        const def = ACHIEVEMENTS.find((a) => a.id === u.id);
        return def ? { ...def, unlockedAt: u.unlockedAt } : null;
      })
      .filter(Boolean) as Array<AchievementDef & { unlockedAt: number }>;
  }, [unlocked]);

  const filteredAchievements = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    const list = ACHIEVEMENTS.filter((a) => {
      if (selectedMode !== "all" && a.mode !== selectedMode) return false;

      if (selectedCategory === "secret") {
        if (a.category !== "secret" && a.category !== "ultra_secret") return false;
      } else if (selectedCategory !== "all" && a.category !== selectedCategory) {
        return false;
      }

      const isUnlocked = unlockedMap.has(a.id);
      if (statusFilter === "unlocked" && !isUnlocked) return false;
      if (statusFilter === "locked" && isUnlocked) return false;

      if (query) {
        const isSecretLocked =
          (a.category === "secret" || a.category === "ultra_secret") && !isUnlocked;
        if (isSecretLocked) return false;
        const modeLabel = ACHIEVEMENT_MODE_META[a.mode].label.toLowerCase();
        return (
          a.title.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query) ||
          a.category.toLowerCase().includes(query) ||
          modeLabel.includes(query)
        );
      }

      return true;
    });

    if (sortBy === "unlocked_first") {
      return [...list].sort((a, b) => {
        const ua = unlockedMap.get(a.id) || 0;
        const ub = unlockedMap.get(b.id) || 0;
        if (Boolean(ua) !== Boolean(ub)) return ua ? -1 : 1;
        return ub - ua;
      });
    }
    if (sortBy === "points_desc") {
      return [...list].sort(
        (a, b) => getAchievementPoints(b.category) - getAchievementPoints(a.category)
      );
    }
    if (sortBy === "alpha") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [searchTerm, selectedMode, selectedCategory, statusFilter, sortBy, unlockedMap]);

  return (
    <div className="space-y-6">
      {/* Top Hero Summary: Completion + Trophy Score + Cumulative Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 paper-bg border border-[var(--border-color)] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                Cross-Mode Milestones Archive
              </div>
              <div className="flex items-baseline gap-2.5 mt-1">
                <span className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--text-primary)]">
                  {totalUnlockedCount}
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                  / {ACHIEVEMENTS.length} Unlocked · {completionPercent}%
                </span>
              </div>
            </div>

            <div className="text-right font-mono tabular-nums">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Legacy Score
              </div>
              <div className="text-xl font-black text-amber-500">
                {earnedPoints.toLocaleString()}{" "}
                <span className="text-xs font-normal text-[var(--text-muted)]">
                  / {totalPoints.toLocaleString()} pts
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 h-full transition-all duration-500"
                style={{ width: `${Math.max(completionPercent > 0 ? 3 : 0, completionPercent)}%` }}
              />
            </div>
            {recentUnlocks.length > 0 && (
              <div className="text-[11px] text-[var(--text-muted)] pt-1 truncate">
                Latest:{" "}
                <span className="font-semibold text-[var(--text-primary)]">
                  {recentUnlocks.map((r) => r.title).join(" · ")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Cumulative Cross-Career Stats */}
        <div className="lg:col-span-5 paper-bg border border-[var(--border-color)] rounded-xl p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 content-center">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Global Goals
            </div>
            <div className="text-lg font-black font-mono tabular-nums text-amber-500">
              {(globalProfile.stats?.totalGoals || 0).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Global Assists
            </div>
            <div className="text-lg font-black font-mono tabular-nums text-sky-500">
              {(globalProfile.stats?.totalAssists || 0).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Ballon d&apos;Ors
            </div>
            <div className="text-lg font-black font-mono tabular-nums text-amber-400">
              {(globalProfile.stats?.totalBallonDors || 0).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              World Cups · Seasons
            </div>
            <div className="text-lg font-black font-mono tabular-nums text-emerald-500">
              {globalProfile.stats?.totalWorldCups || 0}{" "}
              <span className="text-xs text-[var(--text-muted)] font-normal">
                · {(globalProfile.stats?.totalSeasons || 0).toLocaleString()} yrs
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mode Mastery Quick Cards */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)]">
            Mastery by Game Mode
          </span>
          {selectedMode !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedMode("all")}
              className="text-[11px] font-semibold text-[var(--theme-accent)] hover:underline cursor-pointer"
            >
              Show All Modes
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {MODE_ORDER.map((mode) => {
            const stat = modeBreakdown[mode];
            const meta = ACHIEVEMENT_MODE_META[mode];
            const pct = stat.total > 0 ? Math.round((stat.unlocked / stat.total) * 100) : 0;
            const ModeIcon = getModeIcon(mode);
            const active = selectedMode === mode;

            return (
              <button
                key={mode}
                type="button"
                onClick={() => setSelectedMode(active ? "all" : mode)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? "paper-darker border-[var(--theme-accent)] ring-1 ring-[var(--theme-accent)]/50"
                    : "paper-bg border-[var(--border-color)] hover:border-[var(--text-muted)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <ModeIcon className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                    <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                      {meta.shortLabel}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-bold tabular-nums text-[var(--text-muted)] shrink-0">
                    {stat.unlocked}/{stat.total}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: "var(--theme-accent)",
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search achievements by name, requirement, or mode..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full paper-darker border border-[var(--border-color)] focus:border-[var(--theme-accent)] rounded-lg pl-9 pr-8 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-[var(--border-color)] text-[var(--text-muted)] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label="Filter by rarity tier"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="min-h-[38px] paper-darker border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--theme-accent)] cursor-pointer"
            >
              {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort achievements"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-[38px] paper-darker border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--theme-accent)] cursor-pointer"
            >
              <option value="default">Default Order</option>
              <option value="unlocked_first">Unlocked First</option>
              <option value="points_desc">Highest Points</option>
              <option value="alpha">Alphabetical (A-Z)</option>
            </select>

            <div className="flex items-center paper-darker border border-[var(--border-color)] p-0.5 rounded-lg">
              {(["all", "unlocked", "locked"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-bold capitalize transition-colors cursor-pointer ${
                    statusFilter === s
                      ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mode Scroll Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          {(["all", ...MODE_ORDER] as ModeFilter[]).map((mode) => {
            const isSelected = selectedMode === mode;
            const label = mode === "all" ? "All Modes" : ACHIEVEMENT_MODE_META[mode].shortLabel;
            const count =
              mode === "all" ? ACHIEVEMENTS.length : modeBreakdown[mode].total;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setSelectedMode(mode)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[var(--theme-accent)] border-[var(--theme-accent)] text-white font-bold"
                    : "paper-darker border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {label}{" "}
                <span className="font-mono text-[10px] opacity-80 ml-0.5">
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)] px-1">
        <span>
          Showing <strong className="text-[var(--text-primary)] font-mono tabular-nums">{filteredAchievements.length}</strong>{" "}
          {filteredAchievements.length === 1 ? "milestone" : "milestones"}
          {selectedMode !== "all" && (
            <> in <strong className="text-[var(--text-primary)]">{ACHIEVEMENT_MODE_META[selectedMode].label}</strong></>
          )}
        </span>
        {(selectedMode !== "all" || selectedCategory !== "all" || statusFilter !== "all" || searchTerm) && (
          <button
            type="button"
            onClick={() => {
              setSelectedMode("all");
              setSelectedCategory("all");
              setStatusFilter("all");
              setSearchTerm("");
            }}
            className="text-[11px] font-semibold text-[var(--theme-accent)] hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Achievement Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredAchievements.map((a) => {
          const unlockedAt = unlockedMap.get(a.id);
          const isUnlocked = unlockedAt !== undefined;
          const isSecret = a.category === "secret" || a.category === "ultra_secret";
          const pts = getAchievementPoints(a.category);
          const modeLabel = ACHIEVEMENT_MODE_META[a.mode].shortLabel;
          const tierLabel = a.category.replace("_", " ");

          if (isSecret && !isUnlocked) {
            return (
              <div
                key={a.id}
                className="p-4 rounded-xl border paper-bg border-[var(--border-color)] opacity-75 flex items-start gap-3.5"
              >
                <AchievementIcon isUnlocked={false} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-faint)] mb-0.5 tabular-nums">
                    {modeLabel} · Secret · {pts} pts
                  </div>
                  <h5 className="font-bold text-sm text-[var(--text-muted)] font-display uppercase tracking-tight">
                    Classified Milestone
                  </h5>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-0.5">
                    Uncover this hidden feat through extraordinary career accomplishments.
                  </p>
                </div>
              </div>
            );
          }

          return (
            <div
              key={a.id}
              className={`p-4 rounded-xl border flex items-start gap-3.5 transition-all group ${
                isUnlocked
                  ? "paper-bg border-[var(--border-color)] hover:border-amber-500/50 shadow-[0_4px_18px_rgba(245,158,11,0.06)]"
                  : "paper-bg border-[var(--border-color)] opacity-70 hover:opacity-95"
              }`}
            >
              <AchievementIcon
                achievementId={a.id}
                category={a.category}
                iconStr={a.icon}
                isUnlocked={isUnlocked}
                size="lg"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] tabular-nums mb-0.5">
                  <span className="truncate">
                    {modeLabel} · {tierLabel} · {pts} pts
                  </span>
                  {isUnlocked && (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Earned</span>
                    </span>
                  )}
                </div>
                <h5
                  className={`font-bold text-sm font-display uppercase tracking-tight truncate ${
                    isUnlocked
                      ? "text-[var(--text-primary)] group-hover:text-amber-500 transition-colors"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  {a.title}
                </h5>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-0.5">
                  {a.description}
                </p>
                {isUnlocked && unlockedAt && (
                  <p className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 mt-2 font-semibold tabular-nums flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 shrink-0" />
                    <span>{new Date(unlockedAt).toLocaleDateString()}</span>
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredAchievements.length === 0 && (
        <div className="py-12 text-center border border-dashed border-[var(--border-color)] rounded-xl paper-bg">
          <Award className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2" />
          <p className="text-[var(--text-primary)] font-bold text-sm">
            No matching achievements found
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Try switching the mode filter or clearing your search query.
          </p>
        </div>
      )}
    </div>
  );
};
