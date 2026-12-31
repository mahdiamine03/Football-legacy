import React from "react";
import {
  Trophy,
  Award,
  Crown,
  Sparkles,
  Zap,
  Star,
  Flame,
  Shield,
  Medal,
  Globe,
} from "lucide-react";

interface AwardBadgeProps {
  award: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  showIcon?: boolean;
}

export const AwardBadge: React.FC<AwardBadgeProps> = ({
  award,
  size = "md",
  className = "",
  showIcon = true,
}) => {
  if (!award) return null;
  const safeAward = String(award || "");
  const norm = safeAward.toLowerCase().trim();

  // Determine styling, icon, and formatted short label based on award type
  let badgeStyle =
    "bg-amber-100 dark:bg-amber-950/80 text-amber-950 dark:text-amber-200 border-amber-400 dark:border-amber-500/60 font-black shadow-sm";
  let icon = <Award className="w-3.5 h-3.5 shrink-0 text-amber-700 dark:text-amber-300" />;
  let label = safeAward;

  if (norm.includes("ballon d'or") || norm.includes("golden ball")) {
    badgeStyle =
      "bg-amber-100 dark:bg-amber-950/80 text-amber-950 dark:text-amber-200 border-amber-400 dark:border-amber-500/60 font-black shadow-sm";
    icon = <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />;
    label = "Ballon d'Or";
  } else if (norm.includes("fifa the best") || norm.includes("the best")) {
    badgeStyle =
      "bg-sky-100 dark:bg-sky-950/80 text-sky-950 dark:text-sky-200 border-sky-400 dark:border-sky-500/60 font-extrabold shadow-sm";
    icon = <Crown className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300 shrink-0" />;
    label = "FIFA The Best";
  } else if (norm.includes("european golden shoe") || norm.includes("golden shoe") || norm.includes("soulier")) {
    badgeStyle =
      "bg-amber-100 dark:bg-amber-950/90 text-amber-950 dark:text-amber-200 border-amber-500 font-black shadow-md ring-1 ring-amber-500/30";
    icon = <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />;
    label = "Euro Golden Shoe";
  } else if (norm.includes("iffhs") && (norm.includes("goal scorer") || norm.includes("goalscorer") || norm.includes("top goal"))) {
    badgeStyle =
      "bg-amber-100 dark:bg-amber-950/85 text-amber-950 dark:text-amber-200 border-amber-400 dark:border-amber-500/60 font-extrabold shadow-sm";
    icon = <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />;
    label = "IFFHS Best Goalscorer";
  } else if (norm.includes("iffhs") && norm.includes("playmaker")) {
    badgeStyle =
      "bg-cyan-100 dark:bg-cyan-950/80 text-cyan-950 dark:text-cyan-200 border-cyan-400 dark:border-cyan-500/60 font-extrabold shadow-sm";
    icon = <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-300 shrink-0" />;
    label = "IFFHS Best Playmaker";
  } else if (norm.includes("golden boot") || norm.includes("top scorer")) {
    badgeStyle =
      "bg-yellow-100 dark:bg-yellow-950/80 text-yellow-950 dark:text-amber-200 border-yellow-400 dark:border-amber-500/60 font-extrabold shadow-sm";
    icon = <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />;
    label = norm.includes("premier") ? "PL Golden Boot" : norm.includes("la liga") ? "Pichichi Golden Boot" : norm.includes("world cup") ? "WC Golden Boot" : safeAward;
  } else if (norm.includes("player of the season") || norm.includes("mvp") || norm.includes("pots")) {
    badgeStyle =
      "bg-purple-100 dark:bg-purple-950/80 text-purple-950 dark:text-purple-200 border-purple-400 dark:border-purple-500/60 font-extrabold shadow-sm";
    icon = <Medal className="w-3.5 h-3.5 text-purple-600 dark:text-purple-300 shrink-0" />;
    if (norm.includes("premier league")) label = "Premier League POTS";
    else if (norm.includes("la liga")) label = "La Liga POTS";
    else if (norm.includes("serie a")) label = "Serie A MVP";
    else if (norm.includes("bundesliga")) label = "Bundesliga POTS";
    else if (norm.includes("ligue 1")) label = "Ligue 1 POTS";
    else label = safeAward;
  } else if (norm.includes("team of the season") || norm.includes("tots")) {
    badgeStyle =
      "bg-indigo-100 dark:bg-indigo-950/80 text-indigo-950 dark:text-indigo-200 border-indigo-400 dark:border-indigo-500/60 font-bold shadow-sm";
    icon = <Shield className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300 shrink-0" />;
    if (norm.includes("ucl") || norm.includes("champions league")) label = "UCL Team of the Season";
    else label = safeAward;
  } else if (norm.includes("world xi") || norm.includes("fifpro")) {
    badgeStyle =
      "bg-amber-100 dark:bg-amber-950/80 text-amber-950 dark:text-amber-200 border-amber-400 dark:border-amber-500/60 font-black shadow-sm";
    icon = <Star className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0 fill-amber-500/30" />;
    label = "World XI";
  } else if (norm.includes("puskas")) {
    badgeStyle =
      "bg-rose-100 dark:bg-rose-950/80 text-rose-950 dark:text-rose-200 border-rose-400 dark:border-rose-500/60 font-extrabold shadow-sm";
    icon = <Flame className="w-3.5 h-3.5 text-rose-600 dark:text-rose-300 shrink-0" />;
    label = "Puskas Award";
  } else if (norm.includes("golden boy") || norm.includes("kopa")) {
    badgeStyle =
      "bg-orange-100 dark:bg-orange-950/80 text-orange-950 dark:text-orange-200 border-orange-400 dark:border-orange-500/60 font-bold shadow-sm";
    icon = <Star className="w-3.5 h-3.5 text-orange-600 dark:text-orange-300 shrink-0" />;
    label = norm.includes("kopa") ? "Kopa Trophy" : "Golden Boy";
  } else if (norm.includes("champions league") || norm.includes("ucl")) {
    badgeStyle =
      "bg-blue-100 dark:bg-blue-950/80 text-blue-950 dark:text-blue-200 border-blue-400 dark:border-blue-500/60 font-black shadow-sm";
    icon = <Trophy className="w-3.5 h-3.5 text-blue-600 dark:text-blue-300 shrink-0" />;
    label = "UEFA Champions League";
  } else if (norm.includes("world cup") || norm.includes("worldcup")) {
    badgeStyle =
      "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-950 dark:text-emerald-200 border-emerald-400 dark:border-emerald-500/60 font-black shadow-sm";
    icon = <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300 shrink-0" />;
    label = "FIFA World Cup";
  } else if (norm.includes("european championship") || norm.includes("euro ") || norm.includes("copa am") || norm.includes("nations league")) {
    badgeStyle =
      "bg-amber-100 dark:bg-amber-950/80 text-amber-950 dark:text-amber-200 border-amber-400 dark:border-amber-500/60 font-black shadow-sm";
    icon = <Globe className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />;
  } else if (
    norm.includes("premier league") ||
    norm.includes("la liga") ||
    norm.includes("bundesliga") ||
    norm.includes("serie a") ||
    norm.includes("ligue 1") ||
    norm.includes("eredivisie") ||
    norm.includes("primeira") ||
    norm.includes("league title")
  ) {
    badgeStyle =
      "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-950 dark:text-emerald-200 border-emerald-400 dark:border-emerald-500/60 font-black shadow-sm";
    icon = <Trophy className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300 shrink-0" />;
  }

  const sizeClasses =
    size === "sm"
      ? "text-[11px] px-2.5 py-1 gap-1 rounded-md font-extrabold"
      : size === "lg"
      ? "text-xs sm:text-sm px-3.5 py-1.5 gap-2 rounded-lg font-black"
      : "text-[11px] sm:text-xs px-2.5 py-1 gap-1.5 rounded-md font-bold";

  return (
    <span
      className={`inline-flex items-center border tracking-wide uppercase transition-all hover:scale-[1.02] cursor-default whitespace-nowrap ${sizeClasses} ${badgeStyle} ${className}`}
      title={award}
    >
      {showIcon && icon}
      <span>{label}</span>
    </span>
  );
};
