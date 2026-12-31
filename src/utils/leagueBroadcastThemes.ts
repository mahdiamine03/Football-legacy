export interface LeagueBroadcastTheme {
  id: string;
  leagueDisplay: string;
  eraLabel: string;
  eraStyle: "vintage" | "classic" | "modern";
  tagline: string;
  headerGradient: string;
  headerText: string;
  headerSubtext: string;
  tableHeaderBg: string;
  tableHeaderText: string;
  accentColor: string;
  secondaryAccent: string;
  borderColor: string;
  badgeStyle: string;
  posTopBg: string;
  posTopText: string;
  pointsBg: string;
  pointsText: string;
  stripeColor: string;
}

const getEraStyle = (year: number): "vintage" | "classic" | "modern" =>
  year < 1992 ? "vintage" : year < 2012 ? "classic" : "modern";

export function getTopScorerAwardName(leagueName: string, year: number): string {
  const l = (leagueName || "").toLowerCase();
  if (l.includes("la liga") || l.includes("spain") || l.includes("primera división") && l.includes("spain")) {
    return "Pichichi";
  }
  if (l.includes("serie a") && !l.includes("brasil") && !l.includes("brazil") && !l.includes("ecuador")) {
    return "Capocannoniere";
  }
  if (l.includes("bundesliga") && !l.includes("austria")) {
    return "Torjägerkanone";
  }
  if (l.includes("ligue 1") || l.includes("division 1")) {
    return "Meilleur Buteur";
  }
  if (l.includes("primeira") || l.includes("portugal")) {
    return "Bola de Prata";
  }
  if (l.includes("brasileir") || l.includes("brazil") || l.includes("série a")) {
    return "Artilheiro";
  }
  if (l.includes("eredivisie")) {
    return "Topscorer";
  }
  if (l.includes("süper lig") || l.includes("turk")) {
    return "Gol Kralı";
  }
  if (l.includes("premier league") && year >= 1993) {
    return "Golden Boot";
  }
  if (l.includes("first division") || l.includes("england")) {
    return "Top Scorer";
  }
  return "Golden Boot";
}

export function getLeagueBroadcastTheme(
  leagueName: string,
  year: number = 2025
): LeagueBroadcastTheme {
  const l = (leagueName || "League").toLowerCase();
  const eraStyle = getEraStyle(year);

  // ── ENGLAND ──────────────────────────────────────────────────────
  if (
    (l.includes("premier league") || l.includes("first division")) &&
    !l.includes("scottish") &&
    !l.includes("russian") &&
    !l.includes("ukrainian") &&
    !l.includes("egyptian") &&
    !l.includes("canadian") &&
    !l.includes("saudi") &&
    !l.includes("irish") &&
    !l.includes("belgian")
  ) {
    if (year < 1992) {
      return {
        id: "eng_vintage",
        leagueDisplay: "Football League First Division",
        eraLabel: "Heritage Era · Pre-1992",
        eraStyle: "vintage",
        tagline: "Original English Top Flight Ledger",
        headerGradient: "linear-gradient(115deg, #2b1d1a 0%, #5c2626 52%, #1d273b 100%)",
        headerText: "#fef3c7",
        headerSubtext: "#e5d5b7",
        tableHeaderBg: "#2c1f1c",
        tableHeaderText: "#f5d792",
        accentColor: "#d4af37",
        secondaryAccent: "#b91c1c",
        borderColor: "rgba(212, 175, 55, 0.45)",
        badgeStyle: "bg-amber-500/20 text-amber-200 border-amber-400/40",
        posTopBg: "#d4af37",
        posTopText: "#1f1410",
        pointsBg: "rgba(212, 175, 55, 0.16)",
        pointsText: "#f5d792",
        stripeColor: "rgba(212, 175, 55, 0.10)",
      };
    }
    if (year < 2001) {
      return {
        id: "eng_90s",
        leagueDisplay: "FA Carling Premiership",
        eraLabel: "Classic 90s Broadcast · 1992–2001",
        eraStyle: "classic",
        tagline: "The Dawn of the Premier League",
        headerGradient: "linear-gradient(115deg, #0b1f4d 0%, #1d4ed8 55%, #b91c1c 100%)",
        headerText: "#ffffff",
        headerSubtext: "#dbeafe",
        tableHeaderBg: "#0b1f4d",
        tableHeaderText: "#fde047",
        accentColor: "#eab308",
        secondaryAccent: "#dc2626",
        borderColor: "rgba(234, 179, 8, 0.45)",
        badgeStyle: "bg-yellow-400/20 text-yellow-200 border-yellow-300/40",
        posTopBg: "#eab308",
        posTopText: "#0b1f4d",
        pointsBg: "rgba(29, 78, 216, 0.22)",
        pointsText: "#60a5fa",
        stripeColor: "rgba(234, 179, 8, 0.12)",
      };
    }
    if (year < 2016) {
      return {
        id: "eng_barclays",
        leagueDisplay: "Barclays Premier League",
        eraLabel: "Barclays Era · 2001–2016",
        eraStyle: "classic",
        tagline: "Global Broadcast Classic",
        headerGradient: "linear-gradient(115deg, #091c3e 0%, #113672 55%, #00aeef 100%)",
        headerText: "#ffffff",
        headerSubtext: "#cffafe",
        tableHeaderBg: "#0d254f",
        tableHeaderText: "#38bdf8",
        accentColor: "#00aeef",
        secondaryAccent: "#e2e8f0",
        borderColor: "rgba(0, 174, 239, 0.45)",
        badgeStyle: "bg-sky-400/20 text-sky-200 border-sky-300/40",
        posTopBg: "#00aeef",
        posTopText: "#04162b",
        pointsBg: "rgba(0, 174, 239, 0.18)",
        pointsText: "#38bdf8",
        stripeColor: "rgba(0, 174, 239, 0.12)",
      };
    }
    return {
      id: "eng_modern",
      leagueDisplay: "Premier League",
      eraLabel: "Official Broadcast · 2016–Present",
      eraStyle: "modern",
      tagline: "No Room For Racism · Official Table",
      headerGradient: "linear-gradient(115deg, #37003c 0%, #4b0052 58%, #e90052 100%)",
      headerText: "#ffffff",
      headerSubtext: "#f5d0fe",
      tableHeaderBg: "#37003c",
      tableHeaderText: "#04f5ff",
      accentColor: "#04f5ff",
      secondaryAccent: "#ff2882",
      borderColor: "rgba(255, 40, 130, 0.45)",
      badgeStyle: "bg-[#04f5ff]/15 text-[#7df9ff] border-[#04f5ff]/40",
      posTopBg: "#00ff85",
      posTopText: "#37003c",
      pointsBg: "rgba(55, 0, 60, 0.25)",
      pointsText: "#ff5ca8",
      stripeColor: "rgba(255, 40, 130, 0.14)",
    };
  }

  // ── GERMANY ──────────────────────────────────────────────────────
  if (
    (l.includes("bundesliga") || l.includes("oberliga") || l.includes("2. bundesliga")) &&
    !l.includes("austrian")
  ) {
    if (year < 1963) {
      return {
        id: "ger_oberliga",
        leagueDisplay: "Oberliga Championship",
        eraLabel: "Pre-Bundesliga Era · 1950–1962",
        eraStyle: "vintage",
        tagline: "Regional German Championship",
        headerGradient: "linear-gradient(115deg, #1f2937 0%, #3f3f46 58%, #854d0e 100%)",
        headerText: "#f8fafc",
        headerSubtext: "#fde68a",
        tableHeaderBg: "#18181b",
        tableHeaderText: "#fbbf24",
        accentColor: "#fbbf24",
        secondaryAccent: "#e5e7eb",
        borderColor: "rgba(251, 191, 36, 0.4)",
        badgeStyle: "bg-amber-500/20 text-amber-200 border-amber-400/40",
        posTopBg: "#fbbf24",
        posTopText: "#18181b",
        pointsBg: "rgba(251, 191, 36, 0.16)",
        pointsText: "#fcd34d",
        stripeColor: "rgba(251, 191, 36, 0.10)",
      };
    }
    if (year < 2002) {
      return {
        id: "ger_classic",
        leagueDisplay: "Fußball-Bundesliga",
        eraLabel: "Classic Bundesliga · 1963–2001",
        eraStyle: "classic",
        tagline: "Meisterschale Era · Official Table",
        headerGradient: "linear-gradient(115deg, #111827 0%, #27272a 55%, #991b1b 100%)",
        headerText: "#ffffff",
        headerSubtext: "#fecaca",
        tableHeaderBg: "#18181b",
        tableHeaderText: "#f87171",
        accentColor: "#ef4444",
        secondaryAccent: "#facc15",
        borderColor: "rgba(239, 68, 68, 0.45)",
        badgeStyle: "bg-red-500/20 text-red-200 border-red-400/40",
        posTopBg: "#ef4444",
        posTopText: "#ffffff",
        pointsBg: "rgba(239, 68, 68, 0.18)",
        pointsText: "#fca5a5",
        stripeColor: "rgba(239, 68, 68, 0.12)",
      };
    }
    return {
      id: "ger_modern",
      leagueDisplay: "Bundesliga",
      eraLabel: "Official DFL Broadcast · 2002–Present",
      eraStyle: "modern",
      tagline: "Football As It's Meant To Be",
      headerGradient: "linear-gradient(115deg, #141414 0%, #2c070a 48%, #d20515 100%)",
      headerText: "#ffffff",
      headerSubtext: "#ffe4e6",
      tableHeaderBg: "#18181b",
      tableHeaderText: "#ff4d5a",
      accentColor: "#d20515",
      secondaryAccent: "#ffffff",
      borderColor: "rgba(210, 5, 21, 0.55)",
      badgeStyle: "bg-white/15 text-white border-white/30",
      posTopBg: "#d20515",
      posTopText: "#ffffff",
      pointsBg: "rgba(210, 5, 21, 0.22)",
      pointsText: "#ff6b76",
      stripeColor: "rgba(210, 5, 21, 0.14)",
    };
  }

  // ── SPAIN ────────────────────────────────────────────────────────
  if (l.includes("la liga") || l.includes("laliga") || l.includes("segunda división")) {
    if (year < 1984) {
      return {
        id: "esp_vintage",
        leagueDisplay: "Primera División",
        eraLabel: "Classic Spanish Era · Pre-1984",
        eraStyle: "vintage",
        tagline: "Campeonato Nacional de Liga",
        headerGradient: "linear-gradient(115deg, #3b0d14 0%, #7f1d1d 55%, #b45309 100%)",
        headerText: "#fef9c3",
        headerSubtext: "#fde68a",
        tableHeaderBg: "#3b0d14",
        tableHeaderText: "#facc15",
        accentColor: "#f59e0b",
        secondaryAccent: "#ef4444",
        borderColor: "rgba(245, 158, 11, 0.45)",
        badgeStyle: "bg-amber-500/20 text-amber-200 border-amber-400/40",
        posTopBg: "#f59e0b",
        posTopText: "#3b0d14",
        pointsBg: "rgba(245, 158, 11, 0.18)",
        pointsText: "#fcd34d",
        stripeColor: "rgba(245, 158, 11, 0.10)",
      };
    }
    if (year < 2023) {
      return {
        id: "esp_classic",
        leagueDisplay: "LaLiga",
        eraLabel: "Classic Broadcast · 1984–2022",
        eraStyle: "classic",
        tagline: "It's Not Football. It's LaLiga.",
        headerGradient: "linear-gradient(115deg, #0b1633 0%, #1e293b 48%, #e11d48 100%)",
        headerText: "#ffffff",
        headerSubtext: "#ffe4e6",
        tableHeaderBg: "#0f172a",
        tableHeaderText: "#fbbf24",
        accentColor: "#fb7185",
        secondaryAccent: "#fbbf24",
        borderColor: "rgba(225, 29, 72, 0.45)",
        badgeStyle: "bg-rose-500/20 text-rose-200 border-rose-400/40",
        posTopBg: "#f59e0b",
        posTopText: "#0f172a",
        pointsBg: "rgba(225, 29, 72, 0.2)",
        pointsText: "#fda4af",
        stripeColor: "rgba(225, 29, 72, 0.12)",
      };
    }
    return {
      id: "esp_modern",
      leagueDisplay: "LALIGA EA SPORTS",
      eraLabel: "Official Broadcast · 2023–Present",
      eraStyle: "modern",
      tagline: "The Power Of Our Fútbol",
      headerGradient: "linear-gradient(115deg, #0a0a0a 0%, #2b0f10 45%, #ff4b44 100%)",
      headerText: "#ffffff",
      headerSubtext: "#ffedd5",
      tableHeaderBg: "#111111",
      tableHeaderText: "#ff6b65",
      accentColor: "#ff4b44",
      secondaryAccent: "#ffffff",
      borderColor: "rgba(255, 75, 68, 0.55)",
      badgeStyle: "bg-[#ff4b44]/20 text-rose-100 border-[#ff4b44]/50",
      posTopBg: "#ff4b44",
      posTopText: "#ffffff",
      pointsBg: "rgba(255, 75, 68, 0.20)",
      pointsText: "#ff807b",
      stripeColor: "rgba(255, 75, 68, 0.14)",
    };
  }

  // ── ITALY ────────────────────────────────────────────────────────
  if (
    (l.includes("serie a") || l.includes("serie b")) &&
    !l.includes("brasil") &&
    !l.includes("brazil") &&
    !l.includes("ecuador")
  ) {
    if (year < 2000) {
      return {
        id: "ita_vintage",
        leagueDisplay: "Serie A",
        eraLabel: "Calcio Classico · Pre-2000",
        eraStyle: "vintage",
        tagline: "Il Campionato Più Bello Del Mondo",
        headerGradient: "linear-gradient(115deg, #064e3b 0%, #0f172a 52%, #991b1b 100%)",
        headerText: "#ffffff",
        headerSubtext: "#d1fae5",
        tableHeaderBg: "#0b2a24",
        tableHeaderText: "#fbbf24",
        accentColor: "#10b981",
        secondaryAccent: "#ef4444",
        borderColor: "rgba(16, 185, 129, 0.45)",
        badgeStyle: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
        posTopBg: "#10b981",
        posTopText: "#022c22",
        pointsBg: "rgba(16, 185, 129, 0.18)",
        pointsText: "#6ee7b7",
        stripeColor: "rgba(16, 185, 129, 0.10)",
      };
    }
    return {
      id: "ita_modern",
      leagueDisplay: year >= 2024 ? "Serie A Enilive" : "Serie A TIM",
      eraLabel: year >= 2019 ? "Official Broadcast · 2019–Present" : "Serie A TIM Era · 2000–2018",
      eraStyle: year >= 2019 ? "modern" : "classic",
      tagline: "We Are Calcio",
      headerGradient: "linear-gradient(115deg, #03153a 0%, #0047a5 52%, #008fd7 100%)",
      headerText: "#ffffff",
      headerSubtext: "#bae6fd",
      tableHeaderBg: "#06214f",
      tableHeaderText: "#38bdf8",
      accentColor: "#008fd7",
      secondaryAccent: "#34d399",
      borderColor: "rgba(0, 143, 215, 0.5)",
      badgeStyle: "bg-sky-400/20 text-sky-100 border-sky-300/40",
      posTopBg: "#008fd7",
      posTopText: "#ffffff",
      pointsBg: "rgba(0, 143, 215, 0.22)",
      pointsText: "#7dd3fc",
      stripeColor: "rgba(0, 143, 215, 0.12)",
    };
  }

  // ── FRANCE ───────────────────────────────────────────────────────
  if (l.includes("ligue 1") || l.includes("division 1") || l.includes("ligue 2")) {
    if (year < 2002) {
      return {
        id: "fra_vintage",
        leagueDisplay: "Division 1",
        eraLabel: "Classic French Era · Pre-2002",
        eraStyle: "vintage",
        tagline: "Championnat de France de Football",
        headerGradient: "linear-gradient(115deg, #102a63 0%, #1e3a8a 58%, #be123c 100%)",
        headerText: "#ffffff",
        headerSubtext: "#dbeafe",
        tableHeaderBg: "#0e2250",
        tableHeaderText: "#fde047",
        accentColor: "#60a5fa",
        secondaryAccent: "#f43f5e",
        borderColor: "rgba(96, 165, 250, 0.4)",
        badgeStyle: "bg-blue-500/20 text-blue-200 border-blue-400/40",
        posTopBg: "#f43f5e",
        posTopText: "#ffffff",
        pointsBg: "rgba(59, 130, 246, 0.20)",
        pointsText: "#93c5fd",
        stripeColor: "rgba(59, 130, 246, 0.12)",
      };
    }
    if (year < 2024) {
      return {
        id: "fra_volt",
        leagueDisplay: "Ligue 1",
        eraLabel: "Modern Hexagone · 2002–2023",
        eraStyle: "classic",
        tagline: "La Ligue des Talents",
        headerGradient: "linear-gradient(115deg, #091c3e 0%, #122f5f 65%, #84cc16 100%)",
        headerText: "#ffffff",
        headerSubtext: "#ecfccb",
        tableHeaderBg: "#091c3e",
        tableHeaderText: "#cdfb0a",
        accentColor: "#cdfb0a",
        secondaryAccent: "#38bdf8",
        borderColor: "rgba(205, 251, 10, 0.45)",
        badgeStyle: "bg-lime-400/20 text-lime-200 border-lime-300/40",
        posTopBg: "#cdfb0a",
        posTopText: "#091c3e",
        pointsBg: "rgba(205, 251, 10, 0.16)",
        pointsText: "#cdfb0a",
        stripeColor: "rgba(205, 251, 10, 0.10)",
      };
    }
    return {
      id: "fra_modern",
      leagueDisplay: "Ligue 1 McDonald's",
      eraLabel: "Official Broadcast · 2024–Present",
      eraStyle: "modern",
      tagline: "Football Made in France",
      headerGradient: "linear-gradient(115deg, #071936 0%, #0d3275 55%, #0077ff 100%)",
      headerText: "#ffffff",
      headerSubtext: "#dbeafe",
      tableHeaderBg: "#071936",
      tableHeaderText: "#60a5fa",
      accentColor: "#0077ff",
      secondaryAccent: "#facc15",
      borderColor: "rgba(0, 119, 255, 0.5)",
      badgeStyle: "bg-blue-500/20 text-blue-100 border-blue-400/40",
      posTopBg: "#3b82f6",
      posTopText: "#ffffff",
      pointsBg: "rgba(0, 119, 255, 0.22)",
      pointsText: "#93c5fd",
      stripeColor: "rgba(0, 119, 255, 0.12)",
    };
  }

  // ── NETHERLANDS ──────────────────────────────────────────────────
  if (l.includes("eredivisie") || l.includes("eerste")) {
    return {
      id: "ned",
      leagueDisplay: "Eredivisie",
      eraLabel: eraStyle === "vintage" ? "Classic Dutch Era" : "Official Broadcast",
      eraStyle,
      tagline: "De Eredivisie · Dutch Top Flight",
      headerGradient: "linear-gradient(115deg, #0c1f3f 0%, #1e293b 48%, #f97316 100%)",
      headerText: "#ffffff",
      headerSubtext: "#ffedd5",
      tableHeaderBg: "#0c1f3f",
      tableHeaderText: "#fb923c",
      accentColor: "#f97316",
      secondaryAccent: "#ffffff",
      borderColor: "rgba(249, 115, 22, 0.5)",
      badgeStyle: "bg-orange-500/20 text-orange-200 border-orange-400/40",
      posTopBg: "#f97316",
      posTopText: "#ffffff",
      pointsBg: "rgba(249, 115, 22, 0.2)",
      pointsText: "#fdba74",
      stripeColor: "rgba(249, 115, 22, 0.12)",
    };
  }

  // ── PORTUGAL ─────────────────────────────────────────────────────
  if (l.includes("primeira liga") || l.includes("liga portugal") || l.includes("portugal")) {
    return {
      id: "por",
      leagueDisplay: year < 2002 ? "Primeira Divisão" : "Liga Portugal",
      eraLabel: eraStyle === "vintage" ? "Heritage Era" : "Official Broadcast",
      eraStyle,
      tagline: "O Futebol É Talento",
      headerGradient: "linear-gradient(115deg, #052e16 0%, #14532d 55%, #b45309 100%)",
      headerText: "#ffffff",
      headerSubtext: "#fef3c7",
      tableHeaderBg: "#052e16",
      tableHeaderText: "#fbbf24",
      accentColor: "#22c55e",
      secondaryAccent: "#fbbf24",
      borderColor: "rgba(34, 197, 94, 0.45)",
      badgeStyle: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
      posTopBg: "#fbbf24",
      posTopText: "#052e16",
      pointsBg: "rgba(34, 197, 94, 0.18)",
      pointsText: "#86efac",
      stripeColor: "rgba(34, 197, 94, 0.10)",
    };
  }

  // ── BRAZIL ───────────────────────────────────────────────────────
  if (l.includes("brasileir") || l.includes("brazil") || l.includes("taça brasil")) {
    return {
      id: "bra",
      leagueDisplay: year < 1971 ? "Taça Brasil" : "Brasileirão Série A",
      eraLabel: year < 1971 ? "Historic Era · Pre-1971" : "Official CBF Broadcast",
      eraStyle,
      tagline: "Campeonato Brasileiro · O Maior do Mundo",
      headerGradient: "linear-gradient(115deg, #003b1d 0%, #006c35 55%, #c29b0c 100%)",
      headerText: "#ffffff",
      headerSubtext: "#fef9c3",
      tableHeaderBg: "#003b1d",
      tableHeaderText: "#fde047",
      accentColor: "#ffdf00",
      secondaryAccent: "#009c3b",
      borderColor: "rgba(255, 223, 0, 0.45)",
      badgeStyle: "bg-yellow-400/20 text-yellow-100 border-yellow-300/40",
      posTopBg: "#ffdf00",
      posTopText: "#003b1d",
      pointsBg: "rgba(0, 156, 59, 0.22)",
      pointsText: "#fde047",
      stripeColor: "rgba(255, 223, 0, 0.10)",
    };
  }

  // ── ARGENTINA ────────────────────────────────────────────────────
  if (l.includes("argentin") || l.includes("liga profesional")) {
    return {
      id: "arg",
      leagueDisplay: "Liga Profesional Argentina",
      eraLabel: eraStyle === "vintage" ? "Classic Metropolitano" : "Official AFA Broadcast",
      eraStyle,
      tagline: "Pasión Argentina",
      headerGradient: "linear-gradient(115deg, #082f49 0%, #0369a1 58%, #38bdf8 100%)",
      headerText: "#ffffff",
      headerSubtext: "#e0f2fe",
      tableHeaderBg: "#082f49",
      tableHeaderText: "#7dd3fc",
      accentColor: "#38bdf8",
      secondaryAccent: "#fbbf24",
      borderColor: "rgba(56, 189, 248, 0.45)",
      badgeStyle: "bg-sky-400/20 text-sky-100 border-sky-300/40",
      posTopBg: "#38bdf8",
      posTopText: "#082f49",
      pointsBg: "rgba(56, 189, 248, 0.20)",
      pointsText: "#7dd3fc",
      stripeColor: "rgba(56, 189, 248, 0.12)",
    };
  }

  // ── SAUDI PRO LEAGUE ─────────────────────────────────────────────
  if (l.includes("saudi")) {
    return {
      id: "ksa",
      leagueDisplay: "Roshn Saudi League",
      eraLabel: year >= 2023 ? "Modern Global Era · 2023–Present" : "Classic Era",
      eraStyle,
      tagline: "Saudi Pro League · Official Table",
      headerGradient: "linear-gradient(115deg, #022c22 0%, #065f46 58%, #b45309 100%)",
      headerText: "#ffffff",
      headerSubtext: "#d1fae5",
      tableHeaderBg: "#022c22",
      tableHeaderText: "#34d399",
      accentColor: "#10b981",
      secondaryAccent: "#fbbf24",
      borderColor: "rgba(16, 185, 129, 0.45)",
      badgeStyle: "bg-emerald-500/20 text-emerald-100 border-emerald-300/40",
      posTopBg: "#fbbf24",
      posTopText: "#022c22",
      pointsBg: "rgba(16, 185, 129, 0.22)",
      pointsText: "#6ee7b7",
      stripeColor: "rgba(16, 185, 129, 0.10)",
    };
  }

  // ── TURKEY ───────────────────────────────────────────────────────
  if (l.includes("süper lig") || l.includes("super lig") || l.includes("turk")) {
    return {
      id: "tur",
      leagueDisplay: "Süper Lig",
      eraLabel: eraStyle === "vintage" ? "Milli Lig Era" : "Official TFF Broadcast",
      eraStyle,
      tagline: "Futbolun Kalbi",
      headerGradient: "linear-gradient(115deg, #2b060d 0%, #991b1b 60%, #dc2626 100%)",
      headerText: "#ffffff",
      headerSubtext: "#fee2e2",
      tableHeaderBg: "#2b060d",
      tableHeaderText: "#fca5a5",
      accentColor: "#ef4444",
      secondaryAccent: "#ffffff",
      borderColor: "rgba(239, 68, 68, 0.45)",
      badgeStyle: "bg-red-500/20 text-red-100 border-red-400/40",
      posTopBg: "#ffffff",
      posTopText: "#991b1b",
      pointsBg: "rgba(239, 68, 68, 0.2)",
      pointsText: "#fca5a5",
      stripeColor: "rgba(239, 68, 68, 0.12)",
    };
  }

  // ── MLS / USA ────────────────────────────────────────────────────
  if (l.includes("mls") || l.includes("nasl") || l.includes("usl")) {
    return {
      id: "usa",
      leagueDisplay: year < 1996 ? "NASL" : "Major League Soccer",
      eraLabel: year < 1996 ? "Classic American Era" : "Official MLS Broadcast",
      eraStyle,
      tagline: "Soccer Across North America",
      headerGradient: "linear-gradient(115deg, #0b1938 0%, #1d4ed8 55%, #dc2626 100%)",
      headerText: "#ffffff",
      headerSubtext: "#dbeafe",
      tableHeaderBg: "#0b1938",
      tableHeaderText: "#f87171",
      accentColor: "#3b82f6",
      secondaryAccent: "#ef4444",
      borderColor: "rgba(59, 130, 246, 0.45)",
      badgeStyle: "bg-blue-500/20 text-blue-100 border-blue-400/40",
      posTopBg: "#ef4444",
      posTopText: "#ffffff",
      pointsBg: "rgba(59, 130, 246, 0.2)",
      pointsText: "#93c5fd",
      stripeColor: "rgba(59, 130, 246, 0.10)",
    };
  }

  // ── DEFAULT / OTHER LEAGUES ──────────────────────────────────────
  return {
    id: `default_${eraStyle}`,
    leagueDisplay: leagueName || "Domestic League",
    eraLabel:
      eraStyle === "vintage"
        ? `Heritage Era · ${year}`
        : eraStyle === "classic"
        ? `Classic Era · ${year}`
        : `Official Broadcast · ${year}`,
    eraStyle,
    tagline: "Official League Table & Standings",
    headerGradient:
      eraStyle === "vintage"
        ? "linear-gradient(115deg, #1f2937 0%, #374151 55%, #78350f 100%)"
        : "linear-gradient(115deg, #0f172a 0%, #1e3a5f 55%, #0f766e 100%)",
    headerText: "#ffffff",
    headerSubtext: "#cbd5e1",
    tableHeaderBg: "#0f172a",
    tableHeaderText: "#94a3b8",
    accentColor: eraStyle === "vintage" ? "#d4af37" : "#14b8a6",
    secondaryAccent: "#38bdf8",
    borderColor: eraStyle === "vintage" ? "rgba(212, 175, 55, 0.4)" : "rgba(20, 184, 166, 0.4)",
    badgeStyle:
      eraStyle === "vintage"
        ? "bg-amber-500/20 text-amber-200 border-amber-400/40"
        : "bg-teal-500/20 text-teal-200 border-teal-400/40",
    posTopBg: eraStyle === "vintage" ? "#d4af37" : "#14b8a6",
    posTopText: "#0f172a",
    pointsBg: "rgba(20, 184, 166, 0.18)",
    pointsText: "#5eead4",
    stripeColor: "rgba(20, 184, 166, 0.10)",
  };
}
