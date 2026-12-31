export type EmblemShape =
  | "shield"
  | "roundel"
  | "hexagon"
  | "crest"
  | "diamond"
  | "laurel"
  | "trophy";

export type EmblemMotif =
  | "crown"
  | "lion"
  | "star"
  | "ball"
  | "eagle"
  | "laurel"
  | "stripes"
  | "trophy"
  | "sun"
  | "cross"
  | "chevron"
  | "globe";

export interface CompetitionEmblemSpec {
  code: string;
  sublabel: string;
  primary: string;
  secondary: string;
  accent: string;
  shape: EmblemShape;
  motif: EmblemMotif;
  cdnUrl?: string;
  modernFromYear?: number;
  isHistoric?: boolean;
}

const SVG_CACHE = new Map<string, string>();

function escXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderMotifSvg(motif: EmblemMotif, accent: string, secondary: string): string {
  switch (motif) {
    case "crown":
      return `<path d="M35 31l4-9 6 5 5-7 5 7 6-5 4 9z" fill="${accent}"/><rect x="36" y="32" width="28" height="2.6" rx="1.2" fill="${accent}"/>`;
    case "lion":
      return `<path d="M40 31c0-6 4-10 10-10s10 4 10 10c0 2.5-1.2 4.5-3 5.5l-2-2.5h-10l-2 2.5c-1.8-1-3-3-3-5.5z" fill="${accent}"/><path d="M44 25l3-4 3 3 3-3 3 4" stroke="${secondary}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    case "star":
      return `<polygon points="50,18 53,25.5 61,26 54.8,31 56.8,38.5 50,34 43.2,38.5 45.2,31 39,26 47,25.5" fill="${accent}"/>`;
    case "eagle":
      return `<path d="M31 25l12 3 7-7 7 7 12-3-7 9-12-3-12 3z" fill="${accent}"/><circle cx="50" cy="24" r="2.2" fill="${secondary}"/>`;
    case "laurel":
      return `<path d="M36 34c-4-5-3-12 3-16M64 34c4-5 3-12-3-16" stroke="${accent}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="50" cy="25" r="4.5" fill="${accent}"/>`;
    case "trophy":
      return `<path d="M41 20h18v7c0 5-4 9-9 10-5-1-9-5-9-10v-7z" fill="${accent}"/><path d="M41 22h-4c0 4 2 6 4 6M59 22h4c0 4-2 6-4 6" stroke="${accent}" stroke-width="2" fill="none"/><rect x="46" y="36" width="8" height="3" rx="1" fill="${accent}"/>`;
    case "sun":
      return `<circle cx="50" cy="27" r="6" fill="${accent}"/><path d="M50 17v3M50 34v3M40 27h3M57 27h3M43 20l2 2M55 32l2 2M57 20l-2 2M45 32l-2 2" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/>`;
    case "cross":
      return `<rect x="47" y="18" width="6" height="17" rx="1.2" fill="${accent}"/><rect x="41.5" y="23.5" width="17" height="6" rx="1.2" fill="${accent}"/>`;
    case "stripes":
      return `<rect x="37" y="19" width="4.5" height="15" rx="1.5" fill="${accent}"/><rect x="44.5" y="19" width="4.5" height="15" rx="1.5" fill="${secondary}"/><rect x="52" y="19" width="4.5" height="15" rx="1.5" fill="${accent}"/><rect x="59.5" y="19" width="4.5" height="15" rx="1.5" fill="${secondary}"/>`;
    case "chevron":
      return `<path d="M36 29l14-9 14 9" stroke="${accent}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M41 34l9-5.5 9 5.5" stroke="${secondary}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "globe":
      return `<circle cx="50" cy="27" r="8.5" fill="none" stroke="${accent}" stroke-width="2"/><ellipse cx="50" cy="27" rx="4.2" ry="8.5" fill="none" stroke="${accent}" stroke-width="1.5"/><line x1="41.5" y1="27" x2="58.5" y2="27" stroke="${accent}" stroke-width="1.5"/>`;
    case "ball":
    default:
      return `<circle cx="50" cy="27" r="8.2" fill="${accent}"/><polygon points="50,22 54,25 52.5,29.5 47.5,29.5 46,25" fill="${secondary}"/>`;
  }
}

function renderShapeSvg(
  shape: EmblemShape,
  primary: string,
  secondary: string,
  accent: string,
  isHistoric: boolean
): string {
  const borderColor = isHistoric ? "#d4af37" : accent;
  const strokeW = isHistoric ? "3.4" : "3";

  switch (shape) {
    case "roundel":
      return `
        <circle cx="50" cy="50" r="45" fill="${primary}" stroke="${borderColor}" stroke-width="${strokeW}"/>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="${secondary}" stroke-width="1.6" stroke-opacity="0.72"/>
        <path d="M12 50a38 38 0 0 1 76 0z" fill="#ffffff" fill-opacity="0.06"/>
      `;
    case "hexagon":
      return `
        <polygon points="50,5 89,27.5 89,72.5 50,95 11,72.5 11,27.5" fill="${primary}" stroke="${borderColor}" stroke-width="${strokeW}" stroke-linejoin="round"/>
        <polygon points="50,11 83,30.5 83,69.5 50,89 17,69.5 17,30.5" fill="none" stroke="${secondary}" stroke-width="1.5" stroke-opacity="0.7"/>
      `;
    case "diamond":
      return `
        <polygon points="50,5 94,50 50,95 6,50" fill="${primary}" stroke="${borderColor}" stroke-width="${strokeW}" stroke-linejoin="round"/>
        <polygon points="50,12 86,50 50,88 14,50" fill="none" stroke="${secondary}" stroke-width="1.5" stroke-opacity="0.72"/>
      `;
    case "crest":
      return `
        <path d="M14 14h72v36c0 24-15 38-36 45-21-7-36-21-36-45V14z" fill="${primary}" stroke="${borderColor}" stroke-width="${strokeW}" stroke-linejoin="round"/>
        <path d="M20 20h60v29c0 20-12 31-30 37-18-6-30-17-30-37V20z" fill="none" stroke="${secondary}" stroke-width="1.5" stroke-opacity="0.7"/>
      `;
    case "laurel":
      return `
        <circle cx="50" cy="50" r="44" fill="${primary}" stroke="${borderColor}" stroke-width="${strokeW}"/>
        <path d="M22 76c-11-11-14-31-5-47M78 76c11-11 14-31 5-47" stroke="${borderColor}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-dasharray="4 4"/>
        <circle cx="50" cy="50" r="35" fill="none" stroke="${secondary}" stroke-width="1.3" stroke-opacity="0.6"/>
      `;
    case "trophy":
      return `
        <rect x="8" y="8" width="84" height="84" rx="22" fill="${primary}" stroke="${borderColor}" stroke-width="${strokeW}"/>
        <rect x="14" y="14" width="72" height="72" rx="17" fill="none" stroke="${secondary}" stroke-width="1.4" stroke-opacity="0.65"/>
      `;
    case "shield":
    default:
      return `
        <path d="M50 6l36 10v32c0 24-15 38-36 46C29 86 14 72 14 48V16L50 6z" fill="${primary}" stroke="${borderColor}" stroke-width="${strokeW}" stroke-linejoin="round"/>
        <path d="M50 12l30 8.5v27c0 20-12 31.5-30 38.5-18-7-30-18.5-30-38.5v-27L50 12z" fill="none" stroke="${secondary}" stroke-width="1.5" stroke-opacity="0.72"/>
      `;
  }
}

export function buildCompetitionSvgDataUri(spec: CompetitionEmblemSpec): string {
  const cacheKey = `${spec.code}|${spec.sublabel}|${spec.primary}|${spec.secondary}|${spec.accent}|${spec.shape}|${spec.motif}|${spec.isHistoric ? "1" : "0"}`;
  const cached = SVG_CACHE.get(cacheKey);
  if (cached) return cached;

  const isHistoric = Boolean(spec.isHistoric);
  const code = escXml(spec.code.slice(0, 4).toUpperCase());
  const sublabel = escXml(spec.sublabel.slice(0, 8).toUpperCase());
  const fontSize = code.length >= 4 ? 19 : code.length === 3 ? 22 : 26;
  const fontFamily = isHistoric
    ? "Georgia, 'Times New Roman', serif"
    : "Inter, system-ui, -apple-system, sans-serif";
  const textFill = isHistoric ? "#fef3c7" : "#ffffff";
  const bannerFill = isHistoric ? "#78350f" : spec.secondary;
  const bannerStroke = isHistoric ? "#f59e0b" : spec.accent;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">
    ${renderShapeSvg(spec.shape, spec.primary, spec.secondary, spec.accent, isHistoric)}
    ${renderMotifSvg(spec.motif, isHistoric ? "#f59e0b" : spec.accent, spec.secondary)}
    <rect x="20" y="42" width="60" height="25" rx="6" fill="#020617" fill-opacity="0.34"/>
    <text x="50" y="61" font-family="${fontFamily}" font-weight="900" font-size="${fontSize}" letter-spacing="0.6" fill="${textFill}" text-anchor="middle">${code}</text>
    <rect x="25" y="71" width="50" height="12.5" rx="6.25" fill="${bannerFill}" stroke="${bannerStroke}" stroke-width="1.1"/>
    <text x="50" y="80" font-family="Inter, system-ui, sans-serif" font-weight="800" font-size="7.6" letter-spacing="0.7" fill="#ffffff" text-anchor="middle">${sublabel}</text>
  </svg>`;

  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  SVG_CACHE.set(cacheKey, uri);
  return uri;
}

/**
 * Resolves a competition name (canonical, historical era name, lower division, cup, or international)
 * and optional year into an exact competition emblem specification & optional modern CDN URL.
 */
export function resolveCompetitionEmblem(
  competitionName: string,
  year?: number
): CompetitionEmblemSpec {
  const raw = (competitionName || "").trim();
  const l = raw.toLowerCase().replace(/\s+title$/i, "");

  const historicFlag = (cutoff: number) => typeof year === "number" && year < cutoff;

  // =========================================================================
  // 1. INTERNATIONAL NATIONAL TEAM & GLOBAL TOURNAMENTS
  // =========================================================================
  if (l.includes("world cup") && !l.includes("club")) {
    const isJulesRimet = (typeof year === "number" && year <= 1970) || l.includes("jules rimet");
    return {
      code: "WC",
      sublabel: isJulesRimet ? "1930-70" : "FIFA",
      primary: isJulesRimet ? "#3b2210" : "#14264c",
      secondary: "#92400e",
      accent: "#facc15",
      shape: "laurel",
      motif: "globe",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/4.png",
      modernFromYear: 1974,
      isHistoric: isJulesRimet,
    };
  }
  if (l.includes("british home")) {
    return {
      code: "BHC",
      sublabel: "1884-84",
      primary: "#1e293b",
      secondary: "#7f1d1d",
      accent: "#facc15",
      shape: "laurel",
      motif: "crown",
      isHistoric: true,
    };
  }
  if (l.includes("finalissima") || l.includes("artemio franchi") || l.includes("confederations cup")) {
    return {
      code: l.includes("confed") ? "CONF" : "FIN",
      sublabel: "INTERCONT",
      primary: "#1e293b",
      secondary: "#0e7490",
      accent: "#facc15",
      shape: "laurel",
      motif: "globe",
      isHistoric: l.includes("artemio") || historicFlag(1995),
    };
  }
  if (l.includes("club world cup") || l.includes("intercontinental") || (l === "cwc" && typeof year === "number" && year >= 2000)) {
    const isIntercontinental = l.includes("intercontinental") || historicFlag(2005);
    return {
      code: isIntercontinental ? "IC" : "CWC",
      sublabel: isIntercontinental ? "WORLD" : "FIFA CWC",
      primary: isIntercontinental ? "#1f2937" : "#0f172a",
      secondary: "#92400e",
      accent: "#fbbf24",
      shape: "roundel",
      motif: "globe",
      cdnUrl: isIntercontinental ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/1932.png",
      modernFromYear: 2005,
      isHistoric: isIntercontinental,
    };
  }
  if (l.includes("nations league")) {
    return {
      code: "UNL",
      sublabel: "UEFA",
      primary: "#0f172a",
      secondary: "#4f46e5",
      accent: "#38bdf8",
      shape: "hexagon",
      motif: "chevron",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2395.png",
      modernFromYear: 2018,
    };
  }
  if (l.includes("copa américa") || l.includes("copa america") || l.includes("south american championship")) {
    const isClassic = l.includes("south american") || historicFlag(1975);
    return {
      code: "COPA",
      sublabel: "CONMEBOL",
      primary: "#0b2e59",
      secondary: "#b45309",
      accent: "#fbbf24",
      shape: "crest",
      motif: "sun",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/83.png",
      modernFromYear: 1975,
      isHistoric: isClassic,
    };
  }
  if (l.includes("afcon") || l.includes("africa cup") || l.includes("african cup of nations")) {
    return {
      code: "AFCON",
      sublabel: "CAF",
      primary: "#14532d",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: "roundel",
      motif: "star",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/76.png",
      modernFromYear: 1988,
      isHistoric: historicFlag(1988),
    };
  }
  if (l.includes("asian cup")) {
    return {
      code: "AFC",
      sublabel: "ASIAN CUP",
      primary: "#1e1b4b",
      secondary: "#b91c1c",
      accent: "#f59e0b",
      shape: "hexagon",
      motif: "sun",
      cdnUrl: "https://a.espncdn.com/combiner/i?img=/i/leaguelogos/soccer/500/2243.png",
      modernFromYear: 1988,
      isHistoric: historicFlag(1988),
    };
  }
  if (l.includes("gold cup") || l.includes("concacaf championship")) {
    return {
      code: "GOLD",
      sublabel: "CONCACAF",
      primary: "#111827",
      secondary: "#92400e",
      accent: "#fbbf24",
      shape: "shield",
      motif: "trophy",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/59.png",
      modernFromYear: 1991,
      isHistoric: historicFlag(1991),
    };
  }

  // =========================================================================
  // 2. CONTINENTAL CLUB COMPETITIONS (ALL ERAS)
  // NOTE: Europa League & Conference League checked BEFORE UEFA Euro!
  // =========================================================================
  if (l.includes("conference league") || l === "uecl") {
    return {
      code: "UECL",
      sublabel: "UEFA",
      primary: "#064e3b",
      secondary: "#10b981",
      accent: "#a7f3d0",
      shape: "hexagon",
      motif: "trophy",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/20296.png",
      modernFromYear: 2021,
    };
  }
  if (l.includes("europa league") || l === "uel") {
    const isOldUefaCup = historicFlag(2009);
    return {
      code: isOldUefaCup ? "UEFA" : "UEL",
      sublabel: isOldUefaCup ? "EUROPE" : "UEFA",
      primary: "#1c1917",
      secondary: "#c2410c",
      accent: "#fb923c",
      shape: "shield",
      motif: "trophy",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2310.png",
      modernFromYear: 2009,
      isHistoric: isOldUefaCup,
    };
  }
  if (
    l === "euro" ||
    l === "euros" ||
    l === "uefa euro" ||
    /^uefa euro\b(?!pa)/i.test(l) ||
    l.includes("european championship") ||
    l.includes("european nations")
  ) {
    const isEarly = typeof year === "number" && year < 1980;
    return {
      code: "EURO",
      sublabel: isEarly ? "NATIONS" : "UEFA",
      primary: "#0f2c67",
      secondary: "#1d4ed8",
      accent: "#38bdf8",
      shape: "roundel",
      motif: "trophy",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/74.png",
      modernFromYear: 1980,
      isHistoric: isEarly,
    };
  }
  if (
    l.includes("champions league") &&
    !l.includes("afc") &&
    !l.includes("caf") &&
    !l.includes("concacaf")
  ) {
    const isEuroCup = historicFlag(1992);
    return {
      code: isEuroCup ? "EC" : "UCL",
      sublabel: isEuroCup ? "1955-92" : "UEFA",
      primary: isEuroCup ? "#1e293b" : "#0b1947",
      secondary: isEuroCup ? "#78350f" : "#1e3a8a",
      accent: isEuroCup ? "#fbbf24" : "#93c5fd",
      shape: "roundel",
      motif: isEuroCup ? "trophy" : "star",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2.png",
      modernFromYear: 1992,
      isHistoric: isEuroCup,
    };
  }
  if (l === "european cup" || l.includes("european champion") || l === "ucl") {
    const isEuroCup = l.includes("european cup") || l.includes("european champion") || historicFlag(1992);
    return {
      code: isEuroCup ? "EC" : "UCL",
      sublabel: isEuroCup ? "EURO CUP" : "UEFA",
      primary: isEuroCup ? "#1c2536" : "#0b1947",
      secondary: isEuroCup ? "#854d0e" : "#1e3a8a",
      accent: isEuroCup ? "#facc15" : "#93c5fd",
      shape: isEuroCup ? "laurel" : "roundel",
      motif: isEuroCup ? "trophy" : "star",
      cdnUrl: isEuroCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/2.png",
      modernFromYear: 1992,
      isHistoric: isEuroCup,
    };
  }
  if (l.includes("cup winners") || l === "cwc") {
    return {
      code: "CWC",
      sublabel: "UEFA",
      primary: "#31102f",
      secondary: "#7e22ce",
      accent: "#fbbf24",
      shape: "laurel",
      motif: "trophy",
      isHistoric: true,
    };
  }
  if (l.includes("fairs cup") || l === "uefa cup") {
    return {
      code: l.includes("fairs") ? "ICFC" : "UEFA",
      sublabel: "EUROPE",
      primary: "#2a1810",
      secondary: "#9a3412",
      accent: "#f59e0b",
      shape: "shield",
      motif: "trophy",
      isHistoric: true,
    };
  }
  if (l.includes("latin cup") || l.includes("mitropa")) {
    return {
      code: l.includes("mitropa") && !l.includes("latin") ? "MIT" : "LAT",
      sublabel: "1949-57",
      primary: "#3b1725",
      secondary: "#854d0e",
      accent: "#fbbf24",
      shape: "laurel",
      motif: "trophy",
      isHistoric: true,
    };
  }
  if (l.includes("intertoto")) {
    return {
      code: "UIC",
      sublabel: "UEFA",
      primary: "#1e293b",
      secondary: "#0e7490",
      accent: "#67e8f9",
      shape: "roundel",
      motif: "globe",
      isHistoric: true,
    };
  }
  if (l.includes("uefa super cup")) {
    return {
      code: "USC",
      sublabel: "UEFA SUP",
      primary: "#0f172a",
      secondary: "#2563eb",
      accent: "#fbbf24",
      shape: "diamond",
      motif: "trophy",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/1272.png",
      modernFromYear: 1998,
      isHistoric: historicFlag(1998),
    };
  }
  if (l.includes("asian super cup")) {
    return {
      code: "ASC",
      sublabel: "AFC SUP",
      primary: "#172554",
      secondary: "#b45309",
      accent: "#fbbf24",
      shape: "diamond",
      motif: "trophy",
      isHistoric: true,
    };
  }
  if (l.includes("caf super cup")) {
    return {
      code: "CSC",
      sublabel: "CAF SUP",
      primary: "#14532d",
      secondary: "#a16207",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("recopa sudamericana")) {
    return {
      code: "REC",
      sublabel: "CONMEBOL",
      primary: "#1c1917",
      secondary: "#0369a1",
      accent: "#fbbf24",
      shape: "diamond",
      motif: "trophy",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2335.png",
      modernFromYear: 1989,
    };
  }
  if (l.includes("libertadores") || l.includes("mercosur")) {
    return {
      code: "LIB",
      sublabel: "CONMEBOL",
      primary: "#1c1917",
      secondary: "#854d0e",
      accent: "#facc15",
      shape: "crest",
      motif: "trophy",
      cdnUrl: l.includes("mercosur") || l.includes("supercopa") ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/58.png",
      modernFromYear: 1985,
      isHistoric: l.includes("supercopa") || l.includes("mercosur") || historicFlag(1985),
    };
  }
  if (l.includes("sudamericana") || l.includes("copa conmebol")) {
    return {
      code: "SUD",
      sublabel: "CONMEBOL",
      primary: "#0c2d48",
      secondary: "#0284c7",
      accent: "#e0f2fe",
      shape: "shield",
      motif: "star",
      cdnUrl: l.includes("conmebol") ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/1208.png",
      modernFromYear: 2002,
      isHistoric: l.includes("conmebol"),
    };
  }
  if (l.includes("campeones cup")) {
    return {
      code: "CMP",
      sublabel: "NA SUP",
      primary: "#111827",
      secondary: "#991b1b",
      accent: "#fbbf24",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("concacaf") || l.includes("leagues cup")) {
    const isLeaguesCup = l.includes("leagues cup");
    return {
      code: isLeaguesCup ? "LCUP" : "CCC",
      sublabel: "CONCACAF",
      primary: "#0f172a",
      secondary: "#b45309",
      accent: "#fbbf24",
      shape: "hexagon",
      motif: "star",
      cdnUrl: isLeaguesCup
        ? "https://a.espncdn.com/i/leaguelogos/soccer/500/2410.png"
        : "https://a.espncdn.com/i/leaguelogos/soccer/500/2298.png",
      modernFromYear: isLeaguesCup ? 2019 : 2008,
      isHistoric: historicFlag(2000),
    };
  }
  if (l.includes("afc champions league two") || l === "afc cup") {
    return {
      code: l.includes("two") ? "ACL2" : "AFCC",
      sublabel: "AFC CUP",
      primary: "#1e1b4b",
      secondary: "#0284c7",
      accent: "#fbbf24",
      shape: "shield",
      motif: "trophy",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2243.png",
      modernFromYear: 2004,
    };
  }
  if (l.includes("afc champions") || l.includes("asian club") || l === "acl" || l === "acl elite") {
    return {
      code: "ACL",
      sublabel: "AFC",
      primary: "#172554",
      secondary: "#1d4ed8",
      accent: "#fbbf24",
      shape: "hexagon",
      motif: "crown",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2200.png",
      modernFromYear: 2002,
      isHistoric: l.includes("asian club") || historicFlag(2002),
    };
  }
  if (l.includes("caf confederation") || l === "caf cup") {
    return {
      code: "CAFC",
      sublabel: "CAF CUP",
      primary: "#14532d",
      secondary: "#047857",
      accent: "#fde047",
      shape: "shield",
      motif: "trophy",
    };
  }
  if (l.includes("caf champions") || l === "caf cl" || l.includes("african cup of champions")) {
    return {
      code: "CAF",
      sublabel: "AFRICA",
      primary: "#14532d",
      secondary: "#a16207",
      accent: "#facc15",
      shape: "roundel",
      motif: "star",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2391.png",
      modernFromYear: 1997,
      isHistoric: l.includes("african cup of champions") || historicFlag(1997),
    };
  }

  // =========================================================================
  // 2B. YOUTH & ACADEMY DIVISIONS (checked BEFORE senior leagues!)
  // =========================================================================
  if (l.includes("u18 premier") || (l.includes("u18") && l.includes("premier"))) {
    return {
      code: "U18",
      sublabel: "ENG U18",
      primary: "#37003c",
      secondary: "#0284c7",
      accent: "#38bdf8",
      shape: "shield",
      motif: "lion",
    };
  }
  if (l.includes("u19 bundesliga") || (l.includes("u19") && l.includes("bundesliga"))) {
    return {
      code: "U19",
      sublabel: "GER U19",
      primary: "#991b1b",
      secondary: "#111827",
      accent: "#facc15",
      shape: "hexagon",
      motif: "eagle",
    };
  }
  if (l.includes("brasileirão u20") || l.includes("brasileirao u20") || (l.includes("u20") && l.includes("brasil"))) {
    return {
      code: "U20",
      sublabel: "BRA U20",
      primary: "#14532d",
      secondary: "#1d4ed8",
      accent: "#facc15",
      shape: "crest",
      motif: "star",
    };
  }
  if (l === "primavera" || l.includes("campionato primavera")) {
    return {
      code: "PRI",
      sublabel: "ITA U19",
      primary: "#0c2d6b",
      secondary: "#15803d",
      accent: "#38bdf8",
      shape: "diamond",
      motif: "stripes",
    };
  }
  if (l.includes("youth league")) {
    return {
      code: "UYL",
      sublabel: "YOUTH",
      primary: "#0b1947",
      secondary: "#0284c7",
      accent: "#7dd3fc",
      shape: "roundel",
      motif: "star",
    };
  }

  // =========================================================================
  // 3. ENGLAND PYRAMID (Tiers 1–6) & ENGLISH CUPS (ALL ERAS)
  // =========================================================================
  if (l.includes("premier league 2") || l === "pl2" || l.includes("u21 premier")) {
    return {
      code: "PL2",
      sublabel: "ENG U21",
      primary: "#37003c",
      secondary: "#00ff87",
      accent: "#38bdf8",
      shape: "shield",
      motif: "lion",
      cdnUrl: "/crests/competitions/premier_league_2.png",
      modernFromYear: 2012,
    };
  }
  if (l.includes("football league first division") || l === "first division") {
    return {
      code: "FL1",
      sublabel: "ENG T1",
      primary: "#1e293b",
      secondary: "#7f1d1d",
      accent: "#facc15",
      shape: "crest",
      motif: "lion",
      isHistoric: true,
    };
  }
  if (
    (l.includes("premier league") || l === "epl") &&
    !l.includes("scottish") &&
    !l.includes("russian") &&
    !l.includes("ukrainian") &&
    !l.includes("egyptian") &&
    !l.includes("saudi") &&
    !l.includes("canadian") &&
    !l.includes("ghana") &&
    !l.includes("senegal") &&
    !l.includes("alliance")
  ) {
    const isPrePrem = historicFlag(1992);
    return {
      code: isPrePrem ? "FL1" : "PL",
      sublabel: isPrePrem ? "ENG 1ST" : "ENG T1",
      primary: isPrePrem ? "#1e293b" : "#37003c",
      secondary: isPrePrem ? "#7f1d1d" : "#00ff87",
      accent: isPrePrem ? "#facc15" : "#e90052",
      shape: isPrePrem ? "crest" : "shield",
      motif: "lion",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/23.png",
      modernFromYear: 1992,
      isHistoric: isPrePrem,
    };
  }
  if (
    (l.includes("championship") || l.includes("football league second division")) &&
    !l.includes("scottish") &&
    !l.includes("usl") &&
    !l.includes("oberliga") &&
    !l.includes("german") &&
    !l.includes("asian") &&
    !l.includes("south american") &&
    !l.includes("concacaf")
  ) {
    const isOld = l.includes("second division") || historicFlag(2004);
    return {
      code: isOld ? "FL2" : "EFL",
      sublabel: "ENG T2",
      primary: isOld ? "#1e3a5f" : "#0f172a",
      secondary: "#b91c1c",
      accent: "#f59e0b",
      shape: "shield",
      motif: "crown",
      cdnUrl: "https://r2.thesportsdb.com/images/media/league/badge/ty5a681688770169.png",
      modernFromYear: 2004,
      isHistoric: isOld,
    };
  }
  if ((l.includes("league one") || l.includes("football league third division")) && !l.includes("scottish")) {
    const isOld = l.includes("third division") || historicFlag(2004);
    return {
      code: isOld ? "FL3" : "L1",
      sublabel: "ENG T3",
      primary: "#1e3a8a",
      secondary: "#dc2626",
      accent: "#e2e8f0",
      shape: "shield",
      motif: "chevron",
      cdnUrl: "https://r2.thesportsdb.com/images/media/league/badge/afedb31688770443.png",
      modernFromYear: 2004,
      isHistoric: isOld,
    };
  }
  if ((l.includes("league two") || l.includes("football league fourth division")) && !l.includes("scottish")) {
    const isOld = l.includes("fourth division") || historicFlag(2004);
    return {
      code: isOld ? "FL4" : "L2",
      sublabel: "ENG T4",
      primary: "#1e293b",
      secondary: "#0369a1",
      accent: "#38bdf8",
      shape: "shield",
      motif: "chevron",
      cdnUrl: "https://r2.thesportsdb.com/images/media/league/badge/jmb3ms1688770451.png",
      modernFromYear: 2004,
      isHistoric: isOld,
    };
  }
  if (l.includes("national league north") || l.includes("national league south") || l.includes("conference north") || l.includes("conference south") || l.includes("non-league") || l.includes("isthmian")) {
    return {
      code: "NL6",
      sublabel: "ENG T6",
      primary: "#064e3b",
      secondary: "#0f766e",
      accent: "#6ee7b7",
      shape: "hexagon",
      motif: "ball",
      cdnUrl: "/crests/competitions/national_league_ns.png",
      modernFromYear: 2015,
      isHistoric: historicFlag(2015),
    };
  }
  if (
    (l.includes("national league") || l.includes("football conference") || l.includes("alliance premier")) &&
    !l.includes("championnat") &&
    !l.includes("chinese")
  ) {
    const isConf = l.includes("conference") || l.includes("alliance") || historicFlag(2015);
    return {
      code: isConf ? "CONF" : "NL",
      sublabel: "ENG T5",
      primary: "#0f3d3e",
      secondary: "#0d9488",
      accent: "#5eead4",
      shape: "hexagon",
      motif: "lion",
      cdnUrl: "/crests/competitions/national_league.svg",
      modernFromYear: 2015,
      isHistoric: isConf,
    };
  }
  if (l.includes("fa cup") && !l.includes("chinese") && !l.includes("korean")) {
    return {
      code: "FA",
      sublabel: "ENG CUP",
      primary: "#7f1d1d",
      secondary: "#b91c1c",
      accent: "#f8fafc",
      shape: "trophy",
      motif: "trophy",
      cdnUrl: "https://r2.thesportsdb.com/images/media/league/badge/vk7isd1598802862.png",
      modernFromYear: 1990,
      isHistoric: historicFlag(1990),
    };
  }
  if (l.includes("efl trophy")) {
    return {
      code: "EFLT",
      sublabel: "ENG CUP",
      primary: "#0f172a",
      secondary: "#0369a1",
      accent: "#facc15",
      shape: "trophy",
      motif: "trophy",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/42.png",
      modernFromYear: 2000,
    };
  }
  if (
    l.includes("carabao") ||
    l.includes("efl cup") ||
    (l.includes("league cup") && !l.includes("scottish") && !l.includes("j.league")) ||
    l.includes("milk cup") ||
    l.includes("littlewoods") ||
    l.includes("rumbelows") ||
    l.includes("coca-cola cup") ||
    l.includes("worthington") ||
    l.includes("carling cup") ||
    l.includes("capital one")
  ) {
    return {
      code: "EFLC",
      sublabel: "ENG CUP",
      primary: "#065f46",
      secondary: "#047857",
      accent: "#facc15",
      shape: "trophy",
      motif: "trophy",
      cdnUrl: "https://r2.thesportsdb.com/images/media/league/badge/x1va771565372556.png",
      modernFromYear: 2017,
      isHistoric: historicFlag(2017),
    };
  }
  if (l.includes("community shield") || l.includes("charity shield")) {
    return {
      code: "CS",
      sublabel: "ENG SUP",
      primary: "#991b1b",
      secondary: "#1e3a8a",
      accent: "#fbbf24",
      shape: "shield",
      motif: "crown",
      cdnUrl: "https://r2.thesportsdb.com/images/media/league/badge/c6p4yh1723626286.png",
      modernFromYear: 2002,
      isHistoric: l.includes("charity") || historicFlag(2002),
    };
  }

  // =========================================================================
  // 4. SPAIN PYRAMID (Tiers 1–4) & SPANISH CUPS
  // NOTE: Lower divisions & Spanish Cups checked BEFORE La Liga!
  // =========================================================================
  if (l.includes("copa eva duarte")) {
    return {
      code: "CED",
      sublabel: "ESP SUP",
      primary: "#7f1d1d",
      secondary: "#854d0e",
      accent: "#fde047",
      shape: "diamond",
      motif: "crown",
      isHistoric: true,
    };
  }
  if (l.includes("supercopa de españa")) {
    return {
      code: "SCE",
      sublabel: "ESP SUP",
      primary: "#7f1d1d",
      secondary: "#ca8a04",
      accent: "#fef08a",
      shape: "diamond",
      motif: "crown",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/431.png",
      modernFromYear: 1995,
      isHistoric: historicFlag(1995),
    };
  }
  if (
    l.includes("copa del rey") ||
    l.includes("copa del generalísimo") ||
    (l.includes("copa de la liga") && !l.includes("profesional"))
  ) {
    const isGen = l.includes("generalísimo") || historicFlag(1977);
    const isCdLiga = l.includes("copa de la liga");
    return {
      code: isCdLiga ? "CDL" : "CDR",
      sublabel: "ESP CUP",
      primary: "#7f1d1d",
      secondary: "#ca8a04",
      accent: "#fef08a",
      shape: "trophy",
      motif: "crown",
      cdnUrl: isGen || isCdLiga ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/80.png",
      modernFromYear: 1978,
      isHistoric: isGen || isCdLiga,
    };
  }
  if (l.includes("segunda federación") || l.includes("segunda federacion") || l.includes("segunda rfef") || l.includes("tercera división") || l.includes("regional preferente")) {
    return {
      code: "2ªF",
      sublabel: "ESP T4",
      primary: "#7c2d12",
      secondary: "#b45309",
      accent: "#fde68a",
      shape: "shield",
      motif: "stripes",
      cdnUrl: "/crests/competitions/segunda_federacion.svg",
      modernFromYear: 2021,
      isHistoric: l.includes("tercera") || l.includes("preferente") || historicFlag(2021),
    };
  }
  if (l.includes("primera federación") || l.includes("primera federacion") || l.includes("primera rfef") || l.includes("segunda división b") || l.includes("segunda b")) {
    const isSegB = l.includes("segunda") || historicFlag(2021);
    return {
      code: isSegB ? "2ªB" : "1ªF",
      sublabel: "ESP T3",
      primary: "#991b1b",
      secondary: "#1e3a8a",
      accent: "#fbbf24",
      shape: "shield",
      motif: "crown",
      cdnUrl: "/crests/competitions/primera_federacion.svg",
      modernFromYear: 2021,
      isHistoric: isSegB,
    };
  }
  if ((l.includes("la liga 2") || l.includes("laliga 2") || l.includes("laliga2") || l.includes("segunda división") || l.includes("segunda division") || l.includes("liga adelante") || l.includes("smartbank") || l.includes("hypermotion")) && !l.includes("portugal")) {
    return {
      code: "2ª",
      sublabel: "ESP T2",
      primary: "#1e293b",
      secondary: "#dc2626",
      accent: "#facc15",
      shape: "roundel",
      motif: "stripes",
      cdnUrl: "https://r2.thesportsdb.com/images/media/league/badge/r7u6821688425700.png",
      modernFromYear: 2008,
      isHistoric: historicFlag(2008),
    };
  }
  if (l.includes("la liga") || l.includes("laliga") || l.includes("primera división (la liga)")) {
    const isOld = l.includes("primera división") || historicFlag(1990);
    return {
      code: isOld ? "1ª" : "LL",
      sublabel: "ESP T1",
      primary: isOld ? "#7f1d1d" : "#991b1b",
      secondary: "#eab308",
      accent: isOld ? "#facc15" : "#ff4b44",
      shape: isOld ? "crest" : "roundel",
      motif: "crown",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/15.png",
      modernFromYear: 1990,
      isHistoric: isOld,
    };
  }

  // =========================================================================
  // 5. ITALY PYRAMID (Tiers 1–4) & ITALIAN CUPS
  // =========================================================================
  if (l.includes("serie a") && !l.includes("brasil") && !l.includes("brazil") && !l.includes("ecuador")) {
    return {
      code: "SA",
      sublabel: "ITA T1",
      primary: "#0c2d6b",
      secondary: "#0284c7",
      accent: "#22c55e",
      shape: "diamond",
      motif: "stripes",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/12.png",
      modernFromYear: 1995,
      isHistoric: historicFlag(1995),
    };
  }
  if (l.includes("serie b") && !l.includes("série") && !l.includes("brasil") && !l.includes("brazil")) {
    return {
      code: "SB",
      sublabel: "ITA T2",
      primary: "#1e3a8a",
      secondary: "#15803d",
      accent: "#f8fafc",
      shape: "shield",
      motif: "stripes",
      cdnUrl: "https://r2.thesportsdb.com/images/media/league/badge/uf5kph1598011132.png",
      modernFromYear: 1995,
      isHistoric: historicFlag(1995),
    };
  }
  if (l.includes("serie c") || l.includes("lega pro")) {
    return {
      code: l.includes("lega pro") ? "LP" : "SC",
      sublabel: "ITA T3",
      primary: "#14532d",
      secondary: "#dc2626",
      accent: "#f8fafc",
      shape: "shield",
      motif: "chevron",
      cdnUrl: "/crests/competitions/serie_c.png",
      modernFromYear: 1995,
      isHistoric: l.includes("lega pro") || historicFlag(1995),
    };
  }
  if (l.includes("serie d") || l.includes("iv serie") || l.includes("interregionale") || l.includes("dilettanti")) {
    return {
      code: "SD",
      sublabel: "ITA T4",
      primary: "#0f766e",
      secondary: "#1d4ed8",
      accent: "#f8fafc",
      shape: "hexagon",
      motif: "ball",
      cdnUrl: "/crests/competitions/serie_d.png",
      modernFromYear: 1999,
      isHistoric: l.includes("iv serie") || l.includes("interregionale") || historicFlag(1999),
    };
  }
  if (l.includes("supercoppa italiana")) {
    return {
      code: "SCI",
      sublabel: "ITA SUP",
      primary: "#14532d",
      secondary: "#b91c1c",
      accent: "#fbbf24",
      shape: "diamond",
      motif: "trophy",
      isHistoric: historicFlag(1995),
    };
  }
  if (l.includes("coppa italia")) {
    return {
      code: "CI",
      sublabel: "ITA CUP",
      primary: "#14532d",
      secondary: "#dc2626",
      accent: "#f8fafc",
      shape: "trophy",
      motif: "trophy",
      cdnUrl: "https://r2.thesportsdb.com/images/media/league/badge/hrm1vo1692679408.png",
      modernFromYear: 1995,
      isHistoric: historicFlag(1995),
    };
  }

  // =========================================================================
  // 6. GERMANY PYRAMID (Tiers 1–4) + AUSTRIA
  // =========================================================================
  if (l.includes("austrian bundesliga") || l.includes("staatsliga") || l.includes("öfb")) {
    const isCup = l.includes("öfb");
    return {
      code: isCup ? "ÖFB" : "AT1",
      sublabel: isCup ? "AUT CUP" : "AUT T1",
      primary: "#991b1b",
      secondary: "#f8fafc",
      accent: "#ef4444",
      shape: isCup ? "trophy" : "shield",
      motif: "eagle",
      cdnUrl: isCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/5.png",
      modernFromYear: 1990,
      isHistoric: l.includes("staatsliga") || historicFlag(1990),
    };
  }
  if (l.includes("2. bundesliga") || l.includes("regionalliga (2nd")) {
    return {
      code: "2BL",
      sublabel: "GER T2",
      primary: "#111827",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: "hexagon",
      motif: "ball",
      cdnUrl: "https://r2.thesportsdb.com/images/media/league/badge/hl40981534764789.png",
      modernFromYear: 1995,
      isHistoric: l.includes("regionalliga") || historicFlag(1995),
    };
  }
  if (l.includes("3. liga") || l.includes("regionalliga (3rd") || l.includes("oberliga (3rd")) {
    return {
      code: "3L",
      sublabel: "GER T3",
      primary: "#18181b",
      secondary: "#15803d",
      accent: "#facc15",
      shape: "hexagon",
      motif: "chevron",
      cdnUrl: "/crests/competitions/3_liga.svg",
      modernFromYear: 2008,
      isHistoric: !l.includes("3. liga") || historicFlag(2008),
    };
  }
  if (l.includes("regionalliga") || l.includes("amateurliga") || l.includes("verbandsliga") || l.includes("oberliga (4th")) {
    return {
      code: "RL",
      sublabel: "GER T4",
      primary: "#1e293b",
      secondary: "#ca8a04",
      accent: "#f8fafc",
      shape: "shield",
      motif: "eagle",
      cdnUrl: "/crests/competitions/regionalliga.svg",
      modernFromYear: 2008,
      isHistoric: l.includes("amateur") || l.includes("verbands") || historicFlag(2008),
    };
  }
  if (l.includes("bundesliga") || l.includes("oberliga")) {
    const isOber = l.includes("oberliga") || historicFlag(1963);
    return {
      code: isOber ? "OBL" : "BL",
      sublabel: isOber ? "GER 1950S" : "GER T1",
      primary: isOber ? "#1f2937" : "#b91c1c",
      secondary: "#111827",
      accent: isOber ? "#facc15" : "#ffffff",
      shape: isOber ? "crest" : "shield",
      motif: isOber ? "eagle" : "ball",
      cdnUrl: isOber ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/10.png",
      modernFromYear: 1990,
      isHistoric: isOber || historicFlag(1990),
    };
  }
  if (l.includes("dfb-supercup") || l.includes("dfl-supercup")) {
    return {
      code: "DFL",
      sublabel: "GER SUP",
      primary: "#111827",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
      isHistoric: l.includes("dfb-") || historicFlag(2010),
    };
  }
  if (l.includes("dfb-pokal") || l.includes("dfb-ligapokal")) {
    return {
      code: "DFB",
      sublabel: "GER CUP",
      primary: "#064e3b",
      secondary: "#111827",
      accent: "#facc15",
      shape: "trophy",
      motif: "trophy",
      cdnUrl: l.includes("dfb-pokal") ? "/crests/competitions/dfb_pokal.svg" : undefined,
      modernFromYear: 1995,
      isHistoric: historicFlag(1995),
    };
  }

  // =========================================================================
  // 7. FRANCE PYRAMID (Tiers 1–4) & AFRICAN LIGUE 1 LEAGUES
  // =========================================================================
  if (l.includes("tunisian super cup")) {
    return {
      code: "TSC",
      sublabel: "TUN SUP",
      primary: "#991b1b",
      secondary: "#dc2626",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("tunisian")) {
    const isCup = l.includes("cup");
    return {
      code: "TUN",
      sublabel: isCup ? "TUN CUP" : "TUN T1",
      primary: "#991b1b",
      secondary: "#dc2626",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "roundel",
      motif: isCup ? "trophy" : "star",
      cdnUrl: isCup ? undefined : "/crests/competitions/tunisian_ligue_1.png",
      modernFromYear: 2000,
    };
  }
  if (l.includes("algerian super cup")) {
    return {
      code: "ASC",
      sublabel: "ALG SUP",
      primary: "#14532d",
      secondary: "#dc2626",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("algerian")) {
    const isCup = l.includes("cup");
    return {
      code: "ALG",
      sublabel: isCup ? "ALG CUP" : "ALG T1",
      primary: "#14532d",
      secondary: "#dc2626",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "roundel",
      motif: isCup ? "trophy" : "star",
      cdnUrl: isCup ? undefined : "https://r2.thesportsdb.com/images/media/league/badge/ac4ga11714895756.png",
      modernFromYear: 2010,
    };
  }
  if (l.includes("senegal")) {
    const isCup = l.includes("cup") || l.includes("coupe");
    return {
      code: "SEN",
      sublabel: isCup ? "SEN CUP" : "SEN T1",
      primary: "#14532d",
      secondary: "#ca8a04",
      accent: "#facc15",
      shape: isCup ? "trophy" : "crest",
      motif: isCup ? "trophy" : "star",
    };
  }
  if (l.includes("ivory coast") || l.includes("ivorian") || l.includes("côte d'ivoire")) {
    const isCup = l.includes("cup") || l.includes("coupe");
    return {
      code: "CIV",
      sublabel: isCup ? "CIV CUP" : "CIV T1",
      primary: "#c2410c",
      secondary: "#15803d",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "shield",
      motif: isCup ? "trophy" : "star",
    };
  }
  if (l.includes("congo") || l.includes("linafoot")) {
    return {
      code: "DRC",
      sublabel: l.includes("coupe") ? "DRC CUP" : "DRC T1",
      primary: "#1d4ed8",
      secondary: "#dc2626",
      accent: "#facc15",
      shape: l.includes("coupe") ? "trophy" : "shield",
      motif: l.includes("coupe") ? "trophy" : "star",
    };
  }
  if (l.includes("national 2") || l === "cfa" || l.includes("cfa (") || l === "division 4" || l.includes("division d'honneur")) {
    return {
      code: "N2",
      sublabel: "FRA T4",
      primary: "#1e3a8a",
      secondary: "#b91c1c",
      accent: "#93c5fd",
      shape: "hexagon",
      motif: "ball",
      cdnUrl: "/crests/competitions/national_2.png",
      modernFromYear: 2017,
      isHistoric: l.includes("cfa") || l.includes("division") || historicFlag(2017),
    };
  }
  if (l.includes("championnat national") || l === "division 3") {
    return {
      code: "NAT",
      sublabel: "FRA T3",
      primary: "#172554",
      secondary: "#dc2626",
      accent: "#f8fafc",
      shape: "shield",
      motif: "chevron",
      cdnUrl: "/crests/competitions/championnat_national.svg",
      modernFromYear: 1993,
      isHistoric: l === "division 3" || historicFlag(1993),
    };
  }
  if (l.includes("ligue 2") || l === "division 2") {
    const isOld = l === "division 2" || historicFlag(2002);
    return {
      code: isOld ? "D2" : "L2",
      sublabel: "FRA T2",
      primary: "#0f172a",
      secondary: "#0284c7",
      accent: "#38bdf8",
      shape: "hexagon",
      motif: "stripes",
      cdnUrl: isOld ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/96.png",
      modernFromYear: 2002,
      isHistoric: isOld,
    };
  }
  if (l.includes("ligue 1") || l === "division 1") {
    const isD1 = l === "division 1" || historicFlag(2002);
    return {
      code: isD1 ? "D1" : "L1",
      sublabel: "FRA T1",
      primary: isD1 ? "#172554" : "#091c3e",
      secondary: "#dc2626",
      accent: isD1 ? "#facc15" : "#cdfb0a",
      shape: isD1 ? "crest" : "hexagon",
      motif: "stripes",
      cdnUrl: isD1 ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/9.png",
      modernFromYear: 2002,
      isHistoric: isD1,
    };
  }
  if (l.includes("trophée des champions") || l.includes("challenge des champions")) {
    return {
      code: l.includes("challenge") ? "CDC" : "TDC",
      sublabel: "FRA SUP",
      primary: "#1e3a8a",
      secondary: "#dc2626",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
      isHistoric: l.includes("challenge") || historicFlag(1995),
    };
  }
  if (l.includes("coupe de france") || l.includes("coupe de la ligue")) {
    return {
      code: l.includes("ligue") ? "CDL" : "CDF",
      sublabel: "FRA CUP",
      primary: "#1e3a8a",
      secondary: "#dc2626",
      accent: "#facc15",
      shape: "trophy",
      motif: "trophy",
      cdnUrl: l.includes("coupe de france") ? "/crests/competitions/coupe_de_france.svg" : undefined,
      modernFromYear: 1995,
      isHistoric: historicFlag(1995),
    };
  }

  // =========================================================================
  // 8. NETHERLANDS (Tiers 1–3) & PORTUGAL (Tiers 1–3)
  // =========================================================================
  if (l.includes("eredivisie") || l.includes("landskampioenschap")) {
    return {
      code: "ERE",
      sublabel: "NED T1",
      primary: "#0f172a",
      secondary: "#ea580c",
      accent: "#fb923c",
      shape: "shield",
      motif: "lion",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/11.png",
      modernFromYear: 1995,
      isHistoric: l.includes("landskampioenschap") || historicFlag(1990),
    };
  }
  if (l.includes("eerste divisie") || l.includes("keuken kampioen")) {
    return {
      code: "EER",
      sublabel: "NED T2",
      primary: "#9a3412",
      secondary: "#1e3a8a",
      accent: "#fdba74",
      shape: "shield",
      motif: "chevron",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/105.png",
      modernFromYear: 1995,
      isHistoric: historicFlag(1995),
    };
  }
  if (l.includes("tweede divisie") || l.includes("topklasse") || l.includes("hoofdklasse")) {
    return {
      code: "TW",
      sublabel: "NED T3",
      primary: "#7c2d12",
      secondary: "#0f172a",
      accent: "#fb923c",
      shape: "hexagon",
      motif: "ball",
      cdnUrl: "/crests/competitions/tweede_divisie.jpg",
      modernFromYear: 2016,
      isHistoric: l.includes("hoofd") || l.includes("top") || historicFlag(2016),
    };
  }
  if (l.includes("johan cruyff") || l.includes("johan cruijff")) {
    return {
      code: "JCS",
      sublabel: "NED SUP",
      primary: "#c2410c",
      secondary: "#0f172a",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
      isHistoric: historicFlag(1996),
    };
  }
  if (l.includes("knvb")) {
    return {
      code: "KNVB",
      sublabel: "NED CUP",
      primary: "#c2410c",
      secondary: "#1e293b",
      accent: "#facc15",
      shape: "trophy",
      motif: "trophy",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2196.png",
      modernFromYear: 1995,
    };
  }
  if (l.includes("supertaça")) {
    return {
      code: "STC",
      sublabel: "POR SUP",
      primary: "#14532d",
      secondary: "#991b1b",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
      isHistoric: historicFlag(1995),
    };
  }
  if (l.includes("liga 3") || l.includes("campeonato de portugal") || l.includes("terceira divisão") || l.includes("segunda divisão b")) {
    return {
      code: l.includes("segunda") ? "2ªB" : "L3P",
      sublabel: "POR T3",
      primary: "#14532d",
      secondary: "#991b1b",
      accent: "#fde047",
      shape: "hexagon",
      motif: "ball",
      cdnUrl: "/crests/competitions/liga_3_portugal.png",
      modernFromYear: 2021,
      isHistoric: !l.includes("liga 3") || historicFlag(2021),
    };
  }
  if (l.includes("liga portugal 2") || l.includes("segunda liga") || l.includes("portugal 2") || l === "segunda divisão") {
    return {
      code: "LP2",
      sublabel: "POR T2",
      primary: "#166534",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: "shield",
      motif: "chevron",
      cdnUrl: "/crests/competitions/liga_portugal_2.svg",
      modernFromYear: 2005,
      isHistoric: l === "segunda divisão" || historicFlag(2005),
    };
  }
  if (l.includes("primeira liga") || l.includes("liga portugal") || l.includes("primeira divisão")) {
    const isOld = l.includes("primeira divisão") || historicFlag(1999);
    return {
      code: isOld ? "1ªD" : "LP1",
      sublabel: "POR T1",
      primary: "#14532d",
      secondary: "#991b1b",
      accent: "#facc15",
      shape: "shield",
      motif: "cross",
      cdnUrl: isOld ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/14.png",
      modernFromYear: 1999,
      isHistoric: isOld,
    };
  }
  if (l.includes("taça de portugal") || l.includes("taça da liga")) {
    return {
      code: l.includes("liga") ? "TDL" : "TDP",
      sublabel: "POR CUP",
      primary: "#991b1b",
      secondary: "#15803d",
      accent: "#facc15",
      shape: "trophy",
      motif: "trophy",
      cdnUrl: l.includes("taça de portugal") ? "/crests/competitions/taca_de_portugal.svg" : undefined,
      modernFromYear: 1995,
    };
  }

  // =========================================================================
  // 9. TURKEY, SCOTLAND, BELGIUM & REST OF EUROPE
  // =========================================================================
  if (l.includes("tff first") || l.includes("1. lig") || l.includes("2. futbol ligi")) {
    return {
      code: "1LG",
      sublabel: "TUR T2",
      primary: "#7f1d1d",
      secondary: "#1e293b",
      accent: "#f8fafc",
      shape: "shield",
      motif: "star",
      cdnUrl: "/crests/competitions/tff_first_league.png",
      modernFromYear: 2001,
      isHistoric: historicFlag(2001),
    };
  }
  if (l.includes("turkish super cup") || l.includes("presidential cup")) {
    return {
      code: l.includes("presidential") ? "CBK" : "TSK",
      sublabel: "TUR SUP",
      primary: "#991b1b",
      secondary: "#1e293b",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
      isHistoric: l.includes("presidential") || historicFlag(2006),
    };
  }
  if (l.includes("süper lig") || l.includes("super lig") || l.includes("türkiye 1") || l.includes("türkiye kupası") || l.includes("turkish cup") || l.includes("tff süper")) {
    const isCup = l.includes("kup") || l.includes("cup");
    return {
      code: isCup ? "ZTK" : "SL",
      sublabel: isCup ? "TUR CUP" : "TUR T1",
      primary: "#991b1b",
      secondary: "#dc2626",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "roundel",
      motif: isCup ? "trophy" : "star",
      cdnUrl: isCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/18.png",
      modernFromYear: 2001,
      isHistoric: l.includes("1. futbol") || historicFlag(2001),
    };
  }
  if (l.includes("scottish league two") || l.includes("scottish third division")) {
    return {
      code: "SL2",
      sublabel: "SCO T4",
      primary: "#172554",
      secondary: "#0369a1",
      accent: "#e2e8f0",
      shape: "shield",
      motif: "cross",
      isHistoric: l.includes("third") || historicFlag(2013),
    };
  }
  if (l.includes("scottish league one") || l.includes("scottish second division") || l.includes("scottish division c")) {
    return {
      code: "SL1",
      sublabel: "SCO T3",
      primary: "#1e3a8a",
      secondary: "#2563eb",
      accent: "#f8fafc",
      shape: "shield",
      motif: "cross",
      cdnUrl: "/crests/competitions/scottish_league_one.svg",
      modernFromYear: 2013,
      isHistoric: !l.includes("league one") || historicFlag(2013),
    };
  }
  if (l.includes("scottish championship") || l.includes("scottish first division") || l.includes("scottish division two")) {
    return {
      code: "SCH",
      sublabel: "SCO T2",
      primary: "#1e40af",
      secondary: "#0f172a",
      accent: "#93c5fd",
      shape: "shield",
      motif: "lion",
      cdnUrl: "/crests/competitions/scottish_championship.svg",
      modernFromYear: 2013,
      isHistoric: !l.includes("championship") || historicFlag(2013),
    };
  }
  if (l.includes("scottish")) {
    const isCup = l.includes("cup");
    return {
      code: isCup ? "SCUP" : "SPFL",
      sublabel: isCup ? "SCO CUP" : "SCO T1",
      primary: "#0f2557",
      secondary: "#1d4ed8",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "crest",
      motif: isCup ? "trophy" : "lion",
      cdnUrl: isCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/45.png",
      modernFromYear: 1998,
      isHistoric: l.includes("division one") || l.includes("premier division") || historicFlag(1998),
    };
  }
  if (l.includes("belgian super cup")) {
    return {
      code: "BSC",
      sublabel: "BEL SUP",
      primary: "#111827",
      secondary: "#dc2626",
      accent: "#facc15",
      shape: "diamond",
      motif: "crown",
    };
  }
  if (l.includes("challenger pro") || l.includes("belgian second") || l === "first division b") {
    return {
      code: "CPL",
      sublabel: "BEL T2",
      primary: "#18181b",
      secondary: "#991b1b",
      accent: "#facc15",
      shape: "shield",
      motif: "chevron",
      cdnUrl: "/crests/competitions/challenger_pro_league.png",
      modernFromYear: 2016,
      isHistoric: historicFlag(2016),
    };
  }
  if (l.includes("belgian") || l.includes("beker van belgië")) {
    const isCup = l.includes("beker");
    return {
      code: isCup ? "BVB" : "JPL",
      sublabel: isCup ? "BEL CUP" : "BEL T1",
      primary: "#111827",
      secondary: "#dc2626",
      accent: "#facc15",
      shape: isCup ? "trophy" : "crest",
      motif: "crown",
      cdnUrl: isCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/6.png",
      modernFromYear: 2008,
      isHistoric: l.includes("first division") || historicFlag(2008),
    };
  }
  if (l.includes("superpuchar polski") || l.includes("polish super cup")) {
    return {
      code: "SPP",
      sublabel: "POL SUP",
      primary: "#991b1b",
      secondary: "#1e293b",
      accent: "#facc15",
      shape: "diamond",
      motif: "eagle",
    };
  }
  if (l.includes("ekstraklasa cup")) {
    return {
      code: "EKC",
      sublabel: "POL CUP",
      primary: "#991b1b",
      secondary: "#334155",
      accent: "#f8fafc",
      shape: "trophy",
      motif: "trophy",
    };
  }
  if (l.includes("ekstraklasa") || l.includes("polish")) {
    const isCup = l.includes("cup") || l.includes("puchar");
    return {
      code: isCup ? "PP" : "EKS",
      sublabel: isCup ? "POL CUP" : "POL T1",
      primary: "#991b1b",
      secondary: "#1e293b",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "shield",
      motif: "eagle",
      cdnUrl: isCup ? undefined : "https://r2.thesportsdb.com/images/media/league/badge/l3jovw1516960585.png",
      modernFromYear: 2008,
    };
  }
  if (l.includes("supercupa rom") || l.includes("romanian super cup")) {
    return {
      code: "ROU",
      sublabel: "ROU SUP",
      primary: "#1e3a8a",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("romanian") || l.includes("cupa rom") || l.includes("liga i")) {
    const isCup = l.includes("cup");
    return {
      code: "ROU",
      sublabel: isCup ? "ROU CUP" : "ROU T1",
      primary: "#1e3a8a",
      secondary: "#ca8a04",
      accent: "#dc2626",
      shape: isCup ? "trophy" : "shield",
      motif: isCup ? "trophy" : "eagle",
    };
  }
  if (l.includes("serbian")) {
    const isCup = l.includes("cup");
    return {
      code: "SRB",
      sublabel: isCup ? "SRB CUP" : "SRB T1",
      primary: "#991b1b",
      secondary: "#1e3a8a",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "crest",
      motif: "eagle",
    };
  }
  if (l.includes("soviet")) {
    const isCup = l.includes("cup");
    return {
      code: "USSR",
      sublabel: isCup ? "USR CUP" : "TOP LG",
      primary: "#7f1d1d",
      secondary: "#991b1b",
      accent: "#facc15",
      shape: isCup ? "trophy" : "laurel",
      motif: "star",
      isHistoric: true,
    };
  }
  if (l.includes("ukrainian super cup")) {
    return {
      code: "USC",
      sublabel: "UKR SUP",
      primary: "#1d4ed8",
      secondary: "#ca8a04",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("ukrainian")) {
    const isCup = l.includes("cup");
    return {
      code: "UPL",
      sublabel: isCup ? "UKR CUP" : "UKR T1",
      primary: "#1d4ed8",
      secondary: "#ca8a04",
      accent: "#facc15",
      shape: isCup ? "trophy" : "shield",
      motif: "star",
      cdnUrl: isCup ? undefined : "/crests/competitions/ukrainian_premier_league.png",
      modernFromYear: 1992,
    };
  }
  if (l.includes("russian super cup")) {
    return {
      code: "RSC",
      sublabel: "RUS SUP",
      primary: "#1e3a8a",
      secondary: "#dc2626",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("russian")) {
    const isCup = l.includes("cup");
    return {
      code: "RPL",
      sublabel: isCup ? "RUS CUP" : "RUS T1",
      primary: "#1e3a8a",
      secondary: "#dc2626",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "shield",
      motif: "eagle",
      cdnUrl: isCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/106.png",
      modernFromYear: 2001,
    };
  }
  if (l.includes("swiss") || l.includes("nationalliga") || l.includes("schweizer")) {
    const isCup = l.includes("cup");
    return {
      code: l.includes("nationalliga") ? "NLA" : "SUI",
      sublabel: isCup ? "SUI CUP" : "SUI T1",
      primary: "#b91c1c",
      secondary: "#7f1d1d",
      accent: "#ffffff",
      shape: isCup ? "trophy" : "shield",
      motif: "cross",
      cdnUrl: isCup ? undefined : "/crests/competitions/swiss_super_league.svg",
      modernFromYear: 2003,
      isHistoric: l.includes("nationalliga") || historicFlag(2003),
    };
  }
  if (l.includes("greek super cup")) {
    return {
      code: "GSC",
      sublabel: "GRE SUP",
      primary: "#1d4ed8",
      secondary: "#0369a1",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("greek") || l.includes("super league greece") || l.includes("alpha ethniki")) {
    const isCup = l.includes("cup");
    return {
      code: l.includes("alpha") ? "AE" : "GSL",
      sublabel: isCup ? "GRE CUP" : "GRE T1",
      primary: "#1d4ed8",
      secondary: "#0369a1",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "laurel",
      motif: "cross",
      cdnUrl: isCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/98.png",
      modernFromYear: 2006,
      isHistoric: l.includes("alpha") || historicFlag(2006),
    };
  }
  if (l.includes("yugoslav")) {
    const isCup = l.includes("cup");
    return {
      code: "YUG",
      sublabel: isCup ? "YUG CUP" : "1ST LG",
      primary: "#1e3a8a",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: isCup ? "trophy" : "crest",
      motif: "star",
      isHistoric: true,
    };
  }
  if (l.includes("croatian super cup")) {
    return {
      code: "HSC",
      sublabel: "CRO SUP",
      primary: "#b91c1c",
      secondary: "#1d4ed8",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("croatian") || l.includes("hnl")) {
    const isCup = l.includes("cup");
    return {
      code: "HNL",
      sublabel: isCup ? "CRO CUP" : "CRO T1",
      primary: "#b91c1c",
      secondary: "#1d4ed8",
      accent: "#ffffff",
      shape: isCup ? "trophy" : "shield",
      motif: "stripes",
      cdnUrl: isCup ? undefined : "/crests/competitions/croatian_hnl.png",
      modernFromYear: 1992,
    };
  }
  if (l.includes("czechoslovak") || l.includes("czech")) {
    const isCup = l.includes("cup");
    const isCs = l.includes("czechoslovak");
    return {
      code: isCs ? "CSL" : "CZE",
      sublabel: isCup ? "CZE CUP" : "CZE T1",
      primary: "#1e3a8a",
      secondary: "#b91c1c",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "shield",
      motif: "lion",
      cdnUrl: isCup || isCs ? undefined : "/crests/competitions/czech_first_league.png",
      modernFromYear: 1993,
      isHistoric: isCs || historicFlag(1993),
    };
  }
  if (l.includes("danish") || l.includes("superliga") || l.includes("dbu pokalen")) {
    const isDbu = l.includes("dbu");
    return {
      code: isDbu ? "DBU" : "DK1",
      sublabel: isDbu ? "DEN CUP" : "DEN T1",
      primary: "#b91c1c",
      secondary: "#7f1d1d",
      accent: "#ffffff",
      shape: isDbu ? "trophy" : "shield",
      motif: "crown",
      cdnUrl: isDbu ? undefined : "/crests/competitions/danish_superliga.png",
      modernFromYear: 1991,
      isHistoric: l.includes("1st division") || historicFlag(1991),
    };
  }
  // Check Sweden Cup ONLY on "svenska" (never match "allsvenskan" via "svenska"!)
  if (l.includes("svenska cup") || l.includes("swedish cup")) {
    return {
      code: "SVC",
      sublabel: "SWE CUP",
      primary: "#1e40af",
      secondary: "#1d4ed8",
      accent: "#facc15",
      shape: "trophy",
      motif: "trophy",
    };
  }
  if (l.includes("swedish") || l.includes("allsvenskan")) {
    return {
      code: "ALL",
      sublabel: "SWE T1",
      primary: "#1e40af",
      secondary: "#1d4ed8",
      accent: "#facc15",
      shape: "crest",
      motif: "crown",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/16.png",
      modernFromYear: 1995,
    };
  }
  if (l.includes("norwegian") || l.includes("eliteserien") || l.includes("tippeligaen") || l === "1. divisjon" || l.includes("nm cupen")) {
    const isCup = l.includes("nm cup");
    return {
      code: isCup ? "NMC" : "NOR",
      sublabel: isCup ? "NOR CUP" : "NOR T1",
      primary: "#991b1b",
      secondary: "#1e3a8a",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "shield",
      motif: "cross",
      cdnUrl: isCup ? undefined : "/crests/competitions/norwegian_eliteserien.svg",
      modernFromYear: 2017,
      isHistoric: l.includes("tippeligaen") || l.includes("divisjon") || historicFlag(2017),
    };
  }

  // =========================================================================
  // 10. SOUTH AMERICA (BRAZIL, URUGUAY, CHILE, COLOMBIA, ARGENTINA)
  // NOTE: Country-specific Primera/Copa checked BEFORE generic Argentina Primera División!
  // =========================================================================
  if (l.includes("série c") || l.includes("taça de bronze")) {
    return {
      code: "SC",
      sublabel: "BRA T3",
      primary: "#14532d",
      secondary: "#854d0e",
      accent: "#fde047",
      shape: "hexagon",
      motif: "star",
      cdnUrl: "/crests/competitions/serie_c_brazil.svg",
      modernFromYear: 1990,
      isHistoric: l.includes("bronze") || historicFlag(1990),
    };
  }
  if (l.includes("série b") || (l.includes("brasil") && l.includes("serie b"))) {
    return {
      code: "SB",
      sublabel: "BRA T2",
      primary: "#166534",
      secondary: "#1d4ed8",
      accent: "#facc15",
      shape: "shield",
      motif: "star",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2299.png",
      modernFromYear: 1990,
      isHistoric: historicFlag(1990),
    };
  }
  if (l.includes("supercopa do brasil")) {
    return {
      code: "SDB",
      sublabel: "BRA SUP",
      primary: "#14532d",
      secondary: "#1d4ed8",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("torneio de acesso estadual") || l.includes("copa dos campeões estaduais") || l.includes("estaduais")) {
    const isCup = l.includes("copa dos campeões");
    return {
      code: isCup ? "CCE" : "EST",
      sublabel: isCup ? "BRA CUP" : "BRA EST",
      primary: "#14532d",
      secondary: "#ca8a04",
      accent: "#fde047",
      shape: isCup ? "trophy" : "crest",
      motif: "star",
      isHistoric: true,
    };
  }
  if (
    l.includes("brasileirão") ||
    l.includes("campeonato brasileiro") ||
    l.includes("taça brasil") ||
    l.includes("roberto gomes pedrosa") ||
    l.includes("rio-são paulo") ||
    l.includes("copa do brasil")
  ) {
    const isCup = l.includes("copa do brasil");
    const isOld = l.includes("taça brasil") || l.includes("pedrosa") || l.includes("rio-são") || historicFlag(1990);
    return {
      code: isCup ? "CDB" : isOld ? "TBR" : "BRA",
      sublabel: isCup ? "BRA CUP" : "BRA T1",
      primary: "#14532d",
      secondary: "#1d4ed8",
      accent: "#facc15",
      shape: isCup ? "trophy" : "crest",
      motif: isCup ? "trophy" : "star",
      cdnUrl: isCup
        ? "https://a.espncdn.com/i/leaguelogos/soccer/500/528.png"
        : isOld
          ? undefined
          : "https://a.espncdn.com/i/leaguelogos/soccer/500/85.png",
      modernFromYear: isCup ? 1989 : 1990,
      isHistoric: isOld,
    };
  }
  if (l.includes("superliga colombiana")) {
    return {
      code: "SLC",
      sublabel: "COL SUP",
      primary: "#ca8a04",
      secondary: "#1e3a8a",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("colombia") || l.includes("categoría primera a") || l.includes("categoria primera a")) {
    const isCup = l.includes("copa");
    return {
      code: "COL",
      sublabel: isCup ? "COL CUP" : "COL T1",
      primary: "#ca8a04",
      secondary: "#1e3a8a",
      accent: "#dc2626",
      shape: isCup ? "trophy" : "shield",
      motif: "sun",
      cdnUrl: isCup
        ? "https://a.espncdn.com/i/leaguelogos/soccer/500/2332.png"
        : "https://a.espncdn.com/i/leaguelogos/soccer/500/1543.png",
      modernFromYear: 2000,
    };
  }
  if (l.includes("supercopa uruguaya")) {
    return {
      code: "SCU",
      sublabel: "URU SUP",
      primary: "#0369a1",
      secondary: "#0f172a",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("uruguay")) {
    const isCup = l.includes("copa");
    return {
      code: "URU",
      sublabel: isCup ? "URU CUP" : "URU T1",
      primary: "#0369a1",
      secondary: "#0f172a",
      accent: "#facc15",
      shape: isCup ? "trophy" : "shield",
      motif: "sun",
      cdnUrl: isCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/1592.png",
      modernFromYear: 2000,
    };
  }
  if (l.includes("supercopa de chile")) {
    return {
      code: "SCH",
      sublabel: "CHI SUP",
      primary: "#b91c1c",
      secondary: "#1d4ed8",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("chile")) {
    const isCup = l.includes("copa");
    return {
      code: "CHI",
      sublabel: isCup ? "CHI CUP" : "CHI T1",
      primary: "#b91c1c",
      secondary: "#1d4ed8",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "shield",
      motif: "star",
      cdnUrl: isCup
        ? "https://a.espncdn.com/i/leaguelogos/soccer/500/2331.png"
        : "https://a.espncdn.com/i/leaguelogos/soccer/500/86.png",
      modernFromYear: 2000,
    };
  }
  if (l.includes("ecuador")) {
    const isCup = l.includes("copa");
    return {
      code: "ECU",
      sublabel: isCup ? "ECU CUP" : "ECU T1",
      primary: "#ca8a04",
      secondary: "#1e3a8a",
      accent: "#b91c1c",
      shape: isCup ? "trophy" : "shield",
      motif: "sun",
    };
  }
  if (l.includes("bolivia")) {
    const isCup = l.includes("copa");
    return {
      code: "BOL",
      sublabel: isCup ? "BOL CUP" : "BOL T1",
      primary: "#14532d",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: isCup ? "trophy" : "shield",
      motif: "star",
    };
  }
  if (l.includes("peru")) {
    const isCup = l.includes("copa");
    return {
      code: "PER",
      sublabel: isCup ? "PER CUP" : "PER T1",
      primary: "#991b1b",
      secondary: "#f8fafc",
      accent: "#facc15",
      shape: isCup ? "trophy" : "crest",
      motif: "sun",
    };
  }
  if (l.includes("paraguay")) {
    const isCup = l.includes("copa");
    return {
      code: "PAR",
      sublabel: isCup ? "PAR CUP" : "PAR T1",
      primary: "#991b1b",
      secondary: "#1e3a8a",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "shield",
      motif: "star",
    };
  }
  // Check Mexico BEFORE generic Argentina "Primera División"
  if (l.includes("campeón de campeones") || l.includes("liga mx") || l.includes("méxico") || l.includes("mexico") || l.includes("copa mx")) {
    const isSup = l.includes("campeón de campeones");
    const isCup = l.includes("copa");
    return {
      code: isSup ? "CDC" : isCup ? "CMX" : "LMX",
      sublabel: isSup ? "MEX SUP" : isCup ? "MEX CUP" : "MEX T1",
      primary: "#14532d",
      secondary: "#b91c1c",
      accent: isSup ? "#facc15" : "#f8fafc",
      shape: isSup ? "diamond" : isCup ? "trophy" : "roundel",
      motif: "eagle",
      cdnUrl: !isSup && !isCup ? "/crests/competitions/liga_mx.svg" : undefined,
      modernFromYear: 2012,
      isHistoric: l.includes("primera división") || historicFlag(2012),
    };
  }
  if (l.includes("primera b metropolitana") || l === "primera c") {
    return {
      code: "PBM",
      sublabel: "ARG T3",
      primary: "#0369a1",
      secondary: "#0f172a",
      accent: "#e0f2fe",
      shape: "hexagon",
      motif: "sun",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2308.png",
      modernFromYear: 1990,
      isHistoric: l === "primera c" || historicFlag(1990),
    };
  }
  if (l.includes("primera nacional") || l.includes("primera b nacional") || l.includes("nacional b") || l === "primera b") {
    return {
      code: l.includes("b nacional") ? "PBN" : "PN",
      sublabel: "ARG T2",
      primary: "#0284c7",
      secondary: "#1e3a8a",
      accent: "#f8fafc",
      shape: "shield",
      motif: "sun",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2294.png",
      modernFromYear: 1990,
      isHistoric: l === "primera b" || historicFlag(1990),
    };
  }
  if (l.includes("supercopa argentina")) {
    return {
      code: "SCA",
      sublabel: "ARG SUP",
      primary: "#0284c7",
      secondary: "#1e293b",
      accent: "#facc15",
      shape: "diamond",
      motif: "sun",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2343.png",
      modernFromYear: 2012,
    };
  }
  if (
    l.includes("primera división") ||
    l.includes("primera division") ||
    l.includes("liga profesional") ||
    l.includes("argentin") ||
    l.includes("metropolitano") ||
    l.includes("apertura & clausura") ||
    l.includes("copa de la liga profesional") ||
    l.includes("copa de competencia británica")
  ) {
    const isCup = l.includes("copa argentina") || l.includes("copa de la liga") || l.includes("competencia");
    return {
      code: isCup ? "CARG" : "LPF",
      sublabel: isCup ? "ARG CUP" : "ARG T1",
      primary: "#0284c7",
      secondary: "#1e293b",
      accent: "#facc15",
      shape: isCup ? "trophy" : "crest",
      motif: "sun",
      cdnUrl: l.includes("copa argentina")
        ? "https://a.espncdn.com/i/leaguelogos/soccer/500/2320.png"
        : isCup
          ? undefined
          : "https://a.espncdn.com/i/leaguelogos/soccer/500/1.png",
      modernFromYear: l.includes("copa argentina") ? 2011 : 1995,
      isHistoric: l.includes("metropolitano") || l.includes("competencia") || historicFlag(1995),
    };
  }

  // =========================================================================
  // 11. NORTH AMERICA (MLS, NASL, USL)
  // =========================================================================
  if (l.includes("nasl") || l.includes("north american soccer")) {
    return {
      code: "NASL",
      sublabel: "1968-84",
      primary: "#1e293b",
      secondary: "#b91c1c",
      accent: "#fbbf24",
      shape: "laurel",
      motif: "ball",
      cdnUrl: "/crests/competitions/nasl.svg",
      isHistoric: true,
    };
  }
  if (l.includes("usl league one")) {
    return {
      code: "USL1",
      sublabel: "USA T3",
      primary: "#1e293b",
      secondary: "#0369a1",
      accent: "#f8fafc",
      shape: "shield",
      motif: "chevron",
    };
  }
  if (l.includes("usl") || l.includes("apsl")) {
    return {
      code: "USL",
      sublabel: "USA T2",
      primary: "#0f172a",
      secondary: "#2563eb",
      accent: "#ef4444",
      shape: "shield",
      motif: "star",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2292.png",
      modernFromYear: 2011,
      isHistoric: l.includes("apsl") || historicFlag(2011),
    };
  }
  if (l.includes("mls") || l.includes("major league soccer")) {
    return {
      code: "MLS",
      sublabel: "USA T1",
      primary: "#0f172a",
      secondary: "#dc2626",
      accent: "#38bdf8",
      shape: "crest",
      motif: "star",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/19.png",
      modernFromYear: 1996,
    };
  }
  if (l.includes("u.s. open cup")) {
    return {
      code: "USOC",
      sublabel: "USA CUP",
      primary: "#1e3a8a",
      secondary: "#b91c1c",
      accent: "#f8fafc",
      shape: "trophy",
      motif: "trophy",
      cdnUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/69.png",
      modernFromYear: 1995,
    };
  }

  // =========================================================================
  // 12. ASIA, MIDDLE EAST, OCEANIA & AFRICA
  // =========================================================================
  if (l.includes("saudi first") || l.includes("yelo")) {
    return {
      code: "FDL",
      sublabel: "KSA T2",
      primary: "#065f46",
      secondary: "#0f172a",
      accent: "#fbbf24",
      shape: "hexagon",
      motif: "chevron",
      cdnUrl: "/crests/competitions/saudi_first_division.svg",
      modernFromYear: 2008,
    };
  }
  if (l.includes("saudi super cup")) {
    return {
      code: "SSC",
      sublabel: "KSA SUP",
      primary: "#14532d",
      secondary: "#15803d",
      accent: "#facc15",
      shape: "diamond",
      motif: "crown",
    };
  }
  if (l.includes("saudi") || l.includes("roshn") || l.includes("king's cup") || l.includes("crown prince")) {
    const isCup = l.includes("cup");
    return {
      code: isCup ? "KSA" : "SPL",
      sublabel: isCup ? "KSA CUP" : "KSA T1",
      primary: "#14532d",
      secondary: "#15803d",
      accent: "#facc15",
      shape: isCup ? "trophy" : "crest",
      motif: "crown",
      cdnUrl: isCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/2488.png",
      modernFromYear: 2008,
      isHistoric: l.includes("premier league") || historicFlag(2008),
    };
  }
  if (l.includes("qatar") || l === "q-league") {
    const isCup = l.includes("cup");
    return {
      code: "QSL",
      sublabel: isCup ? "QAT CUP" : "QAT T1",
      primary: "#6b0f2a",
      secondary: "#9f1239",
      accent: "#fbbf24",
      shape: isCup ? "trophy" : "diamond",
      motif: "star",
      cdnUrl: isCup ? undefined : "/crests/competitions/qatar_stars_league.png",
      modernFromYear: 2009,
      isHistoric: l === "q-league" || historicFlag(2009),
    };
  }
  if (l.includes("japanese super cup")) {
    return {
      code: "JSC",
      sublabel: "JPN SUP",
      primary: "#991b1b",
      secondary: "#0f172a",
      accent: "#facc15",
      shape: "diamond",
      motif: "sun",
    };
  }
  if (l.includes("j-league") || l.includes("j1") || l.includes("japan") || l.includes("jsl") || l.includes("emperor") || l.includes("levain") || l.includes("nabisco")) {
    const isCup = l.includes("cup");
    const isJsl = l.includes("jsl") || l.includes("japan soccer") || historicFlag(1993);
    return {
      code: isCup ? "EMP" : isJsl ? "JSL" : "J1",
      sublabel: isCup ? "JPN CUP" : "JPN T1",
      primary: "#991b1b",
      secondary: "#0f172a",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "roundel",
      motif: "sun",
      cdnUrl: isCup || isJsl ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/2199.png",
      modernFromYear: 1993,
      isHistoric: isJsl,
    };
  }
  if (l.includes("korean league cup")) {
    return {
      code: "KLC",
      sublabel: "KOR CUP",
      primary: "#1e3a8a",
      secondary: "#dc2626",
      accent: "#facc15",
      shape: "trophy",
      motif: "trophy",
    };
  }
  if (l.includes("k-league") || l.includes("k league") || l.includes("korea")) {
    const isCup = l.includes("cup");
    return {
      code: isCup ? "KOR" : "K1",
      sublabel: isCup ? "KOR CUP" : "KOR T1",
      primary: "#1e3a8a",
      secondary: "#dc2626",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "shield",
      motif: "star",
      cdnUrl: isCup ? undefined : "/crests/competitions/k_league.svg",
      modernFromYear: 2013,
      isHistoric: historicFlag(2013),
    };
  }
  if (l.includes("chinese fa super cup")) {
    return {
      code: "CSUP",
      sublabel: "CHN SUP",
      primary: "#991b1b",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("chinese") || l.includes("csl") || l.includes("jia-a")) {
    const isCup = l.includes("cup");
    return {
      code: isCup ? "CFA" : "CSL",
      sublabel: isCup ? "CHN CUP" : "CHN T1",
      primary: "#991b1b",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: isCup ? "trophy" : "roundel",
      motif: "star",
      cdnUrl: isCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/2350.png",
      modernFromYear: 2004,
      isHistoric: l.includes("jia-a") || l.includes("national league") || historicFlag(2004),
    };
  }
  if (l.includes("uae super cup")) {
    return {
      code: "UAES",
      sublabel: "UAE SUP",
      primary: "#14532d",
      secondary: "#991b1b",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("uae") || l.includes("adnoc")) {
    const isCup = l.includes("cup");
    return {
      code: "UAE",
      sublabel: isCup ? "UAE CUP" : "UAE T1",
      primary: "#14532d",
      secondary: "#991b1b",
      accent: "#f8fafc",
      shape: isCup ? "trophy" : "shield",
      motif: isCup ? "trophy" : "eagle",
    };
  }
  if (l.includes("persian gulf") || l.includes("iran") || l.includes("azadegan") || l.includes("takht jamshid")) {
    return {
      code: "PGPL",
      sublabel: "IRN T1",
      primary: "#14532d",
      secondary: "#b91c1c",
      accent: "#f8fafc",
      shape: "shield",
      motif: "sun",
      cdnUrl: "/crests/competitions/persian_gulf_pro_league.svg",
      modernFromYear: 2001,
      isHistoric: l.includes("azadegan") || l.includes("takht") || historicFlag(2001),
    };
  }
  if (l.includes("a-league") || l.includes("australia") || l.includes("ffa cup")) {
    const isCup = l.includes("cup");
    return {
      code: isCup ? "AUS" : "ALM",
      sublabel: isCup ? "AUS CUP" : "AUS T1",
      primary: "#0f172a",
      secondary: "#ca8a04",
      accent: "#38bdf8",
      shape: isCup ? "trophy" : "hexagon",
      motif: "star",
      cdnUrl: isCup ? undefined : "https://a.espncdn.com/i/leaguelogos/soccer/500/1308.png",
      modernFromYear: 2005,
      isHistoric: l.includes("nsl") || historicFlag(2005),
    };
  }
  if (l.includes("egyptian super cup")) {
    return {
      code: "ESC",
      sublabel: "EGY SUP",
      primary: "#991b1b",
      secondary: "#111827",
      accent: "#facc15",
      shape: "diamond",
      motif: "eagle",
    };
  }
  if (l.includes("egypt")) {
    const isCup = l.includes("cup");
    return {
      code: "EGY",
      sublabel: isCup ? "EGY CUP" : "EGY T1",
      primary: "#991b1b",
      secondary: "#111827",
      accent: "#facc15",
      shape: isCup ? "trophy" : "crest",
      motif: "eagle",
      cdnUrl: isCup ? undefined : "/crests/competitions/egyptian_premier_league.svg",
      modernFromYear: 2000,
    };
  }
  if (l.includes("moroc") || l.includes("botola") || l.includes("trône")) {
    const isCup = l.includes("coupe");
    return {
      code: "BOT",
      sublabel: isCup ? "MAR CUP" : "MAR T1",
      primary: "#991b1b",
      secondary: "#15803d",
      accent: "#facc15",
      shape: isCup ? "trophy" : "shield",
      motif: "star",
      cdnUrl: isCup ? undefined : "/crests/competitions/moroccan_botola.png",
      modernFromYear: 2000,
    };
  }
  if (l.includes("ghana")) {
    return {
      code: "GHA",
      sublabel: l.includes("cup") ? "GHA CUP" : "GHA T1",
      primary: "#991b1b",
      secondary: "#ca8a04",
      accent: "#15803d",
      shape: l.includes("cup") ? "trophy" : "shield",
      motif: "star",
    };
  }
  if (l.includes("mtn 8") || l.includes("mtn8")) {
    return {
      code: "MTN8",
      sublabel: "RSA SUP",
      primary: "#14532d",
      secondary: "#ca8a04",
      accent: "#facc15",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l.includes("south african") || l.includes("psl") || l.includes("nedbank") || l.includes("national soccer league")) {
    const isCup = l.includes("cup");
    return {
      code: "PSL",
      sublabel: isCup ? "RSA CUP" : "RSA T1",
      primary: "#14532d",
      secondary: "#1d4ed8",
      accent: "#facc15",
      shape: isCup ? "trophy" : "shield",
      motif: "sun",
      cdnUrl: isCup ? undefined : "/crests/competitions/south_african_psl.jpg",
      modernFromYear: 1996,
      isHistoric: l.includes("national soccer league") || historicFlag(1996),
    };
  }
  if (l.includes("super cup") || l === "supercopa") {
    return {
      code: "SUP",
      sublabel: "SUPER CUP",
      primary: "#0f172a",
      secondary: "#2563eb",
      accent: "#fbbf24",
      shape: "diamond",
      motif: "trophy",
    };
  }
  if (l === "national cup") {
    return {
      code: "NAT",
      sublabel: "NAT CUP",
      primary: "#1e293b",
      secondary: "#b45309",
      accent: "#fbbf24",
      shape: "trophy",
      motif: "trophy",
    };
  }
  if (l.includes("ballon d'or")) {
    return {
      code: "BDO",
      sublabel: "AWARD",
      primary: "#1c1917",
      secondary: "#92400e",
      accent: "#facc15",
      shape: "laurel",
      motif: "ball",
    };
  }
  if (l.includes("friendly") || l.includes("pre-season")) {
    return {
      code: "INT",
      sublabel: "MATCH",
      primary: "#1e293b",
      secondary: "#334155",
      accent: "#94a3b8",
      shape: "roundel",
      motif: "ball",
      cdnUrl: l.includes("international") ? "https://a.espncdn.com/i/leaguelogos/soccer/500/53.png" : undefined,
      modernFromYear: 2000,
    };
  }

  // Expanded Lower Divisions (Tiers 2-7 Worldwide)
  if (l.includes("isthmian") || l.includes("step 3") || l.includes("northern / southern")) {
    return {
      code: "NPL",
      sublabel: "ENG T7",
      primary: "#1e293b",
      secondary: "#0f766e",
      accent: "#facc15",
      shape: "shield",
      motif: "chevron",
    };
  }
  if (l.includes("tercera federación") || l.includes("tercera federacion")) {
    return {
      code: "3RF",
      sublabel: "ESP T5",
      primary: "#7f1d1d",
      secondary: "#b45309",
      accent: "#fde047",
      shape: "crest",
      motif: "crown",
    };
  }
  if (l.includes("oberliga")) {
    return {
      code: "OBL",
      sublabel: "GER T5",
      primary: "#18181b",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: "hexagon",
      motif: "eagle",
    };
  }
  if (l.includes("eccellenza")) {
    return {
      code: "ECC",
      sublabel: "ITA T5",
      primary: "#14532d",
      secondary: "#1d4ed8",
      accent: "#f8fafc",
      shape: "shield",
      motif: "stripes",
    };
  }
  if (l.includes("national 3")) {
    return {
      code: "N3",
      sublabel: "FRA T5",
      primary: "#1e3a8a",
      secondary: "#b91c1c",
      accent: "#f8fafc",
      shape: "hexagon",
      motif: "chevron",
    };
  }
  if (l.includes("scottish league two")) {
    return {
      code: "SL2",
      sublabel: "SCO T4",
      primary: "#0f2c67",
      secondary: "#0284c7",
      accent: "#f8fafc",
      shape: "shield",
      motif: "cross",
    };
  }
  if (l.includes("challenger pro league")) {
    return {
      code: "CPL",
      sublabel: "BEL T2",
      primary: "#18181b",
      secondary: "#b91c1c",
      accent: "#facc15",
      shape: "crest",
      motif: "crown",
    };
  }
  if (l.includes("belgian first national")) {
    return {
      code: "BN1",
      sublabel: "BEL T3",
      primary: "#1c1917",
      secondary: "#ca8a04",
      accent: "#fef08a",
      shape: "shield",
      motif: "stripes",
    };
  }
  if (l.includes("tff 1. lig")) {
    return {
      code: "1LG",
      sublabel: "TUR T2",
      primary: "#991b1b",
      secondary: "#1e293b",
      accent: "#f8fafc",
      shape: "roundel",
      motif: "star",
    };
  }
  if (l.includes("tff 2. lig")) {
    return {
      code: "2LG",
      sublabel: "TUR T3",
      primary: "#7f1d1d",
      secondary: "#334155",
      accent: "#fde047",
      shape: "shield",
      motif: "star",
    };
  }
  if (l.includes("usl championship")) {
    return {
      code: "USLC",
      sublabel: "USA T2",
      primary: "#0f172a",
      secondary: "#1d4ed8",
      accent: "#ef4444",
      shape: "crest",
      motif: "star",
    };
  }
  if (l.includes("usl league one")) {
    return {
      code: "USL1",
      sublabel: "USA T3",
      primary: "#1e293b",
      secondary: "#0369a1",
      accent: "#f8fafc",
      shape: "shield",
      motif: "chevron",
    };
  }
  if (l.includes("expansión mx") || l.includes("expansion mx")) {
    return {
      code: "EXMX",
      sublabel: "MEX T2",
      primary: "#065f46",
      secondary: "#991b1b",
      accent: "#f8fafc",
      shape: "roundel",
      motif: "eagle",
    };
  }
  if (l.includes("j2 league")) {
    return {
      code: "J2",
      sublabel: "JPN T2",
      primary: "#065f46",
      secondary: "#0f172a",
      accent: "#f8fafc",
      shape: "roundel",
      motif: "sun",
    };
  }
  if (l.includes("j3 league")) {
    return {
      code: "J3",
      sublabel: "JPN T3",
      primary: "#1e3a8a",
      secondary: "#0f172a",
      accent: "#38bdf8",
      shape: "roundel",
      motif: "sun",
    };
  }
  if (l.includes("série d") || l.includes("serie d")) {
    return {
      code: "SRD",
      sublabel: "BRA T4",
      primary: "#14532d",
      secondary: "#ca8a04",
      accent: "#fef08a",
      shape: "diamond",
      motif: "star",
    };
  }
  if (l.includes("danish 1st division")) {
    return {
      code: "DK2",
      sublabel: "DEN T2",
      primary: "#991b1b",
      secondary: "#1e293b",
      accent: "#f8fafc",
      shape: "shield",
      motif: "cross",
    };
  }
  if (l.includes("polish i liga")) {
    return {
      code: "PL2",
      sublabel: "POL T2",
      primary: "#991b1b",
      secondary: "#475569",
      accent: "#f8fafc",
      shape: "crest",
      motif: "eagle",
    };
  }
  if (l.includes("croatian prva nl") || l.includes("prva nl")) {
    return {
      code: "HR2",
      sublabel: "CRO T2",
      primary: "#b91c1c",
      secondary: "#1d4ed8",
      accent: "#f8fafc",
      shape: "shield",
      motif: "stripes",
    };
  }
  if (l.includes("botola 2")) {
    return {
      code: "BOT2",
      sublabel: "MAR T2",
      primary: "#7f1d1d",
      secondary: "#15803d",
      accent: "#facc15",
      shape: "shield",
      motif: "star",
    };
  }
  if (l.includes("egyptian second division")) {
    return {
      code: "EGY2",
      sublabel: "EGY T2",
      primary: "#7f1d1d",
      secondary: "#111827",
      accent: "#facc15",
      shape: "crest",
      motif: "eagle",
    };
  }

  // Deterministic bespoke crest for any custom/unlisted competition name
  const words = raw
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const code =
    words.length >= 2
      ? words
          .slice(0, 3)
          .map((w) => w[0])
          .join("")
          .toUpperCase()
      : (raw.slice(0, 3) || "FC").toUpperCase();
  const hash = Array.from(l).reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 0);
  const palettes = [
    { primary: "#0f2557", secondary: "#1d4ed8", accent: "#fbbf24" },
    { primary: "#7f1d1d", secondary: "#b91c1c", accent: "#fde047" },
    { primary: "#064e3b", secondary: "#047857", accent: "#a7f3d0" },
    { primary: "#1e1b4b", secondary: "#4338ca", accent: "#93c5fd" },
    { primary: "#3b1725", secondary: "#9f1239", accent: "#fda4af" },
  ];
  const pal = palettes[hash % palettes.length];
  const isCup = l.includes("cup") || l.includes("copa") || l.includes("coupe") || l.includes("pokal") || l.includes("taça");

  return {
    code,
    sublabel: isCup ? "CUP" : "LEAGUE",
    primary: pal.primary,
    secondary: pal.secondary,
    accent: pal.accent,
    shape: isCup ? "trophy" : "shield",
    motif: isCup ? "trophy" : "ball",
    isHistoric: historicFlag(1990),
  };
}

export function getCompetitionLogoUrls(
  competitionName: string,
  year?: number
): { primaryUrl: string; fallbackSvgUrl: string } {
  const spec = resolveCompetitionEmblem(competitionName, year);
  const fallbackSvgUrl = buildCompetitionSvgDataUri(spec);

  // Use official modern or era-authentic local/CDN logo when valid for the active era
  const isEraSpecificAsset = spec.cdnUrl === "/crests/competitions/nasl.svg";
  const allowCdn =
    Boolean(spec.cdnUrl) &&
    (isEraSpecificAsset || !spec.isHistoric) &&
    (typeof year !== "number" ||
      !spec.modernFromYear ||
      year >= spec.modernFromYear);

  return {
    primaryUrl: allowCdn && spec.cdnUrl ? spec.cdnUrl : fallbackSvgUrl,
    fallbackSvgUrl,
  };
}
