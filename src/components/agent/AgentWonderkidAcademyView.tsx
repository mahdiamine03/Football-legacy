import React, { useState } from "react";
import {
  AgentClient,
  AgentProfileState,
  RawWonderkidTalent,
  WonderkidAcademyHub,
} from "../../types/agentCareer";
import {
  Globe,
  Award,
  Zap,
  TrendingUp,
  Shield,
  Clock,
  DollarSign,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowUpRight,
  School,
  Lock,
  Search,
  Users,
  Eye,
  ShieldCheck,
} from "lucide-react";
import {
  AGENCY_TIER_RANK,
  LICENSE_TIER_SPECS,
  getScoutingUpgradeCostAndDays,
} from "../../engine/AgentCareerEngine";
import { HorizontalTabStrip } from "./HorizontalTabStrip";

interface Props {
  academies: WonderkidAcademyHub[];
  rawWonderkids: RawWonderkidTalent[];
  agent: AgentProfileState;
  existingClients?: AgentClient[];
  onUpgradeAcademy: (academyId: string) => void;
  onPitchWonderkid: (
    wonderkidId: string,
    pitchPackage: {
      signingBonus: number;
      promiseText: string;
      commissionCut: number;
      schoolingSupport: boolean;
    }
  ) => void;
  onCommissionWonderkidScout?: (
    wonderkidId: string,
    targetLevel: 2 | 3,
    cost: number,
    days: number
  ) => void;
}

export const AgentWonderkidAcademyView: React.FC<Props> = ({
  academies,
  rawWonderkids,
  agent,
  existingClients = [],
  onUpgradeAcademy,
  onPitchWonderkid,
  onCommissionWonderkidScout,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<
    "ALL" | "SOUTH_AMERICA" | "AFRICA" | "EUROPE" | "ASIA" | "NORTH_AMERICA" | "EASTERN_EUROPE"
  >("ALL");
  const [selectedWonderkid, setSelectedWonderkid] =
    useState<RawWonderkidTalent | null>(null);
  const [hideSigned, setHideSigned] = useState<boolean>(false);
  const [eligibleOnly, setEligibleOnly] = useState<boolean>(false);

  const currentLicenseSpec = LICENSE_TIER_SPECS[agent.agencyTier] || LICENSE_TIER_SPECS.LOCAL;
  const maxCommissionCap = currentLicenseSpec.commissionCap;

  // Pitch Modal state
  const [pitchingWk, setPitchingWk] = useState<RawWonderkidTalent | null>(null);
  const [signingBonusOffer, setSigningBonusOffer] = useState<number>(30000);
  const [commissionCut, setCommissionCut] = useState<number>(Math.min(6, maxCommissionCap));
  const [schoolingSupport, setSchoolingSupport] = useState<boolean>(true);
  const [pitchPromise, setPitchPromise] = useState<string>(
    "Guarantee fast-track first team pathway & elite European exposure"
  );
  const [pitchFeedback, setPitchFeedback] = useState<string | null>(null);
  const [isSubmittingPitch, setIsSubmittingPitch] = useState<boolean>(false);

  const isWonderkidLocked = (wk: RawWonderkidTalent) => {
    const reqTier = wk.requiredTier || (wk.rarityTier === "Generational" ? "NATIONAL" : "LOCAL");
    const minRep = wk.minimumReputation ?? (reqTier === "GLOBAL_ELITE" ? 80 : reqTier === "CONTINENTAL" ? 56 : reqTier === "NATIONAL" ? 32 : 8);
    const tierBlocked = (AGENCY_TIER_RANK[agent.agencyTier] || 1) < (AGENCY_TIER_RANK[reqTier] || 1);
    const repBlocked = (agent.reputation || 0) < minRep;
    return { locked: tierBlocked || repBlocked, reqTier, minRep };
  };

  const filteredAcademies = academies.filter(
    (a) => selectedRegion === "ALL" || a.regionKey === selectedRegion
  );

  const checkIsSigned = (wk: RawWonderkidTalent) => {
    return (
      wk.representationPitchStatus === "SIGNED" ||
      existingClients.some(
        (c) =>
          c.name.trim().toLowerCase() === wk.name.trim().toLowerCase() ||
          (c as any).wonderkidId === wk.id ||
          c.id.includes(wk.id)
      )
    );
  };

  const filteredWonderkids = rawWonderkids.filter((w) => {
    if (selectedRegion !== "ALL" && w.regionKey !== selectedRegion) return false;
    if (hideSigned && checkIsSigned(w)) return false;
    if (eligibleOnly && isWonderkidLocked(w).locked) return false;
    return true;
  });

  // Sync open dossier modal with updated rawWonderkids array
  const liveSelectedWonderkid = selectedWonderkid
    ? rawWonderkids.find((w) => w.id === selectedWonderkid.id) || selectedWonderkid
    : null;

  const handleOpenPitch = (wk: RawWonderkidTalent) => {
    if (checkIsSigned(wk)) {
      setPitchFeedback(`${wk.name} is already signed to your agency!`);
      return;
    }
    setPitchingWk(wk);
    setSigningBonusOffer(Math.max(10000, wk.familyDemands.signingBonus || 25000));
    setCommissionCut(Math.min(maxCommissionCap, Math.max(4, maxCommissionCap)));
    setSchoolingSupport(wk.familyDemands.schoolingArrangement);
    setPitchFeedback(null);
  };

  const handleConfirmPitch = () => {
    if (!pitchingWk || isSubmittingPitch) return;
    setIsSubmittingPitch(true);

    try {
      onPitchWonderkid(pitchingWk.id, {
        signingBonus: signingBonusOffer,
        promiseText: pitchPromise,
        commissionCut,
        schoolingSupport,
      });
      setPitchFeedback("Pitch submitted! Checking player and family response...");
      setTimeout(() => {
        setPitchingWk(null);
        setPitchFeedback(null);
        setIsSubmittingPitch(false);
      }, 1200);
    } catch (err: any) {
      setPitchFeedback(err.message || "Failed to submit pitch.");
      setIsSubmittingPitch(false);
    }
  };

  const getTierBadge = (tier: number) => {
    switch (tier) {
      case 4:
        return { label: "Tier 4: Global Wonderkid Factory", color: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40" };
      case 3:
        return { label: "Tier 3: Continental Talent Hotbed", color: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40" };
      case 2:
        return { label: "Tier 2: Elite Regional Academy", color: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/40" };
      default:
        return { label: "Tier 1: Grassroots Scout Post", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40" };
    }
  };

  const operationalHubsCount = academies.filter((a) => a.unlocked).length;

  return (
    <div id="agent-wonderkid-academy-view" className="space-y-6">
      {/* Compact Region Filter & Quick Status Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <HorizontalTabStrip
            items={[
              { id: "ALL", label: "All Global Hubs", count: academies.length },
              { id: "EUROPE", label: "Europe", count: academies.filter((a) => a.regionKey === "EUROPE").length },
              { id: "SOUTH_AMERICA", label: "South America", count: academies.filter((a) => a.regionKey === "SOUTH_AMERICA").length },
              { id: "AFRICA", label: "Africa", count: academies.filter((a) => a.regionKey === "AFRICA").length },
              { id: "EASTERN_EUROPE", label: "Eastern Europe", count: academies.filter((a) => a.regionKey === "EASTERN_EUROPE").length },
              { id: "ASIA", label: "Asia & Oceania", count: academies.filter((a) => a.regionKey === "ASIA").length },
              { id: "NORTH_AMERICA", label: "North America", count: academies.filter((a) => a.regionKey === "NORTH_AMERICA").length },
            ]}
            activeId={selectedRegion}
            onChange={(id) => setSelectedRegion(id as any)}
            ariaLabel="Academy region filter"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] shrink-0">
          <span className="font-mono tabular-nums">
            <strong className="text-[var(--text-primary)]">{operationalHubsCount}</strong> / {academies.length} Operational
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById("raw-wonderkids-section");
              if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="font-semibold text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap"
          >
            Jump to U16–U18 Talents ({filteredWonderkids.length}) ↓
          </button>
        </div>
      </div>

      {/* SECTION 1: REGIONAL ACADEMY HUBS & UPGRADES */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-black text-[var(--text-primary)] flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-500" />
            <span>Regional Academy Scouting Hubs</span>
          </h3>
          <span className="text-xs text-[var(--text-muted)]">
            Showing {filteredAcademies.length} {filteredAcademies.length === 1 ? "hub" : "hubs"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAcademies.map((acad) => {
            const tierBadge = getTierBadge(acad.tier);
            const canAfford = agent.funds >= acad.upgradeCost;

            return (
              <div
                key={acad.id}
                className={`p-4 rounded-xl paper-darker border transition-all flex flex-col justify-between space-y-3.5 ${
                  acad.unlocked
                    ? "border-[var(--border-color)] hover:border-amber-500/50 hover:shadow-md"
                    : "border-[var(--border-color)] opacity-80"
                }`}
              >
                {/* Academy Header */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                      {tierBadge.label}
                    </span>
                    <span className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400 shrink-0">
                      Lvl {acad.level}
                    </span>
                  </div>

                  <h4 className="text-base font-black text-[var(--text-primary)] leading-snug">
                    {acad.name}
                  </h4>
                  <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                    <span>{acad.country}</span>
                    <span aria-hidden="true">·</span>
                    <span>{acad.unlocked ? "Active" : "Locked"}</span>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">
                    {acad.perkDescription}
                  </p>
                </div>

                {/* Metrics Row */}
                <div className="grid grid-cols-3 gap-2 text-xs py-2.5 border-y border-[var(--border-color)] font-mono tabular-nums">
                  <div>
                    <span className="text-[11px] font-sans text-[var(--text-muted)] block">Reach</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{acad.scoutReach}%</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-sans text-[var(--text-muted)] block">Discovered</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">{acad.wonderkidsDiscovered}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-sans text-[var(--text-muted)] block">Rivals</span>
                    <span
                      className={`font-bold ${
                        acad.rivalAgentPresence === "DOMINANT"
                          ? "text-rose-600 dark:text-rose-400"
                          : acad.rivalAgentPresence === "AGGRESSIVE"
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-sky-600 dark:text-sky-400"
                      }`}
                    >
                      {acad.rivalAgentPresence}
                    </span>
                  </div>
                </div>

                {/* Facilities Summary */}
                <div className="text-xs text-[var(--text-muted)] leading-relaxed">
                  <span className="font-semibold text-[var(--text-secondary)]">Facilities: </span>
                  {acad.facilities.join(" · ")}
                </div>

                {/* Upgrade Footer */}
                <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      {acad.unlocked ? "Next Level" : "Setup Cost"}
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      €{acad.upgradeCost.toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={() => onUpgradeAcademy(acad.id)}
                    disabled={!canAfford}
                    className={`px-3.5 min-h-[40px] py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                      canAfford
                        ? "bg-amber-500 hover:bg-amber-400 text-slate-950 font-black"
                        : "bg-[var(--bg-tertiary)] text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-color)]"
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{acad.unlocked ? `Upgrade Lvl ${acad.level + 1}` : "Unlock Hub"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: RAW 16-YEAR-OLD WONDERKID DISCOVERY & SIGNING RACE */}
      <div id="raw-wonderkids-section" className="space-y-4 pt-5 border-t border-[var(--border-color)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-semibold text-purple-600 dark:text-purple-400">Scouting Radar</span>
              <span aria-hidden="true">·</span>
              <span className="text-rose-600 dark:text-rose-400 font-semibold">Live Rival Competition</span>
            </div>
            <h3 className="text-lg font-black text-[var(--text-primary)] mt-0.5">
              Raw U16–U18 Wonderkids Discovered
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setEligibleOnly(!eligibleOnly)}
              className={`px-3 min-h-[40px] py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                eligibleOnly
                  ? "bg-emerald-600 text-white font-black"
                  : "paper-bg text-[var(--text-muted)] border border-[var(--border-color)] hover:text-[var(--text-primary)]"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Eligible for My License
            </button>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] min-h-[40px]">
              <input
                type="checkbox"
                checked={hideSigned}
                onChange={(e) => setHideSigned(e.target.checked)}
                className="w-4 h-4 accent-amber-500 rounded"
              />
              <span>Hide Signed Clients</span>
            </label>
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
              Showing {filteredWonderkids.length} raw prodigies
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredWonderkids.map((wk) => {
            const isChased = wk.rivalAgentsChasing.length > 0;
            const topRival = wk.rivalAgentsChasing[0];
            const isSigned = checkIsSigned(wk);
            const isLost = wk.representationPitchStatus === "LOST_TO_RIVAL";
            const reportLvl = wk.reportLevel ?? 1;
            const lockInfo = isWonderkidLocked(wk);

            return (
              <div
                key={wk.id}
                className={`p-4 sm:p-5 rounded-3xl paper-darker border-2 transition-all flex flex-col justify-between space-y-4 relative overflow-hidden ${
                  isSigned
                    ? "border-emerald-500/60"
                    : isLost
                    ? "border-rose-500/40 opacity-75"
                    : reportLvl >= 2 && wk.rarityTier === "Generational"
                    ? "border-purple-500/60 shadow-lg"
                    : "border-[var(--border-color)]"
                }`}
              >
                {/* Wonderkid Card Header */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase border ${
                        reportLvl <= 1
                          ? "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border-[var(--border-color)]"
                          : wk.rarityTier === "Generational"
                          ? "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40"
                          : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40"
                      }`}
                    >
                      {reportLvl <= 1 ? "Stage 1 Raw Talent" : `${wk.rarityTier} Prodigy`}
                    </span>
                    <div className="flex items-center gap-1.5 font-mono tabular-nums">
                      <span className="text-[10px] text-indigo-600 dark:text-indigo-300 font-bold">
                        Lvl {reportLvl}/3
                      </span>
                      <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-md border border-emerald-500/30">
                        Age {wk.age}
                      </span>
                    </div>
                  </div>

                  <h4 className="text-lg font-black text-[var(--text-primary)]">
                    {wk.name}
                  </h4>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)] font-medium mt-0.5">
                    <span className="font-bold text-[var(--text-secondary)]">{wk.position}</span>
                    <span>•</span>
                    <span>{wk.nationality}</span>
                    <span>•</span>
                    <span>{wk.academyOrigin}</span>
                  </div>

                  {/* Playstyle Badge */}
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="text-[11px] font-black px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      {reportLvl >= 2 ? `Playstyle: ${wk.rawPlaystyle}` : "Playstyle: Unverified (Stage 2)"}
                    </span>
                  </div>

                  {/* Scout Background Story */}
                  <p className="text-xs text-[var(--text-secondary)] mt-3 line-clamp-3 italic leading-relaxed bg-[var(--bg-primary)]/70 p-2.5 rounded-xl border border-[var(--border-color)]">
                    "{wk.backgroundStory}"
                  </p>
                </div>

                {/* Potential & Scout Ratings */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs py-2 px-3 paper-bg rounded-xl border border-[var(--border-color)] font-mono tabular-nums">
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">OVR</span>
                    <span className="font-bold text-[var(--text-primary)]">
                      {reportLvl >= 3 ? wk.ovr : `~${wk.ovr}`}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">Potential</span>
                    <span className="font-black text-amber-600 dark:text-amber-400">
                      {wk.potentialMin}–{wk.potentialMax}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">Confidence</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-300">{wk.scoutConfidence}%</span>
                  </div>
                </div>

                {/* Scout En Route Notice */}
                {wk.scoutingPending && !isSigned && !isLost && (
                  <div className="px-2.5 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 flex items-center justify-between font-mono">
                    <span className="flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" /> Stage {wk.scoutingPending.targetLevel} Scouting
                    </span>
                    <span>{wk.scoutingPending.daysRemaining}d left</span>
                  </div>
                )}

                {/* License Lock Strip */}
                {lockInfo.locked && !isSigned && !isLost && (
                  <div className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[10px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Requires {lockInfo.reqTier.replace("_", " ")} License & {lockInfo.minRep}+ Rep
                    </span>
                  </div>
                )}

                {/* Rival Agency Ticker Alert */}
                {isChased && !isSigned && !isLost && topRival && (
                  <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      <div className="truncate">
                        <span className="font-bold text-rose-700 dark:text-rose-300 block truncate">
                          Chased by {topRival.agentName}
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)]">
                          {topRival.agencyName}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono tabular-nums font-black text-rose-600 dark:text-rose-400 whitespace-nowrap bg-rose-500/15 px-2 py-0.5 rounded">
                      {topRival.daysLeft}d Left
                    </span>
                  </div>
                )}

                {/* Actions & Status */}
                <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">Est. Market Value</span>
                    <span className="text-xs font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      €{wk.estimatedValue}M
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedWonderkid(wk)}
                      className="px-3 min-h-[44px] py-2 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 transition-colors"
                      title="Inspect full scouting report & family demands"
                    >
                      <Search className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                      <span>Dossier</span>
                    </button>

                    {isSigned ? (
                      <span className="px-3.5 min-h-[44px] py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Signed
                      </span>
                    ) : isLost ? (
                      <span className="px-3.5 min-h-[44px] py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-300 font-bold text-xs flex items-center">
                        Lost to Rival
                      </span>
                    ) : (
                      <button
                        onClick={() => handleOpenPitch(wk)}
                        className={`px-4 min-h-[44px] py-2 rounded-xl font-black text-xs transition-all flex items-center gap-1.5 ${
                          lockInfo.locked
                            ? "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)]"
                            : "bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 hover:brightness-110 shadow-lg shadow-amber-500/20"
                        }`}
                      >
                        {lockInfo.locked ? <Lock className="w-3.5 h-3.5" /> : <UserCheck className="w-4 h-4" />}
                        Pitch
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL: WONDERKID SCOUTING & FAMILY DOSSIER */}
      {liveSelectedWonderkid && (() => {
        const wk = liveSelectedWonderkid;
        const reportLvl = wk.reportLevel ?? 1;
        const nextLvl = Math.min(3, reportLvl + 1) as 2 | 3;
        const scoutQuote = getScoutingUpgradeCostAndDays(nextLvl, wk.estimatedValue, "ACADEMY");
        const canAffordScout = agent.funds >= scoutQuote.cost;
        const lockInfo = isWonderkidLocked(wk);

        return (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4">
            <div className="relative w-full max-w-2xl paper-darker border border-indigo-500/40 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
              <div className="p-4 sm:p-5 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-600 dark:text-indigo-300 font-black flex items-center justify-center text-sm font-mono shrink-0">
                    {wk.position}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)] truncate">
                        {wk.name}
                      </h3>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/40">
                        {reportLvl >= 2 ? wk.rarityTier : `Stage ${reportLvl}/3 Intel`}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      Age {wk.age} • {wk.nationality} • {wk.academyOrigin}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedWonderkid(null)}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold text-xl"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
                {/* Key Scouting Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono tabular-nums">
                  <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] text-[var(--text-muted)] block uppercase">Current OVR</span>
                    <span className="text-lg font-black text-[var(--text-primary)]">{reportLvl >= 3 ? wk.ovr : `~${wk.ovr}`}</span>
                  </div>
                  <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] text-[var(--text-muted)] block uppercase">Est. Ceiling</span>
                    <span className="text-lg font-black text-amber-600 dark:text-amber-400">
                      {wk.potentialMin}–{wk.potentialMax}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] text-[var(--text-muted)] block uppercase">Confidence</span>
                    <span className="text-lg font-black text-indigo-600 dark:text-indigo-400">{wk.scoutConfidence}%</span>
                  </div>
                  <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] text-[var(--text-muted)] block uppercase">Est. Value</span>
                    <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">€{wk.estimatedValue}M</span>
                  </div>
                </div>

                {lockInfo.locked && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 font-bold flex items-center gap-2">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>
                      Representation gated: requires {lockInfo.reqTier.replace("_", " ")} FIFA License and {lockInfo.minRep}+ Agency Reputation.
                    </span>
                  </div>
                )}

                {/* Scout Narrative & Playstyle */}
                <div className="p-4 rounded-2xl paper-bg border border-[var(--border-color)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                      Chief Scout Evaluation • {reportLvl >= 2 ? wk.rawPlaystyle : "Playstyle Locked (Stage 2)"}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed italic">
                    "{wk.backgroundStory}"
                  </p>
                </div>

                {/* Stage 3 Deep Fog-of-War Audit */}
                {reportLvl >= 3 ? (
                  <div className="p-4 rounded-2xl paper-bg border border-purple-500/30 space-y-2 text-xs">
                    <span className="text-[10px] font-black uppercase text-purple-600 dark:text-purple-300 block">
                      Stage 3 Deep Verification: Bust Risk & Entourage
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono">
                      <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)]">
                        <span className="text-[10px] text-[var(--text-muted)] block">Development Curve</span>
                        <strong className="text-[var(--text-primary)]">{(wk.hiddenDevArchetype || "STEADY").replace("_", " ")}</strong>
                      </div>
                      <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)]">
                        <span className="text-[10px] text-[var(--text-muted)] block">Bust Risk</span>
                        <strong className={wk.hiddenBustRisk === "HIGH" || wk.hiddenBustRisk === "VOLATILE" ? "text-rose-500" : "text-emerald-500"}>
                          {wk.hiddenBustRisk || "MODERATE"}
                        </strong>
                      </div>
                    </div>
                    {wk.entourageProfile && (
                      <p className="text-[var(--text-secondary)]">
                        <strong className="text-[var(--text-primary)]">Family / Entourage:</strong> {wk.entourageProfile}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl paper-bg border border-dashed border-[var(--border-color)] text-xs text-[var(--text-muted)] text-center">
                    🔒 Stage 3 Youth Audit locked. Commission deeper scouting to reveal true bust risk, development trajectory, and entourage profile before risking a signing advance.
                  </div>
                )}

                {/* Family Expectations & Risks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                    <span className="text-xs font-black uppercase text-amber-700 dark:text-amber-400 block">
                      Family Representation Demands
                    </span>
                    <ul className="text-xs text-[var(--text-secondary)] space-y-1.5 font-medium">
                      <li>• Signing Advance: <strong className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">€{wk.familyDemands.signingBonus.toLocaleString()}</strong></li>
                      <li>• Private Schooling: <strong>{wk.familyDemands.schoolingArrangement ? "Mandatory" : "Optional"}</strong></li>
                      <li>• Family Relocation: <strong>{wk.familyDemands.familyRelocation ? "Requested" : "Not Needed"}</strong></li>
                      <li>• Suitors Tracking: <strong>{wk.marketInterestCount || 3} Clubs</strong></li>
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-2">
                    <span className="text-xs font-black uppercase text-rose-700 dark:text-rose-400 block">
                      Risk Factors & Rival Super-Agents
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {wk.riskFactors.map((rf, i) => (
                        <span key={i} className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                          {rf}
                        </span>
                      ))}
                    </div>
                    {wk.rivalAgentsChasing.length > 0 && (
                      <div className="pt-2 border-t border-rose-500/20 text-xs text-rose-700 dark:text-rose-200 space-y-1">
                        {wk.rivalAgentsChasing.map((riv, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-2">
                            <span className="truncate">{riv.agentName} ({riv.agencyName})</span>
                            <span className="font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400 shrink-0">{riv.daysLeft}d left</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[var(--bg-secondary)] border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setSelectedWonderkid(null)}
                  className="px-4 min-h-[44px] py-2.5 rounded-xl paper-bg hover:text-[var(--text-primary)] text-[var(--text-secondary)] text-xs font-bold border border-[var(--border-color)]"
                >
                  Close
                </button>

                <div className="flex flex-wrap items-center gap-2 ml-auto">
                  {reportLvl < 3 && !checkIsSigned(wk) && wk.representationPitchStatus !== "LOST_TO_RIVAL" && (
                    wk.scoutingPending ? (
                      <span className="px-3.5 min-h-[44px] py-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-bold text-xs font-mono flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        Stage {wk.scoutingPending.targetLevel} ({wk.scoutingPending.daysRemaining}d)
                      </span>
                    ) : (
                      <button
                        disabled={!canAffordScout || !onCommissionWonderkidScout}
                        onClick={() => onCommissionWonderkidScout && onCommissionWonderkidScout(wk.id, nextLvl, scoutQuote.cost, scoutQuote.days)}
                        className={`px-4 min-h-[44px] py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                          canAffordScout && onCommissionWonderkidScout
                            ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow"
                            : "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)] cursor-not-allowed"
                        }`}
                      >
                        <Eye className="w-4 h-4" />
                        Scout Stage {nextLvl} (€{scoutQuote.cost.toLocaleString()} • {scoutQuote.days}d)
                      </button>
                    )
                  )}

                  {!checkIsSigned(wk) && wk.representationPitchStatus !== "LOST_TO_RIVAL" && (
                    <button
                      onClick={() => {
                        const target = wk;
                        setSelectedWonderkid(null);
                        handleOpenPitch(target);
                      }}
                      className="px-5 min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-xs hover:brightness-110 transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20"
                    >
                      <UserCheck className="w-4 h-4" /> Launch Pitch
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL: INTERACTIVE WONDERKID REPRESENTATION PITCH */}
      {pitchingWk && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4">
          <div className="relative w-full max-w-2xl paper-darker border border-amber-500/40 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-xl shadow-lg shrink-0">
                  ★
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)] truncate">
                    Sign Wonderkid: {pitchingWk.name}
                  </h3>
                  <p className="text-xs text-amber-600 dark:text-amber-300 font-medium truncate">
                    Age {pitchingWk.age} • {pitchingWk.position} • {pitchingWk.academyOrigin}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPitchingWk(null)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold text-xl"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Family Demands & Rival Pressure Banner */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-amber-400">
                    Family Demands & Expectations
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    Demanded Bonus: €{pitchingWk.familyDemands.signingBonus.toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-secondary)]">
                    🎓 Schooling Support: {pitchingWk.familyDemands.schoolingArrangement ? "Required" : "Optional"}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-secondary)]">
                    🏡 Family Relocation: {pitchingWk.familyDemands.familyRelocation ? "Requested" : "Not Required"}
                  </span>
                </div>
              </div>

              {/* Pitch Customizer Form */}
              <div className="space-y-4">
                {/* 1. Signing Bonus Advance */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-emerald-400" /> Agency Signing Bonus Advance
                    </label>
                    <span className="font-mono font-bold text-emerald-400">
                      €{signingBonusOffer.toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10000}
                    max={100000}
                    step={5000}
                    value={signingBonusOffer}
                    onChange={(e) => setSigningBonusOffer(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                  <span className="text-[10px] text-[var(--text-muted)] block">
                    Paid directly from agency treasury. Higher bonus severely discourages rival super-agents.
                  </span>
                </div>

                {/* 2. Commission Cut */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-[var(--text-primary)]">
                      Agency Commission Fee (FFAR Cap: {maxCommissionCap}%)
                    </label>
                    <span className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">{Math.min(commissionCut, maxCommissionCap)}%</span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={maxCommissionCap}
                    step={1}
                    value={Math.min(commissionCut, maxCommissionCap)}
                    onChange={(e) => setCommissionCut(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>

                {/* 3. Schooling & Education Support Package */}
                <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <School className="w-5 h-5 text-indigo-400" />
                    <div>
                      <span className="text-xs font-bold text-[var(--text-primary)] block">
                        Include Private Schooling & Education Guarantee
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        Provides accredited language tutoring & diploma support.
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={schoolingSupport}
                    onChange={(e) => setSchoolingSupport(e.target.checked)}
                    className="w-5 h-5 accent-amber-500 rounded"
                  />
                </div>

                {/* 4. Sporting Pathway Promise */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--text-primary)] block">
                    Core Sporting Development Promise
                  </label>
                  <select
                    value={pitchPromise}
                    onChange={(e) => setPitchPromise(e.target.value)}
                    className="w-full p-3 rounded-xl paper-bg text-xs font-bold text-[var(--text-primary)] border border-[var(--border-color)]"
                  >
                    <option value="Guarantee fast-track first team pathway & elite European exposure">
                      🚀 Fast-track First Team Pathway & Elite European Exposure
                    </option>
                    <option value="Protect early development with patient domestic growth before big move">
                      🛡️ Patient Domestic Growth & Protection from Premature Pressure
                    </option>
                    <option value="Target immediate Champions League powerhouse signing within 2 years">
                      🏆 Immediate Champions League Powerhouse Signing within 2 Years
                    </option>
                  </select>
                </div>
              </div>

              {pitchFeedback && (
                <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs text-center animate-pulse">
                  {pitchFeedback}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[var(--bg-secondary)] border-t border-[var(--border-color)] flex items-center justify-between gap-3">
              <button
                onClick={() => setPitchingWk(null)}
                className="px-4 min-h-[44px] py-2.5 rounded-xl paper-bg hover:text-[var(--text-primary)] text-[var(--text-secondary)] text-xs font-bold border border-[var(--border-color)]"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmPitch}
                className="px-5 min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-xs hover:brightness-110 transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20"
              >
                <UserCheck className="w-4 h-4" /> Submit Pitch (€{signingBonusOffer.toLocaleString()})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
