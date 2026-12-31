import React, { useId } from "react";

export type TrophyType =
  | "ballon_dor"
  | "fifa_the_best"
  | "uefa_best"
  | "kopa_trophy"
  | "golden_boy"
  | "iffhs_playmaker"
  | "yashin_trophy"
  | "gerd_muller"
  | "champions_league"
  | "world_cup"
  | "league_title"
  | "golden_boot"
  | "golden_shoe"
  | "puskas"
  | "player_of_season"
  | "world_xi"
  | "continental_poty";

interface AccoladeTrophyGraphicProps {
  type: TrophyType | string;
  className?: string;
  size?: number;
}

export const AccoladeTrophyGraphic: React.FC<AccoladeTrophyGraphicProps> = ({
  type,
  className = "w-12 h-12",
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gid = (name: string) => `${uid}-${name}`;
  const norm = type.toLowerCase().trim();

  // 1. Ballon d'Or / World Cup Golden Ball (Textured 18k gold stitched football on raw black/gold pyrite crystal rock base)
  if (
    norm.includes("ballon") ||
    norm.includes("bdor") ||
    norm.includes("golden ball")
  ) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(234,179,8,0.42)]`}
      >
        <defs>
          <radialGradient id={gid("bdorGoldRadial")} cx="35%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="20%" stopColor="#fef08a" />
            <stop offset="52%" stopColor="#eab308" />
            <stop offset="82%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#451a03" />
          </radialGradient>
          <linearGradient id={gid("bdorPyrite")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="40%" stopColor="#1e293b" />
            <stop offset="75%" stopColor="#78350f" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>
          <linearGradient id={gid("bdorBrass")} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
        </defs>

        {/* Jagged Crystalline Pyrite Base */}
        <polygon
          points="24,86 30,66 37,61 45,63 55,61 64,65 71,69 76,86"
          fill={`url(#${gid("bdorPyrite")})`}
          stroke="#ca8a04"
          strokeWidth="0.9"
        />
        <polygon points="30,66 44,74 37,86 24,86" fill="#0f172a" opacity="0.55" />
        <polygon points="55,61 64,65 58,76 47,72" fill="#facc15" opacity="0.28" />
        <polygon points="64,65 76,86 60,86 58,76" fill="#1e293b" opacity="0.65" />

        {/* France Football Engraved Gold Plaque */}
        <rect
          x="37"
          y="73"
          width="26"
          height="7"
          rx="1"
          fill={`url(#${gid("bdorBrass")})`}
          stroke="#451a03"
          strokeWidth="0.6"
        />
        <line x1="41" y1="76.5" x2="59" y2="76.5" stroke="#451a03" strokeWidth="0.9" />

        {/* Gold Neck Collar */}
        <path d="M 43 63 L 46 56 L 54 56 L 57 63 Z" fill={`url(#${gid("bdorBrass")})`} />

        {/* 18k Gold Football Sphere */}
        <circle cx="50" cy="36" r="22.5" fill={`url(#${gid("bdorGoldRadial")})`} stroke="#92400e" strokeWidth="0.6" />

        {/* Authentic Stitched Hexagonal/Pentagonal Panels */}
        <polygon
          points="50,25 57,30 54.5,38.5 45.5,38.5 43,30"
          fill="#ca8a04"
          fillOpacity="0.28"
          stroke="#713f12"
          strokeWidth="0.9"
        />
        <line x1="50" y1="25" x2="50" y2="14" stroke="#713f12" strokeWidth="0.8" />
        <line x1="57" y1="30" x2="69" y2="26" stroke="#713f12" strokeWidth="0.8" />
        <line x1="54.5" y1="38.5" x2="64" y2="48" stroke="#713f12" strokeWidth="0.8" />
        <line x1="45.5" y1="38.5" x2="36" y2="48" stroke="#713f12" strokeWidth="0.8" />
        <line x1="43" y1="30" x2="31" y2="26" stroke="#713f12" strokeWidth="0.8" />
        <path
          d="M 33 22 C 42 18, 58 18, 67 22"
          stroke="#ffffff"
          strokeWidth="1.2"
          fill="none"
          opacity="0.55"
        />
      </svg>
    );
  }

  // 2. Kopa Trophy (France Football's open-work geometric bronze/gold lattice spiral tower)
  if (norm.includes("kopa")) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(217,119,6,0.4)]`}
      >
        <defs>
          <linearGradient id={gid("kopaGold")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="40%" stopColor="#f59e0b" />
            <stop offset="80%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
        </defs>
        {/* Dark Marble Base */}
        <rect x="31" y="76" width="38" height="12" rx="1.5" fill="#18181b" stroke="#b45309" strokeWidth="1" />
        <rect x="38" y="80" width="24" height="4" rx="0.5" fill={`url(#${gid("kopaGold")})`} />
        {/* Open-work Geometric Lattice Ribs */}
        <path
          d="M 38 76 C 35 54, 34 32, 50 14 C 66 32, 65 54, 62 76 Z"
          fill="none"
          stroke={`url(#${gid("kopaGold")})`}
          strokeWidth="2.8"
        />
        <path
          d="M 43 76 C 40 54, 41 34, 50 16 C 59 34, 60 54, 57 76"
          fill="none"
          stroke={`url(#${gid("kopaGold")})`}
          strokeWidth="2"
        />
        <line x1="50" y1="14" x2="50" y2="76" stroke={`url(#${gid("kopaGold")})`} strokeWidth="2.2" />
        <path d="M 36 46 L 64 36 M 36 36 L 64 46 M 38 60 L 62 50 M 38 50 L 62 60" stroke={`url(#${gid("kopaGold")})`} strokeWidth="1.4" opacity="0.85" />
      </svg>
    );
  }

  // 3. Golden Boy (Tuttosport Golden Ball mounted atop a bevelled crystal prism column)
  if (norm.includes("golden boy") || norm.includes("golden_boy")) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(250,204,21,0.4)]`}
      >
        <defs>
          <linearGradient id={gid("gbCrystal")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.92" />
            <stop offset="45%" stopColor="#bae6fd" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#334155" stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id={gid("gbGold")} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#fde047" />
            <stop offset="75%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#713f12" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="86" rx="18" ry="4" fill="#0f172a" stroke="#eab308" strokeWidth="0.8" />
        {/* Bevelled Crystal Prism Pedestal */}
        <polygon points="39,44 61,44 64,84 36,84" fill={`url(#${gid("gbCrystal")})`} stroke="#e2e8f0" strokeWidth="0.8" />
        <line x1="50" y1="44" x2="50" y2="84" stroke="#ffffff" strokeWidth="1.2" opacity="0.7" />
        <rect x="41" y="72" width="18" height="6" rx="0.8" fill="#eab308" />
        {/* Golden Football Crown */}
        <circle cx="50" cy="29" r="16.5" fill={`url(#${gid("gbGold")})`} stroke="#854d0e" strokeWidth="0.7" />
        <polygon points="50,21 55,25 53,31 47,31 45,25" fill="none" stroke="#713f12" strokeWidth="0.9" />
        <path d="M 36 24 Q 50 16, 64 24" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.6" />
      </svg>
    );
  }

  // 4. UEFA Best Player in Europe / UEFA Club Footballer of the Year (Iconic Silver Sculpted Footballer Torso/Shirt Trophy)
  if (norm.includes("uefa best") || norm.includes("uefa club") || norm.includes("uefa_best") || norm.includes("europe best")) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(148,163,184,0.45)]`}
      >
        <defs>
          <linearGradient id={gid("uefaSilverTorso")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#e2e8f0" />
            <stop offset="68%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        {/* Circular Tiered Obsidian Base */}
        <ellipse cx="50" cy="85" rx="18" ry="4.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
        <rect x="36" y="77" width="28" height="8" rx="2" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.7" />
        {/* Sculpted Silver Player Torso / Jersey Silhouette */}
        <path
          d="M 41 77 L 38 52 L 29 44 L 35 28 C 41 24, 45 23, 50 23 C 55 23, 59 24, 65 28 L 71 44 L 62 52 L 59 77 Z"
          fill={`url(#${gid("uefaSilverTorso")})`}
          stroke="#475569"
          strokeWidth="0.9"
        />
        {/* Dynamic Sculpted Neck & Chest Contour */}
        <ellipse cx="50" cy="17" rx="5.5" ry="4.5" fill={`url(#${gid("uefaSilverTorso")})`} />
        <path d="M 43 26 Q 50 33, 57 26" fill="none" stroke="#334155" strokeWidth="1.2" />
        <path d="M 44 34 L 46 74" stroke="#ffffff" strokeWidth="1.8" opacity="0.55" />
        {/* UEFA Starball Emblem on Chest */}
        <circle cx="53" cy="39" r="3.5" fill="#eab308" />
      </svg>
    );
  }

  // 5. IFFHS World's Best Playmaker / Playmaker of the Year (Golden Playmaker Figure with Globe & Ball on Stepped Plinth)
  if (norm.includes("iffhs") || norm.includes("playmaker")) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(234,179,8,0.4)]`}
      >
        <defs>
          <linearGradient id={gid("iffhsGold")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="40%" stopColor="#facc15" />
            <stop offset="80%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#713f12" />
          </linearGradient>
        </defs>
        {/* Stepped Black & Gold Pedestal */}
        <rect x="26" y="80" width="48" height="8" rx="1" fill="#0f172a" stroke="#eab308" strokeWidth="0.8" />
        <rect x="33" y="73" width="34" height="7" rx="1" fill="#1e293b" stroke="#ca8a04" strokeWidth="0.8" />
        <rect x="39" y="75" width="22" height="3.5" fill={`url(#${gid("iffhsGold")})`} />
        {/* Golden Globe Arc & Playmaker Figure */}
        <circle cx="50" cy="48" r="19" fill="none" stroke={`url(#${gid("iffhsGold")})`} strokeWidth="2.2" strokeDasharray="6 2" />
        <circle cx="48" cy="24" r="5" fill={`url(#${gid("iffhsGold")})`} />
        <path
          d="M 48 30 L 44 48 L 36 66 M 44 48 L 56 54 L 60 72 M 38 38 L 48 33 L 60 39"
          stroke={`url(#${gid("iffhsGold")})`}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx="63" cy="67" r="5.5" fill="#ffffff" stroke="#ca8a04" strokeWidth="1.2" />
      </svg>
    );
  }

  // 6. Yashin Trophy / Golden Glove (Sculpted Golden Goalkeeper Glove & Ball on Onyx Plinth)
  if (norm.includes("yashin") || norm.includes("glove")) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(234,179,8,0.4)]`}
      >
        <defs>
          <linearGradient id={gid("gloveGold")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="28%" stopColor="#fef08a" />
            <stop offset="65%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>
        <rect x="28" y="76" width="44" height="12" rx="2" fill="#0f172a" stroke="#ca8a04" strokeWidth="1" />
        <rect x="35" y="80" width="30" height="4" rx="0.5" fill={`url(#${gid("gloveGold")})`} />
        {/* Sculpted Golden Goalkeeper Glove */}
        <path
          d="M 38 76 L 34 52 C 31 44, 35 36, 39 42 L 41 26 C 41 20, 46 20, 46 28 L 49 22 C 49 16, 54 16, 54 24 L 56 26 C 56 20, 61 20, 61 28 L 63 36 C 67 32, 70 38, 66 48 L 62 76 Z"
          fill={`url(#${gid("gloveGold")})`}
          stroke="#713f12"
          strokeWidth="0.9"
        />
        <rect x="37" y="64" width="26" height="6" rx="1" fill="#b45309" stroke="#fef08a" strokeWidth="0.6" />
        <circle cx="50" cy="48" r="7" fill="#fef08a" opacity="0.4" />
      </svg>
    );
  }

  // 7. Gerd Müller Trophy (France Football's Golden Striker Ring & Sunburst Football)
  if (norm.includes("gerd") || norm.includes("müller") || norm.includes("muller")) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(245,158,11,0.45)]`}
      >
        <defs>
          <radialGradient id={gid("mullerOrb")} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#fde047" />
            <stop offset="75%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </radialGradient>
        </defs>
        <rect x="30" y="78" width="40" height="10" rx="1.5" fill="#18181b" stroke="#f59e0b" strokeWidth="1" />
        <rect x="37" y="81" width="26" height="4" fill={`url(#${gid("mullerOrb")})`} />
        {/* Outer Golden Target Ring & Net Lattice */}
        <circle cx="50" cy="44" r="24" fill="none" stroke={`url(#${gid("mullerOrb")})`} strokeWidth="4" />
        <path d="M 32 32 L 68 56 M 32 56 L 68 32 M 50 20 L 50 78" stroke="#f59e0b" strokeWidth="1.2" opacity="0.65" />
        <circle cx="50" cy="44" r="12" fill={`url(#${gid("mullerOrb")})`} stroke="#78350f" strokeWidth="0.8" />
      </svg>
    );
  }

  // 8. FIFA Puskás Award (Authentic Brushed Silver & Gold Swirl Trajectory Ribbons around a Sculpted Ball on Dark Plinth)
  if (norm.includes("puskas") || norm.includes("puskás")) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(234,179,8,0.42)]`}
      >
        <defs>
          <linearGradient id={gid("puskasGoldSwirl")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <linearGradient id={gid("puskasSilverSwirl")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        {/* Cylindrical Obsidian Base with Gold Plaque */}
        <path d="M 32 88 L 35 66 L 65 66 L 68 88 Z" fill="#18181b" stroke="#eab308" strokeWidth="0.9" />
        <rect x="39" y="74" width="22" height="7" rx="1" fill={`url(#${gid("puskasGoldSwirl")})`} />
        {/* Swooping Dual Trajectory Blades (Authentic Puskás Trophy Silhouette) */}
        <path
          d="M 40 66 C 26 48, 34 22, 60 16 C 46 28, 42 46, 48 66 Z"
          fill={`url(#${gid("puskasSilverSwirl")})`}
        />
        <path
          d="M 52 66 C 68 48, 66 26, 44 18 C 56 30, 58 48, 60 66 Z"
          fill={`url(#${gid("puskasGoldSwirl")})`}
        />
        {/* Suspended Golden Football at Apex */}
        <circle cx="53" cy="24" r="9.5" fill={`url(#${gid("puskasGoldSwirl")})`} stroke="#713f12" strokeWidth="0.7" />
        <polygon points="53,19 56,22 55,26 51,26 50,22" fill="none" stroke="#713f12" strokeWidth="0.7" />
      </svg>
    );
  }

  // 9. FIFA The Best (Platinum-Silver Column with Vintage 1930 World Cup Football Crown)
  if (norm.includes("the best") || norm.includes("fifa the best") || norm.includes("fifa_best")) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(56,189,248,0.38)]`}
      >
        <defs>
          <linearGradient id={gid("fifaSilver")} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="35%" stopColor="#cbd5e1" />
            <stop offset="70%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <radialGradient id={gid("fifaBall")} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#e2e8f0" />
            <stop offset="85%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </radialGradient>
        </defs>
        <rect x="30" y="78" width="40" height="10" rx="1.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
        <rect x="36" y="81" width="28" height="4" rx="0.5" fill={`url(#${gid("fifaSilver")})`} />
        <path d="M 38 78 L 43 32 L 57 32 L 62 78 Z" fill={`url(#${gid("fifaSilver")})`} stroke="#0f172a" strokeWidth="0.5" />
        <rect x="42" y="34" width="16" height="3" fill="#eab308" />
        <circle cx="50" cy="21" r="13.5" fill={`url(#${gid("fifaBall")})`} stroke="#475569" strokeWidth="0.6" />
        <path d="M 39 18 C 46 22, 54 22, 61 18 M 50 8 L 50 34" stroke="#334155" strokeWidth="0.9" fill="none" opacity="0.7" />
        <path d="M 44 36 L 46 76 L 48 76 L 46 36 Z" fill="#ffffff" opacity="0.55" />
      </svg>
    );
  }

  // 10. European Golden Shoe (ESM Soulier d'Or Continental Award)
  if (
    norm === "golden_shoe" ||
    norm.includes("shoe") ||
    norm.includes("european_golden_shoe") ||
    norm.includes("euro_golden_shoe") ||
    norm.includes("soulier")
  ) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(234,179,8,0.45)]`}
      >
        <defs>
          <linearGradient id={gid("shoeGold")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#eab308" />
            <stop offset="85%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#854d0e" />
          </linearGradient>
          <linearGradient id={gid("marblePedestal")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="40%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id={gid("shoeBrass")} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#a16207" />
          </linearGradient>
        </defs>
        <rect x="16" y="70" width="68" height="18" rx="2" fill={`url(#${gid("marblePedestal")})`} stroke="#eab308" strokeWidth="1" />
        <rect x="18" y="72" width="64" height="2" fill={`url(#${gid("shoeBrass")})`} />
        <rect x="26" y="77" width="48" height="7" rx="1" fill={`url(#${gid("shoeBrass")})`} stroke="#713f12" strokeWidth="0.5" />
        <line x1="30" y1="80.5" x2="70" y2="80.5" stroke="#713f12" strokeWidth="0.8" strokeDasharray="3 1" />
        <rect x="30" y="60" width="8" height="10" fill={`url(#${gid("shoeBrass")})`} rx="0.5" />
        <rect x="62" y="60" width="8" height="10" fill={`url(#${gid("shoeBrass")})`} rx="0.5" />
        <g transform="translate(0, -4)">
          <path d="M 20 58 C 28 60, 68 60, 80 50 C 83 48, 83 45, 78 45 L 22 51 Z" fill="#a16207" stroke="#713f12" strokeWidth="0.6" />
          <path d="M 20 51 C 18 39, 26 28, 38 28 C 46 28, 54 34, 66 38 C 76 40, 84 43, 82 48 C 78 52, 28 55, 20 51 Z" fill={`url(#${gid("shoeGold")})`} stroke="#854d0e" strokeWidth="0.9" />
          <path d="M 32 30 C 35 40, 42 48, 55 50" fill="none" stroke="#713f12" strokeWidth="0.7" strokeDasharray="2 1" />
          <path d="M 46 32 C 52 38, 62 43, 74 46" fill="none" stroke="#713f12" strokeWidth="0.7" strokeDasharray="2 1" />
          <path d="M 26 29 C 30 20, 40 22, 42 30 Z" fill="#713f12" />
          <path d="M 38 31 L 46 36 M 40 34 L 48 39 M 42 37 L 50 42 M 44 40 L 52 45" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  // 11. Golden Boot (Domestic / Tournament Top Scorer Award)
  if (norm === "golden_boot" || norm.includes("boot") || norm.includes("golden_boot")) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_12px_rgba(245,158,11,0.38)]`}
      >
        <defs>
          <linearGradient id={gid("bootGold")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="20%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="80%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#713f12" />
          </linearGradient>
          <linearGradient id={gid("woodPlinth")} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#451a03" />
            <stop offset="50%" stopColor="#292524" />
            <stop offset="100%" stopColor="#1c1917" />
          </linearGradient>
        </defs>
        <rect x="20" y="72" width="60" height="16" rx="2" fill={`url(#${gid("woodPlinth")})`} stroke="#78350f" strokeWidth="1" />
        <rect x="30" y="77" width="40" height="6" rx="1" fill={`url(#${gid("bootGold")})`} />
        <path d="M 42 72 L 45 60 L 55 60 L 58 72 Z" fill="#78350f" />
        <g transform="translate(0, -2)">
          <path d="M 22 58 C 30 61, 65 61, 78 52 C 81 50, 81 47, 76 47 L 24 53 Z" fill="#a16207" />
          <rect x="26" y="57" width="3" height="4" fill="#ca8a04" rx="0.5" />
          <rect x="36" y="58" width="3" height="4" fill="#ca8a04" rx="0.5" />
          <rect x="62" y="56" width="3" height="4" fill="#ca8a04" rx="0.5" />
          <rect x="72" y="52" width="3" height="4" fill="#ca8a04" rx="0.5" />
          <path d="M 22 53 C 20 42, 28 32, 38 32 C 45 32, 52 38, 64 42 C 74 44, 82 46, 80 50 C 76 54, 30 57, 22 53 Z" fill={`url(#${gid("bootGold")})`} stroke="#854d0e" strokeWidth="0.8" />
          <path d="M 28 33 C 32 25, 42 27, 44 34 Z" fill="#713f12" />
          <path d="M 40 35 L 48 40 M 42 38 L 50 43 M 44 41 L 52 46" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
          <path d="M 30 48 C 45 46, 58 40, 72 46" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.9" />
        </g>
      </svg>
    );
  }

  // 12. UEFA Champions League (UCL / Big Ears with Winners' Ribbons)
  if (
    norm.includes("champions league") ||
    norm.includes("ucl") ||
    norm.includes("european cup") ||
    norm.includes("champions")
  ) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(14,165,233,0.38)]`}
      >
        <defs>
          <linearGradient id={gid("uclSilver")} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="28%" stopColor="#e2e8f0" />
            <stop offset="65%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>
        {/* Celebratory Handle Ribbons */}
        <path d="M 24 34 L 16 56 L 21 57 L 27 36 Z" fill="#0284c7" opacity="0.9" />
        <path d="M 76 34 L 84 56 L 79 57 L 73 36 Z" fill="#eab308" opacity="0.9" />
        {/* Base & Stem */}
        <ellipse cx="50" cy="84" rx="14" ry="4" fill={`url(#${gid("uclSilver")})`} stroke="#475569" strokeWidth="0.8" />
        <path d="M 43 84 L 46 65 L 54 65 L 57 84 Z" fill={`url(#${gid("uclSilver")})`} />
        {/* Oversized "Big Ears" Handles */}
        <path
          d="M 35 28 C 11 22, 11 56, 36 58 L 36 51 C 19 49, 19 29, 35 33 Z"
          fill={`url(#${gid("uclSilver")})`}
          stroke="#475569"
          strokeWidth="0.6"
        />
        <path
          d="M 65 28 C 89 22, 89 56, 64 58 L 64 51 C 81 49, 81 29, 65 33 Z"
          fill={`url(#${gid("uclSilver")})`}
          stroke="#475569"
          strokeWidth="0.6"
        />
        {/* Amphora Body */}
        <path
          d="M 31 20 L 69 20 L 65 54 C 60 66, 40 66, 35 54 Z"
          fill={`url(#${gid("uclSilver")})`}
          stroke="#334155"
          strokeWidth="0.8"
        />
        <ellipse cx="50" cy="20" rx="19" ry="4" fill="#64748b" />
        <ellipse cx="50" cy="20" rx="16.5" ry="2.8" fill="#eab308" opacity="0.6" />
        <path d="M 45 23 L 46 62" stroke="#ffffff" strokeWidth="2.2" opacity="0.65" />
      </svg>
    );
  }

  // 13. FIFA World Cup (18k Gold Spiraling Figures Lifting the Globe + Double Malachite Base Bands)
  if (norm.includes("world cup") || norm.includes("world_cup") || norm === "wc") {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(234,179,8,0.45)]`}
      >
        <defs>
          <linearGradient id={gid("wcGold")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="22%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#eab308" />
            <stop offset="85%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
          <linearGradient id={gid("malachite")} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#064e3b" />
            <stop offset="50%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#022c22" />
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="88" rx="17" ry="4" fill={`url(#${gid("wcGold")})`} stroke="#713f12" strokeWidth="0.7" />
        <path d="M 34 88 L 37 72 L 63 72 L 66 88 Z" fill={`url(#${gid("wcGold")})`} stroke="#713f12" strokeWidth="0.6" />
        <rect x="35" y="76" width="30" height="3" fill={`url(#${gid("malachite")})`} />
        <rect x="34.5" y="82" width="31" height="3" fill={`url(#${gid("malachite")})`} />
        {/* Twin Spiraling Victory Figures */}
        <path
          d="M 37 72 C 34 54, 41 42, 43 29 L 57 29 C 59 42, 66 54, 63 72 Z"
          fill={`url(#${gid("wcGold")})`}
          stroke="#854d0e"
          strokeWidth="0.8"
        />
        <path d="M 41 70 C 45 56, 45 40, 50 32 C 55 40, 55 56, 59 70" fill="none" stroke="#713f12" strokeWidth="1.4" />
        {/* Sculpted Continental Globe */}
        <circle cx="50" cy="21" r="14" fill={`url(#${gid("wcGold")})`} stroke="#854d0e" strokeWidth="0.9" />
        <path d="M 38 19 C 43 13, 55 15, 61 21 C 55 27, 44 26, 38 19 Z" fill="#ca8a04" opacity="0.45" />
        <path d="M 42 12 A 12 12 0 0 1 58 12" fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.65" />
      </svg>
    );
  }

  // 14. Continental Player of the Year (South American Rey de América, African, Asian, CONCACAF)
  if (
    norm.includes("african footballer") ||
    norm.includes("south american footballer") ||
    norm.includes("asian footballer") ||
    norm.includes("concacaf player") ||
    norm.includes("continental_poty")
  ) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(245,158,11,0.4)]`}
      >
        <defs>
          <radialGradient id={gid("contGlobeGold")} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#fde047" />
            <stop offset="75%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </radialGradient>
        </defs>
        <rect x="28" y="76" width="44" height="12" rx="1.5" fill="#1c1917" stroke="#eab308" strokeWidth="1" />
        <rect x="35" y="80" width="30" height="4" fill={`url(#${gid("contGlobeGold")})`} />
        <path d="M 40 76 C 34 56, 36 42, 46 34 L 54 34 C 64 42, 66 56, 60 76 Z" fill={`url(#${gid("contGlobeGold")})`} />
        <circle cx="50" cy="24" r="14" fill={`url(#${gid("contGlobeGold")})`} stroke="#78350f" strokeWidth="0.8" />
        <ellipse cx="50" cy="24" rx="18" ry="5" fill="none" stroke="#fef08a" strokeWidth="1.5" transform="rotate(-18 50 24)" />
      </svg>
    );
  }

  // 15. Domestic League Title Trophy (Royal Crowned Cup with Ribbons)
  if (
    norm.includes("league") ||
    norm.includes("title") ||
    norm.includes("bundesliga") ||
    norm.includes("la liga") ||
    norm.includes("serie a") ||
    norm.includes("ligue 1")
  ) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} drop-shadow-[0_6px_14px_rgba(16,185,129,0.35)]`}
      >
        <defs>
          <linearGradient id={gid("leagueGold")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#fef08a" />
            <stop offset="65%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#854d0e" />
          </linearGradient>
          <linearGradient id={gid("leagueSilver")} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <rect x="28" y="78" width="44" height="12" rx="2" fill="#064e3b" stroke="#eab308" strokeWidth="1" />
        <rect x="34" y="82" width="32" height="4" rx="0.5" fill={`url(#${gid("leagueGold")})`} />
        <path d="M 42 78 L 45 62 L 55 62 L 58 78 Z" fill={`url(#${gid("leagueSilver")})`} />
        <path d="M 32 30 C 16 28, 18 52, 36 50 L 36 43 C 24 43, 24 33, 32 35 Z" fill={`url(#${gid("leagueGold")})`} />
        <path d="M 68 30 C 84 28, 82 52, 64 50 L 64 43 C 76 43, 76 33, 68 35 Z" fill={`url(#${gid("leagueGold")})`} />
        <path d="M 28 24 L 72 24 L 66 52 C 60 62, 40 62, 34 52 Z" fill={`url(#${gid("leagueSilver")})`} stroke="#eab308" strokeWidth="1" />
        <polygon points="32,24 36,13 43,19 50,11 57,19 64,13 68,24" fill={`url(#${gid("leagueGold")})`} stroke="#854d0e" strokeWidth="0.6" />
      </svg>
    );
  }

  // 16. Fallback / General Award (Museum Gold Starburst Plaque)
  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} drop-shadow-[0_4px_12px_rgba(245,158,11,0.35)]`}
    >
      <defs>
        <linearGradient id={gid("genGold")} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>
      <rect x="30" y="80" width="40" height="10" rx="1.5" fill="#1e293b" stroke="#eab308" strokeWidth="1" />
      <path d="M 44 80 L 46 64 L 54 64 L 56 80 Z" fill={`url(#${gid("genGold")})`} />
      <path d="M 30 25 L 70 25 L 64 54 C 58 64, 42 64, 36 54 Z" fill={`url(#${gid("genGold")})`} />
      <polygon
        points="50,28 53,35 60,35 55,39 57,46 50,42 43,46 45,39 40,35 47,35"
        fill="#ffffff"
      />
    </svg>
  );
};
