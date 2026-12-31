import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  Building2,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  FileCheck2,
  Shuffle,
  User,
} from "lucide-react";
import {
  AgencyBranding,
  AgencyBusinessStrategy,
  AgencyEmblemIcon,
  AgencyEmblemShape,
  AgentBackground,
  AgentCareerSave,
  AgentExperienceLevel,
  AgentNegotiationAbilities,
  AgentPrimarySpecialization,
  AgentWorldSettings,
} from "../../types/agentCareer";
import {
  AGENT_LANGUAGES,
  AGENT_MARKETS,
  AGENT_PRIMARY_SPECIALIZATIONS,
} from "../../engine/AgentCareerEngine";
import {
  AGENCY_BUSINESS_STRATEGIES,
  computeAgentStartingFinances,
  createReworkedNewAgencyCareer,
  NEW_AGENCY_EXPERIENCE_SPECS,
} from "../../engine/AgentReworkEngine";
import { AgencyEmblemBadge } from "./AgencyEmblemBadge";
import { SimulationLoadingOverlay } from "../shared/SimulationLoadingOverlay";

interface Props {
  onBack: () => void;
  onStartCareer: (save: AgentCareerSave) => void;
}

const STEPS = [
  { num: 1, label: "Agent Profile", icon: User },
  { num: 2, label: "New Agency", icon: Building2 },
  { num: 3, label: "Experience", icon: Award },
  { num: 4, label: "Starting Finances", icon: DollarSign },
  { num: 5, label: "Launch", icon: FileCheck2 },
] as const;

const NATIONALITIES = [
  "England",
  "Spain",
  "France",
  "Germany",
  "Italy",
  "Portugal",
  "Netherlands",
  "Brazil",
  "Argentina",
  "Belgium",
  "Morocco",
  "Nigeria",
  "Japan",
  "United States",
  "Scotland",
  "Croatia",
  "Turkey",
];

const HQ_CITIES_BY_COUNTRY: Record<string, string[]> = {
  England: ["London", "Manchester", "Birmingham", "Liverpool"],
  Spain: ["Madrid", "Barcelona", "Valencia", "Seville"],
  France: ["Paris", "Lyon", "Marseille", "Lille"],
  Germany: ["Munich", "Frankfurt", "Hamburg", "Dusseldorf"],
  Italy: ["Milan", "Rome", "Turin", "Florence"],
  Portugal: ["Lisbon", "Porto", "Braga"],
  Netherlands: ["Amsterdam", "Rotterdam", "Eindhoven"],
  Brazil: ["Sao Paulo", "Rio de Janeiro", "Belo Horizonte"],
  Argentina: ["Buenos Aires", "Rosario", "Cordoba"],
  Belgium: ["Brussels", "Antwerp"],
  Morocco: ["Casablanca", "Rabat"],
  Nigeria: ["Lagos", "Abuja"],
  Japan: ["Tokyo", "Osaka"],
  "United States": ["New York", "Miami", "Los Angeles"],
  Scotland: ["Glasgow", "Edinburgh"],
  Croatia: ["Zagreb", "Split"],
  Turkey: ["Istanbul", "Ankara"],
};

const BACKGROUNDS: Array<{ id: AgentBackground; label: string; desc: string; bonusText: string }> = [
  {
    id: "LAWYER_BUSINESS",
    label: "Sports Lawyer / Business",
    desc: "Trained in contract clauses, FIFA regulations, and club boardroom structures.",
    bonusText: "+8 Contract Law · +4 Persuasion",
  },
  {
    id: "FORMER_PLAYER",
    label: "Former Professional Player",
    desc: "Dressing-room credibility and immediate empathy with footballers' ambitions.",
    bonusText: "+8 Persuasion · +6 Network Reach",
  },
  {
    id: "SCOUT",
    label: "Former Talent Scout",
    desc: "Sharp eye for undervalued lower-division and youth players before rival agencies.",
    bonusText: "+10 Talent Eye · +4 Market Savvy",
  },
  {
    id: "UNKNOWN",
    label: "Self-Made Football Entrepreneur",
    desc: "Built from scratch with lean instincts and adaptable market opportunism.",
    bonusText: "+6 Market Savvy · +4 Persuasion",
  },
];

const EMBLEM_SHAPES: AgencyEmblemShape[] = ["SHIELD", "CREST", "HEXAGON", "DIAMOND", "CIRCLE"];
const EMBLEM_ICONS: AgencyEmblemIcon[] = ["CROWN", "STAR", "COMPASS", "SCALE", "BOLT", "GLOBE"];
const PRIMARY_COLORS = ["#1d4ed8", "#0f766e", "#b91c1c", "#1e293b", "#6d28d9", "#15803d", "#9a3412"];
const ACCENT_COLORS = ["#f59e0b", "#e2e8f0", "#38bdf8", "#34d399", "#fb7185", "#fde047"];

const EXPERIENCE_ORDER: AgentExperienceLevel[] = [
  "BEGINNER",
  "JUNIOR_AGENT",
  "EXPERIENCED_AGENT",
  "ESTABLISHED_AGENT",
  "ELITE_AGENT",
];

const SPECIALITIES_LIST: AgentPrimarySpecialization[] = [
  "YOUNG_PROSPECTS",
  "LOWER_LEAGUE",
  "DOMESTIC_TRANSFERS",
  "INTERNATIONAL_TRANSFERS",
  "ATTACKERS",
  "MIDFIELDERS",
  "DEFENDERS",
  "GOALKEEPERS",
  "ELITE_PLAYERS",
];

export const AgentCareerSetup: React.FC<Props> = ({ onBack, onStartCareer }) => {
  const [step, setStep] = useState<number>(1);
  const [isLaunching, setIsLaunching] = useState(false);

  // Step 1: Agent Profile
  const [name, setName] = useState("Daniel Reyes");
  const [age, setAge] = useState(31);
  const [nationality, setNationality] = useState("England");
  const [languages, setLanguages] = useState<string[]>(["English", "Spanish"]);
  const [background, setBackground] = useState<AgentBackground>("LAWYER_BUSINESS");
  const [preferredMarkets, setPreferredMarkets] = useState<string[]>(["Western Europe", "UK & Ireland"]);
  const [primarySpecialization, setPrimarySpecialization] = useState<AgentPrimarySpecialization>("YOUNG_PROSPECTS");

  // Step 2: New Agency Creation
  const [agencyName, setAgencyName] = useState("Vanguard Eleven Representation");
  const [agencyTagline, setAgencyTagline] = useState("Built on player trust, sharp contracts, and real career pathways.");
  const [hqCountry, setHqCountry] = useState("England");
  const [hqCity, setHqCity] = useState("London");
  const [emblemShape, setEmblemShape] = useState<AgencyEmblemShape>("SHIELD");
  const [emblemIcon, setEmblemIcon] = useState<AgencyEmblemIcon>("CROWN");
  const [primaryColor, setPrimaryColor] = useState("#1d4ed8");
  const [accentColor, setAccentColor] = useState("#f59e0b");
  const [businessStrategy, setBusinessStrategy] = useState<AgencyBusinessStrategy>("LOCAL_TALENT_PIPELINE");

  // Step 3: Experience Level & Negotiation Abilities
  const [experienceLevel, setExperienceLevel] = useState<AgentExperienceLevel>("BEGINNER");
  const [abilityFocus, setAbilityFocus] = useState<"BALANCED" | "PERSUASION" | "LEGAL" | "SCOUTING" | "NETWORK">(
    "BALANCED",
  );

  // Step 4: Realism settings
  const [financialRealism, setFinancialRealism] = useState<AgentWorldSettings["financialRealism"]>("NORMAL");

  const expSpec = NEW_AGENCY_EXPERIENCE_SPECS[experienceLevel];

  const computedAbilities: AgentNegotiationAbilities = useMemo(() => {
    const base = expSpec.baseAbilityFloor;
    const raw: AgentNegotiationAbilities = {
      persuasion: base + (abilityFocus === "PERSUASION" ? 16 : 8),
      contractLaw: base + (abilityFocus === "LEGAL" ? 16 : 8),
      talentEye: base + (abilityFocus === "SCOUTING" ? 16 : 8),
      networkReach: base + (abilityFocus === "NETWORK" ? 16 : 8),
      marketSavvy: base + (abilityFocus === "BALANCED" ? 10 : 6),
    };
    if (background === "LAWYER_BUSINESS") {
      raw.contractLaw += 8;
      raw.persuasion += 4;
    } else if (background === "FORMER_PLAYER") {
      raw.persuasion += 8;
      raw.networkReach += 6;
    } else if (background === "SCOUT") {
      raw.talentEye += 10;
      raw.marketSavvy += 4;
    } else {
      raw.marketSavvy += 6;
      raw.persuasion += 4;
    }
    return {
      persuasion: Math.min(94, raw.persuasion),
      contractLaw: Math.min(94, raw.contractLaw),
      talentEye: Math.min(94, raw.talentEye),
      networkReach: Math.min(94, raw.networkReach),
      marketSavvy: Math.min(94, raw.marketSavvy),
    };
  }, [expSpec.baseAbilityFloor, abilityFocus, background]);

  const financePreview = useMemo(
    () => computeAgentStartingFinances(experienceLevel, businessStrategy, financialRealism),
    [experienceLevel, businessStrategy, financialRealism],
  );

  const branding: AgencyBranding = {
    emblemShape,
    emblemIcon,
    primaryColor,
    accentColor,
    headquartersCountry: hqCountry,
    headquartersCity: hqCity,
    businessStrategy,
  };

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang)
        ? prev.length > 1
          ? prev.filter((x) => x !== lang)
          : prev
        : prev.length < 4
          ? [...prev, lang]
          : prev,
    );
  };

  const toggleMarket = (m: string) => {
    setPreferredMarkets((prev) =>
      prev.includes(m)
        ? prev.length > 1
          ? prev.filter((x) => x !== m)
          : prev
        : prev.length < 3
          ? [...prev, m]
          : prev,
    );
  };

  const randomizeIdentity = () => {
    const firsts = ["Marco", "Elena", "Julian", "Tomas", "Nadia", "Liam", "Karim", "Sofia"];
    const lasts = ["Vidal", "Mercer", "Costa", "Moretti", "Keller", "Okafor", "Reyes", "Lindholm"];
    const agencies = ["Northstar Football", "Meridian Sports", "Solis Representation", "Harbor Football Group", "Atlas Player Advisory"];
    setName(`${firsts[Math.floor(Math.random() * firsts.length)]} ${lasts[Math.floor(Math.random() * lasts.length)]}`);
    setAgencyName(agencies[Math.floor(Math.random() * agencies.length)]);
  };

  const handleLaunch = () => {
    setIsLaunching(true);
    window.setTimeout(() => {
      const save = createReworkedNewAgencyCareer(
        2026,
        {
          name: name.trim() || "Daniel Reyes",
          age,
          nationality,
          languages,
          background,
          preferredMarkets,
          primarySpecialization,
          preferredPlayerSpecialities: [AGENT_PRIMARY_SPECIALIZATIONS[primarySpecialization].label],
          experienceLevel,
          agencyName: agencyName.trim() || "Vanguard Eleven Representation",
          agencyTagline: agencyTagline.trim(),
        },
        branding,
        computedAbilities,
        {
          financialRealism,
          worldSize: "STANDARD",
          playerGeneration: "REAL_AND_GEN",
          careerRealism: "REALISTIC",
        },
      );
      setIsLaunching(false);
      onStartCareer(save);
    }, 90);
  };

  const monthlyBurn =
    financePreview.monthlyOfficeExpenses +
    financePreview.monthlyOperatingCosts +
    financePreview.monthlyMarketingCosts;
  const liquidAfterReg = Math.max(4000, financePreview.initialCapital - financePreview.registrationFeePaid);

  return (
    <div className="min-h-screen w-full bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col">
      <SimulationLoadingOverlay
        visible={isLaunching}
        mode="agent"
        accent="amber"
        title={`Registering ${agencyName}`}
        subtitle="Initializing Football Legacy clubs, players, lower divisions & opening transfer desks"
        steps={[
          "Registering agency license & founding capital ledger",
          "Loading real players across domestic & lower divisions",
          "Preparing Day 1 briefing, contacts & club recruitment requests",
        ]}
      />

      {/* Top Header */}
      <header className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="p-2 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)] font-bold">
                Football Legacy · Agent Career
              </div>
              <h1 className="text-lg font-bold">Establish Your Football Agency</h1>
            </div>
          </div>
          <button
            type="button"
            onClick={randomizeIdentity}
            className="px-3 py-1.5 text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Randomize
          </button>
        </div>
      </header>

      {/* Stepper */}
      <div className="border-b border-[var(--border-color)] bg-[var(--bg-primary)] px-6 py-3">
        <div className="max-w-5xl mx-auto grid grid-cols-5 gap-2">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`px-3 py-2 text-xs border flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                    : done
                      ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "border-[var(--border-color)] text-[var(--text-secondary)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline truncate">
                  {s.num}. {s.label}
                </span>
                <span className="sm:hidden font-mono">{s.num}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 px-6 py-6">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* STEP 1: AGENT PROFILE */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold">Step 1 — Agent Profile & Professional Background</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Define your personal background, languages, preferred football markets, and client specialities.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="space-y-1.5 text-xs">
                  <span className="font-semibold text-[var(--text-secondary)]">Full Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="font-semibold text-[var(--text-secondary)]">Age ({age})</span>
                  <input
                    type="number"
                    min={22}
                    max={65}
                    value={age}
                    onChange={(e) => setAge(Math.max(22, Math.min(65, Number(e.target.value) || 30)))}
                    className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 font-mono"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="font-semibold text-[var(--text-secondary)]">Nationality</span>
                  <select
                    value={nationality}
                    onChange={(e) => {
                      setNationality(e.target.value);
                      setHqCountry(e.target.value);
                      setHqCity((HQ_CITIES_BY_COUNTRY[e.target.value] || ["Capital City"])[0]);
                    }}
                    className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                  >
                    {NATIONALITIES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">Professional Background</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {BACKGROUNDS.map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setBackground(bg.id)}
                      className={`p-3.5 text-left border transition-colors cursor-pointer ${
                        background === bg.id
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                          : "border-[var(--border-color)] hover:border-[var(--accent-primary)]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold">{bg.label}</span>
                        <span className="text-[11px] font-mono text-[var(--accent-primary)]">{bg.bonusText}</span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-1">{bg.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">
                    Languages Spoken (up to 4)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {AGENT_LANGUAGES.slice(0, 12).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => toggleLanguage(lang)}
                        className={`px-2.5 py-1 text-xs border cursor-pointer ${
                          languages.includes(lang)
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-semibold"
                            : "border-[var(--border-color)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">
                    Preferred Football Markets (up to 3)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {AGENT_MARKETS.map((mkt) => (
                      <button
                        key={mkt}
                        type="button"
                        onClick={() => toggleMarket(mkt)}
                        className={`px-2.5 py-1 text-xs border cursor-pointer ${
                          preferredMarkets.includes(mkt)
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-semibold"
                            : "border-[var(--border-color)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {mkt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">Primary Player Speciality</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SPECIALITIES_LIST.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setPrimarySpecialization(sp)}
                      className={`px-3 py-2 text-left text-xs border cursor-pointer ${
                        primarySpecialization === sp
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 font-bold text-[var(--accent-primary)]"
                          : "border-[var(--border-color)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {AGENT_PRIMARY_SPECIALIZATIONS[sp].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: NEW AGENCY CREATION */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold">Step 2 — Establish Your New Agency</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Every Agent Career starts by founding a brand-new football agency from the ground up.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <label className="space-y-1.5 sm:col-span-2">
                      <span className="font-semibold text-[var(--text-secondary)]">Agency Name</span>
                      <input
                        type="text"
                        value={agencyName}
                        onChange={(e) => setAgencyName(e.target.value)}
                        className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-sm font-semibold"
                      />
                    </label>
                    <label className="space-y-1.5">
                      <span className="font-semibold text-[var(--text-secondary)]">Headquarters Country</span>
                      <select
                        value={hqCountry}
                        onChange={(e) => {
                          setHqCountry(e.target.value);
                          setHqCity((HQ_CITIES_BY_COUNTRY[e.target.value] || ["Capital City"])[0]);
                        }}
                        className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                      >
                        {NATIONALITIES.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1.5">
                      <span className="font-semibold text-[var(--text-secondary)]">Headquarters City</span>
                      <select
                        value={hqCity}
                        onChange={(e) => setHqCity(e.target.value)}
                        className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                      >
                        {(HQ_CITIES_BY_COUNTRY[hqCountry] || ["Capital City"]).map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1.5 sm:col-span-2">
                      <span className="font-semibold text-[var(--text-secondary)]">Agency Motto / Positioning</span>
                      <input
                        type="text"
                        value={agencyTagline}
                        onChange={(e) => setAgencyTagline(e.target.value)}
                        className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                      />
                    </label>
                  </div>

                  {/* Crest / Logo Customization */}
                  <div className="p-4 border border-[var(--border-color)] space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Agency Emblem & Branding
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1.5">
                        <div className="text-[11px] text-[var(--text-secondary)]">Crest Shape</div>
                        <div className="flex flex-wrap gap-1.5">
                          {EMBLEM_SHAPES.map((sh) => (
                            <button
                              key={sh}
                              type="button"
                              onClick={() => setEmblemShape(sh)}
                              className={`px-2 py-1 text-[11px] border cursor-pointer ${
                                emblemShape === sh
                                  ? "border-[var(--accent-primary)] text-[var(--accent-primary)] font-bold"
                                  : "border-[var(--border-color)] text-[var(--text-secondary)]"
                              }`}
                            >
                              {sh}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-[11px] text-[var(--text-secondary)]">Center Emblem</div>
                        <div className="flex flex-wrap gap-1.5">
                          {EMBLEM_ICONS.map((ic) => (
                            <button
                              key={ic}
                              type="button"
                              onClick={() => setEmblemIcon(ic)}
                              className={`px-2 py-1 text-[11px] border cursor-pointer ${
                                emblemIcon === ic
                                  ? "border-[var(--accent-primary)] text-[var(--accent-primary)] font-bold"
                                  : "border-[var(--border-color)] text-[var(--text-secondary)]"
                              }`}
                            >
                              {ic}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-[11px] text-[var(--text-secondary)]">Primary Color</div>
                        <div className="flex items-center gap-2">
                          {PRIMARY_COLORS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setPrimaryColor(c)}
                              className={`w-6 h-6 border-2 cursor-pointer ${
                                primaryColor === c ? "border-[var(--text-primary)] scale-110" : "border-transparent"
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-[11px] text-[var(--text-secondary)]">Accent Trim</div>
                        <div className="flex items-center gap-2">
                          {ACCENT_COLORS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setAccentColor(c)}
                              className={`w-6 h-6 border-2 cursor-pointer ${
                                accentColor === c ? "border-[var(--text-primary)] scale-110" : "border-transparent"
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Brand Card */}
                <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/50 flex flex-col items-center justify-center text-center gap-3">
                  <AgencyEmblemBadge branding={branding} agencyName={agencyName} size={84} />
                  <div>
                    <div className="text-base font-bold">{agencyName || "New Football Agency"}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {hqCity}, {hqCountry} · Est. 2026
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] italic max-w-xs">{agencyTagline}</p>
                  <div className="text-[11px] font-mono text-[var(--accent-primary)]">
                    Startup Agency · 0 Clients · Modest Desk
                  </div>
                </div>
              </div>

              {/* Initial Business Strategy */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">Initial Business Strategy</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(Object.keys(AGENCY_BUSINESS_STRATEGIES) as AgencyBusinessStrategy[]).map((stratKey) => {
                    const st = AGENCY_BUSINESS_STRATEGIES[stratKey];
                    return (
                      <button
                        key={stratKey}
                        type="button"
                        onClick={() => setBusinessStrategy(stratKey)}
                        className={`p-3.5 text-left border transition-colors cursor-pointer ${
                          businessStrategy === stratKey
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                            : "border-[var(--border-color)] hover:border-[var(--accent-primary)]/50"
                        }`}
                      >
                        <div className="text-xs font-bold">{st.label}</div>
                        <p className="text-[11px] text-[var(--text-secondary)] mt-1">{st.shortDesc}</p>
                        <div className="text-[10px] font-mono text-[var(--accent-primary)] mt-2">{st.financialNote}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: STARTING EXPERIENCE & NEGOTIATION ABILITIES */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold">Step 3 — Starting Experience & Negotiation Profile</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Experience determines your starting finances, reputation, and industry contacts — even an Elite agent still launches a brand-new agency with zero clients.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {EXPERIENCE_ORDER.map((lvl) => {
                  const sp = NEW_AGENCY_EXPERIENCE_SPECS[lvl];
                  const active = experienceLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setExperienceLevel(lvl)}
                      className={`p-4 text-left border transition-colors cursor-pointer ${
                        active
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                          : "border-[var(--border-color)] hover:border-[var(--accent-primary)]/50"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-bold">{sp.label}</div>
                        <div className="text-xs font-mono text-[var(--accent-primary)] tabular-nums">
                          Capital €{sp.initialCapital.toLocaleString()} · {sp.startingReputation} REP · {sp.networkContactsCount} Contacts · 0 Clients
                        </div>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">{sp.subtitle}</p>
                      <div className="text-[11px] text-[var(--text-secondary)] mt-1.5">
                        Club Access: <strong className="text-[var(--text-primary)]">{sp.startingClubAccess}</strong>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold uppercase tracking-wider">Negotiation Ability Emphasis</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["BALANCED", "PERSUASION", "LEGAL", "SCOUTING", "NETWORK"] as const).map((focus) => (
                      <button
                        key={focus}
                        type="button"
                        onClick={() => setAbilityFocus(focus)}
                        className={`px-2.5 py-1 text-[11px] border cursor-pointer ${
                          abilityFocus === focus
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                            : "border-[var(--border-color)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {focus}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono tabular-nums">
                  {[
                    ["Persuasion", computedAbilities.persuasion],
                    ["Contract Law", computedAbilities.contractLaw],
                    ["Talent Eye", computedAbilities.talentEye],
                    ["Network Reach", computedAbilities.networkReach],
                    ["Market Savvy", computedAbilities.marketSavvy],
                  ].map(([label, val]) => (
                    <div key={label as string} className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                      <div className="text-[10px] text-[var(--text-secondary)] uppercase">{label}</div>
                      <div className="text-base font-bold text-[var(--accent-primary)]">{val}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: STARTING FINANCES */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold">Step 4 — Realistic Starting Finances & Operating Ledger</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Your agency has finite capital and recurring monthly overhead. Revenue comes strictly from commissions earned on real contracts and transfers.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-[var(--text-secondary)] font-semibold">Financial Realism:</span>
                {(["STRICT", "NORMAL", "RELAXED"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setFinancialRealism(mode)}
                    className={`px-3 py-1.5 border cursor-pointer ${
                      financialRealism === mode
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                        : "border-[var(--border-color)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono tabular-nums">
                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 space-y-2.5 text-xs">
                  <div className="font-sans text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Founding Capital & Reserves
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Initial Founding Capital</span>
                    <span className="font-bold">€{financePreview.initialCapital.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">FIFA & FA Registration Fee (Paid Day 1)</span>
                    <span className="text-rose-500">-€{financePreview.registrationFeePaid.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[var(--border-color)] text-sm">
                    <span className="font-bold">Liquid Operating Cash</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      €{liquidAfterReg.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-[var(--text-secondary)]">
                    <span>Ring-Fenced Emergency Reserve</span>
                    <span>€{financePreview.emergencyReserve.toLocaleString()}</span>
                  </div>
                </div>

                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 space-y-2.5 text-xs">
                  <div className="font-sans text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Recurring Monthly Overhead
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Office Lease ({hqCity})</span>
                    <span>€{financePreview.monthlyOfficeExpenses.toLocaleString()}/mo</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Operating & Travel Costs</span>
                    <span>€{financePreview.monthlyOperatingCosts.toLocaleString()}/mo</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Marketing & Networking</span>
                    <span>€{financePreview.monthlyMarketingCosts.toLocaleString()}/mo</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Employee Salaries (0 Staff at Launch)</span>
                    <span>€0/mo</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[var(--border-color)] text-sm">
                    <span className="font-bold">Total Monthly Burn</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      €{monthlyBurn.toLocaleString()}/mo
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    Estimated Runway without Deals: ~{Math.max(1, Math.floor(liquidAfterReg / Math.max(1, monthlyBurn)))} months
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: LAUNCH SUMMARY */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold">Step 5 — Ready to Open {agencyName}</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Confirm your new agency charter. Day 1 begins with your Agency Briefing, initial contacts, and first client acquisition opportunities.
                </p>
              </div>

              <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 flex flex-wrap items-center gap-5">
                <AgencyEmblemBadge branding={branding} agencyName={agencyName} size={72} />
                <div className="space-y-1">
                  <div className="text-lg font-bold">{agencyName}</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Founder: <strong className="text-[var(--text-primary)]">{name}</strong> ({age}y, {nationality}) ·{" "}
                    {expSpec.label} Experience · {expSpec.startingReputation} REP
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    HQ: {hqCity}, {hqCountry} · Strategy: {AGENCY_BUSINESS_STRATEGIES[businessStrategy].label} · Speciality:{" "}
                    {AGENT_PRIMARY_SPECIALIZATIONS[primarySpecialization].label}
                  </div>
                  <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                    Liquid Cash: €{liquidAfterReg.toLocaleString()} · Burn: €{monthlyBurn.toLocaleString()}/mo · Starting Roster: 0 Clients (Startup Agency)
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-4 border-t border-[var(--border-color)] flex items-center justify-between">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep(step - 1) : onBack())}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] hover:border-[var(--accent-primary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              {step > 1 ? "Previous" : "Cancel"}
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-5 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                Next Step
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLaunch}
                className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-2 cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4" />
                Register & Launch Agency
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
