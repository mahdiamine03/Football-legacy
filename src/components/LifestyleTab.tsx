import { makeUniqueId } from "../utils/uniqueId";
import { formatMoneyRaw } from "../utils/contractFormatter";
import { getCurrency } from "../utils/currency";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  Heart,
  Baby,
  Briefcase,
  Gift,
  Building,
  TrendingUp,
  Activity,
  Users,
  Plane,
  ShieldCheck,
  HeartPulse,
  Dumbbell,
  Sparkles,
  Shirt,
  GlassWater,
  HandHeart,
  DollarSign,
  Wallet,
  PieChart,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  Shield,
  ChevronRight,
  Award,
  Calendar,
  Zap,
  Car,
  Watch,
  Star,
  Compass,
  Info,
  X,
  AlertTriangle,
  ShieldAlert,
  Gem,
  Church,
} from "lucide-react";
import { DatingHubModal } from "./DatingHubModal";
import { CustomPlayer, JourneyState } from "../types";
import {
  LifestyleData,
  LifestyleCategoryKey,
  SpendTier,
  CareerArchetype,
  PropertyItem,
  StaffSpecialist,
  Child,
} from "../types/lifestyle";
import {
  ensurePlayerLifestyle,
  CATEGORY_LABELS,
  TIER_COST_MULTIPLIERS,
  DEFAULT_PROPERTIES,
  DEFAULT_SPECIALISTS,
  getEraAdjustedProperties,
  getEraAdjustedSpecialists,
  ARCHETYPE_PRESETS,
  getBaseCategoryAnnualCost,
  calculateLifestyleEffects,
  calculateFinancialLedger,
  calculateFamilyEnvironmentScore,
} from "../utils/lifestyleEngine";
import {
  getEraLifestyleStore,
  getEraName,
  getEraStructuredVehicles,
  getEraStructuredLuxuryItems,
  getEraDatingActivities,
  StructuredVehicleItem,
  StructuredLuxuryItem,
} from "../data/lifestyleData";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  setPlayer: React.Dispatch<React.SetStateAction<CustomPlayer>>;
  setState: React.Dispatch<React.SetStateAction<JourneyState>>;
  playSound: (type: string) => void;
  showToast: (msg: string, type?: "success" | "warning" | "info") => void;
}

export function LifestyleTab({
  player,
  state,
  setPlayer,
  setState,
  playSound,
  showToast,
}: Props) {
  const [subTab, setSubTab] = useState<
    "overview" | "fleet" | "luxury" | "properties" | "family" | "business" | "budget" | "ledger" | "timeline"
  >("overview");
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showDatingModal, setShowDatingModal] = useState(false);

  // Ensure lifestyle structure is fully initialized
  const currentYear = state.year || 2024;
  const ls = ensurePlayerLifestyle(player, state.money, currentYear);
  const eraTitle = getEraName(currentYear);
  const eraStore = getEraLifestyleStore(currentYear);
  const eraProperties = getEraAdjustedProperties(currentYear);
  const eraSpecialists = getEraAdjustedSpecialists(currentYear);
  const eraVehicles = getEraStructuredVehicles(currentYear);
  const eraLuxuryItems = getEraStructuredLuxuryItems(currentYear);
  const eraDatingOptions = getEraDatingActivities(currentYear);

  // Derived state calculations
  const effects = calculateLifestyleEffects(player, ls);
  const ledger = calculateFinancialLedger(player, state);
  const familyScore = calculateFamilyEnvironmentScore(player, ls);

  const applyArchetype = (archetype: CareerArchetype) => {
    playSound("click");
    setPlayer((prev) => {
      const updated = { ...prev };
      if (!updated.lifestyle) return updated;
      updated.lifestyle.careerArchetype = archetype;
      updated.lifestyle.budget = { ...ARCHETYPE_PRESETS[archetype] };
      return updated;
    });
    showToast("Applied " + archetype + " lifestyle preset!", "success");
  };

  const setCategoryTier = (category: LifestyleCategoryKey, tier: SpendTier) => {
    playSound("click");
    setPlayer((prev) => {
      const updated = { ...prev };
      if (!updated.lifestyle) return updated;
      if (!updated.lifestyle.budget) updated.lifestyle.budget = { ...ARCHETYPE_PRESETS.Professional };
      updated.lifestyle.budget[category] = tier;
      return updated;
    });
  };

  const buyProperty = (prop: PropertyItem) => {
    if (state.money < prop.purchasePrice) {
      showToast("Insufficient liquid savings for " + prop.name + ".", "warning");
      return;
    }
    playSound("click");
    setState((s) => ({ ...s, money: s.money - prop.purchasePrice }));
    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle) {
        if (!updated.lifestyle.properties) updated.lifestyle.properties = [...DEFAULT_PROPERTIES];
        const existing = updated.lifestyle.properties.find((x) => x.id === prop.id);
        if (existing) existing.owned = true;
        updated.lifestyle.activePropertyId = prop.id;
        updated.lifestyle.home = { tier: prop.tier, name: prop.name, upgrades: [] };
        updated.lifestyle.timeline.push({
          year: state.year,
          type: "lifestyle",
          title: "Real Estate Acquisition",
          description: "Purchased " + prop.name + " for " + getCurrency() + prop.purchasePrice.toLocaleString() + ".",
        });
      }
      return updated;
    });
    showToast("Acquired property: " + prop.name + "!", "success");
  };

  const buyHomeUpgrade = (upgradeName: string, price: number, desc?: string) => {
    if (state.money < price) {
      showToast("Insufficient funds for " + upgradeName + ".", "warning");
      return;
    }
    playSound("click");
    setState((s) => ({ ...s, money: s.money - price }));
    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle) {
        const home = updated.lifestyle.home || { tier: "Low", name: "Current Residence", upgrades: [] };
        if (!home.upgrades) home.upgrades = [];
        if (!home.upgrades.includes(upgradeName)) {
          home.upgrades.push(upgradeName);
        }
        updated.lifestyle.home = home;
        updated.lifestyle.timeline.push({
          year: state.year,
          type: "lifestyle",
          title: "Home Upgrade: " + upgradeName,
          description: desc || `Installed ${upgradeName} for ${getCurrency()}${price.toLocaleString()}.`,
        });
      }
      return updated;
    });
    showToast("Installed " + upgradeName + "!", "success");
  };

  const buyVehicle = (vehicle: StructuredVehicleItem) => {
    if (state.money < vehicle.price) {
      showToast("Insufficient funds for " + vehicle.name + ".", "warning");
      return;
    }
    playSound("click");
    setState((s) => ({
      ...s,
      money: s.money - vehicle.price,
      morale: Math.min(100, (s.morale || 50) + vehicle.moraleBonus),
      aura: Math.min(100, (s.aura || 0) + vehicle.auraBonus),
    }));
    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle) {
        if (!updated.lifestyle.cars) updated.lifestyle.cars = [];
        if (!updated.lifestyle.cars.includes(vehicle.name)) {
          updated.lifestyle.cars.push(vehicle.name);
        }
        updated.lifestyle.timeline.push({
          year: state.year,
          type: "lifestyle",
          title: "Vehicle Acquired: " + vehicle.name,
          description: `Purchased ${vehicle.name} (${vehicle.category}) for ${getCurrency()}${vehicle.price.toLocaleString()}.`,
        });
      }
      return updated;
    });
    showToast("Added " + vehicle.name + " to your garage!", "success");
  };

  const buyTransport = (transportName: string, price: number, desc?: string) => {
    if (state.money < price) {
      showToast("Insufficient funds for " + transportName + ".", "warning");
      return;
    }
    playSound("click");
    setState((s) => ({
      ...s,
      money: s.money - price,
      fitness: Math.min(100, (s.fitness || 80) + 10),
      aura: Math.min(100, (s.aura || 0) + 12),
    }));
    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle) {
        if (!updated.lifestyle.transport) updated.lifestyle.transport = [];
        if (!updated.lifestyle.transport.includes(transportName)) {
          updated.lifestyle.transport.push(transportName);
        }
        updated.lifestyle.timeline.push({
          year: state.year,
          type: "lifestyle",
          title: "Private Transport Acquired",
          description: `Commissioned ${transportName} for ${getCurrency()}${price.toLocaleString()}.`,
        });
      }
      return updated;
    });
    showToast("Acquired " + transportName + "!", "success");
  };

  const buyLuxuryItem = (item: StructuredLuxuryItem) => {
    if (state.money < item.price) {
      showToast("Insufficient funds for " + item.name + ".", "warning");
      return;
    }
    playSound("click");
    setState((s) => ({
      ...s,
      money: s.money - item.price,
      aura: Math.min(100, (s.aura || 0) + item.auraBonus),
    }));
    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle) {
        if (!updated.lifestyle.luxuryItems) updated.lifestyle.luxuryItems = [];
        if (!updated.lifestyle.luxuryItems.includes(item.name)) {
          updated.lifestyle.luxuryItems.push(item.name);
        }
        updated.lifestyle.timeline.push({
          year: state.year,
          type: "lifestyle",
          title: "Haute Item Acquired: " + item.name,
          description: `Acquired ${item.name} (${item.category}) for ${getCurrency()}${item.price.toLocaleString()}.`,
        });
      }
      return updated;
    });
    showToast("Acquired " + item.name + "!", "success");
  };

  const hireSpecialist = (spec: StaffSpecialist) => {
    playSound("click");
    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle) {
        if (!updated.lifestyle.specialists) updated.lifestyle.specialists = [];
        const isAlreadyHired = updated.lifestyle.specialists.some((s) => s.id === spec.id);
        if (isAlreadyHired) {
          updated.lifestyle.specialists = updated.lifestyle.specialists.filter((s) => s.id !== spec.id);
          showToast("Dismissed " + spec.name + " (" + spec.role + ").", "info");
        } else {
          updated.lifestyle.specialists.push(spec);
          showToast("Hired " + spec.name + " as " + spec.role + "!", "success");
        }
      }
      return updated;
    });
  };

  const conductDatingActivity = (activityName: string, cost: number, relationshipBoost: number) => {
    if (state.money < cost) {
      showToast("Insufficient liquid funds for " + activityName + ".", "warning");
      return;
    }
    playSound("click");
    setState((s) => ({ ...s, money: s.money - cost }));
    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle && updated.lifestyle.relationship) {
        const rel = updated.lifestyle.relationship;
        rel.happiness = Math.min(100, rel.happiness + relationshipBoost);
        rel.trust = Math.min(100, rel.trust + Math.round(relationshipBoost / 2));
        if (!rel.datingHistory) rel.datingHistory = [];
        rel.datingHistory.unshift({
          activity: activityName,
          cost,
          dateYear: state.year,
          outcome: "Loved the quality time spent together! (+ " + relationshipBoost + " Happiness)",
        });
      }
      return updated;
    });
    showToast("Completed date: " + activityName + "!", "success");
  };

  const setChildEducation = (childId: string, level: "Public" | "Private Academy" | "International Elite") => {
    playSound("click");
    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle && updated.lifestyle.children) {
        const c = updated.lifestyle.children.find((x) => x.id === childId);
        if (c) c.educationInvestment = level;
      }
      return updated;
    });
    showToast("Updated child education tier.", "info");
  };

  const setChildAcademy = (childId: string, level: "None" | "Local Club" | "Elite Academy" | "Personal Specialist") => {
    playSound("click");
    setPlayer((p) => {
      const updated = { ...p };
      if (updated.lifestyle && updated.lifestyle.children) {
        const c = updated.lifestyle.children.find((x) => x.id === childId);
        if (c) c.academyInvestment = level;
      }
      return updated;
    });
    showToast("Updated child academy development tier.", "info");
  };

  return (
    <div className="space-y-4 animate-slideUp">
      {/* Top Era Banner & Financial Summary */}
      <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className="text-base font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
              <Heart className="w-5 h-5 text-pink-500" /> Lifestyle & Off-Pitch Empire
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-pink-500/15 text-pink-600 border border-pink-500/30">
              {eraTitle}
            </span>
            <button
              onClick={() => {
                playSound("click");
                setShowInfoModal(true);
              }}
              className="min-h-[32px] px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-pink-500/15 hover:bg-pink-500/25 text-pink-700 dark:text-pink-300 border border-pink-500/30 flex items-center gap-1 transition cursor-pointer"
              title="Learn how lifestyle choices dictate performance & career"
            >
              <Info className="w-3 h-3 text-pink-600 dark:text-pink-400" /> Lifestyle & Career Guide
            </button>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Manage your housing, garage, horology, family, and investments authentic to historical era economics.
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div>
            <span className="text-[10px] font-mono text-[var(--text-faint)] uppercase block">Liquid Savings</span>
            <div className="text-xl font-mono font-black text-emerald-700 dark:text-emerald-400">
              {formatMoneyRaw(state.money || 0)}
            </div>
          </div>
          <div>
            <span className="text-[10px] font-mono text-[var(--text-faint)] uppercase block">Estimated Net Worth</span>
            <div className="text-xl font-mono font-black text-amber-700 dark:text-amber-400">
              {getCurrency()}{(ledger.netWorth / 1000000).toFixed(2)}M
            </div>
          </div>
        </div>
      </div>

      {/* Subtab Navigation Bar */}
      <div className="flex items-center gap-2 border-b border-[var(--border-color)] pb-2 overflow-x-auto scrollbar-none">
        {[
          { id: "overview", label: "Overview", icon: Activity },
          { id: "properties", label: "Properties & Staff", icon: Home },
          { id: "fleet", label: "Garage & Fleet", icon: Car },
          { id: "luxury", label: "Watches & Style", icon: Watch },
          { id: "family", label: "Family & Dating", icon: Heart },
          { id: "business", label: "Business Ventures", icon: Briefcase },
          { id: "budget", label: "Spending Budget", icon: PieChart },
          { id: "ledger", label: "Financial Ledger", icon: Wallet },
          { id: "timeline", label: "Milestones", icon: Calendar },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playSound("click");
                setSubTab(tab.id as any);
              }}
              className={`min-h-[44px] shrink-0 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
                isSelected
                  ? "bg-pink-600 text-white shadow-sm"
                  : "paper-darker text-[var(--text-muted)] border border-[var(--border-color)] hover:text-[var(--text-primary)] hover:border-pink-400/50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Subtab Content */}
      {subTab === "overview" && (
        <div className="space-y-6">
          {/* Performance & Matchday Impact Telemetry Card */}
          <div className="paper-bg p-5 rounded-2xl border border-[var(--border-color)] shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--border-color)]">
              <div>
                <h4 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-pink-400" /> Match Performance & Career Trajectory Impact
                </h4>
                <p className="text-xs text-[var(--text-muted)]">
                  Live simulation modifiers calculated from your current spending, health budget, and lifestyle choices.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                  effects.lifestyleScore >= 70
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                    : effects.lifestyleScore >= 45
                    ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                    : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                }`}>
                  Tier: {effects.lifestyleTierLabel} ({effects.lifestyleScore}/100)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)]">
                <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Match Rating Mod</span>
                <div className={`text-xl font-mono font-black mt-1 ${
                  effects.performanceModifier >= 1.0 ? "text-emerald-400" : "text-rose-400"
                }`}>
                  {effects.performanceModifier >= 1.0 ? "+" : ""}
                  {((effects.performanceModifier - 1) * 100).toFixed(1)}%
                </div>
                <span className="text-[11px] text-[var(--text-faint)]">
                  {effects.performanceModifier >= 1.0 ? "Sharp form on pitch" : "Sluggish matchday rating"}
                </span>
              </div>

              <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)]">
                <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Match Availability</span>
                <div className={`text-xl font-mono font-black mt-1 ${
                  effects.matchAvailabilityMult >= 1.0 ? "text-emerald-400" : "text-amber-400"
                }`}>
                  {(effects.matchAvailabilityMult * 100).toFixed(0)}%
                </div>
                <span className="text-[11px] text-[var(--text-faint)]">
                  {effects.matchAvailabilityMult >= 1.0 ? "100% squad selection" : "Disciplinary/fatigue benching"}
                </span>
              </div>

              <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)]">
                <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Injury Risk Delta</span>
                <div className={`text-xl font-mono font-black mt-1 ${
                  effects.injuryRiskIncrease <= 0 ? "text-emerald-400" : "text-rose-400"
                }`}>
                  {effects.injuryRiskIncrease > 0 ? "+" : ""}
                  {(effects.injuryRiskIncrease * 100).toFixed(1)}%
                </div>
                <span className="text-[11px] text-[var(--text-faint)]">
                  {effects.injuryRiskIncrease <= 0 ? "Protected by physios" : "Elevated breakdown risk"}
                </span>
              </div>

              <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)]">
                <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Dev Growth Boost</span>
                <div className={`text-xl font-mono font-black mt-1 ${
                  effects.trainingGrowthBoost >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}>
                  {effects.trainingGrowthBoost >= 0 ? "+" : ""}
                  {(effects.trainingGrowthBoost * 100).toFixed(1)}%
                </div>
                <span className="text-[11px] text-[var(--text-faint)]">
                  {effects.trainingGrowthBoost >= 0 ? "Fast potential unlock" : "Stunted dynamic potential"}
                </span>
              </div>
            </div>

            {/* Active Warnings & Positives */}
            {(effects.warnings.length > 0 || effects.positives.length > 0) && (
              <div className="space-y-2 pt-2 border-t border-[var(--border-color)]">
                {effects.warnings.map((warn, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-start gap-2.5 text-xs text-rose-300">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{warn}</span>
                  </div>
                ))}
                {effects.positives.map((pos, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-start gap-2.5 text-xs text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{pos}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Buffs & Lifestyle Summary Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 paper-darker rounded-xl border border-[var(--border-color)]">
              <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Fatigue Recovery</span>
              <div className="text-lg font-bold text-emerald-400 mt-1">
                +{(effects.fatigueRecoveryBonus * 100).toFixed(1)}%
              </div>
              <span className="text-[11px] text-[var(--text-faint)]">Accelerated match recovery</span>
            </div>

            <div className="p-4 paper-darker rounded-xl border border-[var(--border-color)]">
              <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Injury Reduction</span>
              <div className="text-lg font-bold text-sky-400 mt-1">
                -{(effects.injuryRiskReduction * 100).toFixed(1)}%
              </div>
              <span className="text-[11px] text-[var(--text-faint)]">Reduced breakdown probability</span>
            </div>

            <div className="p-4 paper-darker rounded-xl border border-[var(--border-color)]">
              <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Family Stability</span>
              <div className="text-lg font-bold text-pink-400 mt-1">
                {familyScore}/100
              </div>
              <span className="text-[11px] text-[var(--text-faint)]">Domestic happiness rating</span>
            </div>

            <div className="p-4 paper-darker rounded-xl border border-[var(--border-color)]">
              <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Global Aura & Charisma</span>
              <div className="text-lg font-bold text-amber-400 mt-1">
                +{effects.auraBonus} Aura
              </div>
              <span className="text-[11px] text-[var(--text-faint)]">Off-pitch commercial draw</span>
            </div>
          </div>

          {/* Persona Archetypes Selector */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" /> Career & Lifestyle Archetypes
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Select an archetype to automatically balance your lifestyle allocations.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {(["Professional", "Celebrity", "FamilyMan", "Businessman", "SimpleLegend"] as CareerArchetype[]).map(
                (arch) => {
                  const isCurrent = ls.careerArchetype === arch;
                  return (
                    <button
                      key={arch}
                      onClick={() => applyArchetype(arch)}
                      className={`p-4 rounded-xl border text-left transition flex flex-col justify-between ${
                        isCurrent
                          ? "bg-pink-600/10 border-pink-500 shadow-sm"
                          : "paper-darker border-[var(--border-color)] hover:border-pink-400/50"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-bold text-xs text-[var(--text-primary)]">{arch}</h4>
                          {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-pink-400" />}
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {arch === "Professional" && "Obsessive focus on recovery, training & health."}
                          {arch === "Celebrity" && "VIP nightlife, high fashion, press and global status."}
                          {arch === "FamilyMan" && "Stable domestic life, child academy development."}
                          {arch === "Businessman" && "Capital accumulation, startups & commercial assets."}
                          {arch === "SimpleLegend" && "Modest living, pure devotion to the pitch."}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono text-pink-400 font-bold uppercase mt-3 block">
                        {isCurrent ? "Active Preset" : "Apply Preset"}
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>
      )}

      {/* PROPERTIES & STAFF SUBTAB */}
      {subTab === "properties" && (
        <div className="space-y-6">
          {/* Real Estate Section */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Home className="w-4 h-4 text-pink-400" /> {eraTitle} Residence Catalog
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Historical housing options authentic to your era. Better homes improve recovery efficiency and family happiness.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {eraProperties.map((prop) => {
                const isOwned = ls.properties?.some((p) => p.id === prop.id && p.owned);
                const isActive = ls.activePropertyId === prop.id;

                return (
                  <div
                    key={prop.id}
                    className="p-4 paper-darker rounded-xl border border-[var(--border-color)] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-sm text-[var(--text-primary)]">{prop.name}</span>
                        {isActive && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold uppercase">
                            Active Primary
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mb-3">{prop.description}</p>
                      <div className="space-y-1 text-xs text-[var(--text-muted)] mb-4">
                        <div>
                          Price:{" "}
                          <span className="font-mono text-[var(--text-primary)]">
                            {getCurrency()}{prop.purchasePrice.toLocaleString()}
                          </span>
                        </div>
                        <div>
                          Maintenance:{" "}
                          <span className="font-mono text-[var(--text-primary)]">
                            {getCurrency()}{prop.annualMaintenance.toLocaleString()}/yr
                          </span>
                        </div>
                        <div>
                          Recovery Bonus:{" "}
                          <span className="font-mono text-emerald-400">
                            +{(prop.recoveryEfficiencyBonus * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {isOwned ? (
                      <button
                        disabled={isActive}
                        onClick={() => {
                          playSound("click");
                          setPlayer((p) => {
                            const updated = { ...p };
                            if (updated.lifestyle) updated.lifestyle.activePropertyId = prop.id;
                            return updated;
                          });
                          showToast("Set " + prop.name + " as primary residence.", "info");
                        }}
                        className={`w-full py-2 rounded-lg text-xs font-bold uppercase transition ${
                          isActive
                            ? "bg-emerald-600/30 text-emerald-300 cursor-default"
                            : "bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
                        }`}
                      >
                        {isActive ? "Primary Residence" : "Select as Primary"}
                      </button>
                    ) : (
                      <button
                        onClick={() => buyProperty(prop)}
                        className="w-full py-2 rounded-lg text-xs font-bold uppercase bg-pink-600 hover:bg-pink-500 text-white transition cursor-pointer"
                      >
                        Acquire ({formatMoneyRaw(prop.purchasePrice)})
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Era Home Upgrades Section */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" /> {eraTitle} Home & Recovery Upgrades
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Install era-accurate recovery installations and luxury facilities in your active primary residence.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {eraStore.homeUpgrades.map((upg, idx) => {
                const isInstalled = ls.home?.upgrades?.includes(upg.name);
                const canAfford = state.money >= upg.price;

                return (
                  <div
                    key={idx}
                    className="p-4 paper-darker rounded-xl border border-[var(--border-color)] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-xs text-[var(--text-primary)]">{upg.name}</h4>
                        {isInstalled && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1 mb-3">{upg.description}</p>
                      <div className="text-xs font-mono text-emerald-400 mb-3">
                        Cost: {formatMoneyRaw(upg.price)}
                      </div>
                    </div>

                    <button
                      disabled={isInstalled || !canAfford}
                      onClick={() => buyHomeUpgrade(upg.name, upg.price, upg.description)}
                      className={`w-full py-2 rounded-lg text-xs font-bold uppercase transition ${
                        isInstalled
                          ? "bg-emerald-600/20 text-emerald-400 cursor-default"
                          : canAfford
                          ? "bg-amber-600 hover:bg-amber-500 text-white cursor-pointer"
                          : "paper-darker text-[var(--text-faint)] cursor-not-allowed"
                      }`}
                    >
                      {isInstalled ? "Installed" : canAfford ? "Install Upgrade" : "Insufficient Funds"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Specialist Support Staff Section */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-400" /> Specialist Support Staff ({eraTitle})
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Hire personal coaches, physios, and doctors to reduce injury rates and maximize career longevity.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {eraSpecialists.map((spec) => {
                const isHired = ls.specialists?.some((s) => s.id === spec.id);
                return (
                  <div
                    key={spec.id}
                    className="p-4 paper-darker rounded-xl border border-[var(--border-color)] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <h4 className="font-bold text-xs text-[var(--text-primary)]">{spec.name}</h4>
                          <span className="text-[10px] font-mono uppercase text-sky-400">{spec.role}</span>
                        </div>
                        <span className="font-mono text-xs font-bold text-amber-400">
                          {formatMoneyRaw(spec.annualSalary, "/yr")}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-2 mb-3">{spec.perkDescription}</p>
                    </div>

                    <button
                      onClick={() => hireSpecialist(spec)}
                      className={`w-full py-2 rounded-lg text-xs font-bold uppercase transition cursor-pointer ${
                        isHired
                          ? "bg-rose-600/20 text-rose-300 border border-rose-500/30 hover:bg-rose-600/30"
                          : "bg-sky-600 hover:bg-sky-500 text-white"
                      }`}
                    >
                      {isHired ? "Dismiss Specialist" : "Hire Staff Member"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* FLEET & TRANSPORT SUBTAB */}
      {subTab === "fleet" && (
        <div className="space-y-6">
          {/* Current Garage & Fleet View */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Car className="w-4 h-4 text-sky-400" /> Your Owned Garage & Transport
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Vehicles and transport owned across your career.
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
              {(ls.cars || []).map((carName, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] text-xs font-bold text-sky-400 flex items-center gap-2"
                >
                  <Car className="w-3.5 h-3.5 text-sky-400" /> {carName}
                </span>
              ))}
              {(ls.transport || []).map((transName, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-lg paper-darker border border-amber-500/30 text-xs font-bold text-amber-400 flex items-center gap-2"
                >
                  <Plane className="w-3.5 h-3.5 text-amber-400" /> {transName}
                </span>
              ))}
            </div>
          </div>

          {/* Era Vehicles Catalog */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Car className="w-4 h-4 text-amber-400" /> {eraTitle} Vehicle Catalog
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Period-authentic automobiles spanning economy commuters, luxury executive saloons, vintage exotics, and hypercars.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {eraVehicles.map((veh) => {
                const isOwned = ls.cars?.includes(veh.name);
                const canAfford = state.money >= veh.price;

                return (
                  <div
                    key={veh.id}
                    className="p-4 paper-darker rounded-xl border border-[var(--border-color)] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-xs text-[var(--text-primary)]">{veh.name}</h4>
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
                          {veh.category}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1 mb-3">{veh.description}</p>
                      <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] mb-3">
                        <div>
                          Price:{" "}
                          <span className="text-emerald-400 font-bold">
                            {formatMoneyRaw(veh.price)}
                          </span>
                        </div>
                        <div className="text-amber-400 font-bold">+{veh.auraBonus} Aura</div>
                      </div>
                    </div>

                    <button
                      disabled={isOwned || !canAfford}
                      onClick={() => buyVehicle(veh)}
                      className={`w-full py-2 rounded-lg text-xs font-bold uppercase transition cursor-pointer ${
                        isOwned
                          ? "bg-emerald-600/20 text-emerald-400 cursor-default"
                          : canAfford
                          ? "bg-sky-600 hover:bg-sky-500 text-white"
                          : "paper-darker text-[var(--text-faint)] cursor-not-allowed"
                      }`}
                    >
                      {isOwned ? "In Garage" : canAfford ? "Purchase Vehicle" : "Insufficient Funds"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Era Private Transport & Yachts */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Plane className="w-4 h-4 text-amber-400" /> {eraTitle} Private Transport & Yachts
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Private aviation and luxury marine vessels tailored to the historical era.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {eraStore.transport.map((trans, idx) => {
                const isOwned = ls.transport?.includes(trans.name);
                const canAfford = state.money >= trans.price;

                return (
                  <div
                    key={idx}
                    className="p-4 paper-darker rounded-xl border border-[var(--border-color)] flex flex-col justify-between"
                  >
                    <div>
                      <h4 className="font-bold text-xs text-[var(--text-primary)] mb-1">{trans.name}</h4>
                      <p className="text-xs text-[var(--text-muted)] mb-3">{trans.description}</p>
                      <div className="text-xs font-mono text-emerald-400 mb-3">
                        Price: {formatMoneyRaw(trans.price)}
                      </div>
                    </div>

                    <button
                      disabled={isOwned || !canAfford}
                      onClick={() => buyTransport(trans.name, trans.price, trans.description)}
                      className={`w-full py-2 rounded-lg text-xs font-bold uppercase transition cursor-pointer ${
                        isOwned
                          ? "bg-emerald-600/20 text-emerald-400 cursor-default"
                          : canAfford
                          ? "bg-amber-600 hover:bg-amber-500 text-white"
                          : "paper-darker text-[var(--text-faint)] cursor-not-allowed"
                      }`}
                    >
                      {isOwned ? "Commissioned" : canAfford ? "Commission Transport" : "Insufficient Funds"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* LUXURY & STYLE SUBTAB */}
      {subTab === "luxury" && (
        <div className="space-y-6">
          {/* Owned Luxury Collection */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Watch className="w-4 h-4 text-amber-400" /> Your Luxury Horology & Style Collection
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Timepieces, fine jewelry, and tailored fashion items accumulated over your career.
            </p>

            <div className="flex flex-wrap gap-2">
              {(ls.luxuryItems || []).length > 0 ? (
                (ls.luxuryItems || []).map((item, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-lg paper-darker border border-amber-500/30 text-xs font-bold text-amber-400 flex items-center gap-2"
                  >
                    <Watch className="w-3.5 h-3.5 text-amber-400" /> {item}
                  </span>
                ))
              ) : (
                <p className="text-xs text-[var(--text-muted)]">No rare timepieces or luxury collectibles acquired yet.</p>
              )}
            </div>
          </div>

          {/* Era Luxury Catalog */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Watch className="w-4 h-4 text-pink-400" /> {eraTitle} Haute Horlogerie & Fashion
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Iconic timepieces, fine jewels, and bespoke attire authentic to the decade.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {eraLuxuryItems.map((item) => {
                const isOwned = ls.luxuryItems?.includes(item.name);
                const canAfford = state.money >= item.price;

                return (
                  <div
                    key={item.id}
                    className="p-4 paper-darker rounded-xl border border-[var(--border-color)] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-xs text-[var(--text-primary)]">{item.name}</h4>
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1 mb-3">{item.description}</p>
                      <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] mb-3">
                        <div>
                          Price:{" "}
                          <span className="text-emerald-400 font-bold">
                            {formatMoneyRaw(item.price)}
                          </span>
                        </div>
                        <div className="text-amber-400 font-bold">+{item.auraBonus} Aura</div>
                      </div>
                    </div>

                    <button
                      disabled={isOwned || !canAfford}
                      onClick={() => buyLuxuryItem(item)}
                      className={`w-full py-2 rounded-lg text-xs font-bold uppercase transition cursor-pointer ${
                        isOwned
                          ? "bg-emerald-600/20 text-emerald-400 cursor-default"
                          : canAfford
                          ? "bg-pink-600 hover:bg-pink-500 text-white"
                          : "paper-darker text-[var(--text-faint)] cursor-not-allowed"
                      }`}
                    >
                      {isOwned ? "In Vault" : canAfford ? "Acquire Piece" : "Insufficient Funds"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* FAMILY & DATING SUBTAB */}
      {subTab === "family" && (
        <div className="space-y-6">
          {/* Relationship Dashboard */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)] space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-[var(--border-color)]">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-400" /> Partner & Dating System
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Personal romances, era-scaled date nights, proposal rings, and grand ceremonies
                </p>
              </div>
              <button
                onClick={() => {
                  playSound("click");
                  setShowDatingModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-rose-600/30 flex items-center gap-2 cursor-pointer transition"
              >
                <Sparkles className="w-4 h-4" /> Open Dating Hub & Prospects
              </button>
            </div>

            {ls.relationship ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 paper-darker rounded-xl border border-[var(--border-color)]">
                  <div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Partner</span>
                    <div className="font-bold text-sm text-[var(--text-primary)]">{ls.relationship.partnerName}</div>
                    {ls.relationship.partnerOccupation && (
                      <div className="text-[10px] text-rose-400">{ls.relationship.partnerOccupation}</div>
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Status</span>
                    <div className="font-bold text-sm text-pink-400 capitalize flex items-center gap-1">
                      {ls.relationship.status === "married" ? "💒 Married" : ls.relationship.status === "engaged" ? "💍 Engaged" : "🌹 Dating"}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">{ls.relationship.yearsTogether} yrs together</div>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Happiness</span>
                    <div className="font-bold text-sm text-emerald-400">{ls.relationship.happiness}/100</div>
                    <div className="w-full h-1 bg-black/40 rounded-full mt-1">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${ls.relationship.happiness}%` }} />
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Trust & Loyalty</span>
                    <div className="font-bold text-sm text-sky-400">{ls.relationship.trust}/100</div>
                    <div className="w-full h-1 bg-black/40 rounded-full mt-1">
                      <div className="h-full bg-sky-500 rounded-full" style={{ width: `${ls.relationship.trust}%` }} />
                    </div>
                  </div>
                </div>

                {/* Ring & Venue Milestones */}
                {(ls.relationship.engagementRing || ls.relationship.weddingVenue) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ls.relationship.engagementRing && (
                      <div className="p-3 bg-amber-950/20 border border-amber-500/30 rounded-xl flex items-center gap-3">
                        <Gem className="w-5 h-5 text-amber-400 shrink-0" />
                        <div>
                          <div className="text-[10px] font-mono text-amber-400 uppercase">Engagement Ring</div>
                          <div className="text-xs font-bold text-[var(--text-primary)]">{ls.relationship.engagementRing.name}</div>
                        </div>
                      </div>
                    )}
                    {ls.relationship.weddingVenue && (
                      <div className="p-3 bg-pink-950/20 border border-pink-500/30 rounded-xl flex items-center gap-3">
                        <Church className="w-5 h-5 text-pink-400 shrink-0" />
                        <div>
                          <div className="text-[10px] font-mono text-pink-400 uppercase">Wedding Venue</div>
                          <div className="text-xs font-bold text-[var(--text-primary)]">{ls.relationship.weddingVenue.name}</div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Quality Time & Era Dating Actions */}
                <div className="flex justify-between items-center pt-2">
                  <h4 className="text-xs font-bold uppercase text-[var(--text-primary)]">
                    Quick Date Activities ({eraTitle})
                  </h4>
                  <button
                    onClick={() => {
                      playSound("click");
                      setShowDatingModal(true);
                    }}
                    className="text-xs font-bold text-rose-400 hover:text-rose-300 underline cursor-pointer"
                  >
                    View All Activities & Prospects →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {eraDatingOptions.map((act, i) => (
                    <button
                      key={i}
                      onClick={() => conductDatingActivity(act.name, act.cost, act.boost)}
                      className="p-3 paper-darker rounded-xl border border-[var(--border-color)] hover:border-rose-500/50 text-left transition cursor-pointer"
                    >
                      <div className="font-bold text-xs text-[var(--text-primary)]">{act.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-1">{act.description}</div>
                      <div className="text-[11px] font-mono text-emerald-400 font-bold mt-2">
                        Cost: {getCurrency()}{act.cost.toLocaleString()} | +{act.boost} Happiness
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center paper-darker rounded-xl border border-[var(--border-color)] space-y-3">
                <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mx-auto">
                  <Heart className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">You are currently single</h4>
                <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto">
                  Explore our curated dating prospects from the arts, fashion, medicine, sports, and business worlds.
                </p>
                <button
                  onClick={() => {
                    playSound("click");
                    setShowDatingModal(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer shadow-lg shadow-rose-600/30 inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Browse Dating Prospects
                </button>
              </div>
            )}
          </div>

          {/* Children & Upbringing System */}
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-4 flex items-center gap-2">
              <Baby className="w-4 h-4 text-sky-400" /> Child Development & Academy Pathway
            </h3>

            {ls.children && ls.children.length > 0 ? (
              <div className="space-y-4">
                {ls.children.map((child) => (
                  <div
                    key={child.id}
                    className="p-4 paper-darker rounded-xl border border-[var(--border-color)] space-y-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-sm text-[var(--text-primary)]">{child.name}</h4>
                        <span className="text-xs text-sky-400">
                          {child.status} ({state.year - child.birthYear} yrs)
                        </span>
                      </div>
                      <div className="text-right text-xs">
                        <div>
                          Football Interest:{" "}
                          <span className="font-bold text-emerald-400">{child.dna.footballInterest}%</span>
                        </div>
                        <div>
                          Genetics Potential:{" "}
                          <span className="font-bold text-amber-400">{child.dna.potential} OVR</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="text-[10px] font-mono uppercase text-[var(--text-muted)] block mb-1">
                          Education Pathway
                        </label>
                        <select
                          value={child.educationInvestment || "Public"}
                          onChange={(e) => setChildEducation(child.id, e.target.value as any)}
                          className="w-full p-2 rounded paper-bg text-xs border border-[var(--border-color)] text-[var(--text-primary)]"
                        >
                          <option value="Public">Public Schooling</option>
                          <option value="Private Academy">Private Prep School</option>
                          <option value="International Elite">International Elite School</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono uppercase text-[var(--text-muted)] block mb-1">
                          Football Youth Pathway
                        </label>
                        <select
                          value={child.academyInvestment || "None"}
                          onChange={(e) => setChildAcademy(child.id, e.target.value as any)}
                          className="w-full p-2 rounded paper-bg text-xs border border-[var(--border-color)] text-[var(--text-primary)]"
                        >
                          <option value="None">None (Hobby)</option>
                          <option value="Local Club">Local Grassroots Club</option>
                          <option value="Elite Academy">Pro Club Youth Academy</option>
                          <option value="Personal Specialist">Personal Specialist & Academy</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center paper-darker rounded-xl">
                <p className="text-xs text-[var(--text-muted)] mb-3">No children yet in your household.</p>
                {ls.relationship && (
                  <button
                    onClick={() => {
                      playSound("click");
                      setPlayer((p) => {
                        const updated = { ...p };
                        if (updated.lifestyle) {
                          if (!updated.lifestyle.children) updated.lifestyle.children = [];
                          updated.lifestyle.children.push({
                            id: makeUniqueId("child"),
                            name: "Leo Junior",
                            birthYear: state.year,
                            gender: "M",
                            dna: {
                              potential: Math.min(99, (player.ovr || 75) + 8),
                              footballInterest: 85,
                              heightTendency: 182,
                              bodyType: "Lean",
                              preferredFoot: "Right",
                              academicTendency: 70,
                            },
                            status: "Baby",
                            educationInvestment: "Private Academy",
                            academyInvestment: "Elite Academy",
                          });
                        }
                        return updated;
                      });
                      showToast("Welcomed newborn child into your family!", "success");
                    }}
                    className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold uppercase cursor-pointer"
                  >
                    Welcome First Child
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* BUSINESS & VENTURES SUBTAB */}
      {subTab === "business" && (
        <div className="space-y-6">
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-emerald-400" /> {eraTitle} Commercial Ventures & Enterprises
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Historical commercial businesses authentic to the period. Build passive seasonal yields and post-retirement wealth.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {eraStore.businesses.map((b, i) => {
                const isOwned = ls.businesses?.some((bus) => bus.name === b.name);
                const canAfford = state.money >= b.price;

                return (
                  <div
                    key={i}
                    className="p-4 paper-darker rounded-xl border border-[var(--border-color)] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-xs text-[var(--text-primary)]">{b.name}</h4>
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {b.type}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1 mb-3">{b.description}</p>
                      <div className="text-xs text-[var(--text-muted)] space-y-1 mb-3">
                        <div>
                          Capital:{" "}
                          <span className="font-mono text-[var(--text-primary)]">
                            {formatMoneyRaw(b.price)}
                          </span>
                        </div>
                        <div>
                          Expected Yield:{" "}
                          <span className="font-mono text-emerald-400">
                            +{formatMoneyRaw(b.maxIncome)}/yr
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      disabled={isOwned || !canAfford}
                      onClick={() => {
                        playSound("click");
                        setState((s) => ({ ...s, money: s.money - b.price }));
                        setPlayer((p) => {
                          const updated = { ...p };
                          if (updated.lifestyle) {
                            if (!updated.lifestyle.businesses) updated.lifestyle.businesses = [];
                            updated.lifestyle.businesses.push({
                              id: makeUniqueId("bus"),
                              name: b.name,
                              type: b.type,
                              status: "active",
                              incomePerSeason: b.maxIncome,
                              cost: b.price,
                            });
                            updated.lifestyle.timeline.push({
                              year: state.year,
                              type: "lifestyle",
                              title: "Enterprise Founded: " + b.name,
                              description: `Invested ${getCurrency()}${b.price.toLocaleString()} into ${b.name}.`,
                            });
                          }
                          return updated;
                        });
                        showToast("Invested in " + b.name + "!", "success");
                      }}
                      className={`w-full py-2 rounded-lg text-xs font-bold uppercase transition cursor-pointer ${
                        isOwned
                          ? "bg-emerald-600/20 text-emerald-400 cursor-default"
                          : canAfford
                          ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                          : "paper-darker text-[var(--text-faint)] cursor-not-allowed"
                      }`}
                    >
                      {isOwned ? "Active Venture" : canAfford ? "Invest Capital" : "Insufficient Funds"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SPENDING BUDGET SUBTAB */}
      {subTab === "budget" && (
        <div className="space-y-6">
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-purple-400" /> Lifestyle Allocation & Budgeting
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Distribute your wages across all 12 living categories. High spending yields real life benefits, while balanced spending maintains steady wealth accumulation.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(CATEGORY_LABELS) as LifestyleCategoryKey[]).map((catKey) => {
                const info = CATEGORY_LABELS[catKey];
                const currentTier = ls.budget?.[catKey] || "Balanced";
                const annualCost = Math.round(
                  getBaseCategoryAnnualCost(catKey, state.currentWage || 10) *
                    TIER_COST_MULTIPLIERS[currentTier]
                );

                return (
                  <div
                    key={catKey}
                    className="p-4 paper-darker rounded-xl border border-[var(--border-color)] space-y-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-xs text-[var(--text-primary)]">{info.title}</h4>
                        <p className="text-[11px] text-[var(--text-muted)]">{info.desc}</p>
                      </div>
                      <span className="font-mono text-xs font-bold text-amber-400">
                        {getCurrency()}{annualCost.toLocaleString()}/yr
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5 pt-1">
                      {(["Low", "Balanced", "High", "Luxury"] as SpendTier[]).map((tier) => {
                        const isSelected = currentTier === tier;
                        return (
                          <button
                            key={tier}
                            onClick={() => setCategoryTier(catKey, tier)}
                            className={`py-1.5 rounded text-[11px] font-bold uppercase transition cursor-pointer ${
                              isSelected
                                ? "bg-pink-600 text-white shadow-sm"
                                : "paper-bg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {tier}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* FINANCIAL LEDGER SUBTAB */}
      {subTab === "ledger" && (
        <div className="space-y-6">
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-4 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-400" /> Annual Financial Ledger & Cash Flow
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Income Sources */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-emerald-400 flex items-center gap-1.5">
                  <ArrowUpRight className="w-4 h-4" /> Gross Inflows
                </h4>
                <div className="paper-darker p-4 rounded-xl border border-[var(--border-color)] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Base Club Wage</span>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {getCurrency()}{ledger.income.salary.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Match & Goal Bonuses</span>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {getCurrency()}{ledger.income.bonuses.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Commercial Sponsorships</span>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {getCurrency()}{ledger.income.sponsorships.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Business & Venture Yields</span>
                    <span className="font-mono font-bold text-emerald-400">
                      +{getCurrency()}{ledger.income.business.toLocaleString()}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[var(--border-color)] flex justify-between font-bold">
                    <span>Total Annual Inflows</span>
                    <span className="font-mono text-emerald-400">
                      {getCurrency()}
                      {(
                        ledger.income.salary +
                        ledger.income.bonuses +
                        ledger.income.sponsorships +
                        ledger.income.business
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Expense Breakdown */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-rose-400 flex items-center gap-1.5">
                  <ArrowDownRight className="w-4 h-4" /> Annual Outflows & Taxes
                </h4>
                <div className="paper-darker p-4 rounded-xl border border-[var(--border-color)] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Income Tax & Social Levies</span>
                    <span className="font-mono font-bold text-rose-400">
                      -{getCurrency()}{ledger.expenses.taxes.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Agent & Legal Fees</span>
                    <span className="font-mono font-bold text-rose-400">
                      -{getCurrency()}{ledger.expenses.insuranceAgent.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Lifestyle & Living Allocations</span>
                    <span className="font-mono font-bold text-rose-400">
                      -{getCurrency()}{ledger.expenses.lifestyleBudgets.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Staff & Retainer Salaries</span>
                    <span className="font-mono font-bold text-rose-400">
                      -{getCurrency()}{ledger.expenses.staffSalaries.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Real Estate Maintenance</span>
                    <span className="font-mono font-bold text-rose-400">
                      -{getCurrency()}{ledger.expenses.homeMaintenance.toLocaleString()}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[var(--border-color)] flex justify-between font-bold">
                    <span>Total Annual Outflows</span>
                    <span className="font-mono text-rose-400">
                      -{getCurrency()}
                      {(
                        ledger.expenses.taxes +
                        ledger.expenses.insuranceAgent +
                        ledger.expenses.lifestyleBudgets +
                        ledger.expenses.staffSalaries +
                        ledger.expenses.homeMaintenance
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TIMELINE SUBTAB */}
      {subTab === "timeline" && (
        <div className="space-y-6">
          <div className="paper-bg p-5 rounded-xl border border-[var(--border-color)]">
            <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-400" /> Career & Lifestyle Timeline
            </h3>

            {ls.timeline && ls.timeline.length > 0 ? (
              <div className="space-y-3">
                {ls.timeline.map((event, idx) => (
                  <div
                    key={idx}
                    className="p-3 paper-darker rounded-lg border border-[var(--border-color)] flex items-start gap-3"
                  >
                    <span className="font-mono text-xs font-bold text-pink-400 bg-pink-500/10 px-2 py-1 rounded">
                      {event.year}
                    </span>
                    <div>
                      <div className="font-bold text-xs text-[var(--text-primary)]">{event.title}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{event.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)] text-center py-6">
                No major timeline milestones recorded yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Lifestyle Impact & Career Rules Info Modal */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {showInfoModal && (
              <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl max-w-2xl w-full p-5 sm:p-6 max-h-[90dvh] overflow-y-auto pb-safe shadow-2xl text-[var(--text-primary)]"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border-color)] mb-5 gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-pink-500/15 text-pink-600 dark:text-pink-400 border border-pink-500/30 shrink-0">
                    <Info className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-black uppercase font-display text-[var(--text-primary)] tracking-wide">
                      Lifestyle Impact & Career Mechanics
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      How off-pitch habits, budgets, and investments determine your match form & career trajectory
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    playSound("click");
                    setShowInfoModal(false);
                  }}
                  aria-label="Close lifestyle guide"
                  className="min-w-[44px] min-h-[44px] p-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* Section 1: Health & Nutrition */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex gap-3">
                  <HeartPulse className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)] text-sm mb-1">
                      1. Health, Nutrition & Physio Investments
                    </h4>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      Maintaining an <span className="text-emerald-700 dark:text-emerald-300 font-bold">Elite</span> health budget and hiring private physiotherapists grants up to 
                      <span className="text-emerald-700 dark:text-emerald-300 font-bold"> +15% Match Rating Boost</span>, +20% faster recovery, and up to -30% injury risk. Cutting your health budget to Low/None causes muscular fatigue, frequent injuries, and reduced match form.
                    </p>
                  </div>
                </div>

                {/* Section 2: Nightlife & VIP Partying */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex gap-3">
                  <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)] text-sm mb-1">
                      2. Nightlife, Partying & Disciplinary Risks
                    </h4>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      Heavy VIP nightlife spending without elite recovery causes 
                      <span className="text-rose-700 dark:text-rose-300 font-bold"> -15% Match Performance drops</span>, club fines, manager trust loss (-6% per season), and benching (up to 15% fewer matches played due to fatigue/disciplinary action).
                    </p>
                  </div>
                </div>

                {/* Section 3: Dynamic Potential & Growth */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex gap-3">
                  <TrendingUp className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)] text-sm mb-1">
                      3. Dynamic Potential & Career Longevity
                    </h4>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      Match ratings and physical sharpness directly fuel your dynamic potential. Elite professionalism accelerates attribute development by up to 
                      <span className="text-sky-700 dark:text-sky-300 font-bold"> +10%</span> and extends your prime years well into your 30s. Poor lifestyle choices trigger early physical decline and lower career ceilings.
                    </p>
                  </div>
                </div>

                {/* Section 4: Residences & Family Stability */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex gap-3">
                  <Home className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)] text-sm mb-1">
                      4. Housing, Staff & Domestic Stability
                    </h4>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      Upgraded residences with hyperbaric chambers, private gyms, and chefs maximize season-long stamina. Strong family stability and relationship satisfaction shield you against mental burnout during grueling title races.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--border-color)] flex justify-end">
                <button
                  onClick={() => {
                    playSound("click");
                    setShowInfoModal(false);
                  }}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-black uppercase text-xs tracking-wider transition cursor-pointer"
                >
                  Understood
                </button>
              </div>
            </motion.div>
          </div>
        )}
          </AnimatePresence>,
          document.body,
        )}

      <AnimatePresence>
        {showDatingModal && (
          <DatingHubModal
            player={player}
            state={state}
            setPlayer={setPlayer}
            setState={setState}
            onClose={() => setShowDatingModal(false)}
            playSound={playSound}
            showToast={showToast}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
