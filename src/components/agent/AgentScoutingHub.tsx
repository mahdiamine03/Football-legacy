import { makeUniqueId } from "../../utils/uniqueId";
import React, { useState, useEffect, useMemo } from "react";
import {
  AgentClient,
  AgentProfileState,
  AgentScout,
  RawWonderkidTalent,
  ScoutedProspect,
  ScoutFocus,
  ScoutRegion,
  ScoutType,
  ScoutingRegionProfile,
  ScoutingHistoryLogItem,
  WonderkidAcademyHub,
  PendingRepresentationApproach,
} from "../../types/agentCareer";
import {
  AGENCY_TIER_RANK,
  INITIAL_SCOUT_CANDIDATES,
  LICENSE_TIER_SPECS,
  REPRESENTATION_SERVICES,
  SCOUTING_REGIONS_CONFIG,
  SCOUT_TYPE_DESCRIPTIONS,
  calculateAgentScoutingTitle,
  generateRealisticProspect,
  getRequiredTier,
  getScoutingUpgradeCostAndDays,
  pitchPlayerRepresentation,
} from "../../engine/AgentCareerEngine";
import { inferPlayerLeagueTier, inferPlayerRegion } from "../../data/september2026Roster";
import {
  Compass,
  Users,
  Star,
  Search,
  ShieldCheck,
  DollarSign,
  Award,
  CheckCircle2,
  XCircle,
  ArrowRight,
  UserPlus,
  Target,
  Globe,
  Briefcase,
  TrendingUp,
  FileText,
  AlertTriangle,
  Zap,
  Lock,
  Eye,
  History,
  Info,
  Flame,
  Clock,
} from "lucide-react";
import ClubLogo from "../ClubLogo";
import { AgentWonderkidAcademyView } from "./AgentWonderkidAcademyView";
import { HorizontalTabStrip } from "./HorizontalTabStrip";
import { PlayerAttributeRadar, CareerArcChart, RadarStats } from "./PlayerDossierVisuals";
import { playSound } from "../../utils/audio";

function deriveProspectRadar(prospect: ScoutedProspect): RadarStats {
  const base = prospect.reportLevel >= 3 ? prospect.actualOvr : prospect.estimatedOvr;
  let hash = 0;
  for (let i = 0; i < prospect.name.length; i++) {
    hash = (hash * 31 + prospect.name.charCodeAt(i)) % 997;
  }
  const jitter = (offset: number) => (((hash + offset * 37) % 11) - 5);
  const clamp = (v: number) => Math.max(32, Math.min(96, Math.round(v)));
  const pos = prospect.position;

  if (pos === "GK") {
    return {
      pace: clamp(base - 20 + jitter(1)),
      shooting: clamp(base - 26 + jitter(2)),
      passing: clamp(base - 6 + jitter(3)),
      dribbling: clamp(base - 18 + jitter(4)),
      defending: clamp(base + 4 + jitter(5)),
      physical: clamp(base + 2 + jitter(6)),
    };
  }
  if (["CB", "LB", "RB"].includes(pos)) {
    const isFullback = pos === "LB" || pos === "RB";
    return {
      pace: clamp(base + (isFullback ? 4 : -4) + jitter(1)),
      shooting: clamp(base - 22 + jitter(2)),
      passing: clamp(base - (isFullback ? 2 : 7) + jitter(3)),
      dribbling: clamp(base - (isFullback ? 3 : 12) + jitter(4)),
      defending: clamp(base + 5 + jitter(5)),
      physical: clamp(base + (isFullback ? -1 : 5) + jitter(6)),
    };
  }
  if (["CDM", "CM", "CAM", "LM", "RM"].includes(pos)) {
    const isAttacking = pos === "CAM" || pos === "LM" || pos === "RM";
    const isHolding = pos === "CDM";
    return {
      pace: clamp(base + (isAttacking ? 3 : -3) + jitter(1)),
      shooting: clamp(base + (isAttacking ? 0 : -9) + jitter(2)),
      passing: clamp(base + 5 + jitter(3)),
      dribbling: clamp(base + (isAttacking ? 5 : 1) + jitter(4)),
      defending: clamp(base + (isHolding ? 5 : isAttacking ? -18 : -4) + jitter(5)),
      physical: clamp(base + (isHolding ? 3 : -4) + jitter(6)),
    };
  }
  // Forwards (ST, CF, LW, RW)
  const isWinger = pos === "LW" || pos === "RW";
  return {
    pace: clamp(base + (isWinger ? 6 : 2) + jitter(1)),
    shooting: clamp(base + (isWinger ? 0 : 5) + jitter(2)),
    passing: clamp(base - (isWinger ? 1 : 6) + jitter(3)),
    dribbling: clamp(base + (isWinger ? 6 : 1) + jitter(4)),
    defending: clamp(base - 30 + jitter(5)),
    physical: clamp(base + (isWinger ? -7 : 1) + jitter(6)),
  };
}

interface Props {
  scouts: AgentScout[];
  prospects: ScoutedProspect[];
  agent: AgentProfileState;
  currentYear?: number;
  clients?: AgentClient[];
  academies?: WonderkidAcademyHub[];
  rawWonderkids?: RawWonderkidTalent[];
  scoutingHistory?: ScoutingHistoryLogItem[];
  onHireScout: (scout: AgentScout) => void;
  onFireScout: (scoutId: string) => void;
  onSignNewClient: (client: AgentClient, signingIncentive?: number) => void;
  onUpdateProspects?: (prospects: ScoutedProspect[]) => void;
  onAddScoutingHistory?: (item: ScoutingHistoryLogItem) => void;
  onAssignScoutMission?: (scoutId: string, assignment: NonNullable<AgentScout["currentAssignment"]>) => void;
  onUpgradeAcademy?: (academyId: string) => void;
  onPitchRawWonderkid?: (
    wonderkidId: string,
    pitchPackage: {
      signingBonus: number;
      promiseText: string;
      commissionCut: number;
      schoolingSupport: boolean;
    }
  ) => void;
  onCommissionProspectScout?: (
    prospectId: string,
    targetLevel: 2 | 3,
    cost: number,
    days: number
  ) => void;
  onCommissionWonderkidScout?: (
    wonderkidId: string,
    targetLevel: 2 | 3,
    cost: number,
    days: number
  ) => void;
  pendingApproaches?: PendingRepresentationApproach[];
  onSubmitRepresentationApproach?: (
    prospect: ScoutedProspect,
    terms: {
      durationYears: number;
      exclusive: boolean;
      commissionPercent: number;
      servicesOffered: string[];
      terminationCondition: string;
      promise: string;
      signingBonus: number;
    }
  ) => { outcome: "PENDING" | "ACCEPTED" | "REJECTED" | "BLOCKED"; message: string; factors: string[] };
  onRespondToCounterApproach?: (approachId: string, accept: boolean) => void;
}

export const AgentScoutingHub: React.FC<Props> = ({
  scouts,
  prospects,
  agent,
  currentYear = 2026,
  clients = [],
  academies = [],
  rawWonderkids = [],
  scoutingHistory: externalScoutingHistory,
  onHireScout,
  onFireScout,
  onSignNewClient,
  onUpdateProspects,
  onAddScoutingHistory,
  onAssignScoutMission,
  onUpgradeAcademy,
  onPitchRawWonderkid,
  onCommissionProspectScout,
  onCommissionWonderkidScout,
  pendingApproaches = [],
  onSubmitRepresentationApproach,
  onRespondToCounterApproach,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    "WONDERKID_ACADEMY" | "DISCOVERED_POOL" | "SCOUTING_NETWORK" | "SCOUT_STAFF" | "SCOUTING_MISSIONS" | "HISTORY_LOG"
  >("DISCOVERED_POOL");

  const currentLicenseSpec = LICENSE_TIER_SPECS[agent.agencyTier] || LICENSE_TIER_SPECS.LOCAL;
  const maxAllowedCommission = currentLicenseSpec.commissionCap;

  // Filters for Player Market (Discovered Pool)
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<string>("ALL");
  const [leagueTierFilter, setLeagueTierFilter] = useState<"ALL" | "TOP_5" | "TIER_2" | "LOWER_DIV" | "ACADEMY">("ALL");
  const [contractStatusFilter, setContractStatusFilter] = useState<
    "ALL" | "UNREPRESENTED" | "EXPIRING_SOON" | "FREE_AGENT" | "HAS_RIVAL_AGENT"
  >("ALL");
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [wonderkidsOnly, setWonderkidsOnly] = useState(false);
  const [rarityFilter, setRarityFilter] = useState<string>("ALL");
  const [posFilter, setPosFilter] = useState("ALL");
  const [ageFilter, setAgeFilter] = useState("ALL");
  const [visibleCount, setVisibleCount] = useState(24);

  // Scouting Dossier Modal
  const [selectedProspect, setSelectedProspect] = useState<ScoutedProspect | null>(null);

  // Pitch / Representation Agreement Modal State
  const [pitchProspect, setPitchProspect] = useState<ScoutedProspect | null>(null);
  const [pitchType, setPitchType] = useState<"SPORTING" | "FINANCIAL" | "BRAND" | "MENTORSHIP">("SPORTING");
  const [commissionCut, setCommissionCut] = useState(Math.min(7, maxAllowedCommission));
  const [agreementDurationYears, setAgreementDurationYears] = useState<number>(2);
  const [agreementExclusive, setAgreementExclusive] = useState<boolean>(true);
  const [agreementServices, setAgreementServices] = useState<string[]>([
    "Contract Negotiation",
    "Transfer Representation",
    "Career & Playing-Time Advisory",
  ]);
  const [terminationCondition, setTerminationCondition] = useState<string>(
    "30-day mutual notice or breach of fiduciary duty"
  );
  const [pitchPromise, setPitchPromise] = useState("Guarantee first-team pathway and elite mentorship");
  const [signingIncentiveOffer, setSigningIncentiveOffer] = useState<number>(0);
  const [pitchResult, setPitchResult] = useState<{
    success: boolean;
    isPending?: boolean;
    factors?: string[];
    canCounter?: boolean;
    counterDemands?: {
      maxCommission: number;
      requiredPromise?: string;
      signingIncentiveNeeded?: number;
      reason: string;
    };
    trust: number;
    playerResponse: string;
    rejectionReason?: string;
    newClient?: AgentClient;
  } | null>(null);

  // New Mission Form State
  const [selectedMissionScout, setSelectedMissionScout] = useState<string>(scouts[0]?.id || "");
  const [missionRegion, setMissionRegion] = useState<ScoutRegion>("SOUTH_AMERICA");
  const [missionFocus, setMissionFocus] = useState<ScoutFocus>("YOUTH_WONDERKIDS");
  const [missionPos, setMissionPos] = useState<string>("ANY");
  const [missionDurationDays, setMissionDurationDays] = useState<number>(14);
  const [missionNotice, setMissionNotice] = useState<string | null>(null);

  // Local State for Discovered Prospects & History synced with parent
  const [prospectPool, setProspectPool] = useState<ScoutedProspect[]>(prospects);
  useEffect(() => {
    setProspectPool(prospects);
  }, [prospects]);

  const updateProspectPool = (updater: (prev: ScoutedProspect[]) => ScoutedProspect[]) => {
    setProspectPool((prev) => {
      const next = updater(prev);
      if (onUpdateProspects) onUpdateProspects(next);
      return next;
    });
  };

  const [scoutingHistory, setScoutingHistory] = useState<ScoutingHistoryLogItem[]>(
    externalScoutingHistory || []
  );

  useEffect(() => {
    if (externalScoutingHistory) {
      setScoutingHistory(externalScoutingHistory);
    }
  }, [externalScoutingHistory]);

  useEffect(() => {
    if (!selectedProspect && !pitchProspect) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (pitchProspect) setPitchProspect(null);
        else if (selectedProspect) setSelectedProspect(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProspect, pitchProspect]);

  const appendScoutingHistory = (entry: ScoutingHistoryLogItem) => {
    setScoutingHistory((prev) => [entry, ...prev].slice(0, 40));
    if (onAddScoutingHistory) onAddScoutingHistory(entry);
  };

  // Derived Title (memoized)
  const { wonderkidsCount, generationalCount, legacyTitle } = useMemo(() => {
    let wk = 0;
    let gen = 0;
    for (const p of prospectPool) {
      if (p.isWonderkid) wk++;
      if (p.rarityTier === "Generational") gen++;
    }
    return {
      wonderkidsCount: wk,
      generationalCount: gen,
      legacyTitle: calculateAgentScoutingTitle(wk, gen),
    };
  }, [prospectPool]);

  const getProspectRegion = (p: ScoutedProspect): string =>
    p.regionKey || inferPlayerRegion(p.nationality);

  const getProspectLeagueTier = (p: ScoutedProspect): "TOP_5" | "TIER_2" | "LOWER_DIV" | "ACADEMY" =>
    p.leagueTier || inferPlayerLeagueTier(p.club?.league || "", p.club?.name, p.age);

  const isProspectEligible = (p: ScoutedProspect): boolean => {
    const req = getRequiredTier(p.actualOvr, p.marketValue, p.isWonderkid, p.actualPotential);
    return (
      (AGENCY_TIER_RANK[agent.agencyTier] || 1) >= (AGENCY_TIER_RANK[req.requiredTier] || 1) &&
      (agent.reputation || 0) >= req.minRep
    );
  };

  useEffect(() => {
    setVisibleCount(24);
  }, [searchQuery, selectedRegionFilter, leagueTierFilter, contractStatusFilter, eligibleOnly, wonderkidsOnly, rarityFilter, posFilter, ageFilter]);

  // Keep selectedProspect synced if parent updates scoutingPending / reportLevel
  useEffect(() => {
    if (!selectedProspect) return;
    const latest = prospectPool.find((p) => p.id === selectedProspect.id);
    if (latest && latest !== selectedProspect) {
      setSelectedProspect(latest);
    }
  }, [prospectPool]);

  // Filtered List (memoized across 850+ prospects)
  const filteredProspects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const agentRank = AGENCY_TIER_RANK[agent.agencyTier] || 1;
    const agentRep = agent.reputation || 0;
    return prospectPool.filter((p) => {
      if (q) {
        const hit =
          p.name.toLowerCase().includes(q) ||
          (p.club?.name || "").toLowerCase().includes(q) ||
          (p.nationality || "").toLowerCase().includes(q) ||
          (p.club?.league || "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (selectedRegionFilter !== "ALL" && getProspectRegion(p) !== selectedRegionFilter) {
        return false;
      }
      if (leagueTierFilter !== "ALL" && getProspectLeagueTier(p) !== leagueTierFilter) {
        return false;
      }
      if (contractStatusFilter === "UNREPRESENTED" && p.currentAgentName) return false;
      if (contractStatusFilter === "HAS_RIVAL_AGENT" && !p.currentAgentName) return false;
      if (contractStatusFilter === "EXPIRING_SOON" && (p.contract?.yearsLeft ?? 2) > 1) return false;
      if (
        contractStatusFilter === "FREE_AGENT" &&
        !(p.club?.name?.toLowerCase().includes("free") || (p.contract?.yearsLeft ?? 2) === 0)
      ) {
        return false;
      }
      if (eligibleOnly) {
        const req = getRequiredTier(p.actualOvr, p.marketValue, p.isWonderkid, p.actualPotential);
        if (agentRank < (AGENCY_TIER_RANK[req.requiredTier] || 1) || agentRep < req.minRep) {
          return false;
        }
      }
      if (wonderkidsOnly && !p.isWonderkid) return false;
      if (rarityFilter !== "ALL" && p.rarityTier !== rarityFilter) return false;
      if (posFilter !== "ALL") {
        const pos = (p.position || "").toUpperCase();
        if (posFilter === "ST" && !["ST", "CF", "LW", "RW"].includes(pos)) return false;
        if (posFilter === "CAM" && !["CAM", "LW", "RW"].includes(pos)) return false;
        if (posFilter === "CM" && !["CM", "CDM", "LM", "RM", "CAM"].includes(pos)) return false;
        if (posFilter === "CB" && !["CB", "LB", "RB", "LWB", "RWB"].includes(pos)) return false;
        if (posFilter === "GK" && pos !== "GK") return false;
      }
      if (ageFilter === "U18" && p.age > 18) return false;
      if (ageFilter === "U21" && p.age > 21) return false;
      return true;
    });
  }, [
    prospectPool,
    searchQuery,
    selectedRegionFilter,
    leagueTierFilter,
    contractStatusFilter,
    eligibleOnly,
    wonderkidsOnly,
    rarityFilter,
    posFilter,
    ageFilter,
    agent.agencyTier,
    agent.reputation,
  ]);

  const displayedProspects = useMemo(
    () => filteredProspects.slice(0, visibleCount),
    [filteredProspects, visibleCount]
  );

  const availableScoutsToHire = useMemo(
    () => INITIAL_SCOUT_CANDIDATES.filter((c) => !scouts.some((s) => s.id === c.id)),
    [scouts]
  );

  const handleOpenPitchModal = (prospect: ScoutedProspect) => {
    setPitchProspect(prospect);
    setPitchResult(null);
    setCommissionCut(Math.min(maxAllowedCommission, Math.max(4, maxAllowedCommission - 1)));
    setSigningIncentiveOffer(0);
    setPitchPromise(
      prospect.isWonderkid
        ? "Guarantee first-team pathway and rapid tactical development"
        : "Secure maximum wage tier and lucrative commercial endorsements"
    );
  };

  const handleExecutePitch = (useIncentive: number = signingIncentiveOffer) => {
    if (!pitchProspect) return;
    if (useIncentive > 0 && agent.funds < useIncentive) {
      setPitchResult({
        success: false,
        canCounter: true,
        trust: 0,
        playerResponse: `Your available funds (€${agent.funds.toLocaleString()}) are below your €${useIncentive.toLocaleString()} signing support offer.`,
        rejectionReason: "Insufficient funds for signing support",
      });
      return;
    }

    // Use the full Representation Agreement pipeline (with realistic 2-5 day player deliberation & anti-duplicate checks)
    if (onSubmitRepresentationApproach) {
      const outcome = onSubmitRepresentationApproach(pitchProspect, {
        durationYears: agreementDurationYears,
        exclusive: agreementExclusive,
        commissionPercent: commissionCut,
        servicesOffered: agreementServices,
        terminationCondition,
        promise: pitchPromise,
        signingBonus: useIncentive,
      });
      setPitchResult({
        success: outcome.outcome === "ACCEPTED" || outcome.outcome === "PENDING",
        isPending: outcome.outcome === "PENDING",
        factors: outcome.factors,
        canCounter: false,
        trust: 54,
        playerResponse: outcome.message,
        rejectionReason: outcome.outcome === "REJECTED" || outcome.outcome === "BLOCKED" ? outcome.outcome : undefined,
      });
      return;
    }

    const res = pitchPlayerRepresentation(
      pitchProspect,
      agent,
      pitchType,
      commissionCut,
      pitchPromise,
      useIncentive,
      currentYear
    );
    setPitchResult(res);

    if (res.success && res.newClient) {
      // STRICT: Only add to agency if successful, and deduct any signing incentive offered
      onSignNewClient(res.newClient, useIncentive);

      // Add to scouting history
      appendScoutingHistory({
        id: makeUniqueId("hist"),
        playerName: pitchProspect.name,
        discoveredYear: currentYear,
        discoveredAge: pitchProspect.age,
        region: "EUROPE",
        scoutedRating: `${pitchProspect.estimatedPotentialMin}-${pitchProspect.estimatedPotentialMax} Potential`,
        actualPeakOvr: pitchProspect.actualPotential,
        outcome: pitchProspect.rarityTier === "Generational" ? "GENERATIONAL_SUCCESS" : "ELITE_SIGNING",
        agentDecision: `Successfully signed representation agreement (${commissionCut}% commission, ${pitchType} strategy).`,
      });

      // Update status to SIGNED
      updateProspectPool((prev) =>
        prev.map((p) => (p.id === pitchProspect.id ? { ...p, scoutStatus: "SIGNED" } : p))
      );
    } else if (res.canCounter) {
      playSound("negotiation_tension");
    } else if (!res.canCounter) {
      playSound("fail");
      // Outright refusal - mark as REJECTED so player is NOT added
      updateProspectPool((prev) =>
        prev.map((p) => (p.id === pitchProspect.id ? { ...p, scoutStatus: "REJECTED" } : p))
      );

      appendScoutingHistory({
        id: makeUniqueId("hist"),
        playerName: pitchProspect.name,
        discoveredYear: currentYear,
        discoveredAge: pitchProspect.age,
        region: "EUROPE",
        scoutedRating: `${pitchProspect.estimatedPotentialMin}-${pitchProspect.estimatedPotentialMax} Potential`,
        actualPeakOvr: pitchProspect.actualPotential,
        outcome: "LOST_TO_RIVAL",
        agentDecision: `Pitch rejected: Player declined representation proposal (${res.rejectionReason || "Terms insufficient"}).`,
      });
    }
  };

  const handleAcceptPlayerCounter = () => {
    if (!pitchResult?.counterDemands || !pitchProspect) return;
    const demands = pitchResult.counterDemands;
    setCommissionCut(demands.maxCommission);
    if (demands.requiredPromise) {
      setPitchPromise(demands.requiredPromise);
    }
    const incentive = demands.signingIncentiveNeeded || 0;
    if (incentive > 0 && agent.funds < incentive) {
      setPitchResult({
        ...pitchResult,
        success: false,
        playerResponse: `You need €${incentive.toLocaleString()} in agency capital to meet ${pitchProspect.name}'s signing incentive demand (Available: €${agent.funds.toLocaleString()}).`,
      });
      return;
    }
    setSigningIncentiveOffer(incentive);

    // Re-run pitch with accepted counter terms
    const res = pitchPlayerRepresentation(
      pitchProspect,
      agent,
      pitchType,
      demands.maxCommission,
      demands.requiredPromise || pitchPromise,
      incentive,
      currentYear
    );
    setPitchResult(res);

    if (res.success && res.newClient) {
      onSignNewClient(res.newClient, incentive);
      appendScoutingHistory({
        id: makeUniqueId("hist"),
        playerName: pitchProspect.name,
        discoveredYear: currentYear,
        discoveredAge: pitchProspect.age,
        region: "EUROPE",
        scoutedRating: `${pitchProspect.estimatedPotentialMin}-${pitchProspect.estimatedPotentialMax} Potential`,
        actualPeakOvr: pitchProspect.actualPotential,
        outcome: pitchProspect.rarityTier === "Generational" ? "GENERATIONAL_SUCCESS" : "ELITE_SIGNING",
        agentDecision: `Signed after meeting player counter-demands (${demands.maxCommission}% commission).`,
      });
      updateProspectPool((prev) =>
        prev.map((p) => (p.id === pitchProspect.id ? { ...p, scoutStatus: "SIGNED" } : p))
      );
    }
  };

  const handleCompromisePlayerCounter = () => {
    if (!pitchResult?.counterDemands || !pitchProspect || pitchProspect.scoutStatus === "SIGNED") return;
    const demands = pitchResult.counterDemands;
    // Compromise: midpoint commission rounded, slightly adjusted incentive
    const compromiseCommission = Math.min(10, Math.max(demands.maxCommission, Math.round((commissionCut + demands.maxCommission) / 2)));
    setCommissionCut(compromiseCommission);
    const incentive = demands.signingIncentiveNeeded ? Math.round(demands.signingIncentiveNeeded * 0.85) : 0;
    if (incentive > 0 && agent.funds < incentive) {
      setPitchResult({
        ...pitchResult,
        success: false,
        playerResponse: `Insufficient agency capital (€${incentive.toLocaleString()} required for compromise incentive; available: €${agent.funds.toLocaleString()}).`,
      });
      return;
    }
    setSigningIncentiveOffer(incentive);

    const res = pitchPlayerRepresentation(
      pitchProspect,
      agent,
      pitchType,
      compromiseCommission,
      demands.requiredPromise || pitchPromise,
      incentive,
      currentYear
    );
    setPitchResult(res);

    if (res.success && res.newClient) {
      onSignNewClient(res.newClient, incentive);
      appendScoutingHistory({
        id: makeUniqueId("hist"),
        playerName: pitchProspect.name,
        discoveredYear: currentYear,
        discoveredAge: pitchProspect.age,
        region: "EUROPE",
        scoutedRating: `${pitchProspect.estimatedPotentialMin}-${pitchProspect.estimatedPotentialMax} Potential`,
        actualPeakOvr: pitchProspect.actualPotential,
        outcome: pitchProspect.rarityTier === "Generational" ? "GENERATIONAL_SUCCESS" : "ELITE_SIGNING",
        agentDecision: `Signed via 50/50 compromise counter-offer (${compromiseCommission}% commission).`,
      });
      updateProspectPool((prev) =>
        prev.map((p) => (p.id === pitchProspect.id ? { ...p, scoutStatus: "SIGNED" } : p))
      );
    }
  };

  const handleCommissionReportUpgrade = (prospect: ScoutedProspect) => {
    if (prospect.reportLevel >= 3 || prospect.scoutingPending) return;
    const nextLevel = Math.min(3, prospect.reportLevel + 1) as 2 | 3;
    const leagueTier = getProspectLeagueTier(prospect);
    const { cost, days } = getScoutingUpgradeCostAndDays(nextLevel, prospect.marketValue, leagueTier);
    if (agent.funds < cost) {
      setMissionNotice(`Insufficient funds: Stage ${nextLevel} scouting report on ${prospect.name} requires €${cost.toLocaleString()}.`);
      return;
    }
    if (onCommissionProspectScout) {
      onCommissionProspectScout(prospect.id, nextLevel, cost, days);
      setMissionNotice(`Scout dispatched for Stage ${nextLevel} report on ${prospect.name} (-€${cost.toLocaleString()}, arrives in ${days} days).`);
    } else {
      updateProspectPool((prev) =>
        prev.map((p) =>
          p.id === prospect.id
            ? {
                ...p,
                scoutingPending: {
                  targetLevel: nextLevel,
                  daysRemaining: days,
                  scoutName: scouts[0]?.name || "Chief Scout",
                  costPaid: cost,
                },
              }
            : p
        )
      );
    }
  };

  const handleCreateMission = () => {
    const scout = scouts.find((s) => s.id === selectedMissionScout) || scouts[0];
    if (!scout) return;

    // Generate a newly discovered prospect tailored to mission
    const newProspect = generateRealisticProspect(scout, missionRegion, missionFocus, missionPos, 15, 19, currentYear);

    updateProspectPool((prev) => [newProspect, ...prev]);

    // Update scout assignment immutably via parent handler
    const assignment: NonNullable<AgentScout["currentAssignment"]> = {
      region: missionRegion,
      focus: missionFocus,
      targetAgeMin: 15,
      targetAgeMax: 19,
      targetPosition: missionPos,
      progress: 10,
      durationDays: missionDurationDays,
      daysRemaining: missionDurationDays,
    };
    if (onAssignScoutMission) {
      onAssignScoutMission(scout.id, assignment);
    }

    setMissionNotice(`Scouting mission assigned to ${scout.name}! First report generated for ${newProspect.name} in ${missionRegion.replace("_", " ")}.`);
  };

  return (
    <div id="agent-scouting-hub" className="space-y-4">
      {missionNotice && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between gap-2">
          <span>{missionNotice}</span>
          <button
            onClick={() => setMissionNotice(null)}
            className="text-xs font-semibold px-3 min-h-[36px] py-1 rounded-lg bg-[var(--bg-primary)]/50 hover:bg-[var(--bg-primary)]/80 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Compact Scouting Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[var(--border-color)]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold text-amber-600 dark:text-amber-400">{legacyTitle}</span>
            <span aria-hidden="true">·</span>
            <span>6 Global Scouting Continents</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)] tracking-tight mt-0.5">
            Global Wonderkid Discovery & Prospect Database
          </h2>
        </div>

        {/* Clean Unboxed Tabular Metrics */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums shrink-0">
          <div>
            <span className="text-[var(--text-muted)] font-sans mr-1.5">Scouts</span>
            <strong className="text-sm font-black text-amber-600 dark:text-amber-400">{scouts.length}</strong>
          </div>
          <span className="text-[var(--border-color)]" aria-hidden="true">|</span>
          <div>
            <span className="text-[var(--text-muted)] font-sans mr-1.5">Prospects</span>
            <strong className="text-sm font-black text-emerald-600 dark:text-emerald-400">{prospectPool.length}</strong>
          </div>
          <span className="text-[var(--border-color)]" aria-hidden="true">|</span>
          <div>
            <span className="text-[var(--text-muted)] font-sans mr-1.5">Generational</span>
            <strong className="text-sm font-black text-purple-600 dark:text-purple-400">{generationalCount}</strong>
          </div>
        </div>
      </div>

      {/* Scrollable Sub-Navigation Tabs */}
      <HorizontalTabStrip
        items={[
          { id: "DISCOVERED_POOL", label: "Player Market", count: prospectPool.length, icon: Search },
          { id: "WONDERKID_ACADEMY", label: "Youth Academies", count: rawWonderkids.length, icon: Award },
          { id: "SCOUTING_NETWORK", label: "Global Markets", icon: Globe },
          { id: "SCOUT_STAFF", label: "Scouting Staff", count: scouts.length, icon: Users },
          { id: "SCOUTING_MISSIONS", label: "Assignments", icon: Target },
          { id: "HISTORY_LOG", label: "Recruitment Log", icon: History },
        ]}
        activeId={activeSubTab}
        onChange={(id) => setActiveSubTab(id as any)}
        ariaLabel="Player market sections"
      />

      {/* TAB 0: WONDERKID ACADEMY & 16YO TALENTS */}
      {activeSubTab === "WONDERKID_ACADEMY" && (
        <AgentWonderkidAcademyView
          academies={academies}
          rawWonderkids={rawWonderkids}
          agent={agent}
          existingClients={clients}
          onUpgradeAcademy={onUpgradeAcademy || (() => {})}
          onPitchWonderkid={onPitchRawWonderkid || (() => {})}
          onCommissionWonderkidScout={onCommissionWonderkidScout}
        />
      )}

      {/* TAB 1: PLAYER MARKET & REPRESENTATION OUTREACH */}
      {activeSubTab === "DISCOVERED_POOL" && (
        <div className="space-y-4">
          {/* Active Pending Representation Proposals & Counter-Offers */}
          {pendingApproaches.filter((a) => a.status === "PENDING" || a.status === "COUNTER_OFFER").length > 0 && (
            <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  Active Representation Approaches ({pendingApproaches.filter((a) => a.status === "PENDING" || a.status === "COUNTER_OFFER").length})
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Advance calendar or click Next Event for player decisions
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {pendingApproaches
                  .filter((a) => a.status === "PENDING" || a.status === "COUNTER_OFFER")
                  .map((app) => (
                    <div
                      key={app.id}
                      className="p-3 rounded-lg paper-bg border border-[var(--border-color)] flex flex-col gap-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-[var(--text-primary)]">
                            {app.playerName}{" "}
                            <span className="font-normal text-[var(--text-muted)]">
                              ({app.playerPosition}, {app.playerAge}y · {app.playerClub})
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                            {app.proposedDurationYears}y {app.proposedExclusive ? "Exclusive" : "Non-Exclusive"} · {app.proposedCommissionPercent}% comm
                          </div>
                        </div>
                        {app.status === "PENDING" ? (
                          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
                            {app.daysRemaining}d left
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                            Counter-Offer
                          </span>
                        )}
                      </div>

                      {app.status === "COUNTER_OFFER" && app.counterTerms && onRespondToCounterApproach && (
                        <div className="pt-2 border-t border-[var(--border-color)] space-y-2">
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {app.counterTerms.note}
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onRespondToCounterApproach(app.id, true)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
                            >
                              Accept & Sign Client
                            </button>
                            <button
                              type="button"
                              onClick={() => onRespondToCounterApproach(app.id, false)}
                              className="px-3 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] font-semibold text-[11px]"
                            >
                              Withdraw
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Filters Bar */}
          <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search player, club, league, or nation..."
                  className="w-full pl-9 pr-3 py-2 min-h-[40px] rounded-lg text-xs font-medium paper-bg text-[var(--text-primary)] border border-[var(--border-color)] outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[var(--text-muted)]">
                <span>
                  License Cap: <strong className="text-amber-600 dark:text-amber-400">{currentLicenseSpec.name.split(" ")[0]} ({maxAllowedCommission}% max)</strong>
                </span>
                <span>•</span>
                <span>
                  Showing <strong className="text-[var(--text-primary)]">{displayedProspects.length}</strong> / {filteredProspects.length}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Continent / Region Filter */}
              <select
                value={selectedRegionFilter}
                onChange={(e) => setSelectedRegionFilter(e.target.value)}
                className="px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-bold paper-bg text-[var(--text-primary)] border border-[var(--border-color)]"
              >
                <option value="ALL">All Continents</option>
                <option value="EUROPE">Europe (West & Central)</option>
                <option value="EASTERN_EUROPE">Eastern Europe & Balkans</option>
                <option value="SOUTH_AMERICA">South America</option>
                <option value="AFRICA">Africa</option>
                <option value="NORTH_AMERICA">North & Central America</option>
                <option value="ASIA">Asia & Oceania</option>
              </select>

              {/* Contract & Representation Status Filter */}
              <select
                value={contractStatusFilter}
                onChange={(e) => setContractStatusFilter(e.target.value as any)}
                className="px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-bold paper-bg text-[var(--text-primary)] border border-[var(--border-color)]"
              >
                <option value="ALL">All Contract Situations</option>
                <option value="UNREPRESENTED">Unrepresented (No Agent)</option>
                <option value="EXPIRING_SOON">Contract Expiring (≤1y)</option>
                <option value="FREE_AGENT">Free Agents</option>
                <option value="HAS_RIVAL_AGENT">Represented by Rival</option>
              </select>

              {/* League Tier Filter */}
              <select
                value={leagueTierFilter}
                onChange={(e) => setLeagueTierFilter(e.target.value as any)}
                className="px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-bold paper-bg text-[var(--text-primary)] border border-[var(--border-color)]"
              >
                <option value="ALL">All League Tiers</option>
                <option value="TOP_5">Top-5 European Leagues</option>
                <option value="TIER_2">Tier-2 Global Leagues</option>
                <option value="LOWER_DIV">Lower Divisions & Hidden Gems</option>
                <option value="ACADEMY">U18 Academy & Youth</option>
              </select>

              {/* Rarity Filter */}
              <select
                value={rarityFilter}
                onChange={(e) => setRarityFilter(e.target.value)}
                className="px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-bold paper-bg text-[var(--text-primary)] border border-[var(--border-color)]"
              >
                <option value="ALL">All Talent Tiers</option>
                <option value="Generational">Generational (90+ POT)</option>
                <option value="Elite">Elite (84-89 POT)</option>
                <option value="High Level">High Level (76-83 POT)</option>
                <option value="Professional">Professional (65-75 POT)</option>
              </select>

              {/* Position Filter */}
              <select
                value={posFilter}
                onChange={(e) => setPosFilter(e.target.value)}
                className="px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-bold paper-bg text-[var(--text-primary)] border border-[var(--border-color)]"
              >
                <option value="ALL">All Positions</option>
                <option value="ST">ST / Forward</option>
                <option value="CAM">CAM / Winger</option>
                <option value="CM">CM / Midfield</option>
                <option value="CB">CB / Defense</option>
                <option value="GK">Goalkeeper</option>
              </select>

              {/* Age Filter */}
              <select
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value)}
                className="px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-bold paper-bg text-[var(--text-primary)] border border-[var(--border-color)]"
              >
                <option value="ALL">All Ages</option>
                <option value="U18">Teenagers (15–18)</option>
                <option value="U21">Young Talents (≤21)</option>
              </select>

              <button
                onClick={() => setEligibleOnly(!eligibleOnly)}
                className={`px-3 min-h-[38px] py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  eligibleOnly
                    ? "bg-emerald-600 text-white font-black shadow"
                    : "paper-bg text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-color)]"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Eligible for My License
              </button>

              <button
                onClick={() => setWonderkidsOnly(!wonderkidsOnly)}
                className={`px-3 min-h-[38px] py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  wonderkidsOnly
                    ? "bg-amber-500 text-slate-950 font-black shadow"
                    : "paper-bg text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-color)]"
                }`}
              >
                <Star className="w-3.5 h-3.5" /> Wonderkids Only
              </button>
            </div>
          </div>

          {/* Prospects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedProspects.map((prospect) => {
              const req = getRequiredTier(prospect.actualOvr, prospect.marketValue, prospect.isWonderkid, prospect.actualPotential);
              const tierLocked = (AGENCY_TIER_RANK[agent.agencyTier] || 1) < (AGENCY_TIER_RANK[req.requiredTier] || 1);
              const repLocked = (agent.reputation || 0) < req.minRep;
              const isLocked = tierLocked || repLocked;
              const leagueTier = getProspectLeagueTier(prospect);
              const isStage1 = prospect.reportLevel <= 1;

              return (
                <div
                  key={prospect.id}
                  className={`p-4 rounded-2xl paper-darker border transition-all flex flex-col justify-between space-y-3 relative overflow-hidden ${
                    prospect.scoutStatus === "SIGNED"
                      ? "border-emerald-500/60"
                      : !isStage1 && prospect.rarityTier === "Generational"
                      ? "border-purple-500/60"
                      : !isStage1 && prospect.rarityTier === "Elite"
                      ? "border-amber-500/50"
                      : "border-[var(--border-color)]"
                  }`}
                >
                  {/* Top Meta Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase border ${
                          isStage1
                            ? "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border-[var(--border-color)]"
                            : prospect.rarityTier === "Generational"
                            ? "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40"
                            : prospect.rarityTier === "Elite"
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40"
                            : prospect.rarityTier === "High Level"
                            ? "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/40"
                            : "bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)]"
                        }`}
                      >
                        {isStage1 ? "Unverified Intel" : prospect.rarityTier}
                      </span>
                      {prospect.isWonderkid && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-500 text-slate-950">
                          U21 GEM
                        </span>
                      )}
                      <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded paper-bg text-[var(--text-muted)] border border-[var(--border-color)]">
                        {leagueTier.replace("_", " ")}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono tabular-nums text-[var(--text-muted)] flex items-center gap-1 shrink-0">
                      <Eye className="w-3 h-3 text-indigo-400" /> Lvl {prospect.reportLevel}/3
                    </span>
                  </div>

                  {/* Player Basic Info */}
                  <div>
                    <h3 className="text-base font-black text-[var(--text-primary)] truncate">
                      {prospect.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mt-0.5">
                      <span className="font-bold text-[var(--text-secondary)]">{prospect.position}</span>
                      <span>•</span>
                      <span>{prospect.nationality}</span>
                      <span>•</span>
                      <span className="font-mono tabular-nums">Age {prospect.age}</span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--text-secondary)] mt-1 flex items-center gap-1.5">
                      <ClubLogo clubName={prospect.club?.name || "Free Agent"} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{prospect.club?.name || "Free Agent"}</span>
                      <span className="text-[10px] text-[var(--text-muted)] font-mono tabular-nums ml-auto shrink-0">
                        €{prospect.marketValue}M
                      </span>
                    </div>
                  </div>

                  {/* Fog-of-War Assessment Block */}
                  <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] space-y-1.5 text-xs font-mono tabular-nums">
                    <div className="flex justify-between items-center">
                      <span className="text-[var(--text-muted)]">Est. OVR:</span>
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        {prospect.reportLevel >= 3 ? prospect.actualOvr : `~${prospect.estimatedOvr}`}
                      </strong>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-[var(--text-muted)]">Potential Range:</span>
                      <strong className="text-amber-600 dark:text-amber-400">
                        {prospect.estimatedPotentialMin}–{prospect.estimatedPotentialMax} POT
                      </strong>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-[var(--text-muted)]">Confidence:</span>
                      <span className="text-indigo-600 dark:text-indigo-300 font-bold">{prospect.scoutConfidence}%</span>
                    </div>

                    {prospect.reportLevel >= 3 && prospect.hiddenBustRisk && (
                      <div className="flex justify-between items-center pt-1 border-t border-[var(--border-color)]">
                        <span className="text-[var(--text-muted)]">Bust Risk:</span>
                        <span
                          className={`font-black ${
                            prospect.hiddenBustRisk === "VOLATILE" || prospect.hiddenBustRisk === "HIGH"
                              ? "text-rose-500"
                              : prospect.hiddenBustRisk === "MODERATE"
                              ? "text-amber-500"
                              : "text-emerald-500"
                          }`}
                        >
                          {prospect.hiddenBustRisk} ({(prospect.hiddenDevArchetype || "STEADY").replace("_", " ")})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Active Scout En Route Indicator */}
                  {prospect.scoutingPending && (
                    <div className="px-2.5 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 truncate">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        Scouting Stage {prospect.scoutingPending.targetLevel}
                      </span>
                      <span className="font-mono tabular-nums font-bold shrink-0">
                        {prospect.scoutingPending.daysRemaining}d left
                      </span>
                    </div>
                  )}

                  {/* Rival Bidding Pressure Strip */}
                  {prospect.rivalBidPressure && prospect.scoutStatus !== "SIGNED" && (
                    <div className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
                      <span className="font-bold truncate flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        {prospect.rivalBidPressure.rivalAgencyName}
                      </span>
                      <span className="font-mono tabular-nums font-black shrink-0">
                        {prospect.rivalBidPressure.daysLeft}d left
                      </span>
                    </div>
                  )}

                  {/* Inline License Lock Warning */}
                  {isLocked && prospect.scoutStatus !== "SIGNED" && (
                    <div className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[10px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        Requires {req.requiredTier.replace("_", " ")} License & {req.minRep}+ Rep
                      </span>
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-[var(--border-color)]">
                    <span className="text-[10px] text-[var(--text-muted)] truncate mr-2">
                      Agent:{" "}
                      <strong className={prospect.currentAgentName ? "text-rose-500 dark:text-rose-400 font-bold" : "text-emerald-600 dark:text-emerald-400 font-bold"}>
                        {prospect.currentAgentName || "Unrepresented"}
                      </strong>
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => setSelectedProspect(prospect)}
                        className="px-2.5 py-1.5 rounded-lg paper-bg hover:bg-[var(--bg-tertiary)] text-xs font-bold text-[var(--text-primary)] border border-[var(--border-color)] transition-all"
                      >
                        Dossier
                      </button>

                      {prospect.scoutStatus === "SIGNED" ? (
                        <span className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-xs border border-emerald-500/30">
                          Signed
                        </span>
                      ) : (
                        <button
                          onClick={() => handleOpenPitchModal(prospect)}
                          className={`px-3 py-1.5 rounded-lg font-black text-xs shadow transition-all flex items-center gap-1 ${
                            isLocked
                              ? "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)]"
                              : "bg-amber-500 hover:bg-amber-400 text-slate-950"
                          }`}
                        >
                          {isLocked && <Lock className="w-3 h-3" />}
                          Pitch
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Load More */}
          {filteredProspects.length > displayedProspects.length && (
            <div className="flex justify-center pt-2">
              <button
                onClick={() => setVisibleCount((prev) => prev + 48)}
                className="px-6 min-h-[44px] py-2.5 rounded-xl paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-black text-[var(--text-primary)] transition-all"
              >
                Load More Prospects ({filteredProspects.length - displayedProspects.length} remaining)
              </button>
            </div>
          )}

          {filteredProspects.length === 0 && (
            <div className="p-8 rounded-2xl paper-darker border border-[var(--border-color)] text-center text-xs text-[var(--text-muted)]">
              No prospects match these filters. Try broadening the league tier, continent, or license filter.
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GLOBAL SCOUTING REGIONS */}
      {activeSubTab === "SCOUTING_NETWORK" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SCOUTING_REGIONS_CONFIG.map((reg) => {
              const scoutsInRegion = scouts.filter((s) => s.region === reg.region);
              return (
                <div key={reg.region} className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{reg.icon}</span>
                      <div>
                        <h3 className="text-base font-black text-[var(--text-primary)]">{reg.name}</h3>
                        <span className="text-xs text-[var(--text-muted)] font-mono">
                          Difficulty: <strong className="text-amber-400">{reg.scoutingDifficulty}</strong>
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {reg.talentProductionRate} Production
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="font-bold text-amber-400 block mb-0.5">Football Culture & Playing Identity</span>
                      <p className="text-[var(--text-secondary)]">{reg.footballCulture}</p>
                    </div>

                    <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="font-bold text-indigo-300 block mb-0.5">Average Player Profile</span>
                      <p className="text-[var(--text-secondary)]">{reg.averageProfiles}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Active Regional Scouts:</span>
                    <span className="font-black text-emerald-400">{scoutsInRegion.length} Scouts Assigned</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: SCOUT STAFF */}
      {activeSubTab === "SCOUT_STAFF" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Active Scouts List */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" /> Active Scouting Staff ({scouts.length})
            </h3>

            <div className="space-y-3">
              {scouts.map((scout) => (
                <div key={scout.id} className="p-4 rounded-2xl paper-darker border border-[var(--border-color)] space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-[var(--text-primary)] text-base">{scout.name}</span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {scout.type}
                        </span>
                      </div>
                      <span className="text-xs text-[var(--text-muted)] block mt-0.5">
                        {scout.nationality} • Specialty: {scout.specialty.replace("_", " ")} • Region: {scout.region}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-emerald-400 block">€{scout.annualSalary}k/yr</span>
                      <button
                        onClick={() => onFireScout(scout.id)}
                        className="text-[10px] text-rose-400 hover:text-rose-300 font-bold px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 mt-1"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>

                  {/* 6 Core Scout Quality Attributes Grid */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-[10px] font-mono">
                    <div className="p-2 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] block">Exp</span>
                      <strong className="text-amber-400 text-xs">{scout.experience}/10</strong>
                    </div>
                    <div className="p-2 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] block">Accuracy</span>
                      <strong className="text-emerald-400 text-xs">{scout.accuracy}/10</strong>
                    </div>
                    <div className="p-2 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] block">Network</span>
                      <strong className="text-indigo-400 text-xs">{scout.network}/10</strong>
                    </div>
                    <div className="p-2 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] block">Regional</span>
                      <strong className="text-purple-400 text-xs">{scout.regionalKnowledge}/10</strong>
                    </div>
                    <div className="p-2 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] block">Position</span>
                      <strong className="text-teal-400 text-xs">{scout.positionKnowledge}/10</strong>
                    </div>
                    <div className="p-2 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] block">Talent Eval</span>
                      <strong className="text-rose-400 text-xs">{scout.talentEvaluation}/10</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hireable Scouts */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-indigo-400" /> Recruit Free Agent Scouts
            </h3>

            <div className="space-y-3">
              {availableScoutsToHire.map((scout) => (
                <div key={scout.id} className="p-4 rounded-xl paper-darker border border-[var(--border-color)] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[var(--text-primary)] text-sm">{scout.name} ({scout.nationality})</span>
                      <span className="text-[var(--text-muted)] block">{scout.type} • €{scout.annualSalary}k/yr</span>
                    </div>
                    <button
                      onClick={() => onHireScout(scout)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-[var(--text-primary)] font-bold flex items-center gap-1 shadow"
                    >
                      <UserPlus className="w-3.5 h-3.5" /> Hire Scout
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CUSTOM SCOUTING MISSIONS */}
      {activeSubTab === "SCOUTING_MISSIONS" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Mission Creator Form */}
          <div className="lg:col-span-5 p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-400" /> Create Custom Scouting Mission
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[var(--text-secondary)] mb-1">Assigned Scout</label>
                <select
                  value={selectedMissionScout}
                  onChange={(e) => setSelectedMissionScout(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-bold"
                >
                  {scouts.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.type} — {s.region})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[var(--text-secondary)] mb-1">Target Continent / Region</label>
                <select
                  value={missionRegion}
                  onChange={(e) => setMissionRegion(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-bold"
                >
                  {SCOUTING_REGIONS_CONFIG.map((r) => (
                    <option key={r.region} value={r.region}>
                      {r.icon} {r.name} ({r.scoutingDifficulty} Difficulty)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[var(--text-secondary)] mb-1">Target Scouting Focus</label>
                <select
                  value={missionFocus}
                  onChange={(e) => setMissionFocus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-bold"
                >
                  <option value="YOUTH_WONDERKIDS">Youth Wonderkids (Under 18)</option>
                  <option value="UNDERVALUED_GEMS">Lower Division Undervalued Gems</option>
                  <option value="FREE_AGENTS">Unrepresented Free Agents</option>
                  <option value="EXPIRING_CONTRACTS">Expiring Contracts (6 Months Left)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[var(--text-secondary)] mb-1">Target Position Focus</label>
                <select
                  value={missionPos}
                  onChange={(e) => setMissionPos(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-bold"
                >
                  <option value="ANY">Any Position</option>
                  <option value="ST">Strikers & Center Forwards</option>
                  <option value="CAM">Attacking Midfielders & Wingers</option>
                  <option value="CM">Central & Defensive Midfielders</option>
                  <option value="CB">Center Backs & Full Backs</option>
                  <option value="GK">Goalkeepers</option>
                </select>
              </div>

              <button
                onClick={handleCreateMission}
                className="w-full p-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-[var(--bg-primary)] font-black shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" /> Deploy Scouting Assignment
              </button>
            </div>
          </div>

          {/* Active Missions Status */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              Active Scouting Assignments in Field
            </h3>

            <div className="space-y-3">
              {scouts.map((scout) => (
                <div key={scout.id} className="p-4 rounded-2xl paper-darker border border-[var(--border-color)] space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[var(--text-primary)] text-sm">{scout.name}</span>
                      <span className="text-xs text-[var(--text-muted)] block">
                        Assigned to: {scout.currentAssignment?.region || scout.region} • {scout.currentAssignment?.focus || scout.specialty}
                      </span>
                    </div>

                    <span className="text-xs font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                      {scout.currentAssignment ? `${scout.currentAssignment.progress}% (${scout.currentAssignment.daysRemaining}d left)` : "Idle — Ready"}
                    </span>
                  </div>

                  <div className="w-full paper-darker rounded-full h-2 overflow-hidden border border-[var(--border-color)]">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full transition-all"
                      style={{ width: `${scout.currentAssignment ? scout.currentAssignment.progress : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SCOUTING HISTORY & LEGACY */}
      {activeSubTab === "HISTORY_LOG" && (
        <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-amber-600 dark:text-amber-400" /> Historical Discovery Log & Agent Legacy
            </h3>
            <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
              {scoutingHistory.length} Record{scoutingHistory.length === 1 ? "" : "s"}
            </span>
          </div>

          {scoutingHistory.length === 0 ? (
            <div className="p-8 rounded-xl paper-bg border border-[var(--border-color)] text-center space-y-2">
              <History className="w-8 h-8 mx-auto text-[var(--text-muted)] opacity-50" />
              <p className="text-sm font-bold text-[var(--text-primary)]">No Scouting Discoveries Logged Yet</p>
              <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                Deploy your scouts on regional assignments or pitch discovered prospects to build your agency's permanent scouting dossier archive.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {scoutingHistory.map((log) => (
                <div key={log.id} className="p-4 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[var(--text-primary)] text-sm">{log.playerName}</span>
                      <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400 text-[11px] font-bold">
                        {log.discoveredYear} • Age {log.discoveredAge} • {log.scoutedRating}
                      </span>
                    </div>
                    <p className="text-[var(--text-secondary)] mt-1">{log.agentDecision}</p>
                  </div>

                  <span
                    className={`text-[11px] font-black px-3 py-1 rounded-lg border whitespace-nowrap ${
                      log.outcome === "LOST_TO_RIVAL"
                        ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                    }`}
                  >
                    {log.outcome.replace(/_/g, " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* DOSSIER MODAL */}
      {selectedProspect && (() => {
        const nextLevel = Math.min(3, selectedProspect.reportLevel + 1) as 2 | 3;
        const leagueTier = getProspectLeagueTier(selectedProspect);
        const upgradeQuote = getScoutingUpgradeCostAndDays(nextLevel, selectedProspect.marketValue, leagueTier);
        const canAffordUpgrade = agent.funds >= upgradeQuote.cost;
        const req = getRequiredTier(selectedProspect.actualOvr, selectedProspect.marketValue, selectedProspect.isWonderkid, selectedProspect.actualPotential);
        const radarStats = deriveProspectRadar(selectedProspect);
        const radarUncertainty = selectedProspect.reportLevel >= 3 ? 0 : selectedProspect.reportLevel === 2 ? 4 : 8;
        const hasLicense = AGENCY_TIER_RANK[agent.agencyTier] >= AGENCY_TIER_RANK[req.requiredTier];
        const hasRep = agent.reputation >= req.minRep;
        const displayOvr = selectedProspect.reportLevel >= 3 ? selectedProspect.actualOvr : selectedProspect.estimatedOvr;

        return (
          <div id="scouting-dossier-modal" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4 overflow-y-auto">
            <div className="relative w-full max-w-4xl paper-darker border border-[var(--border-color)] rounded-t-2xl sm:rounded-2xl p-4 sm:p-6 shadow-2xl space-y-5 sm:my-8 max-h-[92vh] overflow-y-auto custom-scrollbar">
              {/* Executive Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)] pb-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">{selectedProspect.name}</h3>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[var(--theme-accent)]/15 text-[var(--theme-accent)] border border-[var(--theme-accent)]/30">
                      {selectedProspect.reportLevel >= 2 ? selectedProspect.rarityTier : "Stage 1 Fog-of-War"}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-bold text-[var(--text-primary)]">{selectedProspect.position}</span>
                    <span>·</span>
                    <span>{selectedProspect.nationality}</span>
                    <span>·</span>
                    <span>Age {selectedProspect.age}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-secondary)]">
                      <ClubLogo clubName={selectedProspect.club?.name || "Free Agent"} className="w-3.5 h-3.5" />
                      {selectedProspect.club?.name || "Free Agent"}
                    </span>
                    <span>·</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">€{selectedProspect.marketValue}M</span>
                  </p>
                </div>
                <button
                  onClick={() => setSelectedProspect(null)}
                  aria-label="Close prospect dossier"
                  className="w-10 h-10 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                >
                  ✕
                </button>
              </div>

              {/* 3-Stage Scouting Depth Stepper + Eligibility Strip */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold uppercase tracking-wider text-[var(--text-muted)]">Scouting Dossier Depth</span>
                    <span className="font-mono font-bold text-[var(--text-primary)]">Stage {selectedProspect.reportLevel} / 3</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { stage: 1, label: "1. Tape" },
                      { stage: 2, label: "2. Live Match" },
                      { stage: 3, label: "3. Full Audit" },
                    ].map((s) => (
                      <div
                        key={s.stage}
                        className={`py-1.5 px-2 rounded-lg text-center text-[11px] font-bold border ${
                          selectedProspect.reportLevel >= s.stage
                            ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-muted)]"
                        }`}
                      >
                        {s.label}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between gap-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Representation Gate</span>
                    <span className={`font-bold text-[11px] ${hasLicense && hasRep ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                      {hasLicense && hasRep ? "Eligible to Sign" : "Gate Locked"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-xs">
                    <span className={hasLicense ? "text-[var(--text-primary)] font-bold" : "text-rose-500 font-bold"}>
                      {req.label}
                    </span>
                    <span className={hasRep ? "text-[var(--text-primary)] font-bold" : "text-rose-500 font-bold"}>
                      {req.minRep}+ Rep (You: {agent.reputation})
                    </span>
                  </div>
                </div>
              </div>

              {/* 2-Column Visual Suite: Fog-of-War Radar + Career Arc Projection */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <PlayerAttributeRadar
                  stats={radarStats}
                  uncertainty={radarUncertainty}
                  scoutingLabel={
                    selectedProspect.reportLevel >= 3
                      ? "Verified"
                      : selectedProspect.reportLevel === 2
                      ? "Stage 2 Match"
                      : "Stage 1 Est."
                  }
                />
                <CareerArcChart
                  age={selectedProspect.age}
                  ovr={displayOvr}
                  potential={selectedProspect.actualPotential}
                  position={selectedProspect.position}
                  potentialRange={
                    selectedProspect.reportLevel < 3
                      ? [selectedProspect.estimatedPotentialMin, selectedProspect.estimatedPotentialMax]
                      : undefined
                  }
                />
              </div>

              {/* Structured 3-Stage Intelligence Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {/* Stage 1 */}
                <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-2">
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-extrabold uppercase tracking-wider block">
                    Stage 1 · Tape Assessment
                  </span>
                  <div className="space-y-1.5 font-mono tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Ability</span>
                      <strong className="text-[var(--text-primary)]">
                        {selectedProspect.reportLevel >= 3 ? `${selectedProspect.actualOvr} OVR` : `~${selectedProspect.estimatedOvr} OVR`}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Potential</span>
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        {selectedProspect.reportLevel >= 3
                          ? `${selectedProspect.actualPotential} POT`
                          : `${selectedProspect.estimatedPotentialMin}–${selectedProspect.estimatedPotentialMax}`}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Confidence</span>
                      <strong className="text-[var(--text-primary)]">{selectedProspect.scoutConfidence}%</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Risk Tier</span>
                      <strong className="text-rose-500">{selectedProspect.riskLevel}</strong>
                    </div>
                  </div>
                </div>

                {/* Stage 2 */}
                <div className={`p-4 rounded-xl paper-bg border space-y-2 ${
                  selectedProspect.reportLevel >= 2 ? "border-[var(--border-color)]" : "border-dashed border-[var(--border-color)]"
                }`}>
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-300 font-extrabold uppercase tracking-wider block">
                    Stage 2 · Tactical & Match Profile
                  </span>
                  {selectedProspect.reportLevel >= 2 ? (
                    <div className="space-y-1.5 leading-relaxed">
                      <p className="text-[var(--text-primary)]">
                        Style: <strong className="text-[var(--theme-accent)]">{selectedProspect.playingStyle}</strong>
                      </p>
                      <p className="text-[var(--text-secondary)]">{selectedProspect.careerProjection}</p>
                    </div>
                  ) : (
                    <p className="text-[var(--text-muted)] leading-relaxed">
                      Commission Stage 2 scouting to narrow the potential range and confirm tactical playing style.
                    </p>
                  )}
                </div>

                {/* Stage 3 */}
                <div className={`p-4 rounded-xl paper-bg border space-y-2 ${
                  selectedProspect.reportLevel >= 3 ? "border-purple-500/35" : "border-dashed border-[var(--border-color)]"
                }`}>
                  <span className="text-[10px] text-purple-600 dark:text-purple-300 font-extrabold uppercase tracking-wider block">
                    Stage 3 · Bust & Entourage Audit
                  </span>
                  {selectedProspect.reportLevel >= 3 ? (
                    <div className="space-y-1.5 leading-relaxed">
                      <div className="flex justify-between font-mono">
                        <span className="text-[var(--text-muted)]">Curve</span>
                        <strong className="text-[var(--text-primary)]">{(selectedProspect.hiddenDevArchetype || "STEADY").replace("_", " ")}</strong>
                      </div>
                      <div className="flex justify-between font-mono">
                        <span className="text-[var(--text-muted)]">Bust Risk</span>
                        <strong className={selectedProspect.hiddenBustRisk === "HIGH" || selectedProspect.hiddenBustRisk === "VOLATILE" ? "text-rose-500" : "text-emerald-500"}>
                          {selectedProspect.hiddenBustRisk || "LOW"}
                        </strong>
                      </div>
                      {selectedProspect.entourageProfile && (
                        <p className="text-[var(--text-secondary)] text-[11px] pt-1 border-t border-[var(--border-color)]">
                          {selectedProspect.entourageProfile}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-[var(--text-muted)] leading-relaxed">
                      Uncovers exact OVR/POT, hidden Bust Risk, Development Archetype, and Family Entourage demands.
                    </p>
                  )}
                </div>
              </div>

              {selectedProspect.reportLevel >= 3 && selectedProspect.backgroundStory && (
                <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] text-xs space-y-1">
                  <span className="font-extrabold text-[var(--theme-accent)] block">{selectedProspect.backgroundStory.title}</span>
                  <p className="text-[var(--text-secondary)] leading-relaxed">{selectedProspect.backgroundStory.description}</p>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono block pt-1">
                    Perk: {selectedProspect.backgroundStory.traitBonus}
                  </span>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-color)]">
                {selectedProspect.reportLevel < 3 && (
                  selectedProspect.scoutingPending ? (
                    <span className="px-4 min-h-[42px] py-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center gap-1.5 font-mono">
                      <Clock className="w-4 h-4" />
                      Stage {selectedProspect.scoutingPending.targetLevel} Scout En Route ({selectedProspect.scoutingPending.daysRemaining}d left)
                    </span>
                  ) : (
                    <button
                      onClick={() => handleCommissionReportUpgrade(selectedProspect)}
                      disabled={!canAffordUpgrade}
                      className={`px-4 min-h-[42px] py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all ${
                        canAffordUpgrade
                          ? "bg-indigo-600 hover:bg-indigo-500 text-white"
                          : "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)] cursor-not-allowed"
                      }`}
                    >
                      <Eye className="w-4 h-4" />
                      Commission Stage {nextLevel} (€{upgradeQuote.cost.toLocaleString()} · {upgradeQuote.days}d)
                    </button>
                  )
                )}

                {selectedProspect.scoutStatus !== "SIGNED" && (
                  <button
                    onClick={() => {
                      playSound("click");
                      const prospect = selectedProspect;
                      setSelectedProspect(null);
                      handleOpenPitchModal(prospect);
                    }}
                    className="px-5 min-h-[42px] py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-sm flex items-center gap-2 ml-auto"
                  >
                    Open Pitch Studio <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* PITCH NEGOTIATION STUDIO MODAL */}
      {pitchProspect && (() => {
        const req = getRequiredTier(
          pitchProspect.actualOvr,
          pitchProspect.marketValue,
          pitchProspect.isWonderkid,
          pitchProspect.actualPotential
        );
        const licenseMet = AGENCY_TIER_RANK[agent.agencyTier] >= AGENCY_TIER_RANK[req.requiredTier];
        const repGap = agent.reputation - req.minRep;
        const repMet = repGap >= 0;

        // Live Persuasion Factor Breakdown Estimate (transparent, helpful preview)
        const baseScore = 44;
        const licenseDelta = licenseMet ? 12 : -35;
        const repDelta = repMet ? Math.min(18, Math.round(repGap * 0.45)) : Math.max(-28, Math.round(repGap * 0.9));
        const scoutDepthDelta = pitchProspect.reportLevel >= 3 ? 12 : pitchProspect.reportLevel === 2 ? 5 : -10;
        const commissionDelta = commissionCut <= 5 ? 12 : commissionCut <= 7 ? 4 : commissionCut <= 9 ? -5 : -12;
        const incentiveTarget = Math.max(10000, Math.round(pitchProspect.marketValue * 2500));
        const incentiveDelta =
          signingIncentiveOffer <= 0
            ? 0
            : Math.min(16, Math.round((signingIncentiveOffer / Math.max(10000, incentiveTarget)) * 12));
        const rivalDrag =
          pitchProspect.rarityTier === "Generational"
            ? -14
            : pitchProspect.rarityTier === "Elite"
            ? -8
            : -3;

        const persuasionPct = Math.max(
          5,
          Math.min(96, baseScore + licenseDelta + repDelta + scoutDepthDelta + commissionDelta + incentiveDelta + rivalDrag)
        );
        const outcomeBand =
          !licenseMet
            ? { label: "License Gate Blocked", tone: "text-rose-600 dark:text-rose-400", bar: "bg-rose-500" }
            : persuasionPct >= 72
            ? { label: "Strong Favorite to Sign", tone: "text-emerald-600 dark:text-emerald-400", bar: "bg-emerald-500" }
            : persuasionPct >= 48
            ? { label: "Competitive · Expect Counter-Offer", tone: "text-amber-600 dark:text-amber-400", bar: "bg-amber-500" }
            : { label: "High Rejection Risk", tone: "text-rose-600 dark:text-rose-400", bar: "bg-rose-500" };

        const persuasionFactors = [
          {
            label: "FIFA Accreditation Gate",
            detail: licenseMet ? `${agent.agencyTier.replace("_", " ")} clears ${req.label}` : `Requires ${req.label}`,
            delta: licenseDelta,
          },
          {
            label: "Agency Reputation Standing",
            detail: `Your Rep ${agent.reputation} vs ${req.minRep} target`,
            delta: repDelta,
          },
          {
            label: "Scouting Dossier Credibility",
            detail: `Stage ${pitchProspect.reportLevel}/3 intel compiled`,
            delta: scoutDepthDelta,
          },
          {
            label: "Commission Competitiveness",
            detail: `${commissionCut}% proposed (FFAR max ${maxAllowedCommission}%)`,
            delta: commissionDelta,
          },
          {
            label: "Upfront Signing Incentive",
            detail: signingIncentiveOffer > 0 ? `€${(signingIncentiveOffer / 1000).toFixed(0)}k family/signing advance` : "No upfront advance",
            delta: incentiveDelta,
          },
          {
            label: "Rival Agency Competition",
            detail: `${pitchProspect.rarityTier} market demand`,
            delta: rivalDrag,
          },
        ];

        return (
          <div id="representation-pitch-modal" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4">
            <div className="relative w-full max-w-4xl paper-darker border border-[var(--border-color)] rounded-t-2xl sm:rounded-2xl p-4 sm:p-6 text-[var(--text-primary)] space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto custom-scrollbar">
              {/* Studio Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)] pb-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--theme-accent)] block">
                    Pitch Negotiation Studio
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-[var(--text-primary)] mt-0.5">
                    Representation Proposal · {pitchProspect.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {pitchProspect.position} · {pitchProspect.nationality} · Age {pitchProspect.age} · {pitchProspect.club?.name || "Free Agent"} (€{pitchProspect.marketValue}M)
                  </p>
                </div>
                <button
                  onClick={() => {
                    setPitchProspect(null);
                    setPitchResult(null);
                  }}
                  aria-label="Close pitch studio"
                  className="w-10 h-10 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                >
                  ✕
                </button>
              </div>

              {!pitchResult ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                  {/* LEFT COLUMN: Proposal Terms Builder (7 cols) */}
                  <div className="lg:col-span-7 space-y-4">
                    {pitchProspect.reportLevel <= 1 && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 flex items-start gap-2 leading-relaxed">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          <strong>Blind Stage-1 Pitch:</strong> Commissioning Stage 2 or Stage 3 scouting first reveals hidden risks and increases player confidence in your pitch.
                        </span>
                      </div>
                    )}

                    {/* Core Pitch Strategy */}
                    <div className="space-y-2">
                      <label className="block text-[11px] font-extrabold text-[var(--text-secondary)] uppercase tracking-wider">
                        1. Choose Pitch Strategy
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          { id: "SPORTING", title: "Sporting Progression", desc: "Playing minutes, pathway to top leagues, tactical fit." },
                          { id: "FINANCIAL", title: "Maximum Earnings", desc: "Aggressive salary escalations and signing bonuses." },
                          { id: "BRAND", title: "Global Brand & Media", desc: "International boot deals, PR, and commercial growth." },
                          { id: "MENTORSHIP", title: "Family & Mentorship", desc: "Hands-on career protection, welfare, and stability." },
                        ].map((p) => {
                          const selected = pitchType === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                playSound("click");
                                setPitchType(p.id as any);
                              }}
                              className={`p-3.5 rounded-xl border text-left transition-all ${
                                selected
                                  ? "paper-bg border-[var(--theme-accent)] ring-1 ring-[var(--theme-accent)]/35"
                                  : "paper-bg/60 border-[var(--border-color)] hover:border-[var(--text-muted)]"
                              }`}
                            >
                              <span className="font-extrabold text-[var(--text-primary)] block mb-0.5">{p.title}</span>
                              <span className="text-[11px] text-[var(--text-muted)] leading-snug block">{p.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Formal Promise */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-extrabold text-[var(--text-secondary)] uppercase tracking-wider">
                        2. Formal Career Promise
                      </label>
                      <select
                        value={pitchPromise}
                        onChange={(e) => setPitchPromise(e.target.value)}
                        className="w-full p-2.5 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-semibold text-xs focus:border-[var(--theme-accent)] outline-none"
                      >
                        <option value="Guarantee first-team pathway and rapid tactical development">
                          Guarantee first-team pathway and rapid tactical development
                        </option>
                        <option value="Target top-5 European league transfer within 2 seasons">
                          Target top-5 European league transfer within 2 seasons
                        </option>
                        <option value="Secure maximum wage tier and lucrative commercial endorsements">
                          Secure maximum wage tier and lucrative commercial endorsements
                        </option>
                        <option value="Provide 24/7 personal welfare, nutrition and family relocation support">
                          Provide 24/7 personal welfare, nutrition and family relocation support
                        </option>
                      </select>
                    </div>

                    {/* Representation Agreement Term & Exclusivity */}
                    <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-[var(--text-primary)] mb-1">
                            Agreement Duration
                          </label>
                          <div className="grid grid-cols-4 gap-1.5">
                            {[1, 2, 3, 4].map((yr) => (
                              <button
                                key={yr}
                                type="button"
                                onClick={() => setAgreementDurationYears(yr)}
                                className={`py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                                  agreementDurationYears === yr
                                    ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600"
                                    : "paper-darker text-[var(--text-secondary)] border-[var(--border-color)]"
                                }`}
                              >
                                {yr}y
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[var(--text-primary)] mb-1">
                            Exclusivity Clause
                          </label>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setAgreementExclusive(true)}
                              className={`py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                                agreementExclusive
                                  ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600"
                                  : "paper-darker text-[var(--text-secondary)] border-[var(--border-color)]"
                              }`}
                            >
                              Exclusive
                            </button>
                            <button
                              type="button"
                              onClick={() => setAgreementExclusive(false)}
                              className={`py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                                !agreementExclusive
                                  ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600"
                                  : "paper-darker text-[var(--text-secondary)] border-[var(--border-color)]"
                              }`}
                            >
                              Non-Exclusive
                            </button>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[var(--text-primary)] mb-1.5">
                          Services Included in Mandate
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {REPRESENTATION_SERVICES.map((svc) => {
                            const active = agreementServices.includes(svc);
                            return (
                              <button
                                key={svc}
                                type="button"
                                onClick={() =>
                                  setAgreementServices((prev) =>
                                    prev.includes(svc)
                                      ? prev.length > 1
                                        ? prev.filter((s) => s !== svc)
                                        : prev
                                      : [...prev, svc]
                                  )
                                }
                                className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                                  active
                                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                                    : "paper-darker border-[var(--border-color)] text-[var(--text-muted)]"
                                }`}
                              >
                                {svc}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[var(--text-primary)] mb-1">
                          Termination Condition
                        </label>
                        <select
                          value={terminationCondition}
                          onChange={(e) => setTerminationCondition(e.target.value)}
                          className="w-full p-2 rounded-lg paper-darker border border-[var(--border-color)] text-xs text-[var(--text-primary)]"
                        >
                          <option value="30-day mutual notice or breach of fiduciary duty">
                            30-day mutual notice or breach of fiduciary duty
                          </option>
                          <option value="Automatic break clause if no pro contract/move within 12 months">
                            Break clause if no contract/move within 12 months
                          </option>
                          <option value="Fixed term binding with mutual exit fee">
                            Fixed term binding with mutual exit fee
                          </option>
                        </select>
                      </div>
                    </div>

                    {/* Commission Cut */}
                    <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[var(--text-primary)]">3. Agency Commission Cut</span>
                        <span className="text-sm font-mono tabular-nums font-black text-[var(--theme-accent)]">
                          {commissionCut}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={3}
                        max={maxAllowedCommission}
                        value={Math.min(commissionCut, maxAllowedCommission)}
                        onChange={(e) => setCommissionCut(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                      <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                        <span>3% (Player-Friendly)</span>
                        <span>FFAR Cap: {maxAllowedCommission}%</span>
                      </div>
                    </div>

                    {/* Signing Incentive */}
                    <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[var(--text-primary)]">4. Upfront Signing / Family Advance</span>
                        <span className="text-sm font-mono tabular-nums font-black text-emerald-600 dark:text-emerald-400">
                          €{(signingIncentiveOffer / 1000).toFixed(0)}k
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100000}
                        step={5000}
                        value={signingIncentiveOffer}
                        onChange={(e) => setSigningIncentiveOffer(Number(e.target.value))}
                        className="w-full accent-emerald-500"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {[0, 10000, 25000, 50000].map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => {
                                playSound("click");
                                setSigningIncentiveOffer(amt);
                              }}
                              className={`px-2 py-1 rounded-md text-[11px] font-mono font-bold border transition-colors ${
                                signingIncentiveOffer === amt
                                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                                  : "paper-darker border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              €{amt / 1000}k
                            </button>
                          ))}
                        </div>
                        <span className="text-[11px] font-mono text-[var(--text-muted)]">
                          Funds: €{agent.funds.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Live Persuasion Factor Breakdown (5 cols) */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-4 p-4 rounded-2xl paper-bg border border-[var(--border-color)]">
                    <div className="space-y-4">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] block">
                          Live Persuasion Forecast
                        </span>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className={`text-sm font-extrabold ${outcomeBand.tone}`}>{outcomeBand.label}</span>
                          <span className="text-2xl font-black font-mono tabular-nums text-[var(--text-primary)]">
                            {persuasionPct}%
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[var(--bg-tertiary)] overflow-hidden mt-2">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${outcomeBand.bar}`}
                            style={{ width: `${persuasionPct}%` }}
                          />
                        </div>
                      </div>

                      {/* Factor-by-Factor Breakdown */}
                      <div className="divide-y divide-[var(--border-color)] border-t border-[var(--border-color)]">
                        {persuasionFactors.map((factor) => (
                          <div key={factor.label} className="py-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-bold text-[var(--text-primary)] block truncate">{factor.label}</span>
                              <span className="text-[11px] text-[var(--text-muted)] block truncate">{factor.detail}</span>
                            </div>
                            <span
                              className={`font-mono font-extrabold tabular-nums text-xs shrink-0 ${
                                factor.delta > 0
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : factor.delta < 0
                                  ? "text-rose-600 dark:text-rose-400"
                                  : "text-[var(--text-muted)]"
                              }`}
                            >
                              {factor.delta > 0 ? `+${factor.delta}` : factor.delta}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      id="submit-pitch-btn"
                      onClick={() => handleExecutePitch()}
                      className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-sm shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <Briefcase className="w-4 h-4" /> Deliver Representation Pitch
                    </button>
                  </div>
                </div>
              ) : pitchResult.canCounter && pitchResult.counterDemands ? (
                <div className="space-y-4 py-2 max-w-2xl mx-auto">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center paper-bg border border-amber-500/40 text-amber-500 shrink-0">
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-base font-black text-amber-600 dark:text-amber-400">
                        Counter-Offer from {pitchProspect.name}&apos;s Camp
                      </h4>
                      <p className="text-xs text-[var(--text-muted)]">
                        The player is interested, provided you meet or compromise on these terms.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl paper-bg border border-amber-500/30 text-sm text-[var(--text-primary)] leading-relaxed italic">
                    &ldquo;{pitchResult.playerResponse}&rdquo;
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)]">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block">Commission Cap</span>
                      <span className="text-base font-mono font-black text-amber-600 dark:text-amber-400">
                        Max {pitchResult.counterDemands.maxCommission}%
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)]">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block">Signing Advance</span>
                      <span className="text-base font-mono font-black text-emerald-600 dark:text-emerald-400">
                        €{((pitchResult.counterDemands.signingIncentiveNeeded || 0) / 1000).toFixed(0)}k
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)]">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block">Key Clause</span>
                      <span className="text-xs font-bold text-[var(--text-primary)] line-clamp-2 mt-0.5">
                        {pitchResult.counterDemands.requiredPromise || "Standard commitment"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
                    <button
                      onClick={() => {
                        playSound("click");
                        setPitchProspect(null);
                        setPitchResult(null);
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl paper-bg border border-[var(--border-color)] hover:text-[var(--text-primary)] text-[var(--text-muted)] font-bold text-xs"
                    >
                      Walk Away
                    </button>
                    <button
                      onClick={handleCompromisePlayerCounter}
                      className="w-full sm:flex-1 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/40 font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      Propose 50/50 Compromise
                    </button>
                    <button
                      onClick={handleAcceptPlayerCounter}
                      className="w-full sm:flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-1.5"
                    >
                      Accept Counter & Sign
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-center py-4 max-w-xl mx-auto">
                  <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center border ${
                    pitchResult.success
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-500"
                      : "bg-rose-500/15 border-rose-500/40 text-rose-500"
                  }`}>
                    {pitchResult.success ? <CheckCircle2 className="w-7 h-7" /> : <XCircle className="w-7 h-7" />}
                  </div>
                  <h4 className={`text-lg font-black ${pitchResult.isPending ? "text-amber-600 dark:text-amber-400" : pitchResult.success ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                    {pitchResult.isPending
                      ? "Representation Proposal Submitted"
                      : pitchResult.success
                      ? "Representation Agreement Signed!"
                      : "Pitch Declined"}
                  </h4>
                  <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] text-sm text-[var(--text-secondary)] leading-relaxed">
                    {pitchResult.playerResponse}
                  </div>
                  {pitchResult.factors && pitchResult.factors.length > 0 && (
                    <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] text-left text-xs space-y-1">
                      <div className="font-bold text-[var(--text-primary)] mb-1">Player Evaluation Factors</div>
                      {pitchResult.factors.map((f) => (
                        <div key={f} className="text-[var(--text-secondary)]">• {f}</div>
                      ))}
                    </div>
                  )}
                  {pitchResult.isPending ? (
                    <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      Advance the calendar (+1 Day or Next Event) to receive {pitchProspect.name}&apos;s formal answer in your Inbox.
                    </div>
                  ) : pitchResult.success ? (
                    <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Initial Trust: {pitchResult.trust}% · Client added to your Client Portfolio.
                    </div>
                  ) : (
                    <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      The player declined representation. Build reputation, target unrepresented/lower-tier players first, or lower commission.
                    </div>
                  )}
                  <button
                    onClick={() => {
                      playSound("click");
                      setPitchProspect(null);
                      setPitchResult(null);
                    }}
                    className="px-6 py-2.5 rounded-xl paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-bold text-xs"
                  >
                    Close & Return
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
