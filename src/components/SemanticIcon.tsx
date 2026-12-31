import React from "react";
import {
  Trophy,
  Flame,
  Zap,
  Crown,
  Star,
  Briefcase,
  Shield,
  Newspaper,
  Palmtree,
  Plane,
  XCircle,
  AlertTriangle,
  CheckCircle2,
  Target,
  BarChart3,
  Sparkles,
  RefreshCw,
  FileText,
  Compass,
  Award,
  Scale,
  GraduationCap,
  Medal,
  Siren,
  Globe,
  BookOpen,
  UserCheck,
  TrendingUp,
  Heart,
  Clock,
  Layers,
  type LucideProps,
} from "lucide-react";

export type SemanticIconName =
  | "trophy"
  | "flame"
  | "zap"
  | "crown"
  | "star"
  | "briefcase"
  | "shield"
  | "newspaper"
  | "lifestyle"
  | "travel"
  | "error"
  | "warning"
  | "check"
  | "target"
  | "chart"
  | "sparkles"
  | "refresh"
  | "document"
  | "compass"
  | "award"
  | "scale"
  | "graduation"
  | "medal"
  | "alert"
  | "globe"
  | "book"
  | "verified"
  | "trending"
  | "heart"
  | "clock"
  | "layers";

const EMOJI_TO_SEMANTIC: Record<string, { name: SemanticIconName; color: string }> = {
  "🏆": { name: "trophy", color: "text-amber-500" },
  "🔥": { name: "flame", color: "text-orange-500" },
  "⚡": { name: "zap", color: "text-amber-500" },
  "👑": { name: "crown", color: "text-amber-500" },
  "⭐": { name: "star", color: "text-amber-500" },
  "⭐️": { name: "star", color: "text-amber-500" },
  "🌟": { name: "sparkles", color: "text-amber-500" },
  "💼": { name: "briefcase", color: "text-indigo-500" },
  "🛡️": { name: "shield", color: "text-sky-500" },
  "🛡": { name: "shield", color: "text-sky-500" },
  "📰": { name: "newspaper", color: "text-slate-500 dark:text-slate-400" },
  "🌴": { name: "lifestyle", color: "text-emerald-500" },
  "✈️": { name: "travel", color: "text-sky-500" },
  "✈": { name: "travel", color: "text-sky-500" },
  "❌": { name: "error", color: "text-rose-500" },
  "⚠️": { name: "warning", color: "text-amber-500" },
  "⚠": { name: "warning", color: "text-amber-500" },
  "🚨": { name: "alert", color: "text-rose-500" },
  "✓": { name: "check", color: "text-emerald-500" },
  "✅": { name: "check", color: "text-emerald-500" },
  "🎯": { name: "target", color: "text-rose-500" },
  "📊": { name: "chart", color: "text-indigo-500" },
  "📈": { name: "trending", color: "text-emerald-500" },
  "🎉": { name: "sparkles", color: "text-amber-500" },
  "🔄": { name: "refresh", color: "text-sky-500" },
  "📄": { name: "document", color: "text-slate-500" },
  "🧭": { name: "compass", color: "text-amber-500" },
  "🏅": { name: "medal", color: "text-amber-500" },
  "🥇": { name: "medal", color: "text-amber-500" },
  "🥈": { name: "medal", color: "text-slate-400" },
  "🥉": { name: "medal", color: "text-amber-700" },
  "⚖️": { name: "scale", color: "text-indigo-500" },
  "🎓": { name: "graduation", color: "text-indigo-500" },
  "📚": { name: "book", color: "text-indigo-500" },
  "🌍": { name: "globe", color: "text-emerald-500" },
  "🌐": { name: "globe", color: "text-sky-500" },
  "⚽": { name: "target", color: "text-emerald-500" },
  "💎": { name: "award", color: "text-sky-500" },
  "🧠": { name: "sparkles", color: "text-purple-500" },
  "🌱": { name: "trending", color: "text-emerald-500" },
  "❤️": { name: "heart", color: "text-rose-500" },
  "⏱️": { name: "clock", color: "text-sky-500" },
};

const ICON_COMPONENTS: Record<SemanticIconName, React.ComponentType<LucideProps>> = {
  trophy: Trophy,
  flame: Flame,
  zap: Zap,
  crown: Crown,
  star: Star,
  briefcase: Briefcase,
  shield: Shield,
  newspaper: Newspaper,
  lifestyle: Palmtree,
  travel: Plane,
  error: XCircle,
  warning: AlertTriangle,
  check: CheckCircle2,
  target: Target,
  chart: BarChart3,
  sparkles: Sparkles,
  refresh: RefreshCw,
  document: FileText,
  compass: Compass,
  award: Award,
  scale: Scale,
  graduation: GraduationCap,
  medal: Medal,
  alert: Siren,
  globe: Globe,
  book: BookOpen,
  verified: UserCheck,
  trending: TrendingUp,
  heart: Heart,
  clock: Clock,
  layers: Layers,
};

interface SemanticIconProps {
  /** Either a semantic key ("trophy", "zap", ...) or a legacy emoji string ("🏆", "⚡", ...) */
  icon?: string | SemanticIconName | null;
  className?: string;
  strokeWidth?: number;
  fallback?: SemanticIconName;
}

export const SemanticIcon: React.FC<SemanticIconProps> = ({
  icon,
  className = "w-4 h-4",
  strokeWidth = 1.9,
  fallback = "award",
}) => {
  const raw = (icon || "").trim();

  if (raw && raw in ICON_COMPONENTS) {
    const IconComp = ICON_COMPONENTS[raw as SemanticIconName];
    return <IconComp className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }

  if (raw && raw in EMOJI_TO_SEMANTIC) {
    const mapped = EMOJI_TO_SEMANTIC[raw];
    const IconComp = ICON_COMPONENTS[mapped.name];
    const hasTextColor = /\btext-/.test(className);
    return (
      <IconComp
        className={hasTextColor ? className : `${className} ${mapped.color}`}
        strokeWidth={strokeWidth}
        aria-hidden="true"
      />
    );
  }

  const FallbackComp = ICON_COMPONENTS[fallback];
  return <FallbackComp className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
};

/**
 * Strip leading decorative emojis from dynamic notification / inbox strings
 * so UI components can render crisp vector signs alongside clean copy.
 */
export function stripLeadingEmoji(text: string): string {
  return text
    .replace(
      /^[\s]*(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2705}\u{274C}\u{26A0}\u{26A1}\u{2713}\u{2714}]\uFE0F?[\s]*)+/u,
      "",
    )
    .trim();
}
