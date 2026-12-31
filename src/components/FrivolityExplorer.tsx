import React, { useState, useMemo, useEffect } from "react";
import { scrollAppTo } from "../utils/scroll";
import { motion, AnimatePresence } from "motion/react";
import {
  Trophy,
  Compass,
  Award,
  Search,
  Filter,
  ArrowUpDown,
  Flame,
  Globe,
  User,
  Crown,
  BookOpen,
  Building2,
  Zap,
  ChevronRight,
  ChevronLeft,
  X,
  Share2,
  Info,
  CheckCircle2,
  Star,
  Layers,
  HelpCircle,
  Dices,
  Copy,
  Check,
  Shield,
  Clock,
  Target,
} from "lucide-react";
import { CustomPlayer, JourneyState } from "../types";
import {
  FrivolityItem,
  FrivolityRarity,
  FrivolitySection,
  FrivolityCategory,
  FrivolityFilter,
} from "../types/frivolities";
import { discoverAllFrivolities } from "../engine/FrivolityEngine";
import { ClubLogo } from "./ClubLogo";

interface Props {
  player: CustomPlayer;
  state?: JourneyState;
  onBack?: () => void;
  onOpenMuseum?: () => void;
  onOpenLegacyBook?: () => void;
}

export function FrivolityExplorer({
  player,
  state,
  onBack,
  onOpenMuseum,
  onOpenLegacyBook,
}: Props) {
  const [activeSectionTab, setActiveSectionTab] = useState<"ALL" | FrivolitySection>("ALL");

  useEffect(() => {
    scrollAppTo(0, 0);
  }, [activeSectionTab]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter state
  const [filter, setFilter] = useState<FrivolityFilter>({
    scope: "all",
    section: "all",
    category: "all",
    rarity: "all",
    searchQuery: "",
    sortBy: "rarity",
  });

  const [selectedItem, setSelectedItem] = useState<FrivolityItem | null>(null);

  // Generate dynamic database of frivolities
  const allFrivolities: FrivolityItem[] = useMemo(() => {
    return discoverAllFrivolities(player, state);
  }, [player, state]);

  // Spotlight Quirk (Random / Featured)
  const [spotlightIndex, setSpotlightIndex] = useState<number>(0);
  const spotlightItem = useMemo(() => {
    if (allFrivolities.length === 0) return null;
    return allFrivolities[spotlightIndex % allFrivolities.length];
  }, [allFrivolities, spotlightIndex]);

  const rollRandomQuirk = () => {
    if (allFrivolities.length <= 1) return;
    let nextIdx = Math.floor(Math.random() * allFrivolities.length);
    if (nextIdx === spotlightIndex) {
      nextIdx = (nextIdx + 1) % allFrivolities.length;
    }
    setSpotlightIndex(nextIdx);
  };

  // Filter & Sort Logic
  const filteredFrivolities = useMemo(() => {
    return allFrivolities
      .filter((item) => {
        // Section Tab filter
        if (activeSectionTab !== "ALL" && item.section !== activeSectionTab) {
          return false;
        }

        // Category filter
        if (filter.category !== "all" && item.category !== filter.category) {
          return false;
        }

        // Rarity filter
        if (filter.rarity !== "all" && item.rarity !== filter.rarity) {
          return false;
        }

        // Scope filter
        if (filter.scope === "player" && !item.isUserPlayer) return false;
        if (filter.scope === "world" && item.section !== "OFFICIAL") return false;
        if (filter.scope === "current_season") {
          const currentYear = state?.year || 2026;
          if (item.seasonYear !== currentYear) return false;
        }

        // Search query
        if (filter.searchQuery.trim()) {
          const q = filter.searchQuery.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchPlayer = item.playerName.toLowerCase().includes(q);
          const matchClub = item.clubName.toLowerCase().includes(q);
          const matchComp = item.competitionName.toLowerCase().includes(q);
          const matchExp = item.explanation.toLowerCase().includes(q);
          if (!matchTitle && !matchPlayer && !matchClub && !matchComp && !matchExp) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (filter.sortBy === "rarity") {
          const rarityOrder: Record<FrivolityRarity, number> = {
            ONCE_IN_A_GENERATION: 6,
            LEGENDARY: 5,
            EXTREMELY_RARE: 4,
            RARE: 3,
            UNUSUAL: 2,
            COMMON: 1,
          };
          return rarityOrder[b.rarity] - rarityOrder[a.rarity];
        }
        if (filter.sortBy === "recent") {
          return b.seasonYear - a.seasonYear;
        }
        if (filter.sortBy === "oldest") {
          return a.seasonYear - b.seasonYear;
        }
        if (filter.sortBy === "famous") {
          return (b.famousRating || 0) - (a.famousRating || 0);
        }
        if (filter.sortBy === "unusual") {
          return (b.unusualRating || 0) - (a.unusualRating || 0);
        }
        return 0;
      });
  }, [allFrivolities, activeSectionTab, filter, state?.year]);

  // Counters
  const counts = useMemo(() => {
    return {
      all: allFrivolities.length,
      official: allFrivolities.filter((f) => f.section === "OFFICIAL").length,
      weird: allFrivolities.filter((f) => f.section === "WEIRD_FACT").length,
      personal: allFrivolities.filter((f) => f.section === "PERSONAL_CAREER").length,
      userRecords: allFrivolities.filter((f) => f.isUserPlayer).length,
      onceInGen: allFrivolities.filter((f) => f.rarity === "ONCE_IN_A_GENERATION").length,
      legendary: allFrivolities.filter((f) => f.rarity === "LEGENDARY").length,
    };
  }, [allFrivolities]);

  // Helper for Rarity Styling
  const getRarityBadge = (rarity: FrivolityRarity) => {
    switch (rarity) {
      case "ONCE_IN_A_GENERATION":
        return {
          label: "ONCE IN A GENERATION",
          bg: "bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-black border border-amber-300 shadow-md",
          icon: <Crown className="w-3.5 h-3.5 text-slate-950" />,
        };
      case "LEGENDARY":
        return {
          label: "LEGENDARY",
          bg: "bg-amber-500/20 text-amber-600 dark:text-amber-300 font-black border border-amber-500/30",
          icon: <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />,
        };
      case "EXTREMELY_RARE":
        return {
          label: "EXTREMELY RARE",
          bg: "bg-rose-500/20 text-rose-600 dark:text-rose-300 font-bold border border-rose-500/30",
          icon: <Flame className="w-3.5 h-3.5 text-rose-500" />,
        };
      case "RARE":
        return {
          label: "RARE",
          bg: "bg-sky-500/20 text-sky-700 dark:text-sky-300 font-bold border border-sky-500/30",
          icon: <Award className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />,
        };
      case "UNUSUAL":
        return {
          label: "UNUSUAL",
          bg: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20",
          icon: <Zap className="w-3.5 h-3.5 text-amber-500" />,
        };
      default:
        return {
          label: "COMMON",
          bg: "bg-[var(--paper-darker)] text-[var(--text-muted)] border border-[var(--border-color)]",
          icon: <Info className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />,
        };
    }
  };

  const handleCopyFact = (item: FrivolityItem) => {
    const text = `⚽ Football Frivolity: ${item.title}\n📊 Record: ${item.value} ${item.unit || ""}\n👤 ${item.playerName} (${item.clubName}, ${item.seasonYear})\n📖 ${item.explanation}`;
    navigator.clipboard?.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="w-full max-w-full min-h-[calc(100dvh-4.5rem)] paper-bg text-[var(--text-primary)] flex flex-col font-sans select-none rounded-xl border border-[var(--border-color)] shadow-xs overflow-clip pb-16">
      {/* Top Navigation Header */}
      <div className="sticky top-11 z-30 paper-bg border-b border-[var(--border-color)] px-4 sm:px-6 py-3.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 w-full md:w-auto">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] px-3.5 py-2 rounded-lg paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] transition-colors flex items-center gap-1.5 text-xs font-semibold tracking-wide shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          )}

          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg paper-darker flex items-center justify-center border border-[var(--border-color)] text-amber-600 dark:text-amber-400 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-xl font-black font-display uppercase tracking-tight text-[var(--text-primary)] truncate">
                  Frivolities &amp; Weird Facts
                </h1>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 hidden sm:inline">
                  · Oddities Archive
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[var(--text-secondary)] line-clamp-1 sm:line-clamp-none">
                Statistical anomalies, historical quirks, and mathematical oddities across football lore.
              </p>
            </div>
          </div>
        </div>

        {/* Action Shortcuts */}
        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={rollRandomQuirk}
            className="min-h-[40px] px-3.5 py-2 rounded-lg paper-darker hover:bg-[var(--bg-tertiary)] border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            title="Discover a random quirk"
          >
            <Dices className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Random Quirk</span>
          </button>

          {onOpenMuseum && (
            <button
              type="button"
              onClick={onOpenMuseum}
              className="min-h-[40px] px-3.5 py-2 rounded-lg paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Building2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>3D Museum</span>
            </button>
          )}

          {onOpenLegacyBook && (
            <button
              type="button"
              onClick={onOpenLegacyBook}
              className="min-h-[40px] px-3.5 py-2 rounded-lg paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <span>Records Book</span>
            </button>
          )}
        </div>
      </div>

      {/* Featured Spotlight Banner */}
      {spotlightItem && (
        <div className="px-4 sm:px-6 mt-5">
          <div className="relative overflow-hidden rounded-xl paper-darker border border-amber-500/35 p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 text-[11px] font-semibold uppercase tracking-wider">
                  <span className="text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" /> Spotlight Discovery
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                  <span className="text-[var(--text-secondary)] tabular-nums">
                    {spotlightItem.seasonYear}
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                  <span className="text-[var(--text-secondary)]">
                    {spotlightItem.competitionName}
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)] mb-2">
                  {spotlightItem.title}
                </h2>

                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-3xl mb-4">
                  {spotlightItem.explanation}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--text-muted)]">
                  <div className="flex items-center gap-2">
                    <ClubLogo
                      src={spotlightItem.clubLogoUrl}
                      clubName={spotlightItem.clubName}
                      year={spotlightItem.seasonYear}
                      className="w-5 h-5 object-contain"
                    />
                    <span className="font-bold text-[var(--text-primary)]">
                      {spotlightItem.playerName}
                    </span>
                    <span>({spotlightItem.clubName})</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-3 shrink-0">
                <div className="text-right">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">
                    Recorded Stat
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400">
                    {spotlightItem.value} {spotlightItem.unit}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyFact(spotlightItem)}
                    className="min-h-[44px] px-3 py-2 rounded-sm paper-bg hover:paper-darker border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5 text-[var(--text-primary)] transition cursor-pointer"
                    title="Copy fact"
                  >
                    {copiedId === spotlightItem.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span className="text-[10px] uppercase font-bold">
                      {copiedId === spotlightItem.id ? "Copied" : "Share"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedItem(spotlightItem)}
                    className="min-h-[44px] px-3.5 py-2 rounded-sm bg-amber-500 text-slate-950 hover:bg-amber-400 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                  >
                    <span>Inspect</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Core Section Tabs */}
      <div className="px-4 sm:px-8 mt-6">
        <div className="flex sm:grid sm:grid-cols-4 gap-2 paper-darker p-1.5 rounded-md border border-[var(--border-color)] shadow-xs overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveSectionTab("ALL")}
            className={`min-h-[44px] shrink-0 whitespace-nowrap py-2.5 px-3.5 rounded-sm text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSectionTab === "ALL"
                ? "bg-amber-500 text-slate-950 shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>All ({counts.all})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSectionTab("OFFICIAL")}
            className={`min-h-[44px] shrink-0 whitespace-nowrap py-2.5 px-3.5 rounded-sm text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSectionTab === "OFFICIAL"
                ? "bg-amber-500 text-slate-950 shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Official ({counts.official})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSectionTab("WEIRD_FACT")}
            className={`min-h-[44px] shrink-0 whitespace-nowrap py-2.5 px-3.5 rounded-sm text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSectionTab === "WEIRD_FACT"
                ? "bg-amber-500 text-slate-950 shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Weird Facts ({counts.weird})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSectionTab("PERSONAL_CAREER")}
            className={`min-h-[44px] shrink-0 whitespace-nowrap py-2.5 px-3.5 rounded-sm text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSectionTab === "PERSONAL_CAREER"
                ? "bg-amber-500 text-slate-950 shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
            }`}
          >
            <User className="w-4 h-4" />
            <span>Personal ({counts.personal})</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="px-4 sm:px-8 mt-4">
        <div className="paper-bg border border-[var(--border-color)] rounded-md p-3 sm:p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow-xs">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter.searchQuery}
              onChange={(e) => setFilter({ ...filter, searchQuery: e.target.value })}
              placeholder="Search facts, players, records, or clubs..."
              className="w-full min-h-[44px] paper-darker border border-[var(--border-color)] rounded-sm pl-9 pr-8 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-amber-500 transition-colors"
            />
            {filter.searchQuery && (
              <button
                type="button"
                onClick={() => setFilter({ ...filter, searchQuery: "" })}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Filter Selects */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:flex md:flex-wrap items-center gap-2 text-xs">
            {/* Scope */}
            <div className="min-h-[44px] flex items-center gap-1.5 paper-darker border border-[var(--border-color)] rounded-sm px-2.5 py-1.5">
              <Globe className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <select
                value={filter.scope}
                onChange={(e) => setFilter({ ...filter, scope: e.target.value as any })}
                className="w-full bg-transparent text-[var(--text-primary)] focus:outline-none cursor-pointer"
              >
                <option value="all">All Scopes</option>
                <option value="world">World Records</option>
                <option value="player">My Player Records ({counts.userRecords})</option>
                <option value="current_season">Current Season ({state?.year || 2026})</option>
              </select>
            </div>

            {/* Category */}
            <div className="flex items-center gap-1.5 paper-darker border border-[var(--border-color)] rounded-sm px-2.5 py-1.5">
              <Filter className="w-3.5 h-3.5 text-sky-500" />
              <select
                value={filter.category}
                onChange={(e) => setFilter({ ...filter, category: e.target.value as any })}
                className="bg-transparent text-[var(--text-primary)] focus:outline-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                <option value="goalscoring">Goalscoring</option>
                <option value="assists">Assists & Vision</option>
                <option value="defensive">Defending</option>
                <option value="goalkeepers">Goalkeepers</option>
                <option value="career_age">Career & Age</option>
                <option value="match_oddities">Match Oddities</option>
                <option value="quirks">Career Quirks</option>
              </select>
            </div>

            {/* Rarity */}
            <div className="flex items-center gap-1.5 paper-darker border border-[var(--border-color)] rounded-sm px-2.5 py-1.5">
              <Crown className="w-3.5 h-3.5 text-purple-500" />
              <select
                value={filter.rarity}
                onChange={(e) => setFilter({ ...filter, rarity: e.target.value as any })}
                className="bg-transparent text-[var(--text-primary)] focus:outline-none cursor-pointer"
              >
                <option value="all">All Rarities</option>
                <option value="ONCE_IN_A_GENERATION">Once in a Generation</option>
                <option value="LEGENDARY">Legendary</option>
                <option value="EXTREMELY_RARE">Extremely Rare</option>
                <option value="RARE">Rare</option>
                <option value="UNUSUAL">Unusual</option>
                <option value="COMMON">Common</option>
              </select>
            </div>

            {/* Sort By */}
            <div className="flex items-center gap-1.5 paper-darker border border-[var(--border-color)] rounded-sm px-2.5 py-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-emerald-500" />
              <select
                value={filter.sortBy}
                onChange={(e) => setFilter({ ...filter, sortBy: e.target.value as any })}
                className="bg-transparent text-[var(--text-primary)] focus:outline-none cursor-pointer"
              >
                <option value="rarity">Sort by Rarity</option>
                <option value="famous">Most Famous</option>
                <option value="unusual">Most Unusual</option>
                <option value="recent">Most Recent</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Frivolities */}
      <div className="px-4 sm:px-8 mt-6 flex-1">
        {filteredFrivolities.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center paper-darker rounded-md border border-[var(--border-color)]">
            <HelpCircle className="w-10 h-10 text-[var(--text-muted)] mb-2" />
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              No Quirks Found for Filter Criteria
            </h3>
            <p className="text-xs text-[var(--text-muted)] max-w-sm mt-1">
              Try adjusting your search terms or simulate career seasons to discover new statistical quirks!
            </p>
            <button
              type="button"
              onClick={() =>
                setFilter({
                  scope: "all",
                  section: "all",
                  category: "all",
                  rarity: "all",
                  searchQuery: "",
                  sortBy: "rarity",
                })
              }
              className="mt-3 px-3 py-1.5 rounded-sm bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFrivolities.map((item) => {
              const rarityInfo = getRarityBadge(item.rarity);
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`relative cursor-pointer rounded-md p-4 flex flex-col justify-between transition-all paper-bg hover:paper-darker border ${
                    item.rarity === "ONCE_IN_A_GENERATION"
                      ? "border-amber-500/60 shadow-xs"
                      : item.rarity === "LEGENDARY"
                      ? "border-amber-500/40 shadow-xs"
                      : item.isUserPlayer
                      ? "border-emerald-500/40 shadow-xs"
                      : "border-[var(--border-color)] hover:border-amber-500/40"
                  }`}
                >
                  <div>
                    {/* Card Top: Badges */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-sm text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shadow-xs ${rarityInfo.bg}`}
                        >
                          {rarityInfo.icon}
                          <span>{rarityInfo.label}</span>
                        </span>

                        {item.isUserPlayer && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 text-[9px] font-bold">
                            YOU
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] font-mono font-bold text-[var(--text-muted)] paper-darker px-1.5 py-0.5 rounded-sm border border-[var(--border-color)]">
                        {item.seasonYear}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-sm font-bold text-[var(--text-primary)] hover:text-amber-600 transition-colors leading-snug mb-2">
                      {item.title}
                    </h3>

                    {/* Value Callout */}
                    <div className="my-2 flex items-baseline gap-1.5">
                      <span className="text-xl font-black tracking-tight text-amber-600 dark:text-amber-400">
                        {item.value}
                      </span>
                      {item.unit && (
                        <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                          {item.unit}
                        </span>
                      )}
                    </div>

                    {/* Short Explanation */}
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3 mb-3">
                      {item.explanation}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-2.5 border-t border-[var(--border-color)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <div className="w-5 h-5 rounded-full paper-darker flex items-center justify-center shrink-0 border border-[var(--border-color)] overflow-hidden">
                        <ClubLogo
                          src={item.clubLogoUrl}
                          clubName={item.clubName}
                          year={item.seasonYear}
                          className="w-4 h-4 object-contain"
                        />
                      </div>
                      <div className="truncate">
                        <div className="font-bold text-[var(--text-primary)] text-xs truncate">
                          {item.playerName}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">
                          {item.clubName}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold text-xs shrink-0">
                      <span>Inspect</span>
                      <ChevronRight className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detailed Entry Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              className="paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl p-5 sm:p-7 max-w-lg w-full text-[var(--text-primary)] shadow-2xl relative overflow-y-auto max-h-[90dvh] pb-safe"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close fact details"
                className="absolute right-4 top-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl paper-darker hover:opacity-80 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Rarity & Badges */}
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={`px-2.5 py-1 rounded-sm text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
                    getRarityBadge(selectedItem.rarity).bg
                  }`}
                >
                  {getRarityBadge(selectedItem.rarity).icon}
                  {getRarityBadge(selectedItem.rarity).label}
                </span>

                {selectedItem.isUserPlayer && (
                  <span className="px-2 py-0.5 rounded-sm bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                    PERSONAL CAREER MILESTONE
                  </span>
                )}
              </div>

              {/* Title & Value */}
              <h2 className="text-xl font-black text-[var(--text-primary)] mb-3">
                {selectedItem.title}
              </h2>

              <div className="my-3 p-3.5 rounded-sm paper-darker border border-[var(--border-color)] flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    Recorded Metric
                  </div>
                  <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
                    {selectedItem.value} {selectedItem.unit}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    Season / Era
                  </div>
                  <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                    {selectedItem.seasonYear}
                  </div>
                </div>
              </div>

              {/* Player / Club Info */}
              <div className="flex items-center gap-3 my-3 p-3 paper-darker rounded-sm border border-[var(--border-color)]">
                <div className="w-10 h-10 rounded-full paper-bg flex items-center justify-center shrink-0 border border-[var(--border-color)] overflow-hidden">
                  <ClubLogo
                    src={selectedItem.clubLogoUrl}
                    clubName={selectedItem.clubName}
                    year={selectedItem.seasonYear}
                    className="w-8 h-8 object-contain"
                  />
                </div>
                <div>
                  <div className="text-sm font-black text-[var(--text-primary)]">
                    {selectedItem.playerName}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {selectedItem.clubName} • {selectedItem.competitionName}
                  </div>
                </div>
              </div>

              {/* Detailed Explanation */}
              <div className="my-3">
                <h4 className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1">
                  Historical Context & Lore
                </h4>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed paper-darker p-3.5 rounded-sm border border-[var(--border-color)]">
                  {selectedItem.explanation}
                </p>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-[var(--border-color)]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyFact(selectedItem)}
                    className="min-h-[44px] px-4 py-2 rounded-sm paper-darker hover:opacity-80 border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5 text-[var(--text-primary)] transition cursor-pointer"
                  >
                    {copiedId === selectedItem.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === selectedItem.id ? "Copied!" : "Copy Fact"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="min-h-[44px] px-5 py-2 rounded-sm bg-amber-500 text-slate-950 hover:bg-amber-400 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
