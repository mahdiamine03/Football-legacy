import React from "react";
import {
  Trophy,
  Award,
  Medal,
  Crown,
  Star,
  Sparkles,
  Flame,
  Zap,
  ShieldCheck,
  Globe,
  Target,
  Activity,
  Briefcase,
  Plane,
  Building,
  CassetteTape,
  Tv,
  Disc,
  Smartphone,
  Lock,
  Coins,
  ShieldAlert,
  Compass,
  Binoculars,
  BookOpen,
  Layers,
  Clock,
  Landmark,
  ScrollText,
  Handshake,
  LucideIcon,
} from "lucide-react";

interface AchievementIconProps {
  achievementId?: string;
  category?: string;
  iconStr?: string;
  isUnlocked?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export const getAchievementLucideIcon = (
  id?: string,
  category?: string
): { Icon: LucideIcon; color: string; bg: string } => {
  const normId = (id || "").toLowerCase();
  const normCat = (category || "").toLowerCase();

  // Eras
  if (normId.includes("80s")) return { Icon: CassetteTape, color: "text-amber-400", bg: "from-amber-900/40 to-yellow-900/20" };
  if (normId.includes("90s")) return { Icon: Tv, color: "text-purple-400", bg: "from-purple-900/40 to-indigo-900/20" };
  if (normId.includes("00s")) return { Icon: Disc, color: "text-cyan-400", bg: "from-cyan-900/40 to-blue-900/20" };
  if (normId.includes("modern")) return { Icon: Smartphone, color: "text-emerald-400", bg: "from-emerald-900/40 to-teal-900/20" };

  // Agent Mode
  if (normId.startsWith("agent_")) {
    if (normId.includes("ballon") || normId.includes("elite")) return { Icon: Crown, color: "text-amber-300", bg: "from-amber-900/60 to-yellow-700/30" };
    if (normId.includes("ucl")) return { Icon: Star, color: "text-indigo-300", bg: "from-indigo-950/60 to-blue-900/30" };
    if (normId.includes("wealth") || normId.includes("commission")) return { Icon: Coins, color: "text-emerald-400", bg: "from-emerald-950/60 to-teal-900/30" };
    return { Icon: Briefcase, color: "text-amber-400", bg: "from-amber-950/60 to-orange-900/30" };
  }

  // Scout Mode
  if (normId.startsWith("scout_")) {
    if (normId.includes("wonderkid")) return { Icon: Sparkles, color: "text-cyan-300", bg: "from-cyan-950/60 to-sky-900/30" };
    if (normId.includes("trusted")) return { Icon: Handshake, color: "text-emerald-400", bg: "from-emerald-950/60 to-teal-900/30" };
    if (normId.includes("director") || normId.includes("chief")) return { Icon: Award, color: "text-amber-300", bg: "from-amber-950/60 to-yellow-900/30" };
    return { Icon: Binoculars, color: "text-sky-400", bg: "from-sky-950/60 to-indigo-900/30" };
  }

  // Quiz Mode
  if (normId.startsWith("quiz_")) {
    if (normId.includes("streak")) return { Icon: Flame, color: "text-orange-400", bg: "from-orange-950/60 to-rose-900/30" };
    if (normId.includes("encyclopedia")) return { Icon: Zap, color: "text-amber-300", bg: "from-amber-950/60 to-yellow-900/30" };
    return { Icon: BookOpen, color: "text-violet-400", bg: "from-violet-950/60 to-indigo-900/30" };
  }

  // Draft Mode
  if (normId.startsWith("draft_")) {
    return { Icon: Layers, color: "text-emerald-400", bg: "from-emerald-950/60 to-cyan-900/30" };
  }

  // Timelines & Sandbox
  if (normId.startsWith("timeline_")) {
    return { Icon: Clock, color: "text-indigo-400", bg: "from-indigo-950/60 to-purple-900/30" };
  }

  // Museum & World Records
  if (normId.startsWith("museum_")) {
    return { Icon: Landmark, color: "text-amber-300", bg: "from-amber-950/60 to-stone-900/40" };
  }
  if (normId.includes("record_breaker")) {
    return { Icon: ScrollText, color: "text-amber-400", bg: "from-amber-950/60 to-orange-900/30" };
  }

  // Clean sheets / GK
  if (normId.includes("clean_sheet")) {
    return { Icon: ShieldCheck, color: "text-cyan-400", bg: "from-cyan-950/60 to-blue-900/30" };
  }

  // Goals
  if (normId.includes("goal")) {
    if (normId.includes("1000") || normId.includes("5000") || normId.includes("10000")) {
      return { Icon: Flame, color: "text-rose-500", bg: "from-rose-950/60 to-red-900/40" };
    }
    return { Icon: Target, color: "text-emerald-400", bg: "from-emerald-950/60 to-teal-900/40" };
  }

  // Assists
  if (normId.includes("assist")) {
    return { Icon: Compass, color: "text-sky-400", bg: "from-sky-950/60 to-indigo-900/40" };
  }

  // Ballon d'Or / MVP / Individual glory
  if (normId.includes("bdor") || normId.includes("gold") || normId.includes("goat") || normId.includes("god") || normId.includes("impossible") || normId.includes("hof_")) {
    return { Icon: Crown, color: "text-amber-300", bg: "from-amber-900/70 to-yellow-600/40" };
  }

  // World Cup / UCL / League / Trophies
  if (normId.includes("wc") || normId.includes("world") || normId.includes("continental")) {
    return { Icon: Globe, color: "text-blue-400", bg: "from-blue-950/70 to-cyan-900/40" };
  }
  if (normId.includes("ucl") || normId.includes("champ") || normId.includes("trophy") || normId.includes("title")) {
    return { Icon: Trophy, color: "text-amber-400", bg: "from-amber-950/70 to-yellow-900/40" };
  }

  // Wealth & Business
  if (normCat === "wealth" || normId.includes("wealth") || normId.includes("million") || normId.includes("billion") || normId.includes("money")) {
    if (normId.includes("jet")) return { Icon: Plane, color: "text-cyan-300", bg: "from-cyan-950/60 to-blue-900/40" };
    if (normId.includes("club_owner") || normId.includes("boss")) return { Icon: Building, color: "text-emerald-300", bg: "from-emerald-950/60 to-teal-900/40" };
    return { Icon: Coins, color: "text-yellow-400", bg: "from-yellow-950/60 to-amber-900/40" };
  }

  // Scandals / Drama
  if (normCat === "drama" || normId.includes("traitor") || normId.includes("agent")) {
    return { Icon: ShieldAlert, color: "text-purple-400", bg: "from-purple-950/60 to-rose-900/40" };
  }

  // Club Loyalty / Legends
  if (normId.includes("legend") || normId.includes("one_club")) {
    return { Icon: ShieldCheck, color: "text-indigo-400", bg: "from-indigo-950/60 to-blue-900/40" };
  }

  // Injury / Phoenix / Ironman
  if (normId.includes("phoenix") || normId.includes("iron") || normId.includes("injury")) {
    return { Icon: Activity, color: "text-orange-400", bg: "from-orange-950/60 to-amber-900/40" };
  }

  // Category Fallbacks
  if (normCat === "rare" || normCat === "epic") return { Icon: Medal, color: "text-purple-400", bg: "from-purple-950/60 to-indigo-900/40" };
  if (normCat === "legendary" || normCat === "mythic") return { Icon: Award, color: "text-amber-400", bg: "from-amber-950/70 to-yellow-900/40" };
  if (normCat === "secret" || normCat === "ultra_secret") return { Icon: Sparkles, color: "text-pink-400", bg: "from-pink-950/60 to-rose-900/40" };

  return { Icon: Star, color: "text-amber-400", bg: "from-amber-950/60 to-yellow-900/40" };
};

export const AchievementIcon: React.FC<AchievementIconProps> = ({
  achievementId,
  category,
  isUnlocked = true,
  size = "md",
  className = "",
}) => {
  const { Icon, color, bg } = getAchievementLucideIcon(achievementId, category);

  const sizeClasses = {
    sm: "w-8 h-8 text-sm",
    md: "w-11 h-11 text-base",
    lg: "w-14 h-14 text-xl",
    xl: "w-16 h-16 text-2xl",
  }[size];

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-7 h-7",
    xl: "w-9 h-9",
  }[size];

  if (!isUnlocked) {
    return (
      <div
        className={`${sizeClasses} rounded-lg paper-darker border border-[var(--border-color)] flex items-center justify-center text-slate-500 opacity-60 shadow-inner ${className}`}
        title="Locked Achievement"
      >
        <Lock className={`${iconSizes} text-slate-500`} />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses} rounded-lg bg-gradient-to-br ${bg} border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.2)] flex items-center justify-center shrink-0 relative overflow-hidden group ${className}`}
    >
      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Icon className={`${iconSizes} ${color} drop-shadow-[0_2px_8px_rgba(245,158,11,0.4)]`} />
    </div>
  );
};
