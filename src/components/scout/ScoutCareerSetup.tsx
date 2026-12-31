import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Home,
  Lock,
  Play,
  Search,
  Shuffle,
  User,
} from "lucide-react";
import type {
  ScoutBackground,
  ScoutCareerSave,
  ScoutRegionFocus,
  ScoutSpecialization,
  ScoutStartingExperience,
} from "../../types/scoutCareer";
import {
  computeClubRecruitmentProfiles,
  createInitialScoutCareer,
  PRIMARY_SPECIALIZATIONS,
  REGION_META,
  SCOUT_RANK_META,
  SPECIALIZATION_META,
} from "../../engine/ScoutCareerEngine";
import { buildScoutWorldPlayers } from "../../engine/ScoutWorldGenerator";
import {
  browseDatabaseClubsForScout,
  ClubBrowserEntry,
  ClubBrowserFilters,
  hydrateScoutReworkState,
} from "../../engine/ScoutReworkEngine";
import { ClubLogo } from "../ClubLogo";
import { SimulationLoadingOverlay } from "../shared/SimulationLoadingOverlay";
import { playSound } from "../../utils/audio";

interface Props {
  onBack: () => void;
  onExitToMainMenu?: () => void;
  onStartCareer: (save: ScoutCareerSave) => void;
}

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
  "Scotland",
  "Croatia",
  "Morocco",
  "Nigeria",
  "Japan",
  "United States",
];

const LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "German",
  "Italian",
  "Portuguese",
  "Dutch",
  "Arabic",
  "Japanese",
  "Croatian",
];

const QUALIFICATIONS = [
  "FA Level 2 Talent Identification",
  "PFSA Level 3 Opposition & Player Scouting",
  "UEFA Pro Coaching & Recruitment Diploma",
  "Sports Data & Tactical Video Analytics Cert.",
  "Former Professional Playing Career",
  "Self-Taught Grassroots Match Observer",
];

const EXPERIENCE_LEVELS: Array<{
  id: ScoutStartingExperience;
  label: string;
  bg: ScoutBackground;
  rep: number;
  desc: string;
  clubAccess: string;
}> = [
  {
    id: "BEGINNER",
    label: "Beginner",
    bg: "BEGINNER",
    rep: 12,
    desc: "Entry-level scout breaking into football from grassroots & lower divisions.",
    clubAccess: "Lower-division, semi-pro & Tier 3+ clubs",
  },
  {
    id: "JUNIOR",
    label: "Junior",
    bg: "FOOTBALL_ANALYST",
    rep: 24,
    desc: "Early-career scout with video/tactical training and regional contacts.",
    clubAccess: "Tier 2 & Tier 3 clubs",
  },
  {
    id: "EXPERIENCED",
    label: "Experienced",
    bg: "EXPERIENCED_SCOUT",
    rep: 42,
    desc: "Proven regional evaluator respected by domestic sporting directors.",
    clubAccess: "Tier 2 & mid-table Tier 1 clubs",
  },
  {
    id: "SENIOR",
    label: "Senior",
    bg: "EXPERIENCED_SCOUT",
    rep: 62,
    desc: "Veteran senior scout capable of leading regional desks and major dossiers.",
    clubAccess: "Top-division clubs & European contenders",
  },
  {
    id: "CHIEF_SCOUT",
    label: "Chief / Elite",
    bg: "FORMER_FOOTBALLER",
    rep: 80,
    desc: "Renowned international talent spotter trusted by elite club boards.",
    clubAccess: "Major clubs & Head of Recruitment vacancies (where open)",
  },
];

export const ScoutCareerSetup: React.FC<Props> = ({
  onBack,
  onExitToMainMenu,
  onStartCareer,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isLaunching, setIsLaunching] = useState(false);

  // Step 1: Scout Profile
  const [scoutName, setScoutName] = useState("Callum Bennett");
  const [age, setAge] = useState(29);
  const [nationality, setNationality] = useState("England");
  const [languages, setLanguages] = useState<string[]>(["English", "Spanish"]);
  const [qualifications, setQualifications] = useState(QUALIFICATIONS[0]);
  const [experience, setExperience] = useState<ScoutStartingExperience>("BEGINNER");
  const [preferredRegions, setPreferredRegions] = useState<ScoutRegionFocus[]>(["EUROPE"]);
  const [specializations, setSpecializations] = useState<ScoutSpecialization[]>(["YOUTH_WONDERKIDS", "LOWER_LEAGUE_SCOUTING"]);

  // Step 2: Two Starting Paths
  const [startPath, setStartPath] = useState<"UNEMPLOYED" | "CHOOSE_CLUB">("UNEMPLOYED");
  const [selectedClubEntry, setSelectedClubEntry] = useState<ClubBrowserEntry | null>(null);

  // Path B Browser Filters
  const [clubSearch, setClubSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("ALL");
  const [leagueFilter, setLeagueFilter] = useState("ALL");
  const [divisionFilter, setDivisionFilter] = useState<ClubBrowserFilters["division"]>("ALL");
  const [repFilter, setRepFilter] = useState<ClubBrowserFilters["reputationBand"]>("ALL");
  const [finFilter, setFinFilter] = useState<ClubBrowserFilters["financialStrength"]>("ALL");
  const [deptFilter, setDeptFilter] = useState<ClubBrowserFilters["deptSize"]>("ALL");
  const [availFilter, setAvailFilter] = useState<ClubBrowserFilters["availability"]>("ALL");

  // Compute full database clubs once for authentic Path B browsing across ALL leagues & lower divisions
  const allClubProfiles = useMemo(() => {
    const previewPlayers = buildScoutWorldPlayers(2026, "REAL_WORLD_PLUS_REGENS", "preview_browser_2026");
    return computeClubRecruitmentProfiles(previewPlayers);
  }, []);

  const allCountries = useMemo(
    () => Array.from(new Set(Object.values(allClubProfiles).map((c) => c.country))).sort(),
    [allClubProfiles],
  );
  const allLeagues = useMemo(
    () =>
      Array.from(
        new Set(
          Object.values(allClubProfiles)
            .filter((c) => countryFilter === "ALL" || c.country === countryFilter)
            .map((c) => c.league),
        ),
      ).sort(),
    [allClubProfiles, countryFilter],
  );

  const expMeta = EXPERIENCE_LEVELS.find((e) => e.id === experience) || EXPERIENCE_LEVELS[0];

  const browsedClubs = useMemo(
    () =>
      browseDatabaseClubsForScout(
        allClubProfiles,
        {
          search: clubSearch,
          country: countryFilter,
          league: leagueFilter,
          division: divisionFilter,
          reputationBand: repFilter,
          financialStrength: finFilter,
          deptSize: deptFilter,
          availability: availFilter,
        },
        experience,
        expMeta.rep,
      ),
    [
      allClubProfiles,
      clubSearch,
      countryFilter,
      leagueFilter,
      divisionFilter,
      repFilter,
      finFilter,
      deptFilter,
      availFilter,
      experience,
      expMeta.rep,
    ],
  );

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

  const toggleRegion = (reg: ScoutRegionFocus) => {
    setPreferredRegions((prev) =>
      prev.includes(reg)
        ? prev.length > 1
          ? prev.filter((x) => x !== reg)
          : prev
        : prev.length < 3
          ? [...prev, reg]
          : prev,
    );
  };

  const toggleSpec = (sp: ScoutSpecialization) => {
    setSpecializations((prev) =>
      prev.includes(sp)
        ? prev.length > 1
          ? prev.filter((x) => x !== sp)
          : prev
        : prev.length < 3
          ? [...prev, sp]
          : prev,
    );
  };

  const randomizeScout = () => {
    const f = ["Liam", "Mateo", "Hannah", "Lucas", "Youssef", "Claire", "Kieran", "Tomas"];
    const l = ["Bennett", "Moreno", "Keller", "Reyes", "Okafor", "Sato", "Novak", "Lindholm"];
    setScoutName(`${f[Math.floor(Math.random() * f.length)]} ${l[Math.floor(Math.random() * l.length)]}`);
  };

  const handleLaunch = () => {
    playSound("click");
    setIsLaunching(true);
    window.setTimeout(() => {
      const targetOrigin =
        startPath === "CHOOSE_CLUB" && selectedClubEntry
          ? selectedClubEntry.availability === "NO_VACANCY"
            ? ("SPECULATIVE_INQUIRY" as const)
            : ("VACANCY" as const)
          : undefined;

      // Path B never auto-hires on Day 1 — scout enters unemployed with their chosen club pinned to apply / contact / interview
      const rawSave = createInitialScoutCareer({
        scoutName: scoutName.trim() || "Callum Bennett",
        age,
        nationality,
        languages,
        qualifications,
        background: expMeta.bg,
        startingExperience: experience,
        preferredRegions,
        specializations,
        employmentMode: "UNEMPLOYED",
        startingClubName:
          startPath === "CHOOSE_CLUB" && selectedClubEntry
            ? selectedClubEntry.club.clubName
            : undefined,
        targetClubOrigin: targetOrigin,
        startYear: 2026,
        playerPoolMode: "REAL_WORLD_PLUS_REGENS",
      });

      // Ensure profile stores languages & qualifications and hydrate rework onboarding / job offers
      rawSave.profile.languages = languages;
      rawSave.profile.qualifications = qualifications;
      rawSave.profile.startingExperience = experience;
      rawSave.profile.reputation = expMeta.rep;

      const hydrated = hydrateScoutReworkState(rawSave);

      setIsLaunching(false);
      onStartCareer(hydrated);
    }, 90);
  };

  return (
    <div className="min-h-screen w-full bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col">
      <SimulationLoadingOverlay
        visible={isLaunching}
        mode="scout"
        accent="emerald"
        title={`Starting Scout Career — ${scoutName}`}
        subtitle="Synchronizing Football Legacy clubs, lower divisions, league schedules & scouting fog-of-war"
        steps={[
          "Loading global club squads, budgets & tactical formations",
          "Building 68-division real-world fixture schedules",
          startPath === "CHOOSE_CLUB" && selectedClubEntry
            ? `Preparing application & recruitment dossier for ${selectedClubEntry.club.clubName}`
            : "Populating realistic club scouting job market & interview invitations",
        ]}
      />

      {/* Header */}
      <header className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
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
                Football Legacy · Scout Career
              </div>
              <h1 className="text-lg font-bold">Create Professional Football Scout</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={randomizeScout}
              className="px-3 py-1.5 text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Randomize
            </button>
            {onExitToMainMenu && (
              <button
                type="button"
                onClick={onExitToMainMenu}
                className="px-3 py-1.5 text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                Main Menu
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Stepper */}
      <div className="border-b border-[var(--border-color)] bg-[var(--bg-primary)] px-6 py-3">
        <div className="max-w-6xl mx-auto grid grid-cols-3 gap-2 text-xs">
          {[
            { num: 1 as const, label: "1. Scout Profile & Credentials", icon: User },
            { num: 2 as const, label: "2. Starting Path (Unemployed or Choose Club)", icon: Building2 },
            { num: 3 as const, label: "3. Career Launch Summary", icon: Play },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`px-3 py-2 border flex items-center justify-center gap-2 cursor-pointer ${
                  step === s.num
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                    : step > s.num
                      ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "border-[var(--border-color)] text-[var(--text-secondary)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 px-6 py-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* STEP 1: SCOUT PROFILE */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold">Step 1 — Scout Profile, Languages & Qualifications</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  You are a professional football scout — not a manager or agent. Your value lies in live match observation, tactical compatibility, and honest recruitment verdicts.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                <label className="space-y-1.5 md:col-span-2">
                  <span className="font-semibold text-[var(--text-secondary)]">Scout Full Name</span>
                  <input
                    type="text"
                    value={scoutName}
                    onChange={(e) => setScoutName(e.target.value)}
                    className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="font-semibold text-[var(--text-secondary)]">Age</span>
                  <input
                    type="number"
                    min={21}
                    max={65}
                    value={age}
                    onChange={(e) => setAge(Math.max(21, Math.min(65, Number(e.target.value) || 28)))}
                    className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 font-mono"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="font-semibold text-[var(--text-secondary)]">Nationality</span>
                  <select
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1.5">
                  <span className="font-semibold text-[var(--text-secondary)]">Qualifications & Football Background</span>
                  <select
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                  >
                    {QUALIFICATIONS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="space-y-1.5">
                  <span className="font-semibold text-[var(--text-secondary)] block">Languages Spoken (up to 4)</span>
                  <div className="flex flex-wrap gap-1.5">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => toggleLanguage(lang)}
                        className={`px-2.5 py-1 border cursor-pointer ${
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
              </div>

              {/* Experience Level */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">
                  Experience Level (Determines Realistic Club Opportunities)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
                  {EXPERIENCE_LEVELS.map((lv) => (
                    <button
                      key={lv.id}
                      type="button"
                      onClick={() => {
                        setExperience(lv.id);
                        setSelectedClubEntry(null);
                      }}
                      className={`p-3 text-left border cursor-pointer space-y-1 ${
                        experience === lv.id
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                          : "border-[var(--border-color)] hover:border-[var(--accent-primary)]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">{lv.label}</span>
                        <span className="text-[10px] font-mono text-[var(--accent-primary)]">{lv.rep} REP</span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)]">{lv.desc}</p>
                      <div className="text-[10px] font-mono text-[var(--text-primary)] pt-1">{lv.clubAccess}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Regions & Specialities */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                <div className="space-y-2">
                  <div className="font-semibold text-[var(--text-secondary)]">Preferred Regions (up to 3)</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(REGION_META) as ScoutRegionFocus[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => toggleRegion(r)}
                        className={`px-2.5 py-1.5 border cursor-pointer ${
                          preferredRegions.includes(r)
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-semibold"
                            : "border-[var(--border-color)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {REGION_META[r].label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="font-semibold text-[var(--text-secondary)]">Player Specialities (up to 3)</div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRIMARY_SPECIALIZATIONS.map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => toggleSpec(sp)}
                        className={`px-2.5 py-1.5 border cursor-pointer ${
                          specializations.includes(sp)
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-semibold"
                            : "border-[var(--border-color)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {SPECIALIZATION_META[sp].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: TWO STARTING PATHS */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-bold">Step 2 — Choose Your Starting Career Path</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Enter the open scouting job market unemployed or browse every club in the Football Legacy database (including lower divisions).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setStartPath("UNEMPLOYED")}
                  className={`p-4 text-left border transition-colors cursor-pointer space-y-1.5 ${
                    startPath === "UNEMPLOYED"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                      : "border-[var(--border-color)] hover:border-[var(--accent-primary)]/50"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Briefcase className="w-4 h-4 text-[var(--accent-primary)]" />
                    Path A — Start Unemployed (Job Market)
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Receive realistic club offers &amp; interview invitations matched to your {expMeta.label} experience ({expMeta.clubAccess}). Ask questions, interview, negotiate terms, or apply to vacancies.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setStartPath("CHOOSE_CLUB")}
                  className={`p-4 text-left border transition-colors cursor-pointer space-y-1.5 ${
                    startPath === "CHOOSE_CLUB"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                      : "border-[var(--border-color)] hover:border-[var(--accent-primary)]/50"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Building2 className="w-4 h-4 text-[var(--accent-primary)]" />
                    Path B — Browse &amp; Choose a Club ({Object.keys(allClubProfiles).length} Database Clubs)
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Explore clubs across all divisions &amp; lower leagues with 8 recruitment filters. See clearly which clubs offer direct hire, require interview, or require more experience.
                  </p>
                </button>
              </div>

              {startPath === "CHOOSE_CLUB" && (
                <div className="border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-3 p-4">
                  {/* Multi-filter grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                      <input
                        type="text"
                        value={clubSearch}
                        onChange={(e) => setClubSearch(e.target.value)}
                        placeholder="Search club, league..."
                        className="w-full pl-8 pr-3 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                      />
                    </div>
                    <select
                      value={countryFilter}
                      onChange={(e) => {
                        setCountryFilter(e.target.value);
                        setLeagueFilter("ALL");
                      }}
                      className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                    >
                      <option value="ALL">All Countries ({allCountries.length})</option>
                      {allCountries.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={leagueFilter}
                      onChange={(e) => setLeagueFilter(e.target.value)}
                      className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                    >
                      <option value="ALL">All Leagues ({allLeagues.length})</option>
                      {allLeagues.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                    <select
                      value={divisionFilter}
                      onChange={(e) => setDivisionFilter(e.target.value as any)}
                      className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                    >
                      <option value="ALL">All Divisions</option>
                      <option value="1">Tier 1 (Top Flight)</option>
                      <option value="2">Tier 2</option>
                      <option value="3">Tier 3</option>
                      <option value="4+">Tier 4+ (Lower/Regional)</option>
                    </select>
                    <select
                      value={repFilter}
                      onChange={(e) => setRepFilter(e.target.value as any)}
                      className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                    >
                      <option value="ALL">All Reputations</option>
                      <option value="LOCAL">Local (&lt;55)</option>
                      <option value="REGIONAL">Regional (55–67)</option>
                      <option value="NATIONAL">National (68–79)</option>
                      <option value="ELITE">Elite (80+)</option>
                    </select>
                    <select
                      value={finFilter}
                      onChange={(e) => setFinFilter(e.target.value as any)}
                      className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                    >
                      <option value="ALL">All Financial Tiers</option>
                      <option value="TIGHT">Tight Budget</option>
                      <option value="STABLE">Stable</option>
                      <option value="STRONG">Strong</option>
                      <option value="ELITE">Elite Financial Power</option>
                    </select>
                    <select
                      value={deptFilter}
                      onChange={(e) => setDeptFilter(e.target.value as any)}
                      className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                    >
                      <option value="ALL">All Scouting Dept Sizes</option>
                      <option value="MINIMAL">Minimal (Chairman + Mgr)</option>
                      <option value="MODEST">Modest Domestic Unit</option>
                      <option value="ESTABLISHED">Established Department</option>
                      <option value="EXTENSIVE">Extensive Global Dept</option>
                    </select>
                    <select
                      value={availFilter}
                      onChange={(e) => setAvailFilter(e.target.value as any)}
                      className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                    >
                      <option value="ALL">All Availability States</option>
                      <option value="DIRECT_HIRE">Direct Hire Open</option>
                      <option value="APPLY_AND_INTERVIEW">Apply &amp; Interview</option>
                      <option value="EXPERIENCE_REQUIRED">Needs More Experience</option>
                    </select>
                  </div>

                  <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                    Showing {Math.min(60, browsedClubs.length)} of {browsedClubs.length} matching clubs
                    {selectedClubEntry ? ` · Selected: ${selectedClubEntry.club.clubName}` : ""}
                  </div>

                  <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)] max-h-[340px] overflow-y-auto">
                    {browsedClubs.slice(0, 60).map((entry) => {
                      const isSelected = selectedClubEntry?.club.clubName === entry.club.clubName;
                      return (
                        <button
                          key={entry.club.clubName}
                          type="button"
                          onClick={() => setSelectedClubEntry(entry)}
                          className={`w-full px-3.5 py-2.5 text-left flex flex-wrap items-center justify-between gap-3 text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[var(--accent-primary)]/12"
                              : "hover:bg-[var(--bg-secondary)]/45"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <ClubLogo clubName={entry.club.clubName} year={2026} className="w-7 h-7 object-contain shrink-0" />
                            <div className="min-w-0">
                              <div className="font-bold text-[var(--text-primary)] truncate">
                                {entry.club.clubName}{" "}
                                <span className="font-mono font-normal text-[11px] text-[var(--text-secondary)]">
                                  · {entry.club.league} (Div {entry.club.divisionLevel ?? entry.club.tier})
                                </span>
                              </div>
                              <div className="text-[11px] text-[var(--text-secondary)]">
                                {SCOUT_RANK_META[entry.offeredPosition].shortLabel} · Rep {entry.club.reputation} · €
                                {entry.club.transferBudget}M · {entry.scoutingDeptSize} Dept · {entry.ambitionLabel}
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0 font-mono text-[11px]">
                            {entry.availability === "DIRECT_HIRE" && (
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Published Vacancy · Strong Fit
                              </span>
                            )}
                            {entry.availability === "APPLY_AND_INTERVIEW" && (
                              <span className="text-amber-600 dark:text-amber-400 font-bold">
                                Published Vacancy · Interview Required
                              </span>
                            )}
                            {entry.availability === "EXPERIENCE_REQUIRED" && (
                              <span className="text-[var(--text-secondary)] inline-flex items-center gap-1">
                                <Lock className="w-3 h-3" />
                                Stretch Target (Needs Experience)
                              </span>
                            )}
                            {entry.availability === "NO_VACANCY" && (
                              <span className="text-[var(--text-secondary)]">
                                No Vacancy · Speculative Contact
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: LAUNCH SUMMARY */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-bold">Step 3 — Launch Your Scouting Career</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Confirm your scout credentials and starting path inside the Football Legacy world.
                </p>
              </div>

              <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 space-y-2 text-xs">
                <div className="text-lg font-bold text-[var(--text-primary)]">
                  {scoutName} · {expMeta.label} Football Scout
                </div>
                <div className="text-[var(--text-secondary)]">
                  Age {age} · {nationality} · Languages: {languages.join(", ")} · Qualification: {qualifications}
                </div>
                <div className="text-[var(--text-secondary)]">
                  Regions: {preferredRegions.map((r) => REGION_META[r].label).join(", ")} · Specialities:{" "}
                  {specializations.map((s) => SPECIALIZATION_META[s].label).join(", ")}
                </div>
                <div className="pt-2 border-t border-[var(--border-color)] font-semibold text-[var(--accent-primary)]">
                  {startPath === "CHOOSE_CLUB" && selectedClubEntry
                    ? selectedClubEntry.availability === "NO_VACANCY"
                      ? `Path B (Speculative Inquiry): Starting unemployed with ${selectedClubEntry.club.clubName} (${selectedClubEntry.club.league}) pinned as your target. Reach out speculatively in Career & Jobs to pitch your profile — no automatic hiring.`
                      : selectedClubEntry.availability === "EXPERIENCE_REQUIRED"
                        ? `Path B (Stretch Target): Starting unemployed with ${selectedClubEntry.club.clubName} pinned. You can apply directly to receive realistic club feedback or pursue stepping-stone vacancies.`
                        : `Path B (Published Vacancy): Starting unemployed with ${selectedClubEntry.club.clubName} (${selectedClubEntry.club.league}) pinned for ${SCOUT_RANK_META[selectedClubEntry.offeredPosition].label}. Apply, complete your interview, and negotiate terms in Career & Jobs.`
                    : `Path A (Unemployed Job Market): Starting unemployed with realistic ${expMeta.label}-tier club scouting offers & interview invitations.`}
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-4 border-t border-[var(--border-color)] flex items-center justify-between">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep((step - 1) as 1 | 2) : onBack())}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] hover:border-[var(--accent-primary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {step > 1 ? "Previous" : "Back"}
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((step + 1) as 2 | 3)}
                className="px-5 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                Next Step
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLaunch}
                className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Start Scout Career
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
