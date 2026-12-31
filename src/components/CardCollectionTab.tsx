import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CustomPlayer, CollectibleCard } from "../types";
import {
  Sparkles,
  Star,
  Award,
  Shield,
  Crown,
  Pin,
  Trophy,
  Zap,
  User,
  ChevronRight,
  BarChart2,
} from "lucide-react";

interface Props {
  player: CustomPlayer;
}

const RARITY_STYLES = {
  Common:
    "paper-bg  border-[var(--border-color)] shadow-slate-500/20 text-[var(--text-primary)]",
  Rare: "paper-bg  border-[var(--border-color)] shadow-cyan-500/40 text-[var(--text-primary)]",
  Elite:
    "paper-bg  border-[var(--border-color)] shadow-fuchsia-500/50 text-[var(--text-primary)]",
  Epic: "paper-bg  border-[var(--border-color)] shadow-rose-500/50 text-[var(--text-primary)]",
  Legendary:
    "paper-bg  border-[var(--border-color)] shadow-yellow-500/60 text-slate-900",
  Mythic:
    "paper-bg  border-[var(--border-color)] shadow-teal-500/60 text-[var(--text-primary)]",
  Immortal:
    "paper-bg   border-[var(--border-color)] shadow-purple-500/80 text-[var(--text-primary)] ring-2 ring-purple-500/50 ring-offset-2 ring-offset-slate-950",
};

const CARD_TIER_POINTS: Record<string, number> = {
  Common: 10,
  Rare: 25,
  Elite: 75,
  Epic: 200,
  Legendary: 500,
  Mythic: 1200,
  Immortal: 3000,
};

interface CollectorRank {
  title: string;
  minScore: number;
  maxScore: number;
  badgeBg: string;
}

const COLLECTOR_RANKS: CollectorRank[] = [
  {
    title: "Bronze Novice",
    minScore: 0,
    maxScore: 999,
    badgeBg: "bg-amber-600/15 border-[var(--border-color)] text-amber-500",
  },
  {
    title: "Silver Amateur",
    minScore: 1000,
    maxScore: 4999,
    badgeBg: "bg-slate-400/15 border-[var(--border-color)] text-[var(--text-muted)]",
  },
  {
    title: "Gold Hobbyist",
    minScore: 5000,
    maxScore: 19999,
    badgeBg: "bg-yellow-500/15 border-[var(--border-color)] text-yellow-500",
  },
  {
    title: "Platinum Curator",
    minScore: 20000,
    maxScore: 74999,
    badgeBg: "bg-sky-500/15 border-[var(--border-color)] text-sky-600",
  },
  {
    title: "Sapphire Connoisseur",
    minScore: 75000,
    maxScore: 249999,
    badgeBg: "bg-indigo-500/15 border-[var(--border-color)] text-indigo-600",
  },
  {
    title: "Ruby Enthusiast",
    minScore: 250000,
    maxScore: 999999,
    badgeBg: "bg-rose-500/15 border-[var(--border-color)] text-rose-500",
  },
  {
    title: "Emerald Expert",
    minScore: 1000000,
    maxScore: 4999999,
    badgeBg: "bg-emerald-500/15 border-[var(--border-color)] text-emerald-600",
  },
  {
    title: "Diamond Archivist",
    minScore: 5000000,
    maxScore: 9999999,
    badgeBg:
      "bg-cyan-500/20 border-[var(--border-color)] text-cyan-600 shadow-[0_0_15px_rgba(34,211,238,0.15)]",
  },
  {
    title: "Mythic Conservator",
    minScore: 10000000,
    maxScore: 49999999,
    badgeBg:
      "bg-fuchsia-500/20 border-[var(--border-color)] text-fuchsia-600 shadow-[0_0_20px_rgba(217,70,239,0.2)] animate-pulse",
  },
  {
    title: "Immortal Custodian",
    minScore: 50000000,
    maxScore: 999999999,
    badgeBg:
      "bg-purple-500/25 border-[var(--border-color)] text-purple-700 shadow-[0_0_25px_rgba(168,85,247,0.3)] font-black uppercase",
  },
];

interface LeaderboardCollector {
  name: string;
  title: string;
  score: number;
  isPlayer?: boolean;
}

const BASE_RIVAL_COLLECTORS: LeaderboardCollector[] = [
  { name: "Florentino Pérez", title: "Galáctico Curator", score: 2500000 },
  { name: "Roman Abramovich", title: "Elite Collector", score: 850000 },
  { name: "David Beckham", title: "Retro Kit Sourcing Icon", score: 150000 },
  { name: "Thierry Henry", title: "Historic Vault Master", score: 45000 },
  { name: "Sir Alex Ferguson", title: "Old Trafford Archivist", score: 12500 },
  { name: "Local Fan Timmy", title: "Beginner Enthusiast", score: 800 },
];

const CollectibleCardItemBase: React.FC<{
  card: CollectibleCard;
  onTogglePin: () => void;
}> = ({ card, onTogglePin }) => {
  return (
    <div
      className={`relative rounded-[1.5rem] overflow-hidden aspect-[2.5/3.5] flex flex-col justify-between p-4 border-[3px] shadow-xl ${RARITY_STYLES[card.tier] || RARITY_STYLES.Common} group hover:shadow-[0_25px_60px_rgba(0,0,0,0.6)] transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] transform-gpu cursor-pointer`}
      style={{
        backgroundColor: card.backgroundColor,
        color: card.textColor,
      }}
    >
      {/* Dynamic light streak */}
      <div className="absolute top-[-100%] left-[-100%] w-[300%] h-[300%] bg-[linear-gradient(135deg,transparent_40%,rgba(255,255,255,0.15)_45%,rgba(255,255,255,0.3)_50%,transparent_55%)] opacity-0 group-hover:opacity-100 group-hover:-translate-y-1/2 group-hover:translate-x-1/2 transition-all duration-[1s] ease-out z-10 pointer-events-none mix-blend-overlay" />

      <div className="absolute inset-0 bg-[var(--text-primary)]/80 z-0 pointer-events-none mix-blend-overlay" />
      <div className="absolute inset-0  from-black/80 via-black/20 to-transparent z-0 pointer-events-none mix-blend-overlay" />

      {/* Holographic foil overlay (shimmer) */}
      <div className="absolute -inset-full opacity-0 group-hover:opacity-60 transition-opacity duration-500 z-10 pointer-events-none bg-[linear-gradient(115deg,transparent_20%,rgba(255,255,255,0.7)_30%,rgba(255,255,255,0.8)_40%,transparent_50%)] bg-[length:300%_300%] animate-shimmer mix-blend-color-dodge" />

      {/* Corner cutouts/decorations */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t-[3px] border-l-[3px] border-white/40 rounded-tl-[1.3rem]" />
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-[3px] border-r-[3px] border-white/40 rounded-br-[1.3rem]" />

      {/* Top action bar visible on hover */}
      <div className="absolute top-2 right-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin();
          }}
          className="paper-darker p-2 rounded-full hover:bg-[var(--text-primary)]/80 text-[var(--text-primary)] transition-all shadow-xl cursor-pointer  border border-white/10 hover:scale-110"
        >
          <Pin
            className={`w-3.5 h-3.5 ${card.isPinned ? "text-amber-600 fill-amber-400" : "text-[var(--text-primary)]/70"}`}
          />
        </button>
      </div>

      {card.isPinned && (
        <div className="absolute top-3 left-3 z-30 bg-amber-500/20 p-1.5 rounded-full  border border-[var(--border-color)]">
          <Pin className="w-3.5 h-3.5 text-amber-600 fill-amber-400 drop-shadow-md" />
        </div>
      )}

      {/* Header */}
      <div className="relative z-20 flex justify-between items-start border-b border-white/30 pb-3 mt-1">
        <div className="flex flex-col items-center bg-[var(--text-primary)]/80 px-3 py-1 rounded-bl-lg rounded-tr-lg border border-white/10 ">
          <span className="font-black text-3xl leading-none tracking-tighter drop-shadow-xl">
            {card.ovr}
          </span>
          <span className="font-bold text-[9px] uppercase tracking-widest opacity-90 mt-0.5">
            {card.position}
          </span>
        </div>
        <div className="flex flex-col items-end pr-1 pt-1">
          <span className="font-black text-[11px] uppercase tracking-widest opacity-90 drop-shadow-md bg-[var(--text-primary)]/80 px-2 py-0.5 rounded border border-white/5">
            {card.year}
          </span>
          <span className="font-black text-[12px] uppercase opacity-100 drop-shadow-md mt-1">
            {card.tier}
          </span>
          {card.rarityPercentage && (
            <span className="font-mono font-bold text-[8px] text-cyan-700 tracking-widest uppercase mt-0.5 bg-[var(--text-primary)]/80 px-1 rounded">
              {card.rarityPercentage < 1 ? `< 1%` : `Top ${card.rarityPercentage}%`}
            </span>
          )}
        </div>
      </div>

      {/* Center Art Area */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center py-2 translate-z-10 group-hover:scale-105 transition-transform duration-500">
        <div className="relative w-full flex items-center justify-center">
          {card.tier === "Immortal" && (
            <div className="absolute -inset-4 bg-purple-500/20 blur-xl rounded-full" />
          )}
          {card.tier === "Immortal" && (
            <Crown className="w-20 h-20 opacity-40 absolute" />
          )}
          {card.tier === "Mythic" && (
            <Star className="w-20 h-20 opacity-40 absolute" />
          )}
          {card.tier === "Legendary" || card.tier === "Epic" ? (
            <Award className="w-20 h-20 opacity-30 absolute" />
          ) : null}
          <div className="text-center px-2 relative z-10 group-hover:opacity-0 transition-opacity duration-300">
            <h4 className="font-display font-black text-xl leading-none uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] pb-1 break-words tracking-tighter">
              {card.name}
            </h4>
          </div>

          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[var(--text-primary)]/80  rounded-lg p-2">
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[9px] font-mono text-[var(--text-primary)]/90 uppercase tracking-widest text-left w-full">
              {card.position === "GK" ? (
                <>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>DIV</span>{" "}
                    <span className="font-bold">
                      {card.ovr > 80 ? Math.floor(card.ovr * 0.95) : card.ovr}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>REF</span>{" "}
                    <span className="font-bold">
                      {card.ovr > 85 ? Math.floor(card.ovr * 0.98) : card.ovr}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>HAN</span>{" "}
                    <span className="font-bold">
                      {Math.floor(card.ovr * 0.9)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>SPD</span>{" "}
                    <span className="font-bold">
                      {Math.floor(card.ovr * 0.5)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>KIC</span>{" "}
                    <span className="font-bold">
                      {Math.floor(card.ovr * 0.85)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>POS</span>{" "}
                    <span className="font-bold">
                      {Math.floor(card.ovr * 0.92)}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>PAC</span>{" "}
                    <span className="font-bold">
                      {card.ovr > 80 ? Math.floor(card.ovr * 0.9) : card.ovr}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>DRI</span>{" "}
                    <span className="font-bold">
                      {card.ovr > 85 ? Math.floor(card.ovr * 0.95) : card.ovr}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>SHO</span>{" "}
                    <span className="font-bold">
                      {Math.floor(card.ovr * 0.88)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>DEF</span>{" "}
                    <span className="font-bold">
                      {Math.floor(card.ovr * 0.5)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>PAS</span>{" "}
                    <span className="font-bold">
                      {Math.floor(card.ovr * 0.92)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-0.5">
                    <span>PHY</span>{" "}
                    <span className="font-bold">
                      {Math.floor(card.ovr * 0.85)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Details */}
      <div className="relative z-20  from-black/80 to-black/40  rounded-xl p-3 text-center border border-white/20 shadow-inner group-hover:border-white/40 transition-colors">
        <p className="text-[10px] uppercase tracking-[0.2em] font-black mb-1.5 opacity-100 drop-shadow-md">
          {card.club}
        </p>
        <div className="h-px w-4/5 mx-auto  from-transparent via-white/40 to-transparent mb-1.5" />
        <p className="text-[9px] italic opacity-90 line-clamp-2 leading-tight font-medium drop-shadow-md px-1">
          "{card.flavorText}"
        </p>
      </div>
    </div>
  );
};

const CollectibleCardItem = React.memo(CollectibleCardItemBase);

export const CardCollectionTab: React.FC<Props> = ({ player }) => {
  const [filter, setFilter] = useState<string>("All");
  const [cards, setCards] = useState<CollectibleCard[]>(player.cards || []);
  const [activeLeaderboardTab, setActiveLeaderboardTab] = useState<
    "cards" | "leaderboard"
  >("cards");

  React.useEffect(() => {
    setCards(player.cards || []);
  }, [player.cards]);

  const togglePin = (id: string) => {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isPinned: !c.isPinned } : c)),
    );
    if (player.cards) {
      const cd = player.cards.find((c) => c.id === id);
      if (cd) cd.isPinned = !cd.isPinned;
    }
  };

  const tiers = [
    "All",
    "Common",
    "Rare",
    "Elite",
    "Epic",
    "Legendary",
    "Mythic",
    "Immortal",
  ];

  // Calculate Collector Score based on rarity percentage
  const collectorScore = cards.reduce((sum, card) => {
    // If rarityPercentage exists, calculate based on it.
    // E.g., 0.001% = 100,000 points. 1% = 100 points. 100% = 1 point.
    let pts = 10;
    if (card.rarityPercentage) {
      pts = Math.round(100 / card.rarityPercentage) * 10;
    } else {
      pts = CARD_TIER_POINTS[card.tier] || 10;
    }
    return sum + pts;
  }, 0);

  // Find current Collector Rank
  const currentRankIndex = COLLECTOR_RANKS.findIndex(
    (r) => collectorScore >= r.minScore && collectorScore <= r.maxScore,
  );
  const currentRank =
    COLLECTOR_RANKS[currentRankIndex >= 0 ? currentRankIndex : 0];
  const nextRank =
    currentRankIndex >= 0 && currentRankIndex < COLLECTOR_RANKS.length - 1
      ? COLLECTOR_RANKS[currentRankIndex + 1]
      : null;

  // Progression percent
  const progressPercent = nextRank
    ? Math.min(
        100,
        Math.max(
          0,
          ((collectorScore - currentRank.minScore) /
            (nextRank.minScore - currentRank.minScore)) *
            100,
        ),
      )
    : 100;

  // Construct Leaderboard
  const playerCollector: LeaderboardCollector = {
    name: player.name + " (You)",
    title: currentRank.title,
    score: collectorScore,
    isPlayer: true,
  };

  const leaderboardList = [...BASE_RIVAL_COLLECTORS, playerCollector].sort(
    (a, b) => b.score - a.score,
  );
  const playerRankPos = leaderboardList.findIndex((item) => item.isPlayer) + 1;

  const filteredCards = cards.filter(
    (c) => filter === "All" || c.tier === filter,
  );
  const pinnedCards = cards.filter((c) => c.isPinned);

  // Stats Breakdown counts
  const getCountByTier = (tier: string) =>
    cards.filter((c) => c.tier === tier).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-6xl mx-auto relative z-10 pb-20"
    >
      <div className="absolute inset-0 pointer-events-none z-[-1] overflow-hidden rounded-[2rem]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-80"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-80"></div>
      </div>

      {/* Header section */}
      <div className="text-center max-w-md mx-auto pt-6">
        <h3 className="text-3xl font-black text-[var(--text-primary)] paper-bg uppercase tracking-tight font-display flex items-center justify-center gap-2 drop-shadow-sm">
          <Award className="w-8 h-8 text-cyan-600 dark:text-cyan-400" /> Museum & Gallery
        </h3>
        <p className="text-[var(--text-muted)] text-xs mt-2 font-medium tracking-wide">
          A dynamic archive of your career historical cards, ranking awards, and
          milestones.
        </p>
      </div>

      {/* Collector Profile & Progress Panel */}
      <div className=" paper-bg   border border-[var(--border-color)] rounded-[1.75rem] p-5 sm:p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Level & Rank Card */}
          <div className="flex items-center gap-4 paper-darker p-4 rounded-2xl border border-[var(--border-color)]">
            <div className="w-12 h-12 rounded-full paper-darker flex items-center justify-center border border-[var(--border-color)] text-cyan-600">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-[9px] uppercase tracking-widest text-[var(--text-muted)] font-extrabold">
                Collector Status
              </span>
              <span className="block text-[var(--text-primary)] font-black text-base">
                {currentRank.title}
              </span>
              <span className="inline-flex items-center gap-1.5 mt-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border paper-darker border-[var(--border-color)] text-cyan-700">
                Score: {collectorScore.toLocaleString()} PTS
              </span>
            </div>
          </div>

          {/* Level Progression Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-end text-xs font-black uppercase text-[var(--text-muted)] tracking-wider">
              <span>Museum Rank Level</span>
              {nextRank ? (
                <span className="text-[var(--text-secondary)]">
                  {collectorScore.toLocaleString()} /{" "}
                  {nextRank.minScore.toLocaleString()} pts
                </span>
              ) : (
                <span className="text-amber-600">Zen Master MAX</span>
              )}
            </div>

            <div className="h-3.5 paper-darker border border-[var(--border-color)] rounded-full p-0.5 relative overflow-hidden">
              <div
                className="h-full rounded-full  paper-bg   transition-all duration-1000 shadow-[0_0_10px_rgba(34,211,238,0.4)]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex justify-between text-[9px] font-bold text-[var(--text-faint)] uppercase tracking-widest mt-1">
              <span>{currentRank.title}</span>
              {nextRank && <span>Next Rank: {nextRank.title}</span>}
            </div>
          </div>

          {/* Global Leaderboard placement badge */}
          <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-[var(--border-color)] border-[var(--border-color)] pt-4 md:pt-0">
            <div className="text-left md:text-right">
              <span className="block text-[9px] uppercase tracking-widest text-[var(--text-faint)] font-extrabold pb-0.5">
                Global Museum Ranking
              </span>
              <span className="block text-2xl font-black text-[var(--text-primary)]  bg-[linear-gradient(to_right,var(--color-yellow-300),var(--color-yellow-500),var(--color-amber-500))] tracking-tight">
                Rank #{playerRankPos}{" "}
                <span className="text-xs text-[var(--text-tertiary)] font-bold font-sans">
                  / {leaderboardList.length}
                </span>
              </span>
            </div>
            <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center border border-[var(--border-color)] text-amber-600">
              <Award className="w-6 h-6 animate-bounce" />
            </div>
          </div>
        </div>

        {/* Mini stats count pill badges */}
        <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-[var(--border-color)]">
          <span className="text-[9px] font-black text-[var(--text-faint)] uppercase tracking-widest self-center mr-1">
            Rarities Discovered:
          </span>
          {[
            "Common",
            "Rare",
            "Elite",
            "Epic",
            "Legendary",
            "Mythic",
            "Immortal",
          ].map((tier) => {
            const num = getCountByTier(tier);
            if (num === 0) return null;
            return (
              <span
                key={tier}
                className="text-[10px] font-black uppercase px-2.5 py-1 paper-darker border border-[var(--border-color)] rounded-lg text-[var(--text-tertiary)] flex items-center gap-1"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                {tier}:{" "}
                <span className="text-[var(--text-primary)] font-black font-mono">{num}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Navigation Tabs (Cards View vs Leaderboard Table) */}
      <div className="flex justify-center border-b border-[var(--border-color)] pb-px">
        <div className="flex gap-2 p-1 paper-darker border border-[var(--border-color)] rounded-full">
          <button
            onClick={() => setActiveLeaderboardTab("cards")}
            className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2 ${
              activeLeaderboardTab === "cards"
                ? "paper-darker border border-[var(--border-color)] text-[var(--text-primary)] shadow-lg"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-cyan-600" /> Card Album
          </button>
          <button
            onClick={() => setActiveLeaderboardTab("leaderboard")}
            className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2 ${
              activeLeaderboardTab === "leaderboard"
                ? "paper-darker border border-[var(--border-color)] text-[var(--text-primary)] shadow-lg"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-yellow-600" /> Collector Ranking
            Ladder
          </button>
        </div>
      </div>

      {activeLeaderboardTab === "leaderboard" ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="paper-darker border border-[var(--border-color)] rounded-2xl p-5"
        >
          <div className="mb-4">
            <h4 className="text-sm font-black text-yellow-600 uppercase tracking-widest flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-600" /> Global Museum
              Leaderboard
            </h4>
            <p className="text-[var(--text-muted)] text-xs mt-1">
              Assemble the most high-value, rare card collection to climb past
              legendary football directors.
            </p>
          </div>

          <div className="overflow-hidden border border-[var(--border-color)] rounded-xl paper-darker">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="paper-darker border-b border-[var(--border-color)] text-[var(--text-muted)] font-mono text-[9px] uppercase tracking-widest font-bold">
                  <th className="p-3 pl-4">Pos</th>
                  <th className="p-3">Collector Name</th>
                  <th className="p-3">Rank Title</th>
                  <th className="p-3 text-right pr-4">Collector Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {leaderboardList.map((col, idx) => {
                  const rankPos = idx + 1;
                  return (
                    <tr
                      key={`${col.name}-${idx}`}
                      className={`transition-colors ${
                        col.isPlayer
                          ? "bg-cyan-500/10 hover:bg-cyan-500/15 text-[var(--text-primary)]"
                          : "hover:paper-darker text-[var(--text-tertiary)]"
                      }`}
                    >
                      <td className="p-3 pl-4 font-black font-mono">
                        {rankPos === 1
                          ? "🥇 1"
                          : rankPos === 2
                            ? "🥈 2"
                            : rankPos === 3
                              ? "🥉 3"
                              : `#${rankPos}`}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] ${
                              col.isPlayer
                                ? "bg-cyan-500 text-slate-950"
                                : "paper-darker text-[var(--text-tertiary)]"
                            }`}
                          >
                            {col.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="block font-bold">{col.name}</span>
                            <span className="block text-[9px] text-[var(--text-faint)] font-sans tracking-tight">
                              {col.title}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 font-medium uppercase font-sans text-[10px]">
                        {col.isPlayer ? (
                          <span className="px-2 py-0.5 rounded-md text-cyan-700 dark:text-cyan-300 paper-darker border border-[var(--border-color)] font-bold">
                            {col.title}
                          </span>
                        ) : (
                          <span className="text-[var(--text-muted)]">{col.title}</span>
                        )}
                      </td>
                      <td className="p-3 text-right pr-4 font-black font-mono text-[var(--text-primary)]">
                        {col.score.toLocaleString()}{" "}
                        <span className="text-[10px] font-bold text-[var(--text-faint)] font-sans">
                          PTS
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      ) : (
        <>
          {pinnedCards.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10"
            >
              <h4 className="text-sm font-black text-amber-600 uppercase tracking-widest mb-4 flex items-center gap-2 pb-2 border-b border-[var(--border-color)]">
                <Pin className="w-4 h-4 fill-amber-400" /> Showcase Banner
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <AnimatePresence>
                  {pinnedCards.map((card) => (
                    <motion.div
                      key={card.id + "-pinned"}
                      layout
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                    >
                      <CollectibleCardItem
                        card={card}
                        onTogglePin={() => togglePin(card.id)}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {cards.length > 0 && (
            <div className="flex flex-wrap gap-2 items-center mb-6 paper-darker border border-[var(--border-color)] p-2 rounded-2xl shadow-inner">
              <span className="text-[9px] font-black text-[var(--text-faint)] uppercase tracking-widest pl-3 pr-2">
                Rarity Filter:
              </span>
              {tiers.map((tier) => {
                const count =
                  tier === "All"
                    ? cards.length
                    : cards.filter((c) => c.tier === tier).length;
                if (tier !== "All" && count === 0) return null;

                return (
                  <button
                    key={tier}
                    onClick={() => setFilter(tier)}
                    className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                      filter === tier
                        ? "bg-cyan-500 text-slate-950 border-[var(--border-color)] shadow-[0_0_12px_rgba(34,211,238,0.35)]"
                        : "paper-darker text-[var(--text-muted)] border-[var(--border-color)] hover:paper-darker hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {tier} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {cards.length === 0 ? (
            <div className="text-center text-[var(--text-faint)] p-12 paper-darker rounded-3xl border border-[var(--border-color)] border-dashed max-w-lg mx-auto">
              <div className="flex justify-center mb-4">
                <Shield className="w-12 h-12 text-slate-700 animate-pulse" />
              </div>
              <p className="text-sm font-black uppercase tracking-widest mb-2 text-[var(--text-tertiary)]">
                Museum Vault Empty
              </p>
              <p className="text-xs text-[var(--text-faint)] leading-relaxed">
                Play through leagues, score epic career moments, win trophies,
                and secure historical cards to display in your permanent
                collection gallery.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6 pb-20">
              <AnimatePresence>
                {filteredCards.map((card) => (
                  <motion.div
                    key={card.id + "-unpinned"}
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.3 }}
                  >
                    <CollectibleCardItem
                      card={card}
                      onTogglePin={() => togglePin(card.id)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
};
