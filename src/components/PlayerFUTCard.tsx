import React from "react";
import { CustomPlayer } from "../types";
import { calculateOvr } from "../utils/ovrSystem";
import { PlayerAvatar } from "./PlayerAvatar";
import { RealPlayerImage } from "./RealPlayerImage";
import { ClubLogo } from "./ClubLogo";
import { Star, Zap, Shield, Sparkles } from "lucide-react";

interface Props {
  player: CustomPlayer;
  currentOvr?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
  clubName?: string;
  showAvatar?: boolean;
}

const NATION_FLAGS: Record<string, string> = {
  Argentina: "🇦🇷",
  Brazil: "🇧🇷",
  France: "🇫🇷",
  England: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
  Spain: "🇪🇸",
  Germany: "🇩🇪",
  Italy: "🇮🇹",
  Portugal: "🇵🇹",
  Netherlands: "🇳🇱",
  Belgium: "🇧🇪",
  Croatia: "🇭🇷",
  Uruguay: "🇺🇾",
  Colombia: "🇨🇴",
  Norway: "🇳🇴",
  Poland: "🇵🇱",
  USA: "🇺🇸",
  Japan: "🇯🇵",
  Nigeria: "🇳🇬",
  Senegal: "🇸🇳",
  Morocco: "🇲🇦",
  Egypt: "🇪🇬",
  Algeria: "🇩🇿",
  Ghana: "🇬🇭",
  "Ivory Coast": "🇨🇮",
  Cameroon: "🇨🇲",
  Mexico: "🇲🇽",
  Chile: "🇨🇱",
  Peru: "🇵🇪",
  Sweden: "🇸🇪",
  Denmark: "🇩🇰",
  Austria: "🇦🇹",
  Switzerland: "🇨🇭",
  Serbia: "🇷🇸",
  Scotland: "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
  Wales: "🏴󠁧󠁢󠁷󠁬󠁳󠁿",
  Ireland: "🇮🇪",
  Turkey: "🇹🇷",
  Greece: "🇬🇷",
  "South Korea": "🇰🇷",
  Korea: "🇰🇷",
  Australia: "🇦🇺",
  Canada: "🇨🇦",
};

const PlayerFUTCardBase: React.FC<Props> = ({
  player,
  currentOvr,
  className = "",
  size = "md",
  clubName,
  showAvatar = true,
}) => {
  const ovr = currentOvr || (player as any).careerStats?.highestOvr || calculateOvr(player.attributes, player.position || "ST");
  const pos = (player.position || "ST").toUpperCase();
  const isGK = pos === "GK";

  const safe = (val: any) => (typeof val === "number" && !isNaN(val) ? val : 50);
  const a: any = player.attributes || {};

  // Formulate FUT card attributes
  let stats;
  if (isGK) {
    stats = [
      { label: "DIV", val: Math.round(safe(a.gkDiving) || safe(a.reactions) || 50) },
      { label: "REF", val: Math.round(safe(a.gkReflexes) || safe(a.agility) || 50) },
      { label: "HAN", val: Math.round(safe(a.gkHandling) || safe(a.defensiveAwareness) || 50) },
      { label: "SPD", val: Math.round((safe(a.pace) + safe(a.acceleration)) / 2) },
      { label: "KIC", val: Math.round(safe(a.gkKicking) || safe(a.longPassing) || 50) },
      { label: "POS", val: Math.round(safe(a.gkPositioning) || safe(a.positioning) || 50) },
    ];
  } else {
    stats = [
      { label: "PAC", val: Math.round((safe(a.pace) + safe(a.acceleration)) / 2) },
      { label: "DRI", val: Math.round((safe(a.dribbling) + safe(a.ballControl) + safe(a.agility) + safe(a.balance)) / 4) },
      { label: "SHO", val: Math.round((safe(a.finishing) + safe(a.shotPower) + safe(a.longShots) + safe(a.volleys)) / 4) },
      { label: "DEF", val: Math.round((safe(a.defensiveAwareness) + safe(a.tackling) + safe(a.interceptions) + safe(a.slidingTackle)) / 4) },
      { label: "PAS", val: Math.round((safe(a.passing) + safe(a.longPassing) + safe(a.crossing) + safe(a.vision)) / 4) },
      { label: "PHY", val: Math.round((safe(a.strength) + safe(a.stamina) + safe(a.aggression) + safe(a.jumping)) / 4) },
    ];
  }

  // Card Rarity & Visual Theme
  let rarity = "gold";
  if (ovr >= 90) rarity = "icon";
  else if (ovr >= 75) rarity = "gold";
  else if (ovr >= 65) rarity = "silver";
  else rarity = "bronze";

  // Card theme styling details
  const themeStyles = {
    icon: {
      cardBg: "from-[#fcfbfa] via-[#eee7d8] to-[#d3c39f]",
      border: "border-[#d4af37]",
      badgeBg: "bg-gradient-to-r from-[#d4af37] via-[#fef08a] to-[#b48811]",
      textColor: "text-[#241d0e]",
      accentText: "text-[#8a6a1b]",
      nameBg: "bg-gradient-to-r from-[#1c1810] via-[#2d271a] to-[#1c1810] text-[#fef08a] border-[#d4af37]",
      divider: "border-[#d4af37]/40",
      shimmerColor: "rgba(255,235,170,0.4)",
      badgeIcon: "★ ICON",
      glow: "shadow-[0_0_25px_rgba(212,175,55,0.4)]",
    },
    gold: {
      cardBg: "from-[#fae896] via-[#dcae3a] to-[#916b14]",
      border: "border-[#fef08a]",
      badgeBg: "bg-gradient-to-r from-[#fef08a] via-[#eab308] to-[#a16207]",
      textColor: "text-[#332002]",
      accentText: "text-[#543805]",
      nameBg: "bg-gradient-to-r from-[#291a02] via-[#422d08] to-[#291a02] text-[#fef08a] border-[#eab308]",
      divider: "border-[#543805]/30",
      shimmerColor: "rgba(255,255,255,0.35)",
      badgeIcon: "GOLD RARE",
      glow: "shadow-[0_0_20px_rgba(234,179,8,0.3)]",
    },
    silver: {
      cardBg: "from-[#f1f5f9] via-[#94a3b8] to-[#475569]",
      border: "border-[#e2e8f0]",
      badgeBg: "bg-gradient-to-r from-[#f8fafc] via-[#cbd5e1] to-[#64748b]",
      textColor: "text-[#0f172a]",
      accentText: "text-[#1e293b]",
      nameBg: "bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a] text-[#f1f5f9] border-[#cbd5e1]",
      divider: "border-[#1e293b]/30",
      shimmerColor: "rgba(255,255,255,0.4)",
      badgeIcon: "SILVER RARE",
      glow: "shadow-[0_0_15px_rgba(148,163,184,0.3)]",
    },
    bronze: {
      cardBg: "from-[#f97316]/90 via-[#b45309] to-[#451a03]",
      border: "border-[#fdba74]",
      badgeBg: "bg-gradient-to-r from-[#fdba74] via-[#d97706] to-[#78350f]",
      textColor: "text-[#2e1005]",
      accentText: "text-[#451a03]",
      nameBg: "bg-gradient-to-r from-[#2e1005] via-[#451a03] to-[#2e1005] text-[#ffedd5] border-[#d97706]",
      divider: "border-[#451a03]/30",
      shimmerColor: "rgba(255,200,150,0.3)",
      badgeIcon: "BRONZE RARE",
      glow: "shadow-[0_0_15px_rgba(217,119,6,0.25)]",
    },
  }[rarity];

  // Card Size Mapping
  const dimensions = {
    sm: "w-[135px] h-[210px]",
    md: "w-[200px] h-[310px]",
    lg: "w-[260px] h-[400px]",
  }[size];

  const ovrTextSize = size === "sm" ? "text-2xl" : size === "md" ? "text-4xl" : "text-5xl";
  const posTextSize = size === "sm" ? "text-[10px]" : size === "md" ? "text-xs" : "text-sm";
  const nameTextSize = size === "sm" ? "text-[10px]" : size === "md" ? "text-sm" : "text-lg";
  const statValSize = size === "sm" ? "text-[11px]" : size === "md" ? "text-sm" : "text-base";
  const statLblSize = size === "sm" ? "text-[8px]" : size === "md" ? "text-[10px]" : "text-xs";
  const avatarSize = size === "sm" ? 80 : size === "md" ? 120 : 155;

  const flagEmoji = NATION_FLAGS[player.nation] || null;
  const activeClub = clubName || player.club || player.startClub || "Free Agent";

  return (
    <div
      className={`relative rounded-[1.25rem] sm:rounded-[1.75rem] border-[3px] flex flex-col p-1.5 sm:p-2.5 transition-transform duration-300 hover:scale-[1.02] ${themeStyles.border} bg-gradient-to-b ${themeStyles.cardBg} ${themeStyles.textColor} ${dimensions} ${themeStyles.glow} ${className} shrink-0 overflow-hidden select-none`}
      style={{
        clipPath: "polygon(12% 0%, 88% 0%, 100% 7%, 100% 86%, 86% 92%, 50% 100%, 14% 92%, 0% 86%, 0% 7%)",
      }}
    >
      {/* Background Holographic Shimmer Ray Pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40 mix-blend-overlay"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 10px, ${themeStyles.shimmerColor} 10px, ${themeStyles.shimmerColor} 20px)`,
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: "radial-gradient(circle at 50% 30%, rgba(255,255,255,0.8) 0%, transparent 60%)",
        }}
      />

      {/* Top Section (OVR, POS, Flag, Logo + Player Avatar) */}
      <div className="flex h-[56%] w-full relative z-10 pt-1">
        {/* Left Side: OVR, POS, Nation Flag, Club Crest */}
        <div className="flex flex-col items-center justify-start w-[32%] shrink-0 pl-1 pt-1 gap-0.5 sm:gap-1">
          {/* OVR Rating */}
          <div className={`font-black ${ovrTextSize} leading-none tracking-tighter drop-shadow-sm font-sans`}>
            {ovr}
          </div>

          {/* Position */}
          <div className={`font-black ${posTextSize} uppercase tracking-wider ${themeStyles.accentText} opacity-95`}>
            {pos}
          </div>

          <div className="w-6 h-[1px] bg-current opacity-30 my-0.5 sm:my-1" />

          {/* Nation Flag */}
          <div className="flex items-center justify-center w-5 h-4 sm:w-7 sm:h-5 bg-black/10 rounded border border-white/20 shadow-xs overflow-hidden text-xs sm:text-base leading-none">
            {flagEmoji ? (
              <span>{flagEmoji}</span>
            ) : (
              <span className="font-bold text-[7px] sm:text-[9px] uppercase tracking-tighter text-current">
                {player.nation ? player.nation.substring(0, 3).toUpperCase() : "WLD"}
              </span>
            )}
          </div>

          {/* Club Crest Logo */}
          <div className="mt-0.5 sm:mt-1 flex items-center justify-center">
            <ClubLogo
              clubName={activeClub}
              className="w-5 h-5 sm:w-7 sm:h-7 object-contain filter drop-shadow"
            />
          </div>
        </div>

        {/* Right Side: Player Avatar / Cutout */}
        <div className="w-[68%] h-full relative flex items-end justify-center overflow-hidden pr-1">
          {/* Backlight Radial Glow */}
          <div className="absolute inset-x-0 bottom-0 top-2 bg-gradient-to-t from-white/30 via-white/10 to-transparent rounded-full filter blur-md pointer-events-none" />

          {showAvatar && player.avatar ? (
            <div className="relative z-10 -mb-2 sm:-mb-3">
              <PlayerAvatar
                avatarOpts={player.avatar}
                playerName={player.name}
                clubName={activeClub}
                nationName={player.nation}
                size={avatarSize}
                className="filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
              />
            </div>
          ) : showAvatar && player.name ? (
            <div className="w-full h-full relative flex items-end justify-center">
              <RealPlayerImage
                name={player.name}
                fallbackBg="transparent"
                position={pos}
                className="w-full h-full object-cover object-top filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
              />
            </div>
          ) : (
            <div className="w-full h-full relative flex items-end justify-center">
              {/* Silhouette Fallback */}
              <div className="w-[85%] h-[85%] bg-current opacity-20 rounded-t-full relative overflow-hidden flex items-center justify-center">
                <div className="absolute top-2 w-12 h-12 rounded-full bg-current opacity-40" />
                <div className="absolute bottom-0 w-24 h-16 rounded-t-full bg-current opacity-40" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Middle Ribbon: Player Name Banner */}
      <div className="relative z-20 my-1">
        <div
          className={`py-0.5 sm:py-1 px-1 rounded-sm shadow-md border ${themeStyles.nameBg} flex items-center justify-center`}
        >
          <span className={`font-black uppercase tracking-[0.12em] truncate text-center ${nameTextSize}`}>
            {player.name}
          </span>
        </div>
      </div>

      {/* Bottom Section: EA FC 2x3 Attributes Grid */}
      <div className={`flex-1 grid grid-cols-2 gap-x-1 sm:gap-x-2 gap-y-0.5 content-center px-2 sm:px-3 relative z-10 border-t ${themeStyles.divider} pt-1`}>
        {stats.map((s, i) => (
          <div key={i} className="flex items-center justify-start gap-1 font-sans">
            <span className={`font-black ${statValSize} tracking-tight leading-none`}>
              {s.val}
            </span>
            <span className={`font-bold uppercase tracking-wider ${statLblSize} opacity-80 leading-none`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Bottom Apex Chemistry / Card Emblem */}
      <div className="relative z-20 flex justify-center pb-0.5 sm:pb-1">
        <div className={`px-2 py-0.5 rounded-full text-[7px] sm:text-[9px] font-black tracking-widest uppercase flex items-center gap-1 shadow-xs border ${themeStyles.badgeBg} text-slate-950`}>
          {rarity === "icon" ? (
            <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-amber-300 stroke-amber-900" />
          ) : (
            <Shield className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
          )}
          <span>{themeStyles.badgeIcon}</span>
        </div>
      </div>
    </div>
  );
};

export const PlayerFUTCard = React.memo(PlayerFUTCardBase);
