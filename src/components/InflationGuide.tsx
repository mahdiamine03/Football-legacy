import { formatSalaryWeekly, formatSalaryYearly, formatMoneyRaw } from "../utils/contractFormatter";
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  TrendingUp,
  Coins,
  DollarSign,
  Calendar,
  Building2,
  Sparkles,
  ShieldAlert,
  Calculator,
  HelpCircle,
  CheckCircle2,
  Zap,
  BarChart3,
  History,
  Landmark,
  Gem,
  ArrowRight,
  Info,
  Scale,
  Briefcase,
  Layers,
} from "lucide-react";
import {
  getEraEconomicFactors,
  calculateRealisticBenchmarkWage,
} from "../utils/transferEconomics";
import { getCurrency } from "../utils/currency";

export function InflationGuide() {
  // 1. Interactive Era Calculator state
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [selectedOvr, setSelectedOvr] = useState<number>(88);
  const [selectedTier, setSelectedTier] = useState<number>(1);
  const [selectedLeague, setSelectedLeague] = useState<string>("Premier League");
  const [isHardMode, setIsHardMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"calculator" | "decades" | "lifestyle" | "strategy">("calculator");

  const currency = getCurrency();
  const { feeMod, wageMod } = getEraEconomicFactors(selectedYear);
  const wageData = calculateRealisticBenchmarkWage(
    selectedTier,
    selectedOvr,
    selectedLeague,
    selectedYear,
    isHardMode
  );

  // Modern transfer fee baseline estimate
  const baseModernFeeMillions = (() => {
    if (selectedOvr >= 94) return 180;
    if (selectedOvr >= 91) return 130;
    if (selectedOvr >= 88) return 85;
    if (selectedOvr >= 85) return 50;
    if (selectedOvr >= 82) return 28;
    if (selectedOvr >= 78) return 14;
    return 5;
  })();

  const eraFeeMillions = Math.max(0.05, Number((baseModernFeeMillions * feeMod).toFixed(2)));

  // Historical milestones by era
  const eraMilestones: Record<
    string,
    {
      era: string;
      years: string;
      feeMod: string;
      wageMod: string;
      recordTransfer: string;
      starWage: string;
      context: string;
      icon: string;
      color: string;
    }
  > = {
    "1960s": {
      era: "Golden Pioneer Era",
      years: "1960 - 1969",
      feeMod: "0.8%",
      wageMod: "0.3%",
      recordTransfer: "£300,000 (Pietro Anastasi to Juventus)",
      starWage: "£100 - £300 / week",
      context: "Pre-commercialization era. Maximum wage caps were freshly abolished in England (1961). Players relied on matchday bonuses and modest weekly stipends.",
      icon: "📜",
      color: "border-amber-600/30 bg-amber-500/5 text-amber-500",
    },
    "1970s": {
      era: "Total Football & The £1M Barrier",
      years: "1970 - 1979",
      feeMod: "1.5%",
      wageMod: "0.7%",
      recordTransfer: "£1,180,000 (Trevor Francis to Nottingham Forest)",
      starWage: "£350 - £1,200 / week",
      context: "Cruyff moves to Barcelona for £922k. Trevor Francis becomes the historic first £1M British player in 1979 under Brian Clough.",
      icon: "🏆",
      color: "border-orange-500/30 bg-orange-500/5 text-orange-400",
    },
    "1980s": {
      era: "Serie A Dominance & Megastars",
      years: "1980 - 1989",
      feeMod: "4.0%",
      wageMod: "2.2%",
      recordTransfer: "£5,000,000 (Diego Maradona to Napoli)",
      starWage: "£2,500 - £10,000 / week",
      context: "Diego Maradona smashes world records twice (Boca to Barça, then Barça to Napoli). Italian Serie A becomes the financial powerhouse of world football.",
      icon: "🌟",
      color: "border-yellow-500/30 bg-yellow-500/5 text-yellow-400",
    },
    "1990s": {
      era: "Bosman Ruling & The Premier League Boom",
      years: "1990 - 1999",
      feeMod: "12% - 28%",
      wageMod: "7.5% - 20%",
      recordTransfer: "£32,000,000 (Christian Vieri to Inter Milan)",
      starWage: "£15,000 - £60,000 / week",
      context: "The 1995 Bosman Ruling revolutionized player mobility. Sky TV rights injected unprecedented capital. Ronaldo Fenômeno and Alan Shearer set global records.",
      icon: "📺",
      color: "border-blue-500/30 bg-blue-500/5 text-blue-400",
    },
    "2000s": {
      era: "Los Galácticos & Continental Super-Clubs",
      years: "2000 - 2011",
      feeMod: "38% - 45%",
      wageMod: "38%",
      recordTransfer: "£80,000,000 (Cristiano Ronaldo to Real Madrid)",
      starWage: "£80,000 - £180,000 / week",
      context: "Florentino Pérez builds Real Madrid's Galácticos (Figo, Zidane, Ronaldo, Beckham). Cristiano Ronaldo and Kaká break records in the summer of 2009.",
      icon: "👑",
      color: "border-indigo-500/30 bg-indigo-500/5 text-indigo-400",
    },
    "2010s": {
      era: "The €200M Barrier & State-Backed Powerhouses",
      years: "2012 - 2021",
      feeMod: "70% - 95%",
      wageMod: "65% - 90%",
      recordTransfer: "€222,000,000 (Neymar Jr to Paris Saint-Germain)",
      starWage: "€250,000 - €550,000 / week",
      context: "PSG triggers Neymar's €222M buyout clause in 2017, permanently inflating global transfer valuations. Top stars command half-million weekly wages.",
      icon: "💎",
      color: "border-purple-500/30 bg-purple-500/5 text-purple-400",
    },
    "2020s+": {
      era: "Hyper-Modern & Global Sovereign Wealth",
      years: "2022 - Present",
      feeMod: "100%",
      wageMod: "100%",
      recordTransfer: "€222,000,000+ / €100M+ standard elite fee",
      starWage: "€300,000 - €3,200,000 / week (Saudi Marquee)",
      context: "Modern pinnacle of broadcast, sponsor, and sovereign capital. Saudi Pro League offers astronomical tax-free weekly wages reaching €3.2M/wk for 90+ OVR legends.",
      icon: "🚀",
      color: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400",
    },
  };

  const getEraHistoricNote = (year: number) => {
    if (year <= 1969) return "1960s Era: Weekly wages capped to standard industrial wages; transfer fees rarely exceed £300,000.";
    if (year <= 1979) return "1970s Era: Johan Cruyff £922k; Trevor Francis £1M. Elite stars earned roughly £500-£1,000/week.";
    if (year <= 1989) return "1980s Era: Maradona's £5M transfer to Napoli set the gold standard. Serie A led global wages.";
    if (year <= 1999) return "1990s Era: Post-Bosman explosion! Shearer £15M, Ronaldo Nazário £19.5M, Vieri £32M.";
    if (year <= 2011) return "2000s Era: Galácticos Era! Zidane £46M, Cristiano Ronaldo £80M. Wages reached £100k-£200k/wk.";
    if (year <= 2021) return "2010s Era: Neymar €222M shattered all ceilings. Modern broadcast windfalls exploded wages.";
    return "2020s Modern Era: €100M+ transfer norms, hyper-scaled commercial branding, and sovereign league deals.";
  };

  return (
    <div className="space-y-8 animate-fadeIn text-[var(--text-primary)]">
      {/* Header */}
      <div className="paper-darker border border-indigo-500/30 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
              Chapter 10: Mathematical Economy & Inflation
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              1960 — 2025+ Historical Models
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-[var(--text-primary)]">
            Era Economics, Inflation & Financial Management
          </h2>

          <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-3xl leading-relaxed">
            Football Legacy implements a mathematically authentic historical economics engine. A £1,000,000 transfer in 1979 represented a world record (Trevor Francis), whereas in 2024 it represents a modest lower-league acquisition. Explore how wages, transfer values, lifestyle costs, and passive income scale across every decade.
          </p>
        </div>
      </div>

      {/* Nav Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-color)] pb-3">
        {[
          { id: "calculator", label: "Interactive Era Calculator", icon: <Calculator className="w-4 h-4" /> },
          { id: "decades", label: "Decade Matrix (1960-2025+)", icon: <History className="w-4 h-4" /> },
          { id: "lifestyle", label: "Lifestyle & Asset Scaling", icon: <Landmark className="w-4 h-4" /> },
          { id: "strategy", label: "Negotiation & Wealth Strategy", icon: <TrendingUp className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab.id
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                : "paper-darker border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-indigo-500/40"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 1. INTERACTIVE CALCULATOR */}
      {activeTab === "calculator" && (
        <motion.div
          key="calculator"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Controls Panel */}
            <div className="lg:col-span-5 paper-darker border border-[var(--border-color)] rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-indigo-400" />
                  <span>Simulation Parameters</span>
                </h3>
                <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  Real-Time Engine
                </span>
              </div>

              {/* Year Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--text-primary)]">Career Start Year:</span>
                  <span className="font-mono font-black text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                    {selectedYear}
                  </span>
                </div>
                <input
                  type="range"
                  min="1960"
                  max="2025"
                  step="1"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-slate-700/60 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
                  <span>1960 (Pelé Era)</span>
                  <span>1995 (Bosman)</span>
                  <span>2025 (Modern)</span>
                </div>
              </div>

              {/* Player OVR Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--text-primary)]">Player Overall (OVR):</span>
                  <span className="font-mono font-black text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                    {selectedOvr} OVR
                  </span>
                </div>
                <input
                  type="range"
                  min="65"
                  max="99"
                  step="1"
                  value={selectedOvr}
                  onChange={(e) => setSelectedOvr(parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-slate-700/60 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
                  <span>65 (Youth)</span>
                  <span>80 (Starter)</span>
                  <span>88 (Elite)</span>
                  <span>95+ (GOAT)</span>
                </div>
              </div>

              {/* Club Tier Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--text-primary)] block">Club Prestige Tier:</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { tier: 1, label: "Tier 1: Global Elite", desc: "Real Madrid, Man City, Bayern" },
                    { tier: 2, label: "Tier 2: Contenders", desc: "Sevilla, Roma, Benfica" },
                    { tier: 3, label: "Tier 3: Mid-Table", desc: "West Ham, Everton, Celta" },
                    { tier: 4, label: "Tier 4: Underdogs", desc: "Promoted / Lower League" },
                  ].map((t) => (
                    <button
                      key={t.tier}
                      onClick={() => setSelectedTier(t.tier)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        selectedTier === t.tier
                          ? "bg-indigo-600/15 border-indigo-500 text-indigo-400"
                          : "paper-bg border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <div className="font-bold text-xs">{t.label}</div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* League Choice */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--text-primary)] block">Special League Modifiers:</label>
                <select
                  value={selectedLeague}
                  onChange={(e) => setSelectedLeague(e.target.value)}
                  className="w-full paper-bg border border-[var(--border-color)] rounded-xl px-3 py-2 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-indigo-500"
                >
                  <option value="Premier League">European Top 5 League (Premier League / La Liga)</option>
                  <option value="Saudi Pro League">Saudi Pro League (Mega Windfall if 2022+)</option>
                  <option value="MLS">Major League Soccer (MLS Designated Player)</option>
                  <option value="Qatar Stars League">Qatar Stars League</option>
                  <option value="Brasileirão">South American League (CONMEBOL)</option>
                </select>
              </div>

              {/* Hard Mode Toggle */}
              <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">Hard Mode Economy</div>
                  <div className="text-[10px] text-[var(--text-muted)]">-20% wages, stricter board budget</div>
                </div>
                <button
                  onClick={() => setIsHardMode(!isHardMode)}
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                    isHardMode ? "bg-rose-600" : "bg-slate-700"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      isHardMode ? "left-7" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Results Output Screen */}
            <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
              <div className="paper-darker border border-[var(--border-color)] rounded-2xl p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-wider block">
                      Calculated Historical Output
                    </span>
                    <h4 className="text-base font-black font-display text-[var(--text-primary)]">
                      {selectedYear} Era Calibration
                    </h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-black font-mono">
                    Fee Mod: {(feeMod * 100).toFixed(1)}% | Wage Mod: {(wageMod * 100).toFixed(1)}%
                  </span>
                </div>

                {/* KPI Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Weekly Wage Card */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-indigo-500/5 border border-indigo-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                        <Coins className="w-4 h-4" />
                        Era-Adjusted Weekly Wage
                      </span>
                      <span className="text-[10px] font-mono text-[var(--text-muted)]">Weekly Pay</span>
                    <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text-primary)]">
                      {formatSalaryWeekly(wageData.eraWage)}
                    </div>
                      <span className="text-xs text-[var(--text-muted)] font-normal"> / wk</span>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] pt-1 border-t border-indigo-500/10 flex justify-between">
                      <span>Modern Benchmark:</span>
                      <strong className="text-[var(--text-primary)] font-mono">{formatSalaryWeekly(wageData.baseModernWage)}</strong>
                    </div>
                  </div>

                  {/* Estimated Transfer Valuation */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-500/5 border border-amber-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4" />
                        Era Transfer Valuation
                      </span>
                    <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text-primary)]">
                      {formatMoneyRaw(eraFeeMillions * 1000000)}
                    </div>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] pt-1 border-t border-amber-500/10 flex justify-between">
                      <span>Modern Equivalent:</span>
                      <strong className="text-[var(--text-primary)] font-mono">{currency}{baseModernFeeMillions}M</strong>
                    </div>
                  </div>
                </div>

                {/* Annual Income Projection */}
                <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--text-primary)] flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-emerald-400" />
                      Annual Gross Salary (52 Weeks):
                    </span>
                    <span className="font-mono font-black text-emerald-400 text-sm">
                      {formatSalaryYearly(wageData.eraWage)}
                    </span>
                  </div>

                  <div className="w-full bg-slate-700/40 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(5, wageMod * 100))}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
                    <span>Era Purchasing Power Multiplier: {(wageMod * 100).toFixed(1)}%</span>
                    <span>Max Tier Cap: {formatSalaryWeekly(wageData.maxTierCap)}</span>
                  </div>
                </div>

                {/* Historic Context Note */}
                <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20 text-xs text-[var(--text-secondary)] space-y-1">
                  <div className="font-bold text-indigo-400 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" />
                    Historic Economic Context ({selectedYear})
                  </div>
                  <p className="leading-relaxed text-[11px] text-[var(--text-muted)]">
                    {getEraHistoricNote(selectedYear)}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl paper-bg border border-[var(--border-color)] text-xs text-[var(--text-muted)] flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Tip:</strong> In historical career modes (e.g. 1970 or 1990 start), your lifestyle assets (mansions, vintage cars, staff wages) scale with the exact same <code className="text-indigo-400 font-mono">feeMod</code> &amp; <code className="text-indigo-400 font-mono">wageMod</code>, ensuring your purchasing power feels balanced and historically authentic!
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* 2. DECADE MATRIX */}
      {activeTab === "decades" && (
        <motion.div
          key="decades"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          <div className="space-y-4">
            <h3 className="text-lg font-bold font-display text-[var(--text-primary)] flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-400" />
              <span>Football Economics Across The Decades (1960 — 2025+)</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Every era has unique financial parameters calibrated against real-world football transfers, inflation curves, and television broadcast rights milestones:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(eraMilestones).map(([decade, data]) => (
              <div
                key={decade}
                className={`paper-darker border rounded-2xl p-5 space-y-3 transition-all hover:border-indigo-500/40 ${data.color.split(" ")[0]}`}
              >
                <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{data.icon}</span>
                    <div>
                      <h4 className="text-sm font-black font-display text-[var(--text-primary)]">
                        {decade} — {data.era}
                      </h4>
                      <span className="text-[10px] font-mono text-[var(--text-muted)]">{data.years}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono font-bold block text-indigo-400">
                      Fee: {data.feeMod}
                    </span>
                    <span className="text-[10px] font-mono font-bold block text-emerald-400">
                      Wage: {data.wageMod}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                      Record Transfer Fee
                    </span>
                    <strong className="text-[11px] text-[var(--text-primary)] leading-tight block truncate font-mono">
                      {data.recordTransfer}
                    </strong>
                  </div>
                  <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                      Typical Superstar Wage
                    </span>
                    <strong className="text-[11px] text-[var(--text-primary)] leading-tight block truncate font-mono">
                      {data.starWage}
                    </strong>
                  </div>
                </div>

                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1">
                  {data.context}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 3. LIFESTYLE & ASSET SCALING */}
      {activeTab === "lifestyle" && (
        <motion.div
          key="lifestyle"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          <div className="space-y-4">
            <h3 className="text-lg font-bold font-display text-[var(--text-primary)] flex items-center gap-2">
              <Landmark className="w-5 h-5 text-amber-400" />
              <span>Lifestyle Asset Pricing & Dynamic Upkeep</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              In Lifestyle Mode, all real estate, luxury vehicles, private transport, personal staff salaries, and business startup costs automatically adjust based on your active career era.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: "Properties & Mansions",
                icon: "🏰",
                modernPrice: "€150k - €18,000,000",
                era1980Price: "£6k - £720,000",
                upkeepRule: "0.2% - 0.5% of asset value per week",
                desc: "Starter flat to Ultra Modern Island Estate. Upkeep covers utilities, security, groundskeeping, and property taxes.",
              },
              {
                title: "Vehicles & Transport",
                icon: "🏎️",
                modernPrice: "€25k - €35,000,000 (Jet)",
                era1980Price: "£1k - £1,400,000",
                upkeepRule: "Fixed weekly insurance & fuel rates",
                desc: "Vintage sports cars, Italian supercars, helicopters, and intercontinental private jets. Jets & Yachts incur high ongoing upkeep.",
              },
              {
                title: "Personal Support Staff",
                icon: "👔",
                modernPrice: "€1k - €12k / week",
                era1980Price: "£40 - £480 / week",
                upkeepRule: "Deducted automatically from weekly wage",
                desc: "Personal Trainer, Nutritionist, Physiotherapist, PR Director, Driver, and Head Chef for permanent fitness and media buffs.",
              },
              {
                title: "Business Investments",
                icon: "💼",
                modernPrice: "€50k - €15,000,000",
                era1980Price: "£2k - £600,000",
                upkeepRule: "Yields 8% - 18% annual passive dividend",
                desc: "Football Academies, Gym Chains, Boutique Hotels, and Tech Companies that generate cash to offset your luxury lifestyle.",
              },
              {
                title: "Luxury Horology & Jewelry",
                icon: "⌚",
                modernPrice: "€10k - €250,000",
                era1980Price: "£400 - £10,000",
                upkeepRule: "One-off purchase with zero upkeep",
                desc: "Rolex Daytona, Patek Philippe Nautilus, and Audemars Piguet watches that boost your personal Clout and Prestige scores.",
              },
              {
                title: "Family & 2nd Generation",
                icon: "❤️",
                modernPrice: "€5k - €50k / year",
                era1980Price: "£200 - £2,000 / year",
                upkeepRule: "Modest annual education/training fee",
                desc: "Nurture your children into future youth academy prodigies who inherit your player traits and genetic potential.",
              },
            ].map((card) => (
              <div key={card.title} className="paper-darker border border-[var(--border-color)] rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{card.icon}</span>
                  <h4 className="text-sm font-bold font-display text-[var(--text-primary)]">{card.title}</h4>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{card.desc}</p>
                <div className="space-y-1.5 pt-2 border-t border-[var(--border-color)] text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">2024 Base:</span>
                    <strong className="text-[var(--text-primary)] font-mono">{card.modernPrice}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">1980s Era:</span>
                    <strong className="text-amber-400 font-mono">{card.era1980Price}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Financial Rule:</span>
                    <strong className="text-emerald-400 font-mono">{card.upkeepRule}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 4. NEGOTIATION & WEALTH STRATEGY */}
      {activeTab === "strategy" && (
        <motion.div
          key="strategy"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          <div className="space-y-4">
            <h3 className="text-lg font-bold font-display text-[var(--text-primary)] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <span>Contract Negotiation & Wealth Management Strategies</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Mastering the football economy allows you to build multi-generational dynastic wealth without risking club wage caps or bankruptcy:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: "1. Winter Window Transfer Leverage",
                icon: <Zap className="w-5 h-5 text-amber-400" />,
                desc: "When top European sides (Tier 1 clubs) submit transfer bids in the Stage 3 Winter Transfer Window, you can use those bids to demand higher contract extension wages at your current club.",
                tip: "A 90+ OVR player can push for the maximum tier salary cap before the contract expires.",
              },
              {
                title: "2. The Marquee Windfall Strategy (Late Career)",
                icon: <Coins className="w-5 h-5 text-indigo-400" />,
                desc: "In the modern era (2022+), entering the Saudi Pro League or MLS at age 32+ unlocks astronomical tax-free weekly wages (up to 3.2M/wk for 90+ OVR), perfect for funding massive business empires.",
                tip: "Secure your legacy trophies in Europe first, then cash in for dynastic wealth.",
              },
              {
                title: "3. Passive Business Cashflow Shield",
                icon: <Building2 className="w-5 h-5 text-emerald-400" />,
                desc: "Never purchase a Super Yacht or Private Island until your Business portfolio's annual dividends exceed the asset's annual upkeep. This prevents emergency asset fire-sales during injury layoffs.",
                tip: "Reinvest 40% of season wages into Football Academies and Gym Chains early.",
              },
              {
                title: "4. Hard Mode Budget Rigor",
                icon: <ShieldAlert className="w-5 h-5 text-rose-400" />,
                desc: "In Hard Mode, clubs enforce strict wage structures (-20% baseline) and demand higher match ratings to justify contract renewals. Poor form directly limits contract length and release clauses.",
                tip: "Perform in Continental and Derby fixtures to build Board Trust before negotiations.",
              },
            ].map((strat) => (
              <div key={strat.title} className="paper-darker border border-[var(--border-color)] rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                    {strat.icon}
                  </div>
                  <h4 className="text-sm font-bold font-display text-[var(--text-primary)]">{strat.title}</h4>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{strat.desc}</p>
                <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] text-xs text-indigo-400 font-bold flex items-start gap-2">
                  <span className="text-amber-400 font-black">PRO TIP:</span>
                  <span>{strat.tip}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
