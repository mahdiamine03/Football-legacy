import { makeUniqueId } from "../../utils/uniqueId";
import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  AgencyDepartmentUpgrades,
  AgentActionType,
  AgentCalendarEvent,
  AgentCareerSave,
  AgentClient,
  AgentClubProfile,
  AgentDilemma,
  AgentDilemmaOption,
  AgentInboxItem,
  AgentMatchFixture,
  AgentProfileState,
  AgentScout,
  AgentSeasonReviewData,
  ClientDevelopmentPlan,
  TransferOfferItem,
  TransferRumorItem,
  HistoricalTransferLogRecord,
  FreeAgentClientRecord,
  MediaLeakEvent,
  MultiClubSwapDeal,
  ScoutedProspect,
  StaffDelegationTask,
} from "../../types/agentCareer";
import { Club } from "../../types";
import {
  advanceAgentSeason,
  advanceAgentTime,
  advanceToNextAgentEvent,
  assignStaffDelegation,
  dismissAgentFirstDayGuide,
  establishOwnAgency,
  generateDilemmasForClients,
  renewClientRepresentationAgreement,
  respondToCounterApproach,
  submitRepresentationApproach,
  terminateClientRepresentationAgreement,
  upgradeWonderkidAcademy,
  pitchRawWonderkid,
  executeMediaLeak,
  resolveClientCrisis,
  generateInitialWonderkidAcademies,
  generateRawWonderkids,
  generateInitialPressContacts,
  generateTransferDominoes,
  generateMultiClubSwapDeals,
  generateClientCrises,
  deduplicateClients,
  getEraRealPlayers,
  hydrateClubProfiles,
  evaluateYouthLoanProposal,
  generateAcademyPathwayProspect,
  simulateRealisticMatch,
  hydrateOrBuildAgentWorldSchedule,
  LICENSE_TIER_SPECS,
} from "../../engine/AgentCareerEngine";
import { commitAttendedResultToSchedule } from "../../engine/LeagueScheduleEngine";
import { checkAgentAchievements } from "../../data/achievements";
import { SimulationLoadingOverlay } from "../shared/SimulationLoadingOverlay";
import {
  CareerFlowMentorBar,
  ModeHowToPlayModal,
} from "../shared/CareerFlowGuide";
import { GlobalWorldExplorerPanel } from "../shared/GlobalWorldExplorerPanel";
import { InteractiveMatchOutcome } from "./AgentLiveMatchVIPViewerModal";
import { generateDeadlineDayTwist } from "../../engine/TransferMarketEngine";
import { AgentClientDossierModal } from "./AgentClientDossierModal";
import { AgentClientMeetingModal } from "./AgentClientMeetingModal";
import { AgentBoardroomNegotiationModal } from "./AgentBoardroomNegotiationModal";
import { AgentScoutingHub } from "./AgentScoutingHub";
import { AgentDilemmaModal } from "./AgentDilemmaModal";
import { AgentAgencyHeadquarters } from "./AgentAgencyHeadquarters";
import { AgentRivalAgencyLeaderboard } from "./AgentRivalAgencyLeaderboard";
import { AgentSeasonReviewModal } from "./AgentSeasonReviewModal";
import { AgentCalendarView } from "./AgentCalendarView";
import { AgentActionPointsView } from "./AgentActionPointsView";
import { AgentClubContactsHub } from "./AgentClubContactsHub";
import { AgentMatchAttendanceHub } from "./AgentMatchAttendanceHub";
import { AgentContractsHub } from "./AgentContractsHub";
import { AgentDashboardView } from "./AgentDashboardView";
import { AgentTransferMarketHub } from "./AgentTransferMarketHub";
import { AgentInboxView } from "./AgentInboxView";
import { AgentClientCrisisManagerModal } from "./AgentClientCrisisManagerModal";
import { AgentSponsorshipHub } from "./AgentSponsorshipHub";
import { AgentDeadlineDayFrenzyModal } from "./AgentDeadlineDayFrenzyModal";
import { AgentHowToPlayModal } from "./AgentHowToPlayModal";
import { AgentFifalicensingModal } from "./AgentFifalicensingModal";
import { ClientEndorsement, DiscoverableMarketPlayer, AgencyDepartmentKey, AgencyStaffMember } from "../../types/agentCareer";
import {
  AGENCY_STAGE_META,
  acknowledgeAgentMonthlyEvaluation,
  advanceAgentTimeWithRework,
  advanceToNextAgentEventWithRework,
  computeAgencyStage,
  hydrateAgentReworkState,
  resolveAgentPendingDecision,
  startClientAcquisitionMeeting,
  toggleProspectWatchlist,
} from "../../engine/AgentReworkEngine";
import {
  assignAgencyEmployeeRole,
  closeAgencyRegionalOffice,
  hydrateStaffMemberPhase4,
  openAgencyRegionalOffice,
  recruitRegionalRepresentative,
  upgradeAgencyRegionalOffice,
} from "../../engine/AgentPhase4Engine";
import { AgencyEmblemBadge } from "./AgencyEmblemBadge";
import { AgentFirstDayModal } from "./AgentFirstDayModal";
import { AgentFirstMonthReviewModal } from "./AgentFirstMonthReviewModal";
import { AgentClientAcquisitionModal } from "./AgentClientAcquisitionModal";
import { AgentTwoStageTransferModal } from "./AgentTwoStageTransferModal";
import { AgentPlayerMarketReworkPanel } from "./AgentPlayerMarketReworkPanel";
import { AgentTransfersReworkPanel } from "./AgentTransfersReworkPanel";
import { AgentAgencyGrowthPanel } from "./AgentAgencyGrowthPanel";
import { useTutorial } from "../tutorials/TutorialContext";
import { SpotlightTourOverlay } from "../tutorials/SpotlightTourOverlay";
import {
  buildAgentCareerSteps,
  getAgentTabTourConfig,
  TOUR_INTROS,
} from "../tutorials/tutorialScripts";
import {
  Briefcase,
  Users,
  Compass,
  Building2,
  Trophy,
  Inbox,
  Sparkles,
  DollarSign,
  Star,
  Play,
  Heart,
  TrendingUp,
  AlertCircle,
  Home,
  Award,
  ChevronRight,
  Filter,
  Zap,
  Calendar,
  Ticket,
  FileText,
  ShieldCheck,
  ArrowRightLeft,
  RefreshCw,
  BookOpen,
  Menu,
  X,
  Search,
  HelpCircle,
  Lock,
  SkipForward,
  UserCheck,
  ShieldAlert,
  Globe,
  Save,
  Palette,
  CheckCircle2,
  FolderOpen,
} from "lucide-react";
import ClubLogo from "../ClubLogo";
import { HorizontalTabStrip } from "./HorizontalTabStrip";
import { ThemeSwitcherModal } from "../ThemeSwitcherModal";
import {
  ThemePaletteIcon,
  SaveVaultIcon,
  SavedSlotsIcon,
  TourFlagIcon,
  SystemsCodexIcon,
  PlayKickoffIcon,
  AwardsMedalIcon,
  HomeStadiumIcon,
} from "../TacticalIcons";
import { playSound } from "../../utils/audio";
import { getSeptember2026FreeAgents } from "../../data/september2026Roster";

interface Props {
  initialSave: AgentCareerSave;
  onExitToMenu: () => void;
  onExitToMainMenu?: () => void;
  onOpenLoadScreen?: () => void;
  onManualSave?: (save: AgentCareerSave) => Promise<boolean>;
  onSaveNewSlot?: (save: AgentCareerSave) => Promise<boolean>;
  onSaveGame?: (save: AgentCareerSave) => void;
}

import { getGameStorage } from "../../utils/storage";

const STORAGE_AGENT_KEY = "legacy_active_agent_career";

const DEFAULT_AGENT_CAREER_STATS = {
  totalCommissionsEarned: 0,
  totalTransferValueNegotiated: 0,
  totalWagesNegotiated: 0,
  totalTrophiesWon: 0,
  ballonDorsWon: 0,
  goldenBoysWon: 0,
  playersDiscovered: 0,
  transfersCompleted: 0,
  biggestDeal: null,
};

const getSafeCareerStats = (careerStats?: any) => ({
  ...DEFAULT_AGENT_CAREER_STATS,
  ...(careerStats || {}),
});

export const AgentCareerHub: React.FC<Props> = ({
  initialSave,
  onExitToMenu,
  onExitToMainMenu,
  onOpenLoadScreen,
  onManualSave,
  onSaveNewSlot,
  onSaveGame,
}) => {
  // Ensure existing saves have expansion arrays initialized
  const [saveState, setSaveState] = useState<AgentCareerSave>(() => {
    const s = { ...initialSave };
    if (!s.agent) {
      s.agent = {} as any;
    }
    const validTiers = ["LOCAL", "NATIONAL", "CONTINENTAL", "GLOBAL_ELITE"];
    const normalizedTier = validTiers.includes(s.agent.agencyTier as string)
      ? s.agent.agencyTier
      : "LOCAL";
    const syncedUpgrades = {
      office: s.agent.departmentUpgrades?.office || s.agent.upgrades?.office || 1,
      scouting: s.agent.departmentUpgrades?.scouting || s.agent.upgrades?.scouting || 1,
      legal: s.agent.departmentUpgrades?.legal || s.agent.upgrades?.legal || (s.agent.upgrades as any)?.negotiation || 1,
      marketing: s.agent.departmentUpgrades?.marketing || s.agent.upgrades?.marketing || (s.agent.upgrades as any)?.prAndBranding || 1,
      analytics: s.agent.departmentUpgrades?.analytics || s.agent.upgrades?.analytics || 1,
      recruitment: s.agent.departmentUpgrades?.recruitment || s.agent.upgrades?.recruitment || (s.agent.upgrades as any)?.medicalAndSportsScience || 1,
    };
    s.agent = {
      ...s.agent,
      agencyTier: normalizedTier as any,
      upgrades: syncedUpgrades,
      departmentUpgrades: syncedUpgrades,
      careerStats: getSafeCareerStats(s.agent.careerStats),
    };
    s.clients = deduplicateClients((s.clients || []).map((c) => {
      const normalizedWage =
        c.contract && c.contract.wage >= 300 && c.salary < 15
          ? c.salary
          : c.contract?.wage ?? c.salary;
      const normalizedReleaseClause =
        c.contract?.releaseClause && c.contract.releaseClause > 10000
          ? Math.round((c.contract.releaseClause / 1000000) * 10) / 10
          : c.contract?.releaseClause ?? null;
      return {
        ...c,
        contract: {
          ...c.contract,
          wage: normalizedWage,
          releaseClause: normalizedReleaseClause,
        },
        seasons: Array.isArray(c.seasons) ? c.seasons : [],
        trophyCabinet: Array.isArray(c.trophyCabinet) ? c.trophyCabinet : [],
        awardsWon: Array.isArray(c.awardsWon) ? c.awardsWon : [],
        endorsements: Array.isArray(c.endorsements) ? c.endorsements : [],
        promises: Array.isArray(c.promises) ? c.promises : [],
        transferHistory: Array.isArray(c.transferHistory) ? c.transferHistory : [],
        injuryHistory: Array.isArray(c.injuryHistory) ? c.injuryHistory : [],
        growthHistory: Array.isArray(c.growthHistory) ? c.growthHistory : [],
        timelineEvents: Array.isArray(c.timelineEvents) ? c.timelineEvents : [],
        careerGoals: Array.isArray(c.careerGoals) ? c.careerGoals : [],
      };
    }));
    const baseAcademies = generateInitialWonderkidAcademies();
    if (!s.wonderkidAcademies || s.wonderkidAcademies.length === 0) {
      s.wonderkidAcademies = baseAcademies;
    } else if (s.wonderkidAcademies.length < baseAcademies.length) {
      const existingIds = new Set(s.wonderkidAcademies.map((a) => a.id));
      s.wonderkidAcademies = [
        ...s.wonderkidAcademies,
        ...baseAcademies.filter((a) => !existingIds.has(a.id)),
      ];
    }
    if (!s.rawWonderkids || s.rawWonderkids.length === 0) {
      s.rawWonderkids = generateRawWonderkids(s.currentYear || 2026, s.wonderkidAcademies);
    } else if (s.rawWonderkids.length < 12) {
      const freshRaw = generateRawWonderkids(s.currentYear || 2026, s.wonderkidAcademies);
      const existingRawNames = new Set(s.rawWonderkids.map((w) => w.name.trim().toLowerCase()));
      s.rawWonderkids = [
        ...s.rawWonderkids,
        ...freshRaw.filter((w) => !existingRawNames.has(w.name.trim().toLowerCase())),
      ];
    }
    if (!s.scoutedProspects || s.scoutedProspects.length < 420) {
      const eraData = getEraRealPlayers(s.currentYear || 2026);
      const existingClientNames = new Set((s.clients || []).map((c) => c.name.trim().toLowerCase()));
      const existingProspectNames = new Set((s.scoutedProspects || []).map((p) => p.name.trim().toLowerCase()));
      const additions = eraData.scoutPool.filter((p) => {
        const key = p.name.trim().toLowerCase();
        return !existingClientNames.has(key) && !existingProspectNames.has(key);
      });
      s.scoutedProspects = [...(s.scoutedProspects || []), ...additions].slice(0, 850);
    }
    if (!s.freeAgents || s.freeAgents.length < 8) {
      const existingFreeNames = new Set((s.freeAgents || []).map((f) => f.playerName.trim().toLowerCase()));
      const extraFreeAgents = getSeptember2026FreeAgents().filter(
        (f) => !existingFreeNames.has(f.playerName.trim().toLowerCase())
      );
      s.freeAgents = [...(s.freeAgents || []), ...extraFreeAgents];
    }
    s.clubProfiles = hydrateClubProfiles(
      s.clubProfiles,
      s.currentYear || 2026,
      s.worldSettings?.worldSize || "STANDARD"
    );
    if (!s.pressContacts || s.pressContacts.length === 0) {
      s.pressContacts = generateInitialPressContacts();
    }
    if (!s.mediaLeaks) s.mediaLeaks = [];
    if (!s.transferDominoes || s.transferDominoes.length === 0) {
      s.transferDominoes = generateTransferDominoes(s.clients || [], s.clubProfiles || [], s.currentYear || 2026);
    }
    if (!s.swapDeals || s.swapDeals.length === 0) {
      s.swapDeals = generateMultiClubSwapDeals(s.clients || [], s.clubProfiles || [], s.currentYear || 2026);
    }
    if (!s.clientCrises || s.clientCrises.length === 0) {
      s.clientCrises = generateClientCrises(s.clients || [], s.currentYear || 2026);
    }
    return hydrateAgentReworkState(s);
  });

  const [activeTab, setActiveTab] = useState<
    | "DASHBOARD"
    | "ACTIONS"
    | "ROSTER"
    | "SCOUTING"
    | "TRANSFERS"
    | "SPONSORS"
    | "CLUBS"
    | "CONTRACTS"
    | "MATCHES"
    | "CALENDAR"
    | "INBOX"
    | "HEADQUARTERS"
    | "EMPLOYEES"
    | "FINANCES"
    | "LEADERBOARD"
    | "LEGACY"
    | "WORLD_DB"
  >("DASHBOARD");

  // Filter & Navigation states
  const [posFilter, setPosFilter] = useState<string>("ALL");
  const [expiringOnly, setExpiringOnly] = useState<boolean>(false);
  const [clientSearch, setClientSearch] = useState<string>("");
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  // Active Modals
  const [selectedClientDossier, setSelectedClientDossier] = useState<AgentClient | null>(null);
  const [activeMeetingClient, setActiveMeetingClient] = useState<AgentClient | null>(null);
  const [activeNegotiationClient, setActiveNegotiationClient] = useState<{ client: AgentClient; targetClub: Club } | null>(null);
  const [activeDilemma, setActiveDilemma] = useState<AgentDilemma | null>(null);
  const [isSimulatingSeason, setIsSimulatingSeason] = useState(false);
  const [showSeasonReview, setShowSeasonReview] = useState(false);
  const [currentReviewData, setCurrentReviewData] = useState<AgentSeasonReviewData | null>(null);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [showDeadlineDayModal, setShowDeadlineDayModal] = useState(false);
  const [showHandbookModal, setShowHandbookModal] = useState(false);
  const [showLicensingModal, setShowLicensingModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [showFirstDayModal, setShowFirstDayModal] = useState<boolean>(
    () => Boolean(saveState.firstDayState && !saveState.firstDayState.dismissed && (saveState.clients || []).length === 0),
  );
  const [activeAcquisitionMeetingId, setActiveAcquisitionMeetingId] = useState<string | null>(null);
  const [activeTwoStageDealId, setActiveTwoStageDealId] = useState<string | null>(null);
  const [activeMonthlyEvalId, setActiveMonthlyEvalId] = useState<string | null>(null);
  const [scoutingSubMode, setScoutingSubMode] = useState<"DISCOVERY" | "NETWORK">("DISCOVERY");
  const [transfersSubMode, setTransfersSubMode] = useState<"TWO_STAGE" | "GLOBAL_DESK">("TWO_STAGE");
  const [toastMessage, setToastMessage] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);
  const [eventPauseBanner, setEventPauseBanner] = useState<{
    message: string;
    daysSkipped: number;
    targetTab?: "INBOX" | "ROSTER" | "TRANSFERS" | "SCOUTING" | "MATCHES" | "DASHBOARD";
  } | null>(null);
  const [simLoadingState, setSimLoadingState] = useState<{
    title: string;
    subtitle: string;
    steps: string[];
  } | null>(null);

  const showToast = useCallback((text: string, type: "success" | "error" | "info" = "info") => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  // Global Escape-key dismissal for top-level Agent modals
  useEffect(() => {
    const hasOpenModal =
      Boolean(selectedClientDossier) ||
      Boolean(activeMeetingClient) ||
      showCrisisModal ||
      showHandbookModal ||
      showLicensingModal;
    if (!hasOpenModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showHandbookModal) setShowHandbookModal(false);
      else if (showLicensingModal) setShowLicensingModal(false);
      else if (showCrisisModal) setShowCrisisModal(false);
      else if (activeMeetingClient) setActiveMeetingClient(null);
      else if (selectedClientDossier) setSelectedClientDossier(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedClientDossier, activeMeetingClient, showCrisisModal, showHandbookModal, showLicensingModal]);

  const saveTimeoutRef = useRef<any>(null);
  const idleSaveRef = useRef<number | null>(null);
  const saveStateRef = useRef<AgentCareerSave>(saveState);
  saveStateRef.current = saveState;

  // Immediate save flusher: circular-safe serialization, storage mirror, and parent IDB sync
  const flushSave = useCallback((stateToSave?: AgentCareerSave, syncParent = true) => {
    const s = stateToSave || saveStateRef.current;
    try {
      let json: string;
      try {
        json = JSON.stringify(s);
      } catch {
        const seen = new WeakSet<object>();
        json = JSON.stringify(s, (_key, val) => {
          if (typeof val === "object" && val !== null) {
            if (typeof window !== "undefined" && val === window) return undefined;
            if (seen.has(val)) return undefined;
            seen.add(val);
          }
          return val;
        });
      }
      try {
        getGameStorage().setItem(STORAGE_AGENT_KEY, json);
      } catch {
        // Keep moving; IndexedDB sync handles larger saves
      }
      if (syncParent && onSaveGame) onSaveGame(s);
    } catch (e) {
      console.warn("Failed to flush agent career save", e);
    }
  }, [onSaveGame]);

  const handleTriggerManualSave = useCallback(async (asNewCopy = false) => {
    playSound("click");
    const target = saveStateRef.current;
    try {
      let ok = true;
      if (asNewCopy && onSaveNewSlot) {
        ok = await onSaveNewSlot(target);
      } else if (onManualSave) {
        ok = await onManualSave(target);
      } else {
        flushSave(target, true);
      }
      if (ok) {
        setSaveFeedback(asNewCopy ? "Copied" : "Saved");
        window.setTimeout(() => setSaveFeedback(null), 2200);
        showToast(
          asNewCopy ? "Saved agency snapshot to a new archive slot." : "Agency progress saved.",
          "success",
        );
      }
    } catch {
      showToast("Failed to save agency progress.", "error");
    }
  }, [flushSave, onManualSave, onSaveNewSlot, showToast]);

  const getAutoSaveFreq = () => getGameStorage().getItem("agent_autosave_freq") || "Every Change";

  // Smooth debounced idle auto-save on state changes without triggering full App re-renders
  useEffect(() => {
    if (getAutoSaveFreq() !== "Every Change") return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    if (idleSaveRef.current !== null && typeof window !== "undefined" && "cancelIdleCallback" in window) {
      (window as any).cancelIdleCallback(idleSaveRef.current);
      idleSaveRef.current = null;
    }
    saveTimeoutRef.current = setTimeout(() => {
      saveTimeoutRef.current = null;
      const runSave = () => {
        idleSaveRef.current = null;
        flushSave(saveStateRef.current, false);
      };
      if (typeof window !== "undefined" && "requestIdleCallback" in window) {
        idleSaveRef.current = (window as any).requestIdleCallback(runSave, { timeout: 1500 });
      } else {
        runSave();
      }
    }, 750);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      if (idleSaveRef.current !== null && typeof window !== "undefined" && "cancelIdleCallback" in window) {
        (window as any).cancelIdleCallback(idleSaveRef.current);
        idleSaveRef.current = null;
      }
    };
  }, [saveState, flushSave]);

  useEffect(() => {
    checkAgentAchievements(saveState);
  }, [saveState]);

  // Safety: flush save before unload or unmount unless manual-only
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (getAutoSaveFreq() !== "Never") {
        flushSave(saveStateRef.current, false);
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      if (getAutoSaveFreq() !== "Never") {
        flushSave(saveStateRef.current, true);
      }
    };
  }, [flushSave]);

  const agent = saveState.agent;
  const currentYear = saveState.currentYear;
  const activeClients = useMemo(() => {
    return deduplicateClients(saveState.clients.filter((c) => c.status === "ACTIVE"));
  }, [saveState.clients]);

  // Client filtering memoized
  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    return activeClients.filter((c) => {
      if (posFilter !== "ALL") {
        if (posFilter === "FWD" && !["ST", "CF", "LW", "RW"].includes(c.position)) return false;
        if (posFilter === "MID" && !["CAM", "CM", "CDM", "LM", "RM"].includes(c.position)) return false;
        if (posFilter === "DEF" && !["CB", "LB", "RB"].includes(c.position)) return false;
        if (posFilter === "GK" && c.position !== "GK") return false;
      }
      if (expiringOnly && c.contract.yearsLeft > 1) return false;
      if (q) {
        const matches =
          (c.name || "").toLowerCase().includes(q) ||
          (c.club?.name || "").toLowerCase().includes(q) ||
          (c.nationality || "").toLowerCase().includes(q) ||
          (c.position || "").toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [activeClients, posFilter, expiringOnly, clientSearch]);

  // Time Advancement Handler
  const handleAdvanceDays = (days: number) => {
    const runAdvance = () => {
      try {
        const prevWindowStatus = saveState.transferWindowStatus;
        const prevMonth = saveState.currentMonth;
        const { updatedState, notifications } = advanceAgentTimeWithRework(saveState, days);
        
        // Add notifications to inbox
        let newInbox = [...updatedState.inbox];
        notifications.forEach((note, idx) => {
          newInbox.unshift({
            id: `inbox_time_${Date.now()}_${idx}`,
            date: updatedState.dateString || `${updatedState.currentDay} July ${updatedState.currentYear}`,
            sender: "Agency Finance Dept",
            senderRole: "Internal Accounting",
            subject: "Agency Operations Update",
            body: note,
            type: "NEWS",
            isRead: false,
          });
        });

        const nextState = {
          ...updatedState,
          inbox: newInbox.slice(0, 60),
        };
        setSaveState(nextState);
        if (nextState.pendingMonthlyEvaluationId && nextState.pendingMonthlyEvaluationId !== saveState.pendingMonthlyEvaluationId) {
          setActiveMonthlyEvalId(nextState.pendingMonthlyEvaluationId);
        }
        setEventPauseBanner(null);
        const crossedTransferWindow =
          nextState.transferWindowStatus !== prevWindowStatus ||
          (nextState.currentMonth !== prevMonth && [1, 7, 8].includes(nextState.currentMonth));
        if (getAutoSaveFreq() === "Every Transfer Window" && crossedTransferWindow) {
          flushSave(nextState);
        }
      } catch (e) {
        console.error("Failed to advance agent time:", e);
        showToast("Could not advance calendar. Please try again.", "error");
      } finally {
        setSimLoadingState(null);
      }
    };

    if (days >= 7) {
      setSimLoadingState({
        title: `Simulating +${days} Days`,
        subtitle: "Updating global league tables, client form & transfer desks",
        steps: [
          "Simulating scheduled matchdays across 66 divisions (Tiers 1–7)",
          "Updating client form, morale & contract clocks",
          "Processing transfer offers, rumors & agency inbox",
        ],
      });
      window.setTimeout(runAdvance, 70);
    } else {
      runAdvance();
    }
  };

  const handleAdvanceToNextEvent = () => {
    setSimLoadingState({
      title: "Advancing to Next Priority Event",
      subtitle: "Scanning upcoming matchdays, transfer bids & client developments",
      steps: [
        "Advancing global matchday calendars (Tiers 1–7)",
        "Checking club bids, poaching alerts & client counsel",
        "Synchronizing agency inbox & scout dossiers",
      ],
    });
    window.setTimeout(() => {
      try {
        const prevWindowStatus = saveState.transferWindowStatus;
        const { updatedState, notifications, daysSkipped, stopReason, targetTab } = advanceToNextAgentEventWithRework(saveState, 14);
        let newInbox = [...updatedState.inbox];
        notifications.forEach((note, idx) => {
          newInbox.unshift({
            id: `inbox_evt_${Date.now()}_${idx}`,
            date: updatedState.dateString || `${updatedState.currentDay} July ${updatedState.currentYear}`,
            sender: "Agency Desk",
            senderRole: "Operations",
            subject: "Career Event Update",
            body: note,
            type: "NEWS",
            isRead: false,
          });
        });
        const nextState = { ...updatedState, inbox: newInbox };
        setSaveState(nextState);
        if (nextState.pendingMonthlyEvaluationId && nextState.pendingMonthlyEvaluationId !== saveState.pendingMonthlyEvaluationId) {
          setActiveMonthlyEvalId(nextState.pendingMonthlyEvaluationId);
        }
        if (getAutoSaveFreq() === "Every Transfer Window" && nextState.transferWindowStatus !== prevWindowStatus) {
          flushSave(nextState);
        }
        const mappedTab =
          targetTab === "CLIENTS"
            ? "ROSTER"
            : (targetTab as "INBOX" | "TRANSFERS" | "SCOUTING" | "MATCHES" | "DASHBOARD" | undefined);
        setEventPauseBanner({
          message: stopReason,
          daysSkipped,
          targetTab: mappedTab,
        });
      } catch (e) {
        console.error("Failed to advance to next event:", e);
        showToast("Could not advance to the next event. Please try again.", "error");
      } finally {
        setSimLoadingState(null);
      }
    }, 70);
  };

  const handleDismissFirstDayGuide = () => {
    setSaveState((prev) => dismissAgentFirstDayGuide(prev, true));
  };

  const handleSubmitRepresentationApproach = (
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
  ) => {
    const res = submitRepresentationApproach(saveState, prospect, terms);
    if (res.updatedState !== saveState) {
      setSaveState(res.updatedState);
    }
    showToast(
      res.message,
      res.outcome === "PENDING" || res.outcome === "ACCEPTED" ? "success" : "error"
    );
    return { outcome: res.outcome, message: res.message, factors: res.factors };
  };

  const handleRespondToCounterApproach = (approachId: string, accept: boolean) => {
    const res = respondToCounterApproach(saveState, approachId, accept);
    setSaveState(res.updatedState);
    showToast(res.message, accept ? "success" : "info");
  };

  const handleRenewRepresentation = (
    clientId: string,
    durationYears: number,
    commissionPercent: number,
    exclusive: boolean,
    servicesOffered: string[]
  ) => {
    const res = renewClientRepresentationAgreement(
      saveState,
      clientId,
      durationYears,
      commissionPercent,
      exclusive,
      servicesOffered
    );
    if (res.success) {
      setSaveState(res.updatedState);
      const refreshed = res.updatedState.clients.find((c) => c.id === clientId);
      if (refreshed) setSelectedClientDossier(refreshed);
    }
    showToast(res.message, res.success ? "success" : "error");
  };

  const handleTerminateRepresentation = (clientId: string, reason: string) => {
    const res = terminateClientRepresentationAgreement(saveState, clientId, reason);
    setSaveState(res.updatedState);
    setSelectedClientDossier(null);
    showToast(res.message, "info");
  };

  const handleEstablishAgency = (agencyName: string, tagline: string) => {
    const res = establishOwnAgency(saveState, agencyName, tagline);
    if (res.success) {
      setSaveState(res.updatedState);
      flushSave(res.updatedState);
    }
    showToast(res.message, res.success ? "success" : "error");
  };

  const handleAssignStaffDelegation = (
    staffId: string,
    task: StaffDelegationTask,
    clientId?: string
  ) => {
    const res = assignStaffDelegation(saveState, staffId, task, clientId);
    setSaveState(res.updatedState);
    showToast(res.message, "success");
  };

  const handleAssignStaffRole = (
    staffId: string,
    updates: { department?: AgencyDepartmentKey; authorityLimit?: AgencyStaffMember["authorityLimit"] },
  ) => {
    const res = assignAgencyEmployeeRole(saveState, staffId, updates);
    setSaveState(res.updatedSave);
    flushSave(res.updatedSave);
    showToast(res.message, "info");
  };

  // Action Point Activity Handler
  const handleExecuteAction = (actionType: AgentActionType, targetClientId?: string, targetClubId?: string) => {
    const currentAP = saveState.actionPoints ?? 3;
    if (currentAP < 1) return;

    setSaveState((prev) => {
      let updatedClients = [...prev.clients];
      let updatedClubs = [...(prev.clubProfiles || [])];
      let updatedRep = prev.agent.reputation;

      if (actionType === "MEET_CLIENT") {
        const clientIndex = targetClientId
          ? updatedClients.findIndex((c) => c.id === targetClientId)
          : 0;
        if (clientIndex !== -1 && updatedClients[clientIndex]) {
          updatedClients[clientIndex] = {
            ...updatedClients[clientIndex],
            trustWithAgent: Math.min(100, updatedClients[clientIndex].trustWithAgent + 8),
            happiness: Math.min(100, updatedClients[clientIndex].happiness + 5),
          };
        }
      } else if (actionType === "CONTACT_CLUB") {
        const clubIndex = targetClubId
          ? updatedClubs.findIndex((c) => c.id === targetClubId)
          : 0;
        if (clubIndex !== -1 && updatedClubs[clubIndex]) {
          updatedClubs[clubIndex] = {
            ...updatedClubs[clubIndex],
            relationship: Math.min(100, updatedClubs[clubIndex].relationship + 10),
          };
        }
      } else if (actionType === "BUILD_RELATIONSHIP") {
        updatedRep = Math.min(100, updatedRep + 3);
        updatedClubs = updatedClubs.map((c) => ({
          ...c,
          relationship: Math.min(100, c.relationship + 4),
        }));
      } else if (actionType === "MEDIA_LEAK") {
        const clientIndex = targetClientId
          ? updatedClients.findIndex((c) => c.id === targetClientId)
          : 0;
        if (clientIndex !== -1 && updatedClients[clientIndex]) {
          const client = updatedClients[clientIndex];
          updatedClients[clientIndex] = {
            ...client,
            marketValue: Math.round(client.marketValue * 1.08),
            trustWithAgent: Math.min(100, client.trustWithAgent + 3),
          };
        }
      }

      return {
        ...prev,
        actionPoints: currentAP - 1,
        clients: updatedClients,
        clubProfiles: updatedClubs,
        agent: {
          ...prev.agent,
          reputation: updatedRep,
        },
      };
    });

    // Navigate or trigger action contexts
    if (actionType === "SCOUT_PLAYERS") setActiveTab("SCOUTING");
    if (actionType === "ATTEND_MATCH") setActiveTab("MATCHES");
    if (actionType === "MEDIA_LEAK") setActiveTab("TRANSFERS");
    if (actionType === "NEGOTIATE_CONTRACT") {
      const client = saveState.clients.find((c) => c.id === targetClientId) || activeClients[0];
      if (client) {
        setActiveNegotiationClient({
          client,
          targetClub: client.club,
        });
      } else {
        setActiveTab("CONTRACTS");
      }
    }
  };

  // Executive Meeting Handler (gated by 1 AP, €15,000, and 14-day club cooldown)
  const handleHostExecutiveMeeting = (club: AgentClubProfile) => {
    const MEETING_COST = 15000;
    const currentAP = saveState.actionPoints ?? 3;
    const activeCooldown = saveState.clubMeetingCooldowns?.[club.id] || 0;

    if (activeCooldown > 0) {
      showToast(`Wait ${activeCooldown} more day${activeCooldown === 1 ? "" : "s"} before hosting another summit with ${club.clubName}.`, "error");
      return;
    }
    if (currentAP < 1) {
      showToast("No Action Points left today. Advance calendar days to restore AP.", "error");
      return;
    }
    if (saveState.agent.funds < MEETING_COST) {
      showToast(`Hosting an executive summit requires €${MEETING_COST.toLocaleString()}.`, "error");
      return;
    }

    setSaveState((prev) => ({
      ...prev,
      actionPoints: Math.max(0, (prev.actionPoints ?? 3) - 1),
      agent: {
        ...prev.agent,
        funds: prev.agent.funds - MEETING_COST,
      },
      clubMeetingCooldowns: {
        ...(prev.clubMeetingCooldowns || {}),
        [club.id]: 14,
      },
      clubProfiles: (prev.clubProfiles || []).map((c) =>
        c.id === club.id ? { ...c, relationship: Math.min(100, c.relationship + 12) } : c
      ),
    }));
    showToast(`Hosted executive summit with ${club.clubName} (-1 AP, -€15k, +12 Relationship).`, "success");
  };

  // Pitch Client to Club Handler
  const handlePitchClientToClub = (club: AgentClubProfile, specificClient?: AgentClient) => {
    const clientToPitch = specificClient || activeClients[0];
    if (clientToPitch) {
      setActiveNegotiationClient({
        client: clientToPitch,
        targetClub: {
          id: club.id,
          name: club.clubName,
          tier: club.tier,
          league: club.league,
          reputation: club.reputation,
        } as Club,
      });
    }
  };

  // Brand Sponsorship Handler
  const handleSignEndorsement = (
    clientId: string,
    endorsement: ClientEndorsement,
    signingBonus: number,
    trustGain: number
  ) => {
    setSaveState((prev) => {
      const updatedClients = prev.clients.map((c) => {
        if (c.id === clientId) {
          return {
            ...c,
            trustWithAgent: Math.min(100, c.trustWithAgent + trustGain),
            happiness: Math.min(100, c.happiness + 8),
            endorsements: [...c.endorsements, endorsement],
          };
        }
        return c;
      });

      const updatedAgent = {
        ...prev.agent,
        funds: prev.agent.funds + signingBonus * 1000,
        reputation: Math.min(100, prev.agent.reputation + 2),
      };

      const newInboxItem: AgentInboxItem = {
        id: makeUniqueId("inbox_endorsement"),
        date: prev.dateString || `${prev.currentDay} ${prev.currentMonth} ${prev.currentYear}`,
        sender: endorsement.brand,
        senderRole: "Commercial Sponsor",
        subject: `Brand Deal Executed: ${endorsement.brand}`,
        body: `Congratulations! ${endorsement.brand} has signed an exclusive commercial deal with your client. +€${signingBonus}k signing bonus paid to agency account.`,
        type: "NEWS",
        isRead: false,
      };

      return {
        ...prev,
        clients: updatedClients,
        agent: updatedAgent,
        inbox: [newInboxItem, ...prev.inbox],
      };
    });
  };

  // Endorsement Termination Handler
  const handleTerminateEndorsement = (clientId: string, endorsementId: string) => {
    setSaveState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) =>
        c.id === clientId
          ? {
              ...c,
              endorsements: c.endorsements.filter((e) => e.id !== endorsementId),
              trustWithAgent: Math.max(0, c.trustWithAgent - 3),
            }
          : c
      ),
    }));
    showToast("Commercial endorsement terminated. Brand category slot reopened.", "info");
  };

  // Sponsor Walkaway Cooldown Handler
  const handleSponsorRejected = (offerId: string, brand: string) => {
    setSaveState((prev) => ({
      ...prev,
      rejectedSponsorCooldowns: {
        ...(prev.rejectedSponsorCooldowns || {}),
        [offerId]: 30,
      },
    }));
    showToast(`${brand} withdrew from negotiations for 30 days.`, "error");
  };

  // Persisted Scouting History Handler
  const handleAddScoutingHistory = (item: NonNullable<AgentCareerSave["scoutingHistory"]>[number]) => {
    setSaveState((prev) => ({
      ...prev,
      scoutingHistory: [item, ...(prev.scoutingHistory || [])].slice(0, 40),
    }));
  };

  // Rival Poaching Success Handler
  const handlePoachClientSuccess = (newClient: AgentClient, rivalAgencyName: string) => {
    setSaveState((prev) => {
      const updatedClients = deduplicateClients([newClient, ...prev.clients]);
      const currentStats = getSafeCareerStats(prev.agent?.careerStats);
      const updatedAgent = {
        ...prev.agent,
        reputation: Math.min(100, prev.agent.reputation + 5),
        careerStats: {
          ...currentStats,
          playersDiscovered: currentStats.playersDiscovered + 1,
        },
      };

      const updatedRivals = (prev.rivalAgents || []).map((r) => {
        if (r.agencyName.toLowerCase() === rivalAgencyName.toLowerCase()) {
          return {
            ...r,
            clientCount: Math.max(1, r.clientCount - 1),
            totalClientValue: Math.max(10, Math.round(r.totalClientValue - newClient.marketValue)),
            relationshipWithUser: "Fierce Rival" as const,
            notableClients: (r.notableClients || []).filter(
              (nc) => nc.toLowerCase() !== newClient.name.toLowerCase()
            ),
          };
        }
        return r;
      });

      const rivalInbox: AgentInboxItem = {
        id: makeUniqueId("inbox_poach"),
        date: prev.dateString || `${prev.currentDay} ${prev.currentMonth} ${prev.currentYear}`,
        sender: rivalAgencyName,
        senderRole: "Rival Agency Principal",
        subject: `WARNING: Hands Off Our Clients (${newClient.name})!`,
        body: `We know you met with ${newClient.name} behind our backs. Seducing players away is an unforgivable breach of etiquette! We will remember this.`,
        type: "NEWS",
        isRead: false,
      };

      return {
        ...prev,
        clients: updatedClients,
        rivalAgents: updatedRivals,
        agent: updatedAgent,
        inbox: [rivalInbox, ...prev.inbox],
      };
    });
  };

  // Failed Poach Handler (30-day target cooldown + rival hostility escalation)
  const handlePoachFailed = (targetId: string, rivalAgencyName: string, targetName: string) => {
    setSaveState((prev) => ({
      ...prev,
      poachCooldowns: {
        ...(prev.poachCooldowns || {}),
        [targetId]: 30,
      },
      rivalAgents: (prev.rivalAgents || []).map((r) =>
        r.agencyName.toLowerCase() === rivalAgencyName.toLowerCase()
          ? { ...r, relationshipWithUser: "Fierce Rival" as const }
          : r
      ),
      inbox: [
        {
          id: makeUniqueId("inbox_poach_fail"),
          date: prev.dateString || `${prev.currentDay} ${prev.currentMonth} ${prev.currentYear}`,
          sender: rivalAgencyName,
          senderRole: "Rival Agency Principal",
          subject: `Cease & Desist: ${targetName}`,
          body: `Your covert approach for ${targetName} failed and has been reported to our legal counsel. Stay clear of our roster.`,
          type: "NEWS",
          isRead: false,
        },
        ...prev.inbox,
      ],
    }));
  };

  // Client Poaching Defense Handler (strict budget enforcement)
  const handleDefendClient = (clientId: string, bonusCost: number, trustGain: number) => {
    const totalCost = bonusCost * 1000;
    if (saveState.agent.funds < totalCost) {
      showToast(`Insufficient agency funds: defending this client requires €${totalCost.toLocaleString()}.`, "error");
      return;
    }
    setSaveState((prev) => {
      if (prev.agent.funds < totalCost) return prev;
      const updatedClients = prev.clients.map((c) => {
        if (c.id === clientId) {
          return {
            ...c,
            trustWithAgent: Math.min(100, c.trustWithAgent + trustGain),
            happiness: Math.min(100, c.happiness + 10),
            emotionalState: "Satisfied" as const,
          };
        }
        return c;
      });

      const updatedAgent = {
        ...prev.agent,
        funds: prev.agent.funds - totalCost,
      };

      return {
        ...prev,
        clients: updatedClients,
        agent: updatedAgent,
      };
    });
  };

  // Deadline Day Transfer Completion Handler
  const handleCompleteDeadlineTransfer = (
    clientId: string,
    toClub: Club,
    fee: number,
    wage: number,
    commission: number
  ) => {
    setSaveState((prev) => {
      const movedClient = prev.clients.find((c) => c.id === clientId);
      const fromClubName = movedClient?.club?.name || "Previous Club";
      const updatedClients = prev.clients.map((c) => {
        if (c.id === clientId) {
          return {
            ...c,
            club: toClub,
            salary: wage,
            contract: {
              ...c.contract,
              wage: wage,
              yearsLeft: 5,
            },
            emotionalState: "Ecstatic" as const,
            happiness: 100,
            trustWithAgent: 100,
            transferHistory: [
              ...c.transferHistory,
              {
                year: prev.currentYear,
                fromClub: c.club?.name || "Free Agent",
                toClub: toClub?.name || "New Club",
                fee: fee,
                wage: wage,
              },
            ],
          };
        }
        return c;
      });

      const feeEuros = Math.round(fee * 1_000_000);
      const commissionEuros = Math.round(commission * 1_000_000);
      const deadlineLedgerRecord: HistoricalTransferLogRecord | null = movedClient
        ? {
            id: makeUniqueId("hist_deadline"),
            playerName: movedClient.name,
            fromClub: fromClubName,
            toClub: toClub?.name || "New Club",
            fee: feeEuros,
            weeklyWage: wage,
            agentCommission: commissionEuros,
            year: prev.currentYear,
            season: `${prev.currentYear}/${String(prev.currentYear + 1).slice(-2)}`,
            isLoan: false,
            transferRating: fee >= 45 ? "Masterstroke" : "Solid Deal",
            storyNarrative: `Deadline Day blockbuster: ${movedClient.name} completed a €${fee}M move from ${fromClubName} to ${toClub?.name || "New Club"}.`,
          }
        : null;

      const updatedAgent = {
        ...prev.agent,
        funds: prev.agent.funds + commissionEuros,
        reputation: Math.min(100, prev.agent.reputation + 4),
        careerStats: {
          ...prev.agent.careerStats,
          totalCommissionsEarned: (prev.agent.careerStats?.totalCommissionsEarned || 0) + Math.round(commission * 1000),
          totalTransferValueNegotiated: (prev.agent.careerStats?.totalTransferValueNegotiated || 0) + fee,
          transfersCompleted: (prev.agent.careerStats?.transfersCompleted || 0) + 1,
        },
      };

      return {
        ...prev,
        clients: updatedClients,
        agent: updatedAgent,
        historicalTransfers: deadlineLedgerRecord
          ? [deadlineLedgerRecord, ...(prev.historicalTransfers || [])]
          : prev.historicalTransfers,
      };
    });
    showToast(`Deadline Day deal sealed! Agency earned €${commission.toFixed(2)}M commission.`, "success");
  };

  // Realistic Quick Attend Match Handler
  const handleAttendMatch = (fixture: AgentMatchFixture) => {
    const currentAP = saveState.actionPoints ?? 3;
    if (currentAP <= 0) {
      showToast("No Action Points left this cycle. Advance time to refresh AP.", "error");
      return;
    }

    const featuredClient = saveState.clients.find((c) => c.id === fixture.featuredClientId);
    const sim = simulateRealisticMatch(
      fixture,
      featuredClient,
      saveState.clubProfiles || [],
      undefined,
      undefined,
      saveState.clients,
    );

    setSaveState((prev) => {
      const resultPayload = {
        homeScore: sim.homeScore,
        awayScore: sim.awayScore,
        homeXG: sim.homeXG,
        awayXG: sim.awayXG,
        clientRating: sim.clientRating,
        clientGoals: sim.clientGoals,
        clientAssists: sim.clientAssists,
        clientKeyStatLabel: sim.clientKeyStatLabel,
        clientKeyStatValue: sim.clientKeyStatValue,
        cleanSheet: sim.cleanSheet,
        shots: sim.shots,
        shotsOnTarget: sim.shotsOnTarget,
        passAccuracy: sim.passAccuracy,
        keyPasses: sim.keyPasses,
        dribbles: sim.dribbles,
        tackles: sim.tackles,
        interceptions: sim.interceptions,
        saves: sim.saves,
        clientXG: sim.clientXG,
        clientXA: sim.clientXA,
        managerStyle: sim.managerStyle,
        homeFormation: sim.homeFormation,
        awayFormation: sim.awayFormation,
        homePossession: sim.homePossession,
        awayPossession: sim.awayPossession,
        homeShots: sim.homeShots,
        awayShots: sim.awayShots,
        homeShotsOnTarget: sim.homeShotsOnTarget,
        awayShotsOnTarget: sim.awayShotsOnTarget,
        homePassAccuracy: sim.homePassAccuracy,
        awayPassAccuracy: sim.awayPassAccuracy,
        homeTackles: sim.homeTackles,
        awayTackles: sim.awayTackles,
        manOfTheMatchName: sim.manOfTheMatchName,
        summaryText: sim.summaryText,
        clubRelationshipDelta: sim.clubRelationshipDelta,
      };
      const existsInList = (prev.upcomingMatches || []).some((m) => m.id === fixture.id);
      const updatedMatches = existsInList
        ? (prev.upcomingMatches || []).map((m) =>
            m.id === fixture.id
              ? { ...m, attended: true, matchResult: resultPayload }
              : m
          )
        : [
            { ...fixture, attended: true, matchResult: resultPayload },
            ...(prev.upcomingMatches || []),
          ];

      const baseSchedule = hydrateOrBuildAgentWorldSchedule(
        prev.currentYear,
        prev.currentMonth ?? 8,
        prev.currentDay ?? 1,
        prev.worldSchedule
      );
      const nextSchedule = commitAttendedResultToSchedule(
        baseSchedule,
        fixture.competition,
        fixture.homeClubName,
        fixture.awayClubName,
        sim.homeScore,
        sim.awayScore,
        sim.homeXG,
        sim.awayXG,
        fixture.scheduleFixtureId
      );

      const updatedClients = prev.clients.map((c) =>
        c.id === fixture.featuredClientId
          ? {
              ...c,
              trustWithAgent: Math.min(100, Math.max(0, c.trustWithAgent + sim.trustDelta)),
              happiness: Math.min(100, Math.max(10, c.happiness + (sim.clientRating >= 7.2 ? 4 : sim.clientRating < 6.0 ? -2 : 1))),
              form:
                sim.clientRating >= 8.0
                  ? ("hot" as const)
                  : sim.clientRating >= 6.8
                  ? ("good" as const)
                  : sim.clientRating < 5.8
                  ? ("poor" as const)
                  : c.form,
            }
          : c
      );

      const updatedClubs = (prev.clubProfiles || []).map((club) => {
        const isMatchClub =
          club.clubName.toLowerCase() === fixture.homeClubName.toLowerCase() ||
          club.clubName.toLowerCase() === fixture.awayClubName.toLowerCase();
        if (!isMatchClub) return club;
        return {
          ...club,
          relationship: Math.max(-100, Math.min(100, club.relationship + sim.clubRelationshipDelta)),
        };
      });

      return {
        ...prev,
        actionPoints: Math.max(0, (prev.actionPoints ?? 3) - 1),
        upcomingMatches: updatedMatches,
        worldSchedule: nextSchedule,
        leagueStandings: nextSchedule.standings,
        clients: updatedClients,
        clubProfiles: updatedClubs,
        agent: {
          ...prev.agent,
          reputation: Math.min(100, prev.agent.reputation + sim.repDelta),
        },
      };
    });

    showToast(sim.summaryText, "success");
  };

  // Interactive Directors' Box VIP Match Handler (persists full VIP outcomes)
  const handleAttendInteractiveMatch = (
    fixture: AgentMatchFixture,
    result: InteractiveMatchOutcome
  ) => {
    setSaveState((prev) => {
      const resultPayload = {
        homeScore: result.homeScore,
        awayScore: result.awayScore,
        homeXG: result.homeXG,
        awayXG: result.awayXG,
        clientRating: result.clientRating,
        clientGoals: result.clientGoals,
        clientAssists: result.clientAssists,
        clientKeyStatLabel: result.clientKeyStatLabel,
        clientKeyStatValue: result.clientKeyStatValue,
        cleanSheet: result.cleanSheet,
        shots: result.shots,
        shotsOnTarget: result.shotsOnTarget,
        passAccuracy: result.passAccuracy,
        keyPasses: result.keyPasses,
        dribbles: result.dribbles,
        tackles: result.tackles,
        interceptions: result.interceptions,
        saves: result.saves,
        clientXG: result.clientXG,
        clientXA: result.clientXA,
        managerStyle: result.managerStyle,
        homeFormation: result.homeFormation,
        awayFormation: result.awayFormation,
        homePossession: result.homePossession,
        awayPossession: result.awayPossession,
        homeShots: result.homeShots,
        awayShots: result.awayShots,
        homeShotsOnTarget: result.homeShotsOnTarget,
        awayShotsOnTarget: result.awayShotsOnTarget,
        homePassAccuracy: result.homePassAccuracy,
        awayPassAccuracy: result.awayPassAccuracy,
        homeTackles: result.homeTackles,
        awayTackles: result.awayTackles,
        manOfTheMatchName: result.manOfTheMatchName,
        summaryText: result.summaryText,
        execMeetingOutcome: result.execMeetingOutcome,
        clubRelationshipDelta: result.clubRelationshipDelta,
        scoutInterestTriggered: result.scoutInterestTriggered,
      };
      const existsInList = (prev.upcomingMatches || []).some((m) => m.id === fixture.id);
      const updatedMatches = existsInList
        ? (prev.upcomingMatches || []).map((m) =>
            m.id === fixture.id
              ? { ...m, attended: true, matchResult: resultPayload }
              : m
          )
        : [
            { ...fixture, attended: true, matchResult: resultPayload },
            ...(prev.upcomingMatches || []),
          ];

      const baseSchedule = hydrateOrBuildAgentWorldSchedule(
        prev.currentYear,
        prev.currentMonth ?? 8,
        prev.currentDay ?? 1,
        prev.worldSchedule
      );
      const nextSchedule = commitAttendedResultToSchedule(
        baseSchedule,
        fixture.competition,
        fixture.homeClubName,
        fixture.awayClubName,
        result.homeScore,
        result.awayScore,
        result.homeXG,
        result.awayXG,
        fixture.scheduleFixtureId
      );

      const targetClient = prev.clients.find((c) => c.id === fixture.featuredClientId);
      const updatedClients = prev.clients.map((c) => {
        if (c.id !== fixture.featuredClientId) return c;
        const valBump =
          result.scoutInterestTriggered || result.clientRating >= 8.2
            ? Number((c.marketValue * 1.04).toFixed(1))
            : c.marketValue;
        return {
          ...c,
          trustWithAgent: Math.min(100, Math.max(0, c.trustWithAgent + result.trustDelta)),
          happiness: Math.min(100, Math.max(10, c.happiness + (result.clientRating >= 7.0 ? 5 : 1))),
          marketValue: valBump,
          form:
            result.clientRating >= 8.0
              ? ("hot" as const)
              : result.clientRating >= 6.8
              ? ("good" as const)
              : result.clientRating < 5.8
              ? ("poor" as const)
              : c.form,
        };
      });

      const relDelta = result.clubRelationshipDelta ?? 1;
      const updatedClubs = (prev.clubProfiles || []).map((club) => {
        const matchesFixture =
          club.clubName.toLowerCase() === fixture.homeClubName.toLowerCase() ||
          club.clubName.toLowerCase() === fixture.awayClubName.toLowerCase();
        if (!matchesFixture) return club;
        return {
          ...club,
          relationship: Math.max(-100, Math.min(100, club.relationship + relDelta)),
        };
      });

      let updatedRumors = prev.transferRumors || [];
      let extraInbox: AgentInboxItem[] = [];

      if (result.scoutInterestTriggered && targetClient) {
        const targetClubLower = (targetClient.club?.name || "").toLowerCase();
        const interestedClub =
          (prev.clubProfiles || []).find(
            (cp) =>
              cp.clubName.toLowerCase() !== targetClubLower &&
              cp.squadNeeds.includes(targetClient.position)
          ) ||
          (prev.clubProfiles || []).find(
            (cp) => cp.clubName.toLowerCase() !== targetClubLower
          );
        const destName = interestedClub?.clubName || "Borussia Dortmund";
        const newRumor: TransferRumorItem = {
          id: makeUniqueId("rumor_vip"),
          playerName: targetClient.name,
          fromClub: targetClient.club?.name || "Free Agent",
          toClub: destName,
          rumorStage: "Club Interest",
          estimatedFee: Math.max(1, Math.round(targetClient.marketValue * 1.15)),
          mediaSource: "Directors' Box Scout Dispatch",
          reliability: "Continental Insider",
          urgency: "Medium",
          agentFuelled: true,
        };
        updatedRumors = [newRumor, ...updatedRumors].slice(0, 30);
        extraInbox = [
          {
            id: makeUniqueId("inbox_vip"),
            date: prev.dateString || `${prev.currentYear}`,
            sender: `${destName} Chief Scout`,
            senderRole: "Chief Scout",
            subject: `Matchday Watchlist: ${targetClient.name} (${result.clientRating}/10)`,
            body: `Following your Directors' Box briefing at ${fixture.venue || fixture.homeClubName}, our scouts have formally added ${targetClient.name} to our shortlist after his ${result.clientRating}/10 performance.`,
            type: "TRANSFER_OFFER",
            isRead: false,
          },
        ];
      }

      return {
        ...prev,
        actionPoints: Math.max(0, (prev.actionPoints ?? 3) - 1),
        upcomingMatches: updatedMatches,
        worldSchedule: nextSchedule,
        leagueStandings: nextSchedule.standings,
        clients: updatedClients,
        clubProfiles: updatedClubs,
        transferRumors: updatedRumors,
        inbox: extraInbox.length > 0 ? [...extraInbox, ...(prev.inbox || [])] : prev.inbox,
        agent: {
          ...prev.agent,
          reputation: Math.min(100, prev.agent.reputation + result.repDelta),
        },
      };
    });

    showToast(
      `Full-Time logged: ${fixture.homeClubName} ${result.homeScore}–${result.awayScore} ${fixture.awayClubName} (${result.clientRating}/10).`,
      "success"
    );
  };

  // Propose Youth Developmental Loan to Club Contact
  const handleProposeYouthLoan = (client: AgentClient, club: AgentClubProfile) => {
    const evalRes = evaluateYouthLoanProposal(client, club, saveState.agent);
    if (!evalRes.accepted) {
      showToast(evalRes.reason, "info");
      setSaveState((prev) => ({
        ...prev,
        inbox: [
          {
            id: makeUniqueId("inbox_loan_rej"),
            date: prev.dateString || `${prev.currentYear}`,
            sender: `${club.sportingDirector?.name || club.clubName} (${club.clubName})`,
            senderRole: "Sporting Director",
            subject: `Youth Loan Update: ${client.name}`,
            body: evalRes.reason,
            type: "NEWS",
            isRead: false,
          },
          ...(prev.inbox || []),
        ],
      }));
      return;
    }

    setSaveState((prev) => {
      const updatedClients = prev.clients.map((c) =>
        c.id === client.id
          ? {
              ...c,
              club: {
                ...c.club,
                id: club.id,
                name: club.clubName,
                league: club.league,
                tier: club.tier,
                reputation: club.reputation,
              },
              contract: {
                ...c.contract,
                squadRole:
                  evalRes.squadRole === "First-Team Regular"
                    ? ("Key Player" as const)
                    : ("Rotation" as const),
              },
              ovr: Math.min(c.potential, c.ovr + 1),
              trustWithAgent: Math.min(100, c.trustWithAgent + 7),
              happiness: Math.min(100, c.happiness + 8),
              developmentPlan: "FIRST_TEAM_PRIORITY" as const,
            }
          : c
      );

      const updatedClubs = (prev.clubProfiles || []).map((cp) =>
        cp.id === club.id
          ? {
              ...cp,
              relationship: Math.min(100, cp.relationship + 6),
              dealsWithAgency: (cp.dealsWithAgency || 0) + 1,
            }
          : cp
      );

      return {
        ...prev,
        clients: updatedClients,
        clubProfiles: updatedClubs,
        agent: {
          ...prev.agent,
          reputation: Math.min(100, prev.agent.reputation + 1),
        },
        inbox: [
          {
            id: makeUniqueId("inbox_loan_acc"),
            date: prev.dateString || `${prev.currentYear}`,
            sender: `${club.sportingDirector?.name || club.clubName} (${club.clubName})`,
            senderRole: "Sporting Director",
            subject: `Youth Loan Completed: ${client.name} Joins ${club.clubName}`,
            body: `${evalRes.reason} ${client.name} immediately joins ${club.clubName}'s squad with accelerated development at ${club.academy?.name || club.clubName}.`,
            type: "TRANSFER_OFFER",
            isRead: false,
          },
          ...(prev.inbox || []),
        ],
      };
    });

    showToast(`Loan agreed! ${client.name} joins ${club.clubName} (${evalRes.squadRole}).`, "success");
  };

  // Sign Official Academy Pathway Agreement with a Club
  const handleSignAcademyPathway = (club: AgentClubProfile) => {
    const fee = club.academy?.pathwayFee ?? 120000;
    if (club.youthPathwayActive) {
      showToast(`Academy Pathway Agreement with ${club.clubName} is already active.`, "info");
      return;
    }
    if (saveState.agent.funds < fee) {
      showToast(`Insufficient funds: €${fee.toLocaleString()} needed for ${club.clubName} pathway.`, "error");
      return;
    }

    const pathwayProspect = generateAcademyPathwayProspect(club, saveState.currentYear || 2026);

    setSaveState((prev) => ({
      ...prev,
      agent: {
        ...prev.agent,
        funds: prev.agent.funds - fee,
        reputation: Math.min(100, prev.agent.reputation + 2),
      },
      clubProfiles: (prev.clubProfiles || []).map((cp) =>
        cp.id === club.id
          ? {
              ...cp,
              youthPathwayActive: true,
              relationship: Math.min(100, cp.relationship + 15),
            }
          : cp
      ),
      scoutedProspects: [pathwayProspect, ...(prev.scoutedProspects || [])].slice(0, 860),
      inbox: [
        {
          id: makeUniqueId("inbox_pathway"),
          date: prev.dateString || `${prev.currentYear}`,
          sender: `${club.academy?.directorName || "Academy Director"} (${club.academy?.name || club.clubName})`,
          senderRole: "Head of Youth Development",
          subject: `Academy Pathway Signed · Exclusive Prospect Lead: ${pathwayProspect.name}`,
          body: `Your official Academy Pathway Agreement with ${club.clubName} (${club.academy?.name}) is active. You now enjoy +18% youth loan approval odds and direct academy scouting access. First referral: ${pathwayProspect.name} (${pathwayProspect.age}yo ${pathwayProspect.position}, Stage-2 report added to your Prospect Database).`,
          type: "SCOUT_REPORT",
          isRead: false,
        },
        ...(prev.inbox || []),
      ],
    }));

    showToast(
      `Pathway signed with ${club.academy?.name || club.clubName}! New U18 prospect ${pathwayProspect.name} added to Scouting.`,
      "success"
    );
  };

  // Transfer Market Handlers
  const handlePitchClientWithClub = (client: AgentClient, club: AgentClubProfile) => {
    setActiveNegotiationClient({
      client,
      targetClub: {
        id: club.id,
        name: club.clubName,
        league: club.league,
        tier: club.tier,
        reputation: club.reputation,
      } as Club,
    });
  };

  const handleInitiateBoardroomNegotiation = (client: AgentClient, club: AgentClubProfile) => {
    setActiveNegotiationClient({
      client,
      targetClub: {
        id: club.id,
        name: club.clubName,
        league: club.league,
        tier: club.tier,
        reputation: club.reputation,
      } as Club,
    });
  };

  const handleAcceptTransferOffer = (offer: TransferOfferItem) => {
    setSaveState((prev) => {
      const client = prev.clients.find((c) => c.id === offer.clientId);
      if (!client) return prev;

      const updatedClient: AgentClient = {
        ...client,
        club: {
          id: offer.toClub?.id || `club_${(offer.toClub?.name || "new_club").toLowerCase().replace(/\s+/g, "_")}`,
          name: offer.toClub?.name || "New Club",
          league: offer.toClub?.league || "Professional League",
          tier: offer.toClub?.tier || 1,
          reputation: offer.toClub?.reputation || 80,
        },
        salary: offer.proposedWage,
        contract: {
          wage: offer.proposedWage,
          yearsLeft: offer.contractYears,
          totalYears: offer.contractYears,
          squadRole: offer.squadRole || "Key Player",
          signingBonus:
            offer.signingBonus && offer.signingBonus >= 10000
              ? Math.round(offer.signingBonus / 1000)
              : offer.signingBonus || 0,
          goalBonus: 5,
          assistBonus: 3,
          cleanSheetBonus: 3,
          trophyBonus: 50,
          loyaltyBonus: 20,
          releaseClause: offer.releaseClause
            ? offer.releaseClause > 10000
              ? Math.round(offer.releaseClause / 1000000)
              : offer.releaseClause
            : null,
        },
        happiness: Math.min(100, client.happiness + 20),
        trustWithAgent: Math.min(100, client.trustWithAgent + 15),
        transferHistory: [
          ...(client.transferHistory || []),
          {
            fromClub: client.club?.name || "Free Agent",
            toClub: offer.toClub?.name || "New Club",
            fee: Math.round((offer.transferFee / 1000000) * 10) / 10,
            wage: offer.proposedWage,
            year: prev.currentYear,
          },
        ],
      };

      const agentCut = Math.round(offer.transferFee * ((client.agentCommissionCut || 10) / 100));

      const historicalRecord: HistoricalTransferLogRecord = {
        id: makeUniqueId("hist_deal"),
        playerName: client.name,
        fromClub: client.club?.name || "Free Agent",
        toClub: offer.toClub?.name || "New Club",
        fee: offer.transferFee,
        weeklyWage: offer.proposedWage,
        agentCommission: agentCut,
        year: prev.currentYear,
        season: `${prev.currentYear}/${String(prev.currentYear + 1).slice(-2)}`,
        isLoan: !!offer.isLoan,
        transferRating: offer.transferFee >= 50000000 ? "Masterstroke" : "Solid Deal",
        storyNarrative: `${client.name} completed a move from ${client.club?.name || "Free Agent"} to ${offer.toClub?.name || "New Club"} for a fee of €${(offer.transferFee / 1000000).toFixed(1)}M.`,
      };

      const updatedOffers = (prev.transferOffers || []).filter((o) => o.id !== offer.id);
      const updatedHistory = [historicalRecord, ...(prev.historicalTransfers || [])];
      const currentStats = getSafeCareerStats(prev.agent?.careerStats);

      return {
        ...prev,
        clients: prev.clients.map((c) => (c.id === client.id ? updatedClient : c)),
        agent: {
          ...prev.agent,
          funds: (prev.agent?.funds || 0) + agentCut,
          careerStats: {
            ...currentStats,
            transfersCompleted: currentStats.transfersCompleted + 1,
            totalTransferValueNegotiated: currentStats.totalTransferValueNegotiated + Math.round(offer.transferFee / 1000000),
            totalCommissionsEarned: currentStats.totalCommissionsEarned + Math.round(agentCut / 1000),
          },
        },
        transferOffers: updatedOffers,
        historicalTransfers: updatedHistory,
      };
    });
    showToast(`Transfer completed! ${offer.clientName} joins ${offer.toClub?.name || "the new club"}.`, "success");
  };

  const handleRejectOffer = (offerId: string) => {
    setSaveState((prev) => ({
      ...prev,
      transferOffers: (prev.transferOffers || []).filter((o) => o.id !== offerId),
    }));
  };

  const handleAdvanceDeadlineDayHour = () => {
    setSaveState((prev) => {
      const currentHours = prev.deadlineDayHoursRemaining ?? 10;
      const nextHours = Math.max(0, currentHours - 1);
      const isWindowClosing = nextHours === 0;

      const twist = !isWindowClosing
        ? generateDeadlineDayTwist(prev.clients || [], prev.clubProfiles || [], Math.max(1, nextHours))
        : null;

      const updatedOffers =
        twist?.offer
          ? [
              twist.offer,
              ...(prev.transferOffers || []).filter(
                (o) => !(o.clientId === twist.offer!.clientId && (o.toClub?.name || "") === (twist.offer!.toClub?.name || "")),
              ),
            ]
          : prev.transferOffers || [];

      const deadlineDateLabel = prev.currentMonth === 1
        ? `31 January ${prev.currentYear}`
        : `1 September ${prev.currentYear}`;

      const updatedNewsTicker = twist?.headline
        ? [twist.headline, ...(prev.newsTicker || [])].slice(0, 14)
        : prev.newsTicker;

      return {
        ...prev,
        deadlineDayHoursRemaining: nextHours,
        transferWindowStatus: isWindowClosing ? "CLOSED" : "DEADLINE_DAY",
        transferOffers: updatedOffers,
        newsTicker: updatedNewsTicker,
        inbox: [
          {
            id: makeUniqueId("deadline_tick"),
            date: deadlineDateLabel,
            sender: twist?.offer ? `${twist.offer.toClub?.name || "Club"} Sporting Director` : "Transfer Deadline Wire",
            senderRole: twist?.offer ? "Urgent Deadline Bid" : "Live Media",
            subject: isWindowClosing
              ? "TRANSFER WINDOW OFFICIALLY CLOSED"
              : twist?.offer
              ? `${nextHours}h LEFT: ${twist.offer.toClub?.name || "Club"} Bid €${(twist.offer.transferFee / 1000000).toFixed(1)}M for ${twist.offer.clientName}`
              : `DEADLINE DAY: ${nextHours} Hours Remaining`,
            body: isWindowClosing
              ? "The transfer window has slammed shut across major European leagues! Unresolved deadline offers have expired."
              : twist?.headline || "High-stakes negotiations continue across Europe as clubs scramble before the deadline.",
            type: twist?.offer ? "TRANSFER_OFFER" : "NEWS",
            isRead: false,
            relatedClientId: twist?.offer?.clientId,
          },
          ...prev.inbox,
        ],
      };
    });
  };

  const handleFuelRumor = (rumorId: string) => {
    setSaveState((prev) => ({
      ...prev,
      transferRumors: (prev.transferRumors || []).map((r) =>
        r.id === rumorId ? { ...r, estimatedFee: Math.round(r.estimatedFee * 1.1), agentFuelled: true } : r
      ),
    }));
  };

  const handleArrangeFreeAgentTrial = (fa: FreeAgentClientRecord, club: AgentClubProfile) => {
    setSaveState((prev) => {
      const cleanName = fa.playerName.replace(" #Free", "");
      const mktValM = Math.max(1, Math.round(Math.pow(1.12, fa.ovr - 58) * 10) / 10);
      const commissionEarnedK = Math.max(15, Math.round(fa.demandedWage * 3));
      const newClient: AgentClient = {
        id: makeUniqueId(`client_fa_${fa.id}`),
        name: cleanName,
        nationality: "International",
        age: fa.age,
        birthYear: prev.currentYear - fa.age,
        height: 181,
        weight: 76,
        position: fa.position,
        preferredFoot: "Right",
        ovr: fa.ovr,
        potential: Math.max(fa.ovr, fa.potential),
        peakAge: Math.max(27, fa.age),
        retireAge: Math.max(35, fa.age + 4),
        playingStyle: "Experienced Pro",
        personality: "Professional",
        personalityTraits: {
          ambition: 75,
          loyalty: 78,
          moneyMotivation: 60,
          patience: 75,
          riskTaking: 55,
          professionalism: 85,
          ego: 55,
          familyImportance: 70,
          pressureHandling: 80,
          mediaPersonality: "Professional",
        },
        emotionalState: "Happy",
        trustStage: "Trusted Advisor",
        form: "good",
        isRealPlayer: false,
        discoveredYear: prev.currentYear,
        signedWithAgentYear: prev.currentYear,
        club: {
          id: club.id,
          name: club.clubName,
          league: club.league,
          tier: club.tier,
          reputation: club.reputation,
        },
        marketValue: mktValM,
        salary: fa.demandedWage,
        contract: {
          wage: fa.demandedWage,
          yearsLeft: 2,
          totalYears: 2,
          squadRole: fa.ovr >= 78 ? "Key Player" : "Rotation",
          signingBonus: Math.round(fa.demandedWage * 4),
          goalBonus: 3,
          assistBonus: 2,
          cleanSheetBonus: 2,
          trophyBonus: 25,
          loyaltyBonus: 15,
          releaseClause: Math.round(mktValM * 1.8),
        },
        agentCommissionCut: 10,
        trustWithAgent: 82,
        happiness: 88,
        relationshipStatus: "Loyal",
        developmentPlan: "FIRST_TEAM_PRIORITY",
        attributes: {
          pace: 74,
          acceleration: 74,
          finishing: 73,
          shotPower: 75,
          longShots: 72,
          passing: 76,
          vision: 76,
          longPassing: 74,
          dribbling: 75,
          ballControl: 77,
          agility: 74,
          defensiveAwareness: 65,
          tackling: 65,
          interceptions: 66,
          strength: 74,
          stamina: 75,
          jumping: 72,
        } as any,
        seasons: [],
        trophyCabinet: [],
        awardsWon: [],
        endorsements: [],
        promises: [],
        transferHistory: [
          {
            year: prev.currentYear,
            fromClub: "Free Agency",
            toClub: club.clubName,
            fee: 0,
            wage: fa.demandedWage,
          },
        ],
        injuryHistory: [],
        growthHistory: [],
        timelineEvents: [],
        careerGoals: ["Establish First-Team Role", "Contribute Veteran Leadership"],
        status: "ACTIVE",
      };

      const currentStats = getSafeCareerStats(prev.agent?.careerStats);
      const histLog: HistoricalTransferLogRecord = {
        id: makeUniqueId("hist_fa"),
        playerName: cleanName,
        fromClub: "Free Agency",
        toClub: club.clubName,
        fee: 0,
        weeklyWage: fa.demandedWage,
        agentCommission: commissionEarnedK * 1000,
        year: prev.currentYear,
        season: `${prev.currentYear}/${String(prev.currentYear + 1).slice(-2)}`,
        isLoan: false,
        transferRating: "Masterstroke",
        storyNarrative: `${cleanName} signed with ${prev.agent.agencyName} and completed a Bosman free transfer to ${club.clubName} on €${fa.demandedWage}k/wk.`,
      };

      return {
        ...prev,
        clients: deduplicateClients([newClient, ...prev.clients]),
        freeAgents: (prev.freeAgents || []).filter((f) => f.id !== fa.id),
        historicalTransfers: [histLog, ...(prev.historicalTransfers || [])],
        agent: {
          ...prev.agent,
          funds: (prev.agent?.funds || 0) + commissionEarnedK * 1000,
          reputation: Math.min(100, (prev.agent?.reputation || 25) + 2),
          careerStats: {
            ...currentStats,
            playersDiscovered: currentStats.playersDiscovered + 1,
            transfersCompleted: currentStats.transfersCompleted + 1,
            totalCommissionsEarned: currentStats.totalCommissionsEarned + commissionEarnedK,
          },
        },
        inbox: [
          {
            id: makeUniqueId("trial_inv"),
            date: `${prev.currentDay} July ${prev.currentYear}`,
            sender: club.clubName,
            senderRole: "Head of Recruitment",
            subject: `Free Transfer Completed: ${cleanName} Signs!`,
            body: `${club.clubName} has signed your new client ${cleanName} on a 2-year deal worth €${fa.demandedWage}k/wk. Your agency received €${commissionEarnedK}k in signing commission.`,
            type: "NEWS",
            isRead: false,
          },
          ...prev.inbox,
        ],
      };
    });
  };

  // Advance Season action
  const handleAdvanceSeason = async () => {
    setIsSimulatingSeason(true);
    try {
      const isFastSim = getGameStorage().getItem("agent_fast_sim") !== "false";
      await new Promise((resolve) => setTimeout(resolve, isFastSim ? 60 : 650));
      const { updatedState, reviewData } = await advanceAgentSeason(saveState);
      setCurrentReviewData(reviewData);
      setSaveState(updatedState);
      setShowSeasonReview(true);
      if (getAutoSaveFreq() !== "Never") {
        flushSave(updatedState);
      }
    } catch (e) {
      console.error("Season simulation error", e);
      showToast("Season simulation encountered an error. Please try again.", "error");
    } finally {
      setIsSimulatingSeason(false);
    }
  };

  // Update client development plan
  const handleUpdateDevelopmentPlan = (clientId: string, plan: ClientDevelopmentPlan) => {
    setSaveState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === clientId ? { ...c, developmentPlan: plan } : c)),
    }));
    if (selectedClientDossier && selectedClientDossier.id === clientId) {
      setSelectedClientDossier((prev) => (prev ? { ...prev, developmentPlan: plan } : null));
    }
  };

  // Sign new client from scouting pitch (deducts any offered signing incentive cleanly)
  const handleSignNewClient = (newClient: AgentClient, signingIncentive = 0) => {
    setSaveState((prev) => {
      const alreadyExists = prev.clients.some(
        (c) =>
          c.id === newClient.id ||
          c.name.trim().toLowerCase() === newClient.name.trim().toLowerCase()
      );
      if (alreadyExists) {
        return prev;
      }
      const incentiveCost = Math.max(0, Math.round(signingIncentive || 0));
      const currentStats = getSafeCareerStats(prev.agent?.careerStats);
      return {
        ...prev,
        clients: deduplicateClients([...prev.clients, newClient]),
        agent: {
          ...prev.agent,
          funds: Math.max(0, (prev.agent?.funds || 0) - incentiveCost),
          careerStats: {
            ...currentStats,
            playersDiscovered: currentStats.playersDiscovered + 1,
          },
        },
        inbox: [
          {
            id: makeUniqueId("inbox_new_client"),
            date: prev.dateString || `${prev.currentDay} July ${prev.currentYear}`,
            sender: "Client Services",
            senderRole: "Agency Operations",
            subject: `Representation Agreement Confirmed: Welcome ${newClient.name}!`,
            body: `We are delighted to confirm that ${newClient.name} (${newClient.position}, ${newClient.club?.name || "Free Agent"}) has signed an exclusive representation agreement with ${prev.agent.agencyName}. Our commission rate is set at ${newClient.agentCommissionCut || 10}%${incentiveCost > 0 ? ` (signing incentive paid: €${incentiveCost.toLocaleString()})` : ""}.`,
            type: "NEWS",
            isRead: false,
          },
          ...prev.inbox,
        ],
      };
    });
    playSound("contract_sign");
    showToast(
      `Welcome ${newClient.name} to ${saveState.agent.agencyName}!${signingIncentive > 0 ? ` (-€${signingIncentive.toLocaleString()} incentive)` : ""}`,
      "success"
    );
  };

  // Wonderkid Academy Handlers
  const handleUpgradeAcademy = (academyId: string) => {
    try {
      const updated = upgradeWonderkidAcademy(saveState, academyId);
      setSaveState(updated);
      showToast("Regional Youth Scouting Hub upgraded!", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to upgrade academy.", "error");
    }
  };

  const handlePitchRawWonderkid = (
    wonderkidId: string,
    pitchPackage: {
      signingBonus: number;
      promiseText: string;
      commissionCut: number;
      schoolingSupport: boolean;
    }
  ) => {
    try {
      const { saveState: updatedSave, success, narrative } = pitchRawWonderkid(saveState, wonderkidId, pitchPackage);
      setSaveState({
        ...updatedSave,
        clients: deduplicateClients(updatedSave.clients),
      });
      showToast(narrative, success ? "success" : "info");
    } catch (err: any) {
      showToast(err.message || "Failed to pitch wonderkid.", "error");
    }
  };

  // Paid + Timed Deep Fog-of-War Scouting Commission (Prospects)
  const handleCommissionProspectScout = (
    prospectId: string,
    targetLevel: 2 | 3,
    cost: number,
    days: number
  ) => {
    const target = (saveState.scoutedProspects || []).find((p) => p.id === prospectId);
    if (!target) return;
    if (target.scoutingPending) {
      showToast(`A scout is already compiling Stage ${target.scoutingPending.targetLevel} intel on ${target.name} (${target.scoutingPending.daysRemaining}d left).`, "info");
      return;
    }
    if (saveState.agent.funds < cost) {
      showToast(`Insufficient agency funds! Stage ${targetLevel} scouting report costs €${cost.toLocaleString()}.`, "error");
      return;
    }
    const assignedScoutName = saveState.scouts[0]?.name || "Chief Scouting Desk";
    setSaveState((prev) => ({
      ...prev,
      agent: {
        ...prev.agent,
        funds: Math.max(0, prev.agent.funds - cost),
      },
      scoutedProspects: (prev.scoutedProspects || []).map((p) =>
        p.id === prospectId
          ? {
              ...p,
              scoutingPending: {
                targetLevel,
                daysRemaining: days,
                scoutName: assignedScoutName,
                costPaid: cost,
              },
            }
          : p
      ),
    }));
    playSound("scout_ping");
    showToast(
      `Dispatched ${assignedScoutName} to compile Stage ${targetLevel} dossier on ${target.name} (-€${cost.toLocaleString()}, ${days}d).`,
      "success"
    );
  };

  // Paid + Timed Deep Fog-of-War Scouting Commission (Raw U16 Wonderkids)
  const handleCommissionWonderkidScout = (
    wonderkidId: string,
    targetLevel: 2 | 3,
    cost: number,
    days: number
  ) => {
    const target = (saveState.rawWonderkids || []).find((w) => w.id === wonderkidId);
    if (!target) return;
    if (target.scoutingPending) {
      showToast(`Youth scout is already tracking ${target.name} (${target.scoutingPending.daysRemaining}d remaining).`, "info");
      return;
    }
    if (saveState.agent.funds < cost) {
      showToast(`Insufficient agency funds! Stage ${targetLevel} youth report costs €${cost.toLocaleString()}.`, "error");
      return;
    }
    const assignedScoutName = saveState.scouts[0]?.name || "Youth Scouting Desk";
    setSaveState((prev) => ({
      ...prev,
      agent: {
        ...prev.agent,
        funds: Math.max(0, prev.agent.funds - cost),
      },
      rawWonderkids: (prev.rawWonderkids || []).map((w) =>
        w.id === wonderkidId
          ? {
              ...w,
              scoutingPending: {
                targetLevel,
                daysRemaining: days,
                scoutName: assignedScoutName,
                costPaid: cost,
              },
            }
          : w
      ),
    }));
    showToast(
      `Youth scout assigned for Stage ${targetLevel} evaluation on ${target.name} (-€${cost.toLocaleString()}, ${days}d).`,
      "success"
    );
  };

  // Media Leaks & Dominoes Handlers
  const handleExecuteMediaLeak = (leak: MediaLeakEvent) => {
    try {
      const updated = executeMediaLeak(saveState, leak);
      setSaveState(updated);
      showToast("Press story planted successfully!", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to execute media leak.", "error");
    }
  };

  const handleAcceptSwapDeal = (deal: MultiClubSwapDeal) => {
    setSaveState((prev) => {
      const currentStats = getSafeCareerStats(prev.agent?.careerStats);
      const destClubProfile = (prev.clubProfiles || []).find(
        (cp) => cp.clubName.toLowerCase() === deal.secondaryClub.toLowerCase()
      );
      const updatedClients = prev.clients.map((c) => {
        if (c.id === deal.offeredClientId || c.name === deal.offeredClientName) {
          const newWage = Math.round(c.salary * 1.2);
          return {
            ...c,
            club: {
              id: destClubProfile?.id || `club_${deal.secondaryClub.toLowerCase().replace(/\s+/g, "_")}`,
              name: deal.secondaryClub,
              league: destClubProfile?.league || c.club?.league || "Professional League",
              tier: destClubProfile?.tier || 1,
              reputation: destClubProfile?.reputation || 85,
            },
            salary: newWage,
            contract: {
              ...c.contract,
              wage: newWage,
              yearsLeft: 4,
              totalYears: 4,
            },
            happiness: Math.min(100, c.happiness + 15),
            trustWithAgent: Math.min(100, c.trustWithAgent + 12),
            transferHistory: [
              ...(c.transferHistory || []),
              {
                year: prev.currentYear,
                fromClub: c.club?.name || "Free Agent",
                toClub: deal.secondaryClub,
                fee: deal.cashAdjustment,
                wage: newWage,
              },
            ],
          };
        }
        return c;
      });
      return {
        ...prev,
        clients: updatedClients,
        swapDeals: (prev.swapDeals || []).filter((d) => d.id !== deal.id),
        agent: {
          ...prev.agent,
          funds: (prev.agent?.funds || 0) + deal.agentCommission * 1000,
          reputation: Math.min(100, prev.agent.reputation + 3),
          careerStats: {
            ...currentStats,
            transfersCompleted: currentStats.transfersCompleted + 1,
            totalCommissionsEarned: currentStats.totalCommissionsEarned + deal.agentCommission,
            totalTransferValueNegotiated: currentStats.totalTransferValueNegotiated + Math.max(10, deal.cashAdjustment),
          },
        },
        inbox: [
          {
            id: makeUniqueId("swap_conf"),
            date: `${prev.currentDay} August ${prev.currentYear}`,
            sender: `${deal.primaryClub} & ${deal.secondaryClub}`,
            senderRole: "Sporting Directors",
            subject: `Multi-Club Swap Deal Sealed: ${deal.title}`,
            body: `Agreement ratified! ${deal.offeredClientName} completes transfer to ${deal.secondaryClub} in exchange for ${deal.incomingPlayerName} plus €${deal.cashAdjustment}M. Agency commission of €${deal.agentCommission.toLocaleString()}k paid.`,
            type: "NEWS",
            isRead: false,
          },
          ...prev.inbox,
        ],
      };
    });
    showToast(`Swap deal completed! ${deal.offeredClientName} moves to ${deal.secondaryClub}.`, "success");
  };

  const handlePitchDominoStage = (chainId: string, stageNumber: number, clientId: string) => {
    setSaveState((prev) => {
      const client = prev.clients.find((c) => c.id === clientId);
      const chain = (prev.transferDominoes || []).find((ch) => ch.id === chainId);
      const stage = chain?.dominoStages.find((st) => st.stage === stageNumber);
      if (!client || !chain || !stage) return prev;

      const matchedProfile = (prev.clubProfiles || []).find(
        (cp) => cp.clubName.toLowerCase() === stage.club.toLowerCase()
      );
      const bidMillions = Math.min(
        stage.budgetAvailable,
        Math.max(2, Math.round(client.marketValue * 1.25 * 10) / 10)
      );
      const feeEuros = Math.round(bidMillions * 1000000);
      const proposedWage = Math.max(8, Math.round(client.salary * 1.35));

      const dominoOffer: TransferOfferItem = {
        id: makeUniqueId("offer_domino"),
        clientId: client.id,
        clientName: client.name,
        fromClub: client.club?.name || "Free Agent",
        toClub: {
          id: matchedProfile?.id || `club_${stage.club.toLowerCase().replace(/\s+/g, "_")}`,
          name: stage.club,
          league: matchedProfile?.league || "European Elite League",
          tier: matchedProfile?.tier || 1,
          reputation: matchedProfile?.reputation || 86,
        },
        transferFee: feeEuros,
        proposedWage,
        signingBonus: Math.round(proposedWage * 4 * 1000),
        squadRole: "Key Player",
        contractYears: 4,
        releaseClause: Math.round(feeEuros * 1.8),
        isLoan: false,
        offerExpiresDays: 14,
        careerImpact: {
          moneyRating: 90,
          developmentRating: 88,
          playingTimeRating: 85,
          championsLeague: true,
          growthVelocityMultiplier: 1.2,
          riskLevel: "Low",
          shortTermFinancials: `€${proposedWage}k/wk wage package`,
          longTermDevelopment: "Immediate starting role in domino vacancy",
          verdictText: `Domino Stage ${stageNumber} Bid: ${stage.club} moved quickly with €${bidMillions}M to fill their ${stage.roleNeeded} vacancy.`,
        },
      };

      const updatedDominoes = (prev.transferDominoes || []).map((ch) => {
        if (ch.id !== chainId) return ch;
        return {
          ...ch,
          dominoStages: ch.dominoStages.map((st) => {
            if (st.stage === stageNumber) {
              return { ...st, status: "RESOLVED" as const, recommendedClient: client.name };
            }
            if (st.stage === stageNumber + 1 && st.status === "PENDING") {
              return { ...st, status: "TRIGGERED" as const };
            }
            return st;
          }),
        };
      });

      return {
        ...prev,
        transferDominoes: updatedDominoes,
        transferOffers: [dominoOffer, ...(prev.transferOffers || [])],
        inbox: [
          {
            id: makeUniqueId("domino_bid"),
            date: prev.dateString || `${prev.currentDay} August ${prev.currentYear}`,
            sender: stage.club,
            senderRole: "Sporting Director",
            subject: `Domino Reaction Bid: €${bidMillions}M for ${client.name}`,
            body: `Following the ${chain.title}, ${stage.club} has submitted an official €${bidMillions}M bid (€${proposedWage}k/wk) for ${client.name}. Review the offer in Active Offers!`,
            type: "TRANSFER_OFFER",
            isRead: false,
          },
          ...prev.inbox,
        ],
      };
    });
    showToast("Domino stage triggered! Formal transfer offer added to Active Offers.", "success");
  };

  const handleShopReleaseClause = (client: AgentClient) => {
    const rawClause = client.contract.releaseClause;
    if (!rawClause) return;
    const clauseM = rawClause > 10000 ? rawClause / 1000000 : rawClause;
    const feeEuros = Math.round(clauseM * 1000000);

    setSaveState((prev) => {
      const candidateClubs = (prev.clubProfiles || []).filter(
        (cp) => cp.clubName.toLowerCase() !== (client.club?.name || "").toLowerCase() && cp.tier <= 2
      );
      const suitor = candidateClubs[0] || {
        id: "club_real_madrid",
        clubName: "Real Madrid",
        league: "La Liga",
        tier: 1,
        reputation: 94,
        negotiationPersonality: "Elite Buyer" as const,
      };
      const proposedWage = Math.max(client.salary + 5, Math.round(client.salary * 1.4));

      const buyoutOffer: TransferOfferItem = {
        id: makeUniqueId("offer_clause"),
        clientId: client.id,
        clientName: client.name,
        fromClub: client.club?.name || "Free Agent",
        toClub: {
          id: suitor.id,
          name: suitor.clubName,
          league: suitor.league,
          tier: suitor.tier,
          reputation: suitor.reputation,
        },
        transferFee: feeEuros,
        proposedWage,
        signingBonus: Math.round(proposedWage * 5 * 1000),
        squadRole: client.ovr >= 82 ? "Crucial Starter" : "Key Player",
        contractYears: 5,
        releaseClause: Math.round(feeEuros * 2),
        isLoan: false,
        offerExpiresDays: 10,
        careerImpact: {
          moneyRating: 95,
          developmentRating: 89,
          playingTimeRating: 84,
          championsLeague: true,
          growthVelocityMultiplier: 1.3,
          riskLevel: "Low",
          shortTermFinancials: `€${proposedWage}k/wk superstar contract`,
          longTermDevelopment: "High-prestige release clause transfer",
          verdictText: `Release Clause Buyout Triggered: ${suitor.clubName} matched ${client.name}'s €${clauseM.toFixed(1)}M release clause after your agency discreetly alerted their board.`,
        },
      };

      return {
        ...prev,
        transferOffers: [buyoutOffer, ...(prev.transferOffers || [])],
        inbox: [
          {
            id: makeUniqueId("clause_bid"),
            date: prev.dateString || `${prev.currentDay} July ${prev.currentYear}`,
            sender: suitor.clubName,
            senderRole: "Chief Executive",
            subject: `RELEASE CLAUSE TRIGGERED: €${clauseM.toFixed(1)}M for ${client.name}`,
            body: `${suitor.clubName} has formally activated ${client.name}'s €${clauseM.toFixed(1)}M release clause and offered a €${proposedWage}k/wk contract. Head to Transfers > Active Offers to finalize the move!`,
            type: "TRANSFER_OFFER",
            isRead: false,
          },
          ...prev.inbox,
        ],
      };
    });

    showToast(
      `Release clause shopped! A suitor triggered ${client.name}'s €${clauseM.toFixed(1)}M buyout in Active Offers!`,
      "success"
    );
  };

  const handleNegotiateBosman = (client: AgentClient) => {
    setSaveState((prev) => {
      const candidateClubs = (prev.clubProfiles || []).filter(
        (cp) => cp.clubName.toLowerCase() !== (client.club?.name || "").toLowerCase() && cp.tier <= 2
      );
      const suitor = candidateClubs[Math.floor(Math.random() * Math.max(1, candidateClubs.length))] || {
        id: "club_bayern_munich",
        clubName: "Bayern Munich",
        league: "Bundesliga",
        tier: 1,
        reputation: 92,
      };
      const proposedWage = Math.max(client.salary + 12, Math.round(client.salary * 1.45));
      const signingBonusEuros = Math.round(proposedWage * 12 * 1000);

      const bosmanOffer: TransferOfferItem = {
        id: makeUniqueId("offer_bosman"),
        clientId: client.id,
        clientName: client.name,
        fromClub: client.club?.name || "Free Agent",
        toClub: {
          id: suitor.id,
          name: suitor.clubName,
          league: suitor.league,
          tier: suitor.tier,
          reputation: suitor.reputation,
        },
        transferFee: 0,
        proposedWage,
        signingBonus: signingBonusEuros,
        squadRole: client.ovr >= 80 ? "Key Player" : "Rotation",
        contractYears: 4,
        releaseClause: Math.round(client.marketValue * 2.2 * 1000000),
        isLoan: false,
        offerExpiresDays: 14,
        careerImpact: {
          moneyRating: 96,
          developmentRating: 88,
          playingTimeRating: 86,
          championsLeague: true,
          growthVelocityMultiplier: 1.25,
          riskLevel: "Low",
          shortTermFinancials: `€${proposedWage}k/wk + €${Math.round(signingBonusEuros / 1000)}k Bosman signing bonus`,
          longTermDevelopment: "Zero transfer fee converted into lucrative player & agent package",
          verdictText: `Bosman Pre-Contract Agreement: ${suitor.clubName} bypassed transfer fees and offered ${client.name} €${proposedWage}k/wk!`,
        },
      };

      return {
        ...prev,
        transferOffers: [bosmanOffer, ...(prev.transferOffers || [])],
        inbox: [
          {
            id: makeUniqueId("bosman_bid"),
            date: prev.dateString || `${prev.currentDay} January ${prev.currentYear}`,
            sender: suitor.clubName,
            senderRole: "Sporting Director",
            subject: `✍️ BOSMAN PRE-CONTRACT OFFER: ${suitor.clubName} wants ${client.name}!`,
            body: `With ${client.name} in the final year of his contract, ${suitor.clubName} has tabled a Bosman pre-contract worth €${proposedWage}k/wk and a €${Math.round(signingBonusEuros / 1000)}k signing bonus. Review it in Transfers > Active Offers!`,
            type: "TRANSFER_OFFER",
            isRead: false,
          },
          ...prev.inbox,
        ],
      };
    });
    showToast(`Bosman Pre-Contract tabled for ${client.name}! Check Transfers > Active Offers.`, "success");
  };

  const handleArrangeDevelopmentLoan = (client: AgentClient) => {
    const buyOptionM = Math.max(5, Math.round(client.marketValue * 1.45));
    const loanClubs = ["Ajax", "Benfica", "Sporting CP", "RB Leipzig", "Real Sociedad", "Brighton", "Atalanta", "Borussia Dortmund"];
    const targetLoanClub = loanClubs[Math.abs(client.name.charCodeAt(0) + client.age) % loanClubs.length];
    const agencyLoanFee = 35000;

    setSaveState((prev) => ({
      ...prev,
      agent: {
        ...prev.agent,
        funds: prev.agent.funds + agencyLoanFee,
      },
      clients: prev.clients.map((c) =>
        c.id === client.id
          ? {
              ...c,
              onDevelopmentLoan: true,
              loanBuyOptionMillions: buyOptionM,
              happiness: Math.min(100, c.happiness + 12),
              trustWithAgent: Math.min(100, c.trustWithAgent + 10),
            }
          : c
      ),
      inbox: [
        {
          id: makeUniqueId("loan_arr"),
          date: prev.dateString || `${prev.currentDay} August ${prev.currentYear}`,
          sender: targetLoanClub,
          senderRole: "Head of Player Development",
          subject: `🚀 Development Loan + €${buyOptionM}M Buy Option Agreed for ${client.name}`,
          body: `${client.name} has been placed on a guaranteed first-team development loan at ${targetLoanClub} with a €${buyOptionM}M future buy option. He will gain accelerated OVR growth this season, and your agency earned €35,000 in arrangement fees.`,
          type: "NEWS",
          isRead: false,
        },
        ...prev.inbox,
      ],
    }));
    showToast(`${client.name} sent on Development Loan (+€${buyOptionM}M Buy Option)! +OVR boost active.`, "success");
  };

  const handleAssignMentor = (protegeId: string, mentorId: string) => {
    setSaveState((prev) => {
      const mentor = prev.clients.find((c) => c.id === mentorId);
      const protege = prev.clients.find((c) => c.id === protegeId);
      if (!mentor || !protege) return prev;

      return {
        ...prev,
        clients: prev.clients.map((c) => {
          if (c.id === protegeId) {
            return {
              ...c,
              mentorClientId: mentor.id,
              mentorName: mentor.name,
              trustWithAgent: Math.min(100, c.trustWithAgent + 8),
              happiness: Math.min(100, c.happiness + 8),
            };
          }
          if (c.id === mentorId) {
            return {
              ...c,
              trustWithAgent: Math.min(100, c.trustWithAgent + 5),
            };
          }
          return c;
        }),
        inbox: [
          {
            id: makeUniqueId("mentor_pair"),
            date: prev.dateString || `${prev.currentDay} August ${prev.currentYear}`,
            sender: "Agency Performance Lab",
            senderRole: "Director of Player Care",
            subject: `🤝 Mentorship Paired: ${mentor.name} mentoring ${protege.name}`,
            body: `Veteran leader ${mentor.name} has taken young prospect ${protege.name} under his wing. ${protege.name} will receive bonus seasonal OVR growth, composure, and media resilience.`,
            type: "NEWS",
            isRead: false,
          },
          ...prev.inbox,
        ],
      };
    });
    showToast("Veteran-to-Wonderkid mentorship paired! Seasonal +OVR & mental growth activated.", "success");
  };

  // Client Emotional Crises Handler
  const handleResolveClientCrisis = (crisisId: string, optionId: string) => {
    try {
      const updated = resolveClientCrisis(saveState, crisisId, optionId);
      setSaveState(updated);
      showToast("Client situation resolved.", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to resolve crisis.", "error");
    }
  };

  // Hire Scout
  const handleHireScout = (scout: AgentScout) => {
    const cost = scout.annualSalary * 1000;
    if (agent.funds < cost) {
      showToast(`Insufficient funds! Hiring ${scout.name} requires €${cost.toLocaleString()}.`, "error");
      return;
    }
    setSaveState((prev) => ({
      ...prev,
      scouts: [...prev.scouts, scout],
      agent: {
        ...prev.agent,
        funds: prev.agent.funds - cost,
      },
    }));
    showToast(`Hired scout ${scout.name} (-€${cost.toLocaleString()})!`, "success");
  };

  // Fire Scout
  const handleFireScout = (scoutId: string) => {
    setSaveState((prev) => ({
      ...prev,
      scouts: prev.scouts.filter((s) => s.id !== scoutId),
    }));
    showToast("Scout released from agency contract.", "info");
  };

  // Assign Scouting Mission (immutable state update)
  const handleAssignScoutMission = (
    scoutId: string,
    assignment: NonNullable<AgentScout["currentAssignment"]>
  ) => {
    setSaveState((prev) => ({
      ...prev,
      scouts: (prev.scouts || []).map((s) =>
        s.id === scoutId ? { ...s, currentAssignment: assignment } : s
      ),
    }));
  };

  // Upgrade Department (syncs both upgrades & departmentUpgrades)
  const handleUpgradeDepartment = (dept: keyof AgencyDepartmentUpgrades, cost: number) => {
    if (agent.funds < cost) {
      showToast(`Insufficient funds! Upgrade requires €${cost.toLocaleString()}.`, "error");
      return;
    }
    const currentLvl = (agent.departmentUpgrades || agent.upgrades)?.[dept] || 1;
    if (currentLvl >= 5) return;
    const nextLvl = currentLvl + 1;
    setSaveState((prev) => {
      const baseUpgrades = {
        ...(prev.agent.upgrades || {}),
        ...(prev.agent.departmentUpgrades || {}),
        [dept]: nextLvl,
      } as AgencyDepartmentUpgrades;
      return {
        ...prev,
        agent: {
          ...prev.agent,
          funds: prev.agent.funds - cost,
          upgrades: baseUpgrades,
          departmentUpgrades: baseUpgrades,
        },
      };
    });
    showToast(`Upgraded ${String(dept).toUpperCase()} department to Level ${nextLvl}!`, "success");
  };

  // Handle Dilemma resolution
  const handleResolveDilemma = (optionIndex: number, option: AgentDilemmaOption) => {
    if (!activeDilemma) return;
    const clientId = activeDilemma.clientId;

    setSaveState((prev) => {
      const updatedClients = prev.clients.map((c) => {
        if (c.id !== clientId) return c;
        const newTrust = Math.min(100, Math.max(0, c.trustWithAgent + option.trustImpact));
        const newHappiness = Math.min(100, Math.max(0, c.happiness + option.happinessImpact));
        const newAttributes = { ...c.attributes };
        if (option.attributeImpact) {
          for (const k in option.attributeImpact) {
            if (typeof (newAttributes as any)[k] === "number") {
              (newAttributes as any)[k] = Math.min(99, (newAttributes as any)[k] + ((option.attributeImpact as any)[k] || 0));
            }
          }
        }
        return {
          ...c,
          trustWithAgent: newTrust,
          happiness: newHappiness,
          attributes: newAttributes,
        };
      });

      const updatedFunds = prev.agent.funds + (option.agentFeeEarned ? option.agentFeeEarned * 1000 : 0);

      return {
        ...prev,
        clients: updatedClients,
        agent: {
          ...prev.agent,
          funds: updatedFunds,
        },
        pendingDilemmas: prev.pendingDilemmas.filter((d) => d.id !== activeDilemma.id),
      };
    });
  };

  // Handle completed negotiation (distinguishes club transfers from contract extensions)
  const handleCompleteNegotiation = (updatedClient: AgentClient, commissionEarned: number) => {
    playSound(commissionEarned > 0 ? "coin_commission" : "contract_sign");
    const prevClientSnapshot = saveState.clients.find((c) => c.id === updatedClient.id);
    const updatedClubName = updatedClient.club?.name || "Free Agent";
    const wasTransfer =
      !!prevClientSnapshot &&
      (prevClientSnapshot.club?.name || "").toLowerCase() !== updatedClubName.toLowerCase();
    setSaveState((prev) => {
      const previousClient = prev.clients.find((c) => c.id === updatedClient.id);
      const isClubTransfer =
        !!previousClient && (previousClient.club?.name || "").toLowerCase() !== updatedClubName.toLowerCase();
      const currentStats = getSafeCareerStats(prev.agent?.careerStats);
      const transferFeeM = isClubTransfer ? Math.max(0.5, previousClient?.marketValue || updatedClient.marketValue) : 0;

      const histRecord: HistoricalTransferLogRecord | null =
        isClubTransfer && previousClient
          ? {
              id: makeUniqueId("hist_boardroom"),
              playerName: updatedClient.name,
              fromClub: previousClient.club?.name || "Free Agent",
              toClub: updatedClubName,
              fee: Math.round(transferFeeM * 1_000_000),
              weeklyWage: updatedClient.salary,
              agentCommission: commissionEarned,
              year: prev.currentYear,
              season: `${prev.currentYear}/${String(prev.currentYear + 1).slice(-2)}`,
              isLoan: false,
              transferRating: transferFeeM >= 45 ? "Masterstroke" : "Solid Deal",
              storyNarrative: `Boardroom agreement sealed: ${updatedClient.name} transferred from ${previousClient.club?.name || "Free Agent"} to ${updatedClubName} on €${updatedClient.salary}k/wk.`,
            }
          : null;

      return {
        ...prev,
        clients: prev.clients.map((c) => (c.id === updatedClient.id ? updatedClient : c)),
        historicalTransfers: histRecord
          ? [histRecord, ...(prev.historicalTransfers || [])]
          : prev.historicalTransfers,
        agent: {
          ...prev.agent,
          funds: (prev.agent?.funds || 0) + commissionEarned,
          clubRelationships: {
            ...(prev.agent.clubRelationships || {}),
            [updatedClubName]: Math.min(
              100,
              ((prev.agent.clubRelationships || {})[updatedClubName] ?? 50) + (isClubTransfer ? 6 : 4)
            ),
          },
          careerStats: {
            ...currentStats,
            totalCommissionsEarned: currentStats.totalCommissionsEarned + Math.round(commissionEarned / 1000),
            transfersCompleted: isClubTransfer ? currentStats.transfersCompleted + 1 : currentStats.transfersCompleted,
            totalTransferValueNegotiated: isClubTransfer
              ? currentStats.totalTransferValueNegotiated + Math.round(transferFeeM)
              : currentStats.totalTransferValueNegotiated,
          },
        },
      };
    });
    setActiveNegotiationClient(null);
    setSelectedClientDossier(null);
    showToast(
      wasTransfer
        ? `Transfer signed! ${updatedClient.name} moves to ${updatedClubName} (+€${Math.round(commissionEarned / 1000).toLocaleString()}k commission).`
        : `Contract extension signed for ${updatedClient.name} at ${updatedClubName} (+€${Math.round(commissionEarned / 1000).toLocaleString()}k commission).`,
      "success"
    );
  };

  // Staff & Regional Office & Agency Management Handlers
  const handleHireStaff = (staffMember: any) => {
    const hiringFee = staffMember.hiringCost ?? (staffMember.monthlySalary || 2000) * 3;
    if (saveState.agent.funds < hiringFee) {
      showToast(`Insufficient funds! Hiring ${staffMember.name} requires €${hiringFee.toLocaleString()}.`, "error");
      return;
    }
    const hydratedMember = hydrateStaffMemberPhase4({ ...staffMember, hiringCost: hiringFee });
    setSaveState((prev) => ({
      ...prev,
      agent: {
        ...prev.agent,
        funds: prev.agent.funds - hiringFee,
        activeStaffCount: (prev.staff || []).length + 1,
      },
      staff: [...(prev.staff || []), hydratedMember],
      staffCandidates: (prev.staffCandidates || []).filter((s) => s.id !== staffMember.id),
    }));
    showToast(`Hired ${staffMember.name} (${staffMember.role})!`, "success");
  };

  const handleFireStaff = (staffId: string) => {
    setSaveState((prev) => ({
      ...prev,
      staff: (prev.staff || []).filter((s) => s.id !== staffId),
      agent: {
        ...prev.agent,
        activeStaffCount: Math.max(0, (prev.staff || []).length - 1),
      },
    }));
    showToast("Staff member released.", "info");
  };

  const handleRenewStaff = (staffId: string) => {
    setSaveState((prev) => ({
      ...prev,
      staff: (prev.staff || []).map((s) =>
        s.id === staffId ? { ...s, contractYearsLeft: (s.contractYearsLeft || 1) + 2, morale: Math.min(100, s.morale + 10) } : s
      ),
    }));
    showToast("Staff contract renewed (+2 years, +10 morale).", "success");
  };

  const handleOpenOffice = (officeId: string) => {
    const res = openAgencyRegionalOffice(saveState, officeId);
    if (!res.success) {
      showToast(res.message, "error");
      return;
    }
    const synced = { ...res.updatedSave, agencyStage: computeAgencyStage(res.updatedSave) };
    setSaveState(synced);
    flushSave(synced);
    showToast(res.message, "success");
  };

  const handleRecruitLocalRep = (officeId: string) => {
    const res = recruitRegionalRepresentative(saveState, officeId);
    if (!res.success) {
      showToast(res.message, "error");
      return;
    }
    setSaveState(res.updatedSave);
    flushSave(res.updatedSave);
    showToast(res.message, "success");
  };

  const handleUpgradeOffice = (officeId: string) => {
    const res = upgradeAgencyRegionalOffice(saveState, officeId);
    if (!res.success) {
      showToast(res.message, "error");
      return;
    }
    setSaveState(res.updatedSave);
    flushSave(res.updatedSave);
    showToast(res.message, "success");
  };

  const handleCloseOffice = (officeId: string) => {
    const res = closeAgencyRegionalOffice(saveState, officeId);
    const synced = { ...res.updatedSave, agencyStage: computeAgencyStage(res.updatedSave) };
    setSaveState(synced);
    flushSave(synced);
    showToast(res.message, "info");
  };

  const handleResolvePoachingAlert = (alertId: string, action: "REASSURE" | "NEW_CONTRACT" | "BONUS" | "RELEASE") => {
    const alert = (saveState.poachingAlerts || []).find((a) => a.id === alertId);
    if (!alert) return;

    if (action === "BONUS" && saveState.agent.funds < 25000) {
      showToast("Insufficient funds! Paying a €25,000 loyalty bonus requires €25,000 in capital.", "error");
      return;
    }

    setSaveState((prev) => {
      let updatedClients = [...prev.clients];
      let updatedFunds = prev.agent.funds;

      if (action === "BONUS" && updatedFunds >= 25000) {
        updatedFunds -= 25000;
        updatedClients = updatedClients.map((c) =>
          c.id === alert.clientId ? { ...c, trustWithAgent: Math.min(100, c.trustWithAgent + 25), happiness: Math.min(100, c.happiness + 20) } : c
        );
      } else if (action === "REASSURE") {
        updatedClients = updatedClients.map((c) =>
          c.id === alert.clientId ? { ...c, trustWithAgent: Math.min(100, c.trustWithAgent + 10) } : c
        );
      }

      return {
        ...prev,
        clients: updatedClients,
        agent: { ...prev.agent, funds: updatedFunds },
        poachingAlerts: (prev.poachingAlerts || []).filter((a) => a.id !== alertId),
      };
    });
    showToast(
      action === "BONUS"
        ? `Loyalty bonus paid! ${alert.clientName}'s trust & morale surged.`
        : `Reassured ${alert.clientName} and neutralized rival poaching attempt.`,
      "success"
    );
  };

  const handleSetSuccessor = (plan: any) => {
    setSaveState((prev) => ({
      ...prev,
      successionPlan: plan,
    }));
  };

  const unreadInboxCount =
    (saveState.inbox || []).filter((i) => !i.isRead).length +
    (saveState.inboxMessages || []).filter((m) => !m.isRead).length;

  const activeCrises = useMemo(
    () => (saveState.clientCrises || []).filter((c) => !c.resolved),
    [saveState.clientCrises]
  );

  type AgentTabId =
    | "DASHBOARD"
    | "ACTIONS"
    | "ROSTER"
    | "SCOUTING"
    | "TRANSFERS"
    | "SPONSORS"
    | "CLUBS"
    | "CONTRACTS"
    | "MATCHES"
    | "CALENDAR"
    | "INBOX"
    | "HEADQUARTERS"
    | "EMPLOYEES"
    | "FINANCES"
    | "LEADERBOARD"
    | "LEGACY"
    | "WORLD_DB";

  type AgentHubId = "DESK" | "CLIENTS" | "MARKET" | "MATCHDAY" | "AGENCY";

  const isAgencyUnlocked = agent.agencyUnlocked !== false;
  const pendingApproachesCount = useMemo(
    () =>
      (saveState.pendingApproaches || []).filter(
        (a) => a.status === "PENDING" || a.status === "COUNTER_OFFER"
      ).length,
    [saveState.pendingApproaches]
  );

  const expiringContractsCount = useMemo(
    () => activeClients.filter((c) => c.contract.yearsLeft <= 1).length,
    [activeClients]
  );

  const unattendedMatchesCount = useMemo(
    () => (saveState.upcomingMatches || []).filter((m) => !m.attended && !m.matchResult).length,
    [saveState.upcomingMatches]
  );

  const agentHubs: Array<{
    id: AgentHubId;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
    badgeTone?: "default" | "alert" | "accent";
    subTabs: Array<{
      id: AgentTabId;
      label: string;
      shortLabel: string;
      icon: React.ComponentType<{ className?: string }>;
      count?: number;
      badgeTone?: "default" | "alert" | "accent";
      locked?: boolean;
    }>;
  }> = useMemo(
    () => [
      {
        id: "DESK",
        label: "Command Desk",
        shortLabel: "Desk",
        icon: Briefcase,
        badgeCount: unreadInboxCount > 0 ? unreadInboxCount : (saveState.actionPoints ?? 3),
        badgeTone: unreadInboxCount > 0 ? "alert" : "accent",
        subTabs: [
          { id: "DASHBOARD", label: "Overview", shortLabel: "Overview", icon: Briefcase },
          { id: "INBOX", label: "Inbox", shortLabel: "Inbox", icon: Inbox, count: unreadInboxCount > 0 ? unreadInboxCount : undefined, badgeTone: "alert" },
          { id: "CALENDAR", label: "Calendar", shortLabel: "Calendar", icon: Calendar },
          { id: "ACTIONS", label: "Action Points", shortLabel: "Actions", icon: Zap, count: saveState.actionPoints ?? 3, badgeTone: "accent" },
        ],
      },
      {
        id: "CLIENTS",
        label: "My Clients",
        shortLabel: "Clients",
        icon: Users,
        badgeCount: expiringContractsCount > 0 ? expiringContractsCount : activeClients.length,
        badgeTone: expiringContractsCount > 0 ? "alert" : "default",
        subTabs: [
          { id: "ROSTER", label: "My Clients", shortLabel: "My Clients", icon: Users, count: activeClients.length },
          { id: "CONTRACTS", label: "Contracts", shortLabel: "Contracts", icon: FileText, count: expiringContractsCount > 0 ? expiringContractsCount : undefined, badgeTone: "alert" },
          { id: "SPONSORS", label: "Brand Sponsors", shortLabel: "Sponsors", icon: Award },
        ],
      },
      {
        id: "MARKET",
        label: "Market & Clubs",
        shortLabel: "Market",
        icon: Compass,
        badgeCount: pendingApproachesCount > 0 ? pendingApproachesCount : ((saveState.transferOffers || []).length || undefined),
        badgeTone: "accent",
        subTabs: [
          { id: "SCOUTING", label: "Player Market", shortLabel: "Player Market", icon: Compass, count: pendingApproachesCount > 0 ? pendingApproachesCount : saveState.scoutedProspects.length, badgeTone: pendingApproachesCount > 0 ? "accent" : "default" },
          { id: "TRANSFERS", label: "Transfers", shortLabel: "Transfers", icon: ArrowRightLeft, count: (saveState.transferOffers || []).length || undefined, badgeTone: "accent" },
          { id: "CLUBS", label: "Clubs", shortLabel: "Clubs", icon: Building2, count: (saveState.clubProfiles || []).length },
          { id: "WORLD_DB", label: "Global World DB", shortLabel: "World DB", icon: Globe },
        ],
      },
      {
        id: "MATCHDAY",
        label: "Matchday VIP",
        shortLabel: "Matches",
        icon: Ticket,
        badgeCount: unattendedMatchesCount > 0 ? unattendedMatchesCount : undefined,
        badgeTone: "accent",
        subTabs: [
          { id: "MATCHES", label: "Matchday VIP", shortLabel: "Matches", icon: Ticket, count: unattendedMatchesCount > 0 ? unattendedMatchesCount : undefined, badgeTone: "accent" },
        ],
      },
      {
        id: "AGENCY",
        label: "Agency & Career",
        shortLabel: "Agency",
        icon: ShieldCheck,
        subTabs: [
          { id: "HEADQUARTERS", label: "Agency", shortLabel: "Agency", icon: isAgencyUnlocked ? ShieldCheck : Lock, locked: !isAgencyUnlocked },
          { id: "EMPLOYEES", label: "Employees", shortLabel: "Employees", icon: isAgencyUnlocked ? UserCheck : Lock, count: isAgencyUnlocked ? (saveState.staff || []).length : undefined, locked: !isAgencyUnlocked },
          { id: "FINANCES", label: "Finances", shortLabel: "Finances", icon: DollarSign },
          { id: "LEGACY", label: "Career", shortLabel: "Career", icon: Star },
          { id: "LEADERBOARD", label: "Rival Agencies", shortLabel: "Rivals", icon: Trophy },
        ],
      },
    ],
    [
      unreadInboxCount,
      saveState.actionPoints,
      expiringContractsCount,
      activeClients.length,
      pendingApproachesCount,
      saveState.transferOffers,
      saveState.scoutedProspects.length,
      unattendedMatchesCount,
      saveState.clubProfiles,
      saveState.staff,
      isAgencyUnlocked,
    ]
  );

  const tabMeta: Record<AgentTabId, { title: string; subtitle: string }> = {
    DASHBOARD: {
      title: "Overview",
      subtitle: "Track priority decisions, client status, cashflow, pending representation approaches, and upcoming deadlines.",
    },
    ACTIONS: {
      title: "Action Points Desk",
      subtitle: "Spend weekly Action Points on networking, scouting leads, check-ins, and media moves.",
    },
    INBOX: {
      title: "Inbox",
      subtitle: "Direct messages from players, sporting directors, scouts, employees, and licensing officials.",
    },
    CALENDAR: {
      title: "Calendar",
      subtitle: "Advance day-by-day, jump to the next decision, or track transfer windows and contract milestones.",
    },
    ROSTER: {
      title: "My Clients",
      subtitle: "Inspect player dossiers, representation agreements, morale, trust, and contracts across your client book.",
    },
    SCOUTING: {
      title: "Player Market",
      subtitle: "Filter real players by contract status, evaluate realistic targets, and pitch representation agreements.",
    },
    TRANSFERS: {
      title: "Transfers",
      subtitle: "Negotiate club-to-club fees, loans, swaps, and multi-party deals with independent player evaluation.",
    },
    CONTRACTS: {
      title: "Contracts",
      subtitle: "Protect expiring deals, trigger release clauses, arrange pre-contracts, and development loans.",
    },
    SPONSORS: {
      title: "Commercial Endorsements",
      subtitle: "Pair high-profile clients with global boot, apparel, and lifestyle brands.",
    },
    CLUBS: {
      title: "Clubs",
      subtitle: "Cultivate sporting director relationships to unlock priority bids and smoother negotiations.",
    },
    MATCHES: {
      title: "Matchday VIP",
      subtitle: "Attend live fixtures powered by the full match engine to boost client morale and scout live.",
    },
    HEADQUARTERS: {
      title: "Agency",
      subtitle: isAgencyUnlocked
        ? "Manage agency reputation, offices, departments, and expansion strategy."
        : "Incorporate your own licensed football agency to unlock employees, delegation, and regional offices.",
    },
    EMPLOYEES: {
      title: "Employees",
      subtitle: isAgencyUnlocked
        ? "Recruit licensed agents, scouts, lawyers, and analysts, and delegate recurring weekly tasks."
        : "Establish your own agency to hire and delegate work to specialist employees.",
    },
    FINANCES: {
      title: "Finances",
      subtitle: "Track personal or agency capital, monthly cashflow, commissions, salaries, and transaction ledger.",
    },
    LEADERBOARD: {
      title: "Rival Agencies",
      subtitle: "Track competing agencies fighting for wonderkids, contracts, and market share.",
    },
    LEGACY: {
      title: "Career",
      subtitle: "Agent credentials, professional ethics standing, lifetime records, and Hall of Fame alumni.",
    },
    WORLD_DB: {
      title: "Global World Database",
      subtitle: "Explore every verified and simulated footballer, club, competition, and transfer across the shared football world.",
    },
  };

  const activeHub =
    agentHubs.find((h) => h.subTabs.some((t) => t.id === activeTab)) || agentHubs[0];

  const lastTabByHubRef = useRef<Partial<Record<AgentHubId, AgentTabId>>>({});
  lastTabByHubRef.current[activeHub.id] = activeTab as AgentTabId;

  const hubStripItems = useMemo(
    () =>
      agentHubs.map((h) => ({
        id: h.id,
        label: h.shortLabel,
        icon: h.icon,
        count: h.badgeCount,
        badgeTone: h.badgeTone,
      })),
    [agentHubs]
  );

  const activeSubTabItems = useMemo(
    () =>
      activeHub.subTabs.map((item) => ({
        id: item.id,
        label: item.label,
        icon: item.icon,
        count: item.count,
        badgeTone: item.badgeTone,
      })),
    [activeHub]
  );

  const { triggerFirstTimeTour, openTour, activeTour } = useTutorial();

  const navigateToTabSilent = useCallback((tab: AgentTabId) => {
    setActiveTab((prev) => {
      if (tab !== prev) {
        playSound("tab_switch");
        const scroller = document.getElementById("main-scroll-container");
        if (scroller) {
          scroller.scrollTop = 0;
        }
        if (typeof window !== "undefined") {
          window.scrollTo(0, 0);
        }
      }
      return tab;
    });
    setMobileNavOpen(false);
  }, []);

  const navigateToTab = useCallback(
    (tab: AgentTabId) => {
      navigateToTabSilent(tab);
      if (!activeTour) {
        const cfg = getAgentTabTourConfig(tab);
        if (cfg) {
          window.setTimeout(() => triggerFirstTimeTour(cfg.id), 240);
        }
      }
    },
    [navigateToTabSilent, activeTour, triggerFirstTimeTour],
  );

  const navigateToHub = useCallback(
    (hubId: AgentHubId) => {
      const targetHub = agentHubs.find((h) => h.id === hubId);
      if (!targetHub) return;
      const remembered = lastTabByHubRef.current[hubId];
      const nextTab =
        remembered && targetHub.subTabs.some((s) => s.id === remembered)
          ? remembered
          : targetHub.subTabs[0].id;
      navigateToTab(nextTab);
    },
    [agentHubs, navigateToTab]
  );

  const agentTourSteps = useMemo(
    () => buildAgentCareerSteps({ navigateToTab: navigateToTabSilent }),
    [navigateToTabSilent],
  );

  const activeAgentTabTour = useMemo(
    () => getAgentTabTourConfig(activeTab),
    [activeTab],
  );

  useEffect(() => {
    const timer = setTimeout(() => triggerFirstTimeTour("agent_career"), 350);
    return () => clearTimeout(timer);
  }, [triggerFirstTimeTour]);

  const licenseSpec = LICENSE_TIER_SPECS[agent.agencyTier] || LICENSE_TIER_SPECS.LOCAL;
  const activeTabInfo = tabMeta[activeTab as AgentTabId] || tabMeta.DASHBOARD;

  return (
    <div id="agent-career-hub" className="w-full max-w-full min-h-[calc(100dvh-4.5rem)] paper-bg text-[var(--text-primary)] flex flex-col font-sans rounded-xl border border-[var(--border-color)] overflow-clip selection:bg-amber-500 selection:text-[var(--bg-primary)]">
      {/* Top Executive Header */}
      <header data-tour="agent-header" className="sticky top-11 z-30 paper-darker border-b border-[var(--border-color)] px-3.5 sm:px-5 h-[56px] flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Mobile Grouped Sidebar Toggle */}
          <button
            type="button"
            onClick={() => {
              playSound("click");
              setMobileNavOpen((prev) => !prev);
            }}
            aria-label="Open agency navigation menu"
            className="lg:hidden w-9 h-9 rounded-lg paper-bg border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          {saveState.agencyBranding ? (
            <AgencyEmblemBadge
              branding={saveState.agencyBranding}
              agencyName={agent.agencyName}
              size={34}
            />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-black text-base shrink-0">
              <Briefcase className="w-4 h-4 stroke-[2.5]" />
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-[15px] font-extrabold text-[var(--text-primary)] tracking-tight truncate">
                {agent.agencyName}
              </h1>
              <span className="hidden sm:inline text-[11px] font-mono font-bold text-amber-700 dark:text-amber-300 shrink-0">
                · {AGENCY_STAGE_META[saveState.agencyStage || computeAgencyStage(saveState)].label}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] truncate font-mono tabular-nums">
              {agent.name} · {saveState.dateString || `Season ${currentYear}`}
            </p>
          </div>
        </div>

        {/* Key KPI Readout & Quick Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Compact Inline Metrics Strip */}
          <div data-tour="agent-kpi-strip" className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-xs font-mono tabular-nums">
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400" title="Working Capital">
              €{(agent.funds / 1000).toLocaleString()}k
            </span>
            <span className="text-[var(--border-color)]">/</span>
            <span className="font-bold text-[var(--text-primary)]" title="Agency Reputation">
              REP {agent.reputation}
            </span>
            <span className="text-[var(--border-color)]">/</span>
            <span className="font-extrabold text-amber-700 dark:text-amber-400" title="Weekly Action Points">
              {saveState.actionPoints ?? 3} AP
            </span>
          </div>

          {/* Mobile Compact Capital + Season */}
          <div className="flex md:hidden items-center gap-2 paper-bg px-2.5 py-1 rounded-lg border border-[var(--border-color)] text-[11px] font-mono tabular-nums">
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
              €{(agent.funds / 1000).toLocaleString()}k
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className="font-bold text-amber-700 dark:text-amber-400">{currentYear}</span>
          </div>

          {/* Client Crises Alert Button */}
          {activeCrises.length > 0 && (
            <button
              onClick={() => {
                playSound("negotiation_tension");
                setShowCrisisModal(true);
              }}
              className="px-2.5 py-1.5 min-h-[36px] rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35 hover:bg-rose-500 hover:text-white font-bold text-xs flex items-center justify-center gap-1 whitespace-nowrap"
              title="Client Emotional Crises"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono font-black tabular-nums">{activeCrises.length}</span>
            </button>
          )}

          {/* Quick Day/Event/Week Time Controls on Desktop (Accessible from any tab) */}
          <div data-tour="agent-time-strip" className="fl-dock hidden xl:inline-flex">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                handleAdvanceDays(1);
              }}
              className="fl-dock-btn !h-[30px] !px-2.5 !text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              title="Advance 1 Day"
            >
              +1d
            </button>
            <span className="fl-dock-divider" aria-hidden="true" />
            <button
              type="button"
              onClick={() => {
                playSound("click");
                handleAdvanceToNextEvent();
              }}
              className="fl-dock-btn !h-[30px] !px-2.5 !text-[11px] font-mono text-[var(--theme-accent)]"
              title="Advance to Next Event (player reply, matchday, window shift, or priority message)"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Next</span>
            </button>
            <span className="fl-dock-divider" aria-hidden="true" />
            <button
              type="button"
              onClick={() => {
                playSound("click");
                handleAdvanceDays(7);
              }}
              className="fl-dock-btn !h-[30px] !px-2.5 !text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              title="Advance 1 Week"
            >
              +1w
            </button>
          </div>

          {/* FIFA License Accreditation */}
          <button
            id="btn-open-agent-licensing"
            type="button"
            onClick={() => {
              playSound("click");
              setShowLicensingModal(true);
            }}
            className="hidden sm:inline-flex fl-btn !min-h-[36px] !px-2.5"
            title="FIFA Accreditation & Licensing Exam"
          >
            <AwardsMedalIcon className="w-4 h-4 shrink-0" />
            <span className="hidden 2xl:inline">License</span>
          </button>

          {/* Replay Interactive Tour */}
          <button
            id="btn-replay-agent-tour"
            type="button"
            onClick={() => {
              playSound("click");
              openTour("agent_career");
            }}
            className="fl-btn-icon !w-9 !h-9"
            title="Replay Interactive Agent Career Tour"
            aria-label="Replay Interactive Agent Career Tour"
          >
            <TourFlagIcon className="w-4 h-4 shrink-0" />
          </button>

          {/* Super-Agent Handbook / Rules */}
          <button
            id="btn-open-agent-handbook"
            type="button"
            onClick={() => {
              playSound("click");
              setShowHandbookModal(true);
            }}
            className="fl-btn-icon !w-9 !h-9"
            title="Open Super-Agent Master Handbook & Rules"
            aria-label="Open Super-Agent Master Handbook & Rules"
          >
            <SystemsCodexIcon className="w-4 h-4 shrink-0" />
          </button>

          {/* Desktop Advance Season Action */}
          <button
            id="btn-advance-season"
            type="button"
            onClick={handleAdvanceSeason}
            disabled={isSimulatingSeason}
            className="hidden lg:inline-flex fl-btn-primary"
            title="Simulate all matches, transfer windows, and player progressions for this season"
          >
            {isSimulatingSeason ? (
              <span className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Simulating...</span>
              </span>
            ) : (
              <>
                <PlayKickoffIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Advance Season</span>
              </>
            )}
          </button>

          {/* Theme Switcher */}
          <button
            type="button"
            id="btn-agent-theme"
            onClick={() => {
              playSound("click");
              setShowThemeModal(true);
            }}
            className="hidden sm:inline-flex fl-btn-icon !w-9 !h-9"
            title="Switch Visual Theme"
            aria-label="Switch Visual Theme"
          >
            <ThemePaletteIcon className="w-4 h-4" />
          </button>

          {/* Manual Save Progress */}
          <button
            type="button"
            id="btn-save-agent-career"
            onClick={() => void handleTriggerManualSave(false)}
            className="fl-btn !min-h-[36px] !px-2.5"
            title="Save Agency Progress Immediately"
          >
            {saveFeedback ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="hidden 2xl:inline text-emerald-600 dark:text-emerald-400">{saveFeedback}</span>
              </>
            ) : (
              <>
                <SaveVaultIcon className="w-4 h-4 shrink-0" />
                <span className="hidden 2xl:inline">Save</span>
              </>
            )}
          </button>

          {/* Save Slots / Archives */}
          {onOpenLoadScreen && (
            <button
              type="button"
              onClick={() => {
                playSound("click");
                flushSave(saveStateRef.current);
                onOpenLoadScreen();
              }}
              className="hidden xl:inline-flex fl-btn-icon !w-9 !h-9"
              title="Open Saved Agency Archives (Load / Export / Import)"
              aria-label="Open Saved Agency Archives"
            >
              <SavedSlotsIcon className="w-4 h-4" />
            </button>
          )}

          {/* Exit to Agent / Main Menu */}
          <button
            id="btn-exit-agent-menu"
            type="button"
            onClick={() => {
              playSound("click");
              flushSave(saveStateRef.current);
              (onExitToMainMenu || onExitToMenu)();
            }}
            className="fl-btn-icon !w-9 !h-9"
            title="Save & Return to Main Menu"
            aria-label="Save & Return to Main Menu"
          >
            <HomeStadiumIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Compact 6-Hub Navigation Strip */}
      <div className="lg:hidden paper-darker border-b border-[var(--border-color)] px-2.5 py-2">
        <HorizontalTabStrip
          items={hubStripItems}
          activeId={activeHub.id}
          onChange={(hubId) => navigateToHub(hubId)}
          ariaLabel="Agent hubs"
        />
      </div>

      {/* Mobile Slide-Over Hub Directory Drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full paper-darker border-r border-[var(--border-color)] flex flex-col overflow-y-auto custom-scrollbar p-4 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-color)]">
              <div>
                <div className="text-sm font-extrabold text-[var(--text-primary)]">{agent.agencyName}</div>
                <div className="text-[11px] text-[var(--text-muted)]">Agency Directory</div>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="w-8 h-8 rounded-lg paper-bg border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {agentHubs.map((hub) => (
              <div key={hub.id} className="space-y-1">
                <div className="px-2.5 pb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  {hub.label}
                </div>
                {hub.subTabs.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateToTab(item.id)}
                      className={`w-full px-3 py-2 rounded-lg text-[13px] flex items-center justify-between gap-2 ${
                        isActive
                          ? "bg-[var(--theme-accent)]/15 text-[var(--text-primary)] font-extrabold border border-[var(--theme-accent)]/40"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-transparent font-medium"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[var(--theme-accent)]" : "text-[var(--text-muted)]"}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.count !== undefined && (
                        <span
                          className={`text-[11px] font-mono tabular-nums ${
                            item.badgeTone === "alert"
                              ? "text-rose-600 dark:text-rose-400 font-bold"
                              : "text-[var(--text-muted)] font-semibold"
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </aside>
        </div>
      )}

      {/* Workspace Body: Clean 6-Hub Desktop Rail + Main Content */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop 6-Hub Rail (228px, fits cleanly with zero vertical scrollbar) */}
        <aside data-tour="agent-nav-rail" className="hidden lg:flex flex-col w-[228px] shrink-0 border-r border-[var(--border-color)] paper-darker sticky top-[100px] h-[calc(100dvh-100px)] px-3 py-4 justify-between gap-4">
          <nav aria-label="Agent primary workspaces" className="space-y-1.5">
            <div className="px-2.5 pb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Workspaces
            </div>
            {agentHubs.map((hub) => {
              const Icon = hub.icon;
              const isHubActive = activeHub.id === hub.id;
              return (
                <div key={hub.id} className="space-y-0.5">
                  <button
                    id={`tab-${hub.subTabs[0].id.toLowerCase()}`}
                    type="button"
                    onClick={() => navigateToHub(hub.id)}
                    className={`w-full px-3 py-2.5 rounded-lg text-[13px] flex items-center justify-between gap-2 whitespace-nowrap ${
                      isHubActive
                        ? "bg-[var(--theme-accent)]/14 text-[var(--text-primary)] font-extrabold border border-[var(--theme-accent)]/35"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-transparent font-semibold"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isHubActive ? "text-[var(--theme-accent)]" : "text-[var(--text-muted)]"}`} />
                      <span className="truncate">{hub.label}</span>
                    </span>
                    {hub.badgeCount !== undefined && (
                      <span
                        className={`text-[11px] font-mono tabular-nums font-bold shrink-0 ${
                          isHubActive
                            ? "text-[var(--theme-accent)]"
                            : hub.badgeTone === "alert"
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {hub.badgeCount}
                      </span>
                    )}
                  </button>

                  {/* Show lightweight sub-links only for the currently active multi-tab hub */}
                  {isHubActive && hub.subTabs.length > 1 && (
                    <div className="pl-6 pr-1 pt-0.5 pb-1 space-y-0.5">
                      {hub.subTabs.map((sub) => {
                        const isSubActive = activeTab === sub.id;
                        return (
                          <button
                            key={sub.id}
                            id={`tab-${sub.id.toLowerCase()}`}
                            type="button"
                            onClick={() => navigateToTab(sub.id)}
                            className={`w-full px-2.5 py-1.5 rounded-md text-xs flex items-center justify-between gap-2 whitespace-nowrap ${
                              isSubActive
                                ? "bg-[var(--bg-primary)] text-[var(--text-primary)] font-bold border border-[var(--border-color)]"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]/70 border border-transparent font-medium"
                            }`}
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              {sub.locked && <Lock className="w-3 h-3 text-amber-500 shrink-0" />}
                              <span className="truncate">{sub.shortLabel}</span>
                            </span>
                            {sub.count !== undefined && (
                              <span
                                className={`text-[10px] font-mono tabular-nums ${
                                  sub.badgeTone === "alert"
                                    ? "text-rose-600 dark:text-rose-400 font-bold"
                                    : isSubActive
                                    ? "text-[var(--theme-accent)] font-bold"
                                    : "text-[var(--text-muted)]"
                                }`}
                              >
                                {sub.count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Compact Agency Status Summary at Sidebar Foot */}
          <div data-tour="agent-capacity" className="p-3 rounded-lg paper-bg border border-[var(--border-color)] space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Roster Capacity
              </span>
              <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
                {activeClients.length} / {licenseSpec.maxClients === 999 ? "∞" : licenseSpec.maxClients}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[var(--bg-tertiary)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--theme-accent)]"
                style={{
                  width: `${Math.min(
                    100,
                    licenseSpec.maxClients === 999
                      ? 35
                      : Math.round((activeClients.length / Math.max(1, licenseSpec.maxClients)) * 100)
                  )}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>Max FFAR Cut</span>
              <span className="font-mono font-bold tabular-nums text-[var(--text-secondary)]">{licenseSpec.commissionCap}%</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-5 lg:p-6 pb-24 lg:pb-8 max-w-full w-full space-y-4">
          {/* Persistent Contextual Agent Game-Flow Mentor Bar */}
          {(() => {
            const remainingAP = saveState.actionPoints ?? 3;
            const hasClients = activeClients.length > 0;
            const pendingOffersCount = (saveState.transferOffers || []).length;
            const upcomingCount = (saveState.upcomingMatches || []).filter(
              (m) => !m.attended && !m.matchResult
            ).length;
            const attendedAny = (saveState.upcomingMatches || []).some((m) => m.attended);

            let headline = "Advance calendar to simulate Matchdays & refresh AP";
            let subtext = "Full Tier 1–6 schedules run automatically as dates advance.";
            let ctaLabel = "Advance +1 Day";
            let onCta = () => handleAdvanceDays(1);
            let activeStep = 4;

            if (remainingAP <= 0) {
              headline = "Out of Action Points (0 AP) — Advance Time to continue";
              subtext = "Simulates league matchdays across Tiers 1–6 and refills AP.";
              ctaLabel = "Advance +1 Day";
              onCta = () => handleAdvanceDays(1);
              activeStep = 4;
            } else if (!hasClients) {
              headline = "Sign your first client from Prospects & Lower Divisions";
              subtext = "Pitch representation to players who fit your reputation tier.";
              ctaLabel = "Find Prospects";
              onCta = () => navigateToTab("SCOUTING");
              activeStep = 1;
            } else if (pendingOffersCount > 0) {
              headline = `Review ${pendingOffersCount} active transfer offer${pendingOffersCount > 1 ? "s" : ""}`;
              subtext = "Negotiate fees, wages, and your agency commission.";
              ctaLabel = "Open Market";
              onCta = () => navigateToTab("TRANSFERS");
              activeStep = 3;
            } else if (!attendedAny && upcomingCount > 0) {
              headline = "Attend a Matchday in the VIP Box (or scout Tier 1–6 tables)";
              subtext = "Boost client trust and network with Sporting Directors.";
              ctaLabel = "Open Matches";
              onCta = () => navigateToTab("MATCHES");
              activeStep = 2;
            }

            return (
              <div className="-mx-4 sm:-mx-5 lg:-mx-6 -mt-4 sm:-mt-5 lg:-mt-6 mb-2">
                <CareerFlowMentorBar
                  mode="AGENT"
                  dataTourId="agent-flow-bar"
                  steps={[
                    {
                      number: 1,
                      label: "Sign Clients",
                      done: hasClients,
                      active: activeStep === 1,
                      onClick: () => navigateToTab("SCOUTING"),
                    },
                    {
                      number: 2,
                      label: "Matches & Tables (T1–6)",
                      done: attendedAny,
                      active: activeStep === 2,
                      onClick: () => navigateToTab("MATCHES"),
                    },
                    {
                      number: 3,
                      label: "Negotiate Deals",
                      done: (saveState.historicalTransfers || []).length > 0,
                      active: activeStep === 3,
                      onClick: () => navigateToTab("TRANSFERS"),
                    },
                    {
                      number: 4,
                      label: "Advance Calendar",
                      done: (saveState.daysAdvanced ?? 0) >= 1,
                      active: activeStep === 4,
                      onClick: () => handleAdvanceDays(1),
                    },
                  ]}
                  nextActionHeadline={headline}
                  nextActionSubtext={subtext}
                  nextActionLabel={ctaLabel}
                  onNextAction={onCta}
                  onOpenHowToPlay={() => {
                    playSound("click");
                    setShowHandbookModal(true);
                  }}
                  onStartSpotlightTour={() => {
                    playSound("click");
                    openTour("agent_career");
                  }}
                />
              </div>
            );
          })()}

          {/* Clean Contextual Workspace Header + Inline Hub Sub-Tabs */}
          <div data-tour="agent-workspace-header" className="space-y-3 pb-3 border-b border-[var(--border-color)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                  <span className="font-bold text-[var(--theme-accent)]">{activeHub.label}</span>
                  <span>/</span>
                  <span className="truncate">{activeTabInfo.title}</span>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed truncate mt-0.5">
                  {activeTabInfo.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {activeAgentTabTour && (
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      openTour(activeAgentTabTour.id);
                    }}
                    title={`Replay ${activeAgentTabTour.title}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[11px] font-mono font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                    <span>Tab Guide</span>
                  </button>
                )}
              </div>
            </div>

            {/* Inline Segmented Sub-Tab Strip for Multi-View Hubs */}
            {activeHub.subTabs.length > 1 && (
              <HorizontalTabStrip
                items={activeSubTabItems}
                activeId={activeTab as AgentTabId}
                onChange={(id) => navigateToTab(id)}
                variant="underline"
                ariaLabel={`${activeHub.label} sections`}
              />
            )}
          </div>

          {/* In-App Toast Notification Banner */}
          {eventPauseBanner && (
            <div className="p-3 rounded-xl border border-indigo-500/40 bg-indigo-500/10 flex flex-wrap items-center justify-between gap-3 text-xs panel-enter">
              <div className="min-w-0 flex items-center gap-2">
                <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300 tabular-nums shrink-0">
                  +{eventPauseBanner.daysSkipped}d
                </span>
                <span className="text-[var(--border-color)]" aria-hidden="true">|</span>
                <span className="font-semibold text-[var(--text-primary)] leading-snug">
                  {eventPauseBanner.message}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {eventPauseBanner.targetTab && eventPauseBanner.targetTab !== activeTab && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = eventPauseBanner.targetTab!;
                      setEventPauseBanner(null);
                      navigateToTab(target);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] uppercase tracking-wider whitespace-nowrap transition-colors"
                  >
                    Review Now →
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEventPauseBanner(null)}
                  className="px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] text-[11px] font-semibold text-[var(--text-secondary)]"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {toastMessage && (
            <div
              className={`p-3 rounded-lg border flex items-center justify-between gap-3 text-xs font-bold panel-enter ${
                toastMessage.type === "error"
                  ? "bg-rose-500/12 border-rose-500/35 text-rose-700 dark:text-rose-300"
                  : toastMessage.type === "success"
                  ? "bg-emerald-500/12 border-emerald-500/35 text-emerald-700 dark:text-emerald-300"
                  : "bg-indigo-500/12 border-indigo-500/35 text-indigo-700 dark:text-indigo-300"
              }`}
            >
              <span className="leading-relaxed">{toastMessage.text}</span>
              <button
                onClick={() => setToastMessage(null)}
                className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md bg-black/10 dark:bg-black/25 hover:bg-black/20 shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

        {/* Pending Dilemma Alert Banner */}
        {saveState.pendingDilemmas.length > 0 && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/30 shrink-0">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">
                  Client Decision Pending ({saveState.pendingDilemmas.length})
                </h3>
                <p className="text-xs text-[var(--text-muted)] truncate">
                  {saveState.pendingDilemmas[0].clientName}: "{saveState.pendingDilemmas[0].title}"
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveDilemma(saveState.pendingDilemmas[0])}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs whitespace-nowrap shrink-0"
            >
              Counsel Client
            </button>
          </div>
        )}

        <div key={activeTab} data-tour="agent-tab-body" className="space-y-5 min-w-0 panel-enter">
        {/* TAB 1: DASHBOARD */}
        {activeTab === "DASHBOARD" && (
          <div className="space-y-4">
            {/* Compact Agency Launch & Active Pipeline Strip */}
            <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <AgencyEmblemBadge
                  branding={saveState.agencyBranding}
                  agencyName={agent.agencyName}
                  size={36}
                />
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    {AGENCY_STAGE_META[saveState.agencyStage || computeAgencyStage(saveState)].label} ·{" "}
                    {saveState.agencyBranding?.headquartersCity || "Headquarters"}, {saveState.agencyBranding?.headquartersCountry || agent.nationality}
                  </div>
                  <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {activeClients.length === 0
                      ? "Your agency is registered with 0 clients. Open the Player Market or Day 1 Briefing to sign your first footballer."
                      : `${activeClients.length} active client(s) · ${(saveState.activeAcquisitionMeetings || []).filter((m) => m.stage !== "ACCEPTED" && m.stage !== "REJECTED").length} open acquisition meeting(s) · ${(saveState.twoStageDeals || []).filter((d) => d.phase !== "COMPLETED" && d.phase !== "COLLAPSED").length} active 2-stage deal(s)`}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {activeClients.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setShowFirstDayModal(true)}
                    className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    Day 1 Briefing
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setScoutingSubMode("DISCOVERY");
                    navigateToTab("SCOUTING");
                  }}
                  className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
                >
                  Discover &amp; Sign Clients
                </button>
                {activeClients.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setTransfersSubMode("TWO_STAGE");
                      navigateToTab("TRANSFERS");
                    }}
                    className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    2-Stage Transfer Desk
                  </button>
                )}
              </div>
            </div>

            <AgentDashboardView
              saveState={saveState}
              onAdvanceDays={handleAdvanceDays}
              onAdvanceToNextEvent={handleAdvanceToNextEvent}
              onAdvanceSeason={handleAdvanceSeason}
              onExecuteAction={handleExecuteAction}
              onNavigateTab={(tab) => navigateToTab(tab === "AGENCY" ? "HEADQUARTERS" : (tab as any))}
              onOpenCrisisModal={() => setShowCrisisModal(true)}
              onOpenDeadlineDayFrenzy={() => setShowDeadlineDayModal(true)}
              onOpenHandbook={() => setShowHandbookModal(true)}
              onOpenLicensingModal={() => setShowLicensingModal(true)}
              onDismissFirstDayGuide={handleDismissFirstDayGuide}
              onOpenEstablishAgency={() => navigateToTab("HEADQUARTERS")}
              onOpenDilemmaModal={() => {
                if (saveState.pendingDilemmas && saveState.pendingDilemmas.length > 0) {
                  setActiveDilemma(saveState.pendingDilemmas[0]);
                }
              }}
              onResolvePendingDecision={(decisionId, optionId) => {
                const res = resolveAgentPendingDecision(saveState, decisionId, optionId);
                setSaveState(res.updatedSave);
                flushSave(res.updatedSave);
                showToast(res.message, "success");
              }}
              onOpenMonthlyEvaluation={(evalId) => setActiveMonthlyEvalId(evalId)}
            />
          </div>
        )}

        {/* TAB 2: ACTION POINTS ACTIVITIES */}
        {activeTab === "ACTIONS" && (
          <AgentActionPointsView
            saveState={saveState}
            onExecuteAction={handleExecuteAction}
          />
        )}

        {/* TAB 3: CALENDAR */}
        {activeTab === "CALENDAR" && (
          <AgentCalendarView
            saveState={saveState}
            onAdvanceDays={handleAdvanceDays}
            isSimulating={isSimulatingSeason}
          />
        )}

        {/* TAB: TRANSFER MARKET & CLUB NEGOTIATION ECOSYSTEM */}
        {activeTab === "TRANSFERS" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTransfersSubMode("TWO_STAGE")}
                  className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                    transfersSubMode === "TWO_STAGE"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "border-[var(--border-color)] text-[var(--text-secondary)]"
                  }`}
                >
                  2-Stage Transfers &amp; Club Requests
                </button>
                <button
                  type="button"
                  onClick={() => setTransfersSubMode("GLOBAL_DESK")}
                  className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                    transfersSubMode === "GLOBAL_DESK"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "border-[var(--border-color)] text-[var(--text-secondary)]"
                  }`}
                >
                  Global Rumors, Swaps &amp; Deadline Day
                </button>
              </div>
            </div>

            {transfersSubMode === "TWO_STAGE" ? (
              <AgentTransfersReworkPanel
                save={saveState}
                onUpdateSave={(next) => {
                  const synced = { ...next, agencyStage: computeAgencyStage(next) };
                  setSaveState(synced);
                  flushSave(synced);
                }}
                onOpenTwoStageDeal={(dealId) => setActiveTwoStageDealId(dealId)}
                onToast={showToast}
              />
            ) : (
              <AgentTransferMarketHub
                saveState={saveState}
                onPitchClientToClub={handlePitchClientWithClub}
                onInitiateBoardroomNegotiation={handleInitiateBoardroomNegotiation}
                onAcceptOffer={handleAcceptTransferOffer}
                onRejectOffer={handleRejectOffer}
                onAdvanceDeadlineDayHour={handleAdvanceDeadlineDayHour}
                onFuelRumor={handleFuelRumor}
                onHostExecutiveMeeting={handleHostExecutiveMeeting}
                onArrangeFreeAgentTrial={handleArrangeFreeAgentTrial}
                onExecuteMediaLeak={handleExecuteMediaLeak}
                onAcceptSwapDeal={handleAcceptSwapDeal}
                onPitchDominoStage={handlePitchDominoStage}
                onOpenDeadlineDayFrenzy={() => setShowDeadlineDayModal(true)}
              />
            )}
          </div>
        )}

        {/* TAB: COMMERCIAL & BRAND SPONSORS */}
        {activeTab === "SPONSORS" && (
          <AgentSponsorshipHub
            saveState={saveState}
            onSignEndorsement={handleSignEndorsement}
            onTerminateEndorsement={handleTerminateEndorsement}
            onSponsorRejected={handleSponsorRejected}
          />
        )}

        {/* TAB 4: CLUB CONTACTS & NETWORK */}
        {activeTab === "CLUBS" && (
          <AgentClubContactsHub
            saveState={saveState}
            onPitchClientToClub={handlePitchClientToClub}
            onHostExecutiveMeeting={handleHostExecutiveMeeting}
            onProposeYouthLoan={handleProposeYouthLoan}
            onSignAcademyPathway={handleSignAcademyPathway}
          />
        )}

        {/* TAB 5: MATCH ATTENDANCE */}
        {activeTab === "MATCHES" && (
          <AgentMatchAttendanceHub
            saveState={saveState}
            onAttendMatch={handleAttendMatch}
            onAttendInteractiveMatch={handleAttendInteractiveMatch}
          />
        )}

        {/* TAB 6: CONTRACTS HUB */}
        {activeTab === "CONTRACTS" && (
          <AgentContractsHub
            saveState={saveState}
            onInitiateContractRenewal={(c) => {
              setActiveNegotiationClient({
                client: c,
                targetClub: c.club,
              });
            }}
            onClientMeeting={(c) => {
              setActiveMeetingClient(c);
            }}
            onShopReleaseClause={handleShopReleaseClause}
            onNegotiateBosman={handleNegotiateBosman}
            onArrangeDevelopmentLoan={handleArrangeDevelopmentLoan}
            onAssignMentor={handleAssignMentor}
          />
        )}

        {/* TAB: ROSTER (My Clients Portfolio) */}
        {activeTab === "ROSTER" && (
          <div className="space-y-5">
            {/* Search & Position Filter Bar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 paper-darker border border-[var(--border-color)] rounded-2xl p-3.5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 min-w-0">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    placeholder="Search client, club, or nation..."
                    className="w-full pl-9 pr-3 py-2 text-xs font-medium rounded-xl paper-bg border border-[var(--border-color)] focus:border-[var(--theme-accent)] focus:outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>
                <HorizontalTabStrip
                  items={[
                    { id: "ALL", label: "All", count: activeClients.length },
                    { id: "FWD", label: "Forwards" },
                    { id: "MID", label: "Midfielders" },
                    { id: "DEF", label: "Defenders" },
                    { id: "GK", label: "Goalkeepers" },
                  ]}
                  activeId={posFilter}
                  onChange={(id) => setPosFilter(id)}
                  ariaLabel="Filter clients by position"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  setExpiringOnly(!expiringOnly);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 border shrink-0 ${
                  expiringOnly
                    ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35"
                    : "paper-bg text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border-color)]"
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Expiring Soon ({expiringContractsCount})</span>
              </button>
            </div>

            {/* Clients Grid */}
            {filteredClients.length === 0 ? (
              <div className="p-12 text-center paper-darker rounded-2xl border border-[var(--border-color)] space-y-3">
                <Users className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
                <h3 className="text-base font-bold text-[var(--text-primary)]">No Clients Match Current Filters</h3>
                <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                  Adjust your position or search filters, or explore the Scouting Hub to sign emerging wonderkids and free agents.
                </p>
                <button
                  onClick={() => navigateToTab("SCOUTING")}
                  className="px-4 py-2 rounded-xl bg-[var(--theme-accent)] text-[var(--bg-primary)] font-extrabold text-xs shadow-sm transition-opacity hover:opacity-90 inline-flex items-center gap-1.5"
                >
                  Open Scouting Hub <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredClients.map((client) => {
                  const isExpiring = client.contract.yearsLeft <= 1;
                  const initials = client.name
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("");

                  return (
                    <div
                      key={client.id}
                      id={`client-card-${client.id}`}
                      onClick={() => {
                        playSound("dossier_open");
                        setSelectedClientDossier(client);
                      }}
                      className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] transition-all cursor-pointer flex flex-col justify-between gap-4 group"
                    >
                      {/* Top Row: Identity + Rating */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-center font-extrabold text-[var(--text-primary)] text-sm shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-extrabold text-[var(--text-primary)] text-[15px] leading-snug group-hover:text-[var(--theme-accent)] transition-colors truncate">
                              {client.name}
                            </h3>
                            <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                              {client.position} · {client.nationality} · Age {client.age}
                            </p>
                            <p className="text-xs text-[var(--text-secondary)] font-semibold flex items-center gap-1.5 mt-1 truncate">
                              <ClubLogo clubName={client.club?.name || "Free Agent"} year={saveState.currentYear} className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{client.club?.name || "Free Agent"}</span>
                            </p>
                          </div>
                        </div>

                        {/* Clean Tabular OVR / POT */}
                        <div className="text-right shrink-0">
                          <div className="text-xl font-black font-mono tabular-nums leading-none text-[var(--text-primary)]">
                            {client.ovr}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                            POT {client.potential}
                          </div>
                        </div>
                      </div>

                      {/* Clean Hairline KPI Row (No Nested Boxes) */}
                      <div className="grid grid-cols-3 divide-x divide-[var(--border-color)] border-y border-[var(--border-color)] py-2.5 text-center">
                        <div className="px-1">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">Value</span>
                          <span className="text-sm font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                            €{client.marketValue}M
                          </span>
                        </div>
                        <div className="px-1">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">Wage</span>
                          <span className="text-sm font-extrabold font-mono tabular-nums text-[var(--text-primary)]">
                            €{client.salary}k
                          </span>
                        </div>
                        <div className="px-1">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">Trust</span>
                          <span className={`text-sm font-extrabold font-mono tabular-nums ${
                            client.trustWithAgent >= 70
                              ? "text-emerald-600 dark:text-emerald-400"
                              : client.trustWithAgent >= 45
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}>
                            {client.trustWithAgent}%
                          </span>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="flex items-center justify-between text-xs">
                        <span className={`font-semibold flex items-center gap-1.5 ${
                          isExpiring ? "text-rose-600 dark:text-rose-400" : "text-[var(--text-muted)]"
                        }`}>
                          {isExpiring ? <AlertCircle className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                          {client.contract.yearsLeft} {client.contract.yearsLeft === 1 ? "yr left" : "yrs left"} · {client.agentCommissionCut || 10}% fee
                        </span>

                        <span className="text-[var(--theme-accent)] font-bold text-xs flex items-center gap-1">
                          Dossier <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB: PLAYER MARKET & SCOUTING NETWORK */}
        {activeTab === "SCOUTING" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScoutingSubMode("DISCOVERY")}
                  className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                    scoutingSubMode === "DISCOVERY"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "border-[var(--border-color)] text-[var(--text-secondary)]"
                  }`}
                >
                  Player Discovery &amp; Client Acquisition
                </button>
                <button
                  type="button"
                  onClick={() => setScoutingSubMode("NETWORK")}
                  className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                    scoutingSubMode === "NETWORK"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "border-[var(--border-color)] text-[var(--text-secondary)]"
                  }`}
                >
                  Field Scouts &amp; Wonderkid Academies
                </button>
              </div>
            </div>

            {scoutingSubMode === "DISCOVERY" ? (
              <AgentPlayerMarketReworkPanel
                save={saveState}
                onStartAcquisition={(player: DiscoverableMarketPlayer) => {
                  const res = startClientAcquisitionMeeting(saveState, player);
                  setSaveState(res.updatedSave);
                  flushSave(res.updatedSave);
                  setActiveAcquisitionMeetingId(res.meeting.id);
                }}
                onOpenExistingMeeting={(meetingId) => setActiveAcquisitionMeetingId(meetingId)}
                onToggleWatchlist={(playerId) => {
                  const res = toggleProspectWatchlist(saveState, playerId);
                  setSaveState(res.updatedSave);
                  flushSave(res.updatedSave);
                  showToast(res.added ? "Added player to Prospect List" : "Removed player from Prospect List", "info");
                }}
              />
            ) : (
              <AgentScoutingHub
                scouts={saveState.scouts}
                prospects={saveState.scoutedProspects}
                agent={agent}
                currentYear={currentYear}
                clients={saveState.clients}
                academies={saveState.wonderkidAcademies || []}
                rawWonderkids={saveState.rawWonderkids || []}
                scoutingHistory={saveState.scoutingHistory || []}
                pendingApproaches={saveState.pendingApproaches || []}
                onHireScout={handleHireScout}
                onFireScout={handleFireScout}
                onSignNewClient={handleSignNewClient}
                onSubmitRepresentationApproach={handleSubmitRepresentationApproach}
                onRespondToCounterApproach={handleRespondToCounterApproach}
                onUpdateProspects={(updatedProspects) =>
                  setSaveState((prev) => ({ ...prev, scoutedProspects: updatedProspects }))
                }
                onAddScoutingHistory={handleAddScoutingHistory}
                onAssignScoutMission={handleAssignScoutMission}
                onUpgradeAcademy={handleUpgradeAcademy}
                onPitchRawWonderkid={handlePitchRawWonderkid}
                onCommissionProspectScout={handleCommissionProspectScout}
                onCommissionWonderkidScout={handleCommissionWonderkidScout}
              />
            )}
          </div>
        )}

        {/* TAB: INBOX & WIRE */}
        {activeTab === "INBOX" && (
          <AgentInboxView
            saveState={saveState}
            onMarkRead={(messageId) => {
              setSaveState((prev) => {
                if (!prev) return prev;
                return {
                  ...prev,
                  inbox: (prev.inbox || []).map((m) =>
                    m.id === messageId ? { ...m, isRead: true } : m
                  ),
                  inboxMessages: (prev.inboxMessages || []).map((m) =>
                    m.id === messageId ? { ...m, isRead: true } : m
                  ),
                };
              });
            }}
            onMarkAllRead={() => {
              setSaveState((prev) => ({
                ...prev,
                inbox: (prev.inbox || []).map((m) => ({ ...m, isRead: true })),
                inboxMessages: (prev.inboxMessages || []).map((m) => ({ ...m, isRead: true })),
              }));
            }}
            onTakeAction={(msg) => {
              if (msg.category === "TRANSFER") {
                setActiveTab("TRANSFERS");
              } else if (msg.category === "CLIENT") {
                if (msg.relatedClientId) {
                  const client = saveState.clients.find((c) => c.id === msg.relatedClientId);
                  if (client) {
                    setSelectedClientDossier(client);
                    return;
                  }
                }
                setActiveTab("CONTRACTS");
              } else if (msg.category === "SCOUTING") {
                setActiveTab("SCOUTING");
              } else if (msg.category === "CLUB") {
                setActiveTab("CLUBS");
              } else if (msg.actionId === "MATCH" || msg.subject.toLowerCase().includes("match") || msg.subject.toLowerCase().includes("fixture")) {
                setActiveTab("MATCHES");
              } else if (msg.category === "STAFF" || msg.category === "FINANCE") {
                setActiveTab("HEADQUARTERS");
              } else {
                setActiveTab("ROSTER");
              }
            }}
          />
        )}

        {/* TAB: AGENCY, EMPLOYEES & FINANCES */}
        {(activeTab === "HEADQUARTERS" || activeTab === "EMPLOYEES" || activeTab === "FINANCES") && (
          <div className="space-y-5">
            <AgentAgencyGrowthPanel
              save={saveState}
              onUpdateSave={(next) => {
                const synced = { ...next, agencyStage: computeAgencyStage(next) };
                setSaveState(synced);
                flushSave(synced);
              }}
              onToast={showToast}
            />
            <AgentAgencyHeadquarters
              agent={agent}
              clients={saveState.clients}
              staff={saveState.staff || []}
              staffCandidates={saveState.staffCandidates || []}
              regionalOffices={saveState.regionalOffices || []}
              formerClients={saveState.formerClients || []}
              networkContacts={saveState.networkContacts || []}
              poachingAlerts={saveState.poachingAlerts || []}
              achievements={saveState.achievements || []}
              agencyRecords={saveState.agencyRecords || []}
              financials={saveState.financials!}
              financialLedger={saveState.financialLedger || []}
              successionPlan={saveState.successionPlan || null}
              agencyHistory={saveState.agencyHistory || []}
              rivalAgents={saveState.rivalAgents || []}
              currentYear={currentYear}
              initialSubTab={
                activeTab === "EMPLOYEES"
                  ? "STAFF"
                  : activeTab === "FINANCES"
                  ? "FINANCIALS"
                  : "PROFILE"
              }
              onUpgradeDepartment={handleUpgradeDepartment}
              onHireStaff={handleHireStaff}
              onFireStaff={handleFireStaff}
              onRenewStaff={handleRenewStaff}
              onAssignStaffDelegation={handleAssignStaffDelegation}
              onAssignStaffRole={handleAssignStaffRole}
              onEstablishAgency={handleEstablishAgency}
              onOpenOffice={handleOpenOffice}
              onRecruitLocalRep={handleRecruitLocalRep}
              onUpgradeOffice={handleUpgradeOffice}
              onCloseOffice={handleCloseOffice}
              onResolvePoachingAlert={handleResolvePoachingAlert}
              onSetSuccessor={handleSetSuccessor}
            />
          </div>
        )}

        {/* TAB: RIVAL AGENCIES LEADERBOARD */}
        {activeTab === "LEADERBOARD" && (
          <AgentRivalAgencyLeaderboard
            agent={agent}
            clients={saveState.clients}
            rivals={saveState.rivalAgents}
            currentYear={currentYear}
            poachCooldowns={saveState.poachCooldowns || {}}
            saveState={saveState}
            onUpdateSave={(next) => {
              const synced = { ...next, agencyStage: computeAgencyStage(next) };
              setSaveState(synced);
              flushSave(synced);
            }}
            onPoachClientSuccess={handlePoachClientSuccess}
            onPoachFailed={handlePoachFailed}
            onDefendClient={handleDefendClient}
          />
        )}

        {/* TAB: GLOBAL WORLD DATABASE */}
        {activeTab === "WORLD_DB" && (
          <GlobalWorldExplorerPanel
            mode="AGENT"
            universeId={saveState.sharedUniverseId}
            seasonYear={currentYear}
            selectActionLabel="Open in Market"
            onSelectPlayer={(p) => {
              const existingClient = saveState.clients.find(
                (c) => c.id === p.id || c.name.toLowerCase() === p.name.toLowerCase()
              );
              if (existingClient) {
                setSelectedClientDossier(existingClient);
              } else {
                setScoutingSubMode("DISCOVERY");
                navigateToTab("SCOUTING");
                showToast(`${p.name} (${p.clubName}) opened in Player Discovery market.`, "info");
              }
            }}
          />
        )}

        {/* TAB: LEGACY & RECORDS */}
        {activeTab === "LEGACY" && (
          <div className="space-y-6">
            <div className="p-5 sm:p-6 rounded-2xl paper-darker border border-[var(--border-color)] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-black uppercase text-amber-700 dark:text-amber-400 tracking-widest block">
                  Multi-Season Dynasty & Analytics
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] flex items-center gap-2">
                  <Award className="w-6 h-6 text-amber-600 dark:text-amber-400" /> Agency Career Legacy, Records & Hall of Fame
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Lifetime career milestones, all-time agency records, completed transfer ledger, and Hall of Fame alumni under your stewardship.
                </p>
              </div>
              <div className="paper-bg px-4 py-3 rounded-xl border border-[var(--border-color)] text-right shrink-0">
                <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Total Portfolio Valuation</span>
                <span className="text-lg font-black font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  €{activeClients.reduce((sum, c) => sum + (c.marketValue || 0), 0).toFixed(1)}M
                </span>
                <span className="text-[10px] text-[var(--text-muted)] block">
                  Est. Founded {agent.foundedYear || currentYear}
                </span>
              </div>
            </div>

            {/* Agent Profile, Specialisation & Professional Ethics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-3">
                <div className="border-b border-[var(--border-color)] pb-2.5">
                  <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[var(--theme-accent)]" /> Agent Profile & Credentials
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Experience</span>
                    <span className="font-bold text-[var(--text-primary)]">
                      {(agent.experienceLevel || "BEGINNER").replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Specialisation</span>
                    <span className="font-bold text-[var(--text-primary)]">
                      {(agent.primarySpecialization || "GENERALIST").replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Languages</span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {(agent.languages && agent.languages.length > 0 ? agent.languages : ["English"]).join(", ")}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Target Markets</span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {(agent.preferredMarkets && agent.preferredMarkets.length > 0 ? agent.preferredMarkets : ["Domestic"]).join(", ")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2.5">
                  <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-emerald-500" /> Professional Ethics & Standing
                  </h3>
                  <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {agent.ethics?.standingLabel || "Professional"}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Ethics</span>
                    <span className="text-lg font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      {agent.ethics?.ethicsRating ?? 82}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Confidentiality</span>
                    <span className="text-lg font-black font-mono tabular-nums text-[var(--text-primary)]">
                      {agent.ethics?.confidentialityScore ?? 85}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg paper-bg border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Transparency</span>
                    <span className="text-lg font-black font-mono tabular-nums text-[var(--text-primary)]">
                      {agent.ethics?.transparencyScore ?? 80}
                    </span>
                  </div>
                </div>
                {(agent.ethics?.unethicalIncidents?.length || 0) > 0 && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    Latest notice: {agent.ethics?.unethicalIncidents[0].summary} ({agent.ethics?.unethicalIncidents[0].date})
                  </p>
                )}
              </div>
            </div>

            {/* Primary Career KPI Strip */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)]">
                <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Career Commissions</span>
                <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  €{(agent.careerStats?.totalCommissionsEarned || 0).toLocaleString()}k
                </span>
              </div>
              <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)]">
                <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Transfer Volume</span>
                <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-sky-700 dark:text-sky-400">
                  €{(agent.careerStats?.totalTransferValueNegotiated || 0).toLocaleString()}M
                </span>
              </div>
              <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)]">
                <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Transfers Brokered</span>
                <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
                  {agent.careerStats?.transfersCompleted || 0}
                </span>
              </div>
              <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)]">
                <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Players Discovered</span>
                <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-purple-700 dark:text-purple-400">
                  {agent.careerStats?.playersDiscovered || activeClients.length}
                </span>
              </div>
              <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)]">
                <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Client Trophies</span>
                <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-amber-700 dark:text-amber-400">
                  {agent.careerStats?.totalTrophiesWon || 0}
                </span>
              </div>
              <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)]">
                <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Ballon d'Ors / Golden Boys</span>
                <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-yellow-700 dark:text-yellow-400">
                  {agent.careerStats?.ballonDorsWon || 0} / {agent.careerStats?.goldenBoysWon || 0}
                </span>
              </div>
            </div>

            {/* All-Time Agency Records Book */}
            {saveState.agencyRecords && saveState.agencyRecords.length > 0 && (
              <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400" /> Official Agency All-Time Record Book
                  </h3>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    Updated Season {currentYear}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {saveState.agencyRecords.map((rec, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between gap-1"
                    >
                      <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                        {rec.recordTitle || rec.title || rec.category}
                      </span>
                      <div className="text-base font-black font-mono tabular-nums text-amber-700 dark:text-amber-400">
                        {rec.value ?? rec.valueNumeric}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] pt-1 border-t border-[var(--border-color)]">
                        <span className="font-bold truncate">{rec.holderName}</span>
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">{rec.yearAchieved}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Hall of Fame & Former Client Alumni */}
              <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
                    Hall of Fame & Agency Icons
                  </h3>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    Legends, Retirees & 84+ OVR Stars
                  </span>
                </div>
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
                  {saveState.clients
                    .filter((c) => c.status === "RETIRED" || c.ovr >= 80 || c.trophyCabinet.length > 0)
                    .sort((a, b) => b.ovr - a.ovr)
                    .map((c) => (
                      <div
                        key={`client-${c.id}`}
                        onClick={() => setSelectedClientDossier(c)}
                        className="p-3 rounded-xl paper-bg border border-[var(--border-color)] hover:border-amber-500/40 cursor-pointer flex justify-between items-center transition-colors"
                      >
                        <div>
                          <div className="font-bold text-sm text-[var(--text-primary)] flex items-center gap-2">
                            <span>{c.name}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                              {c.position} • {c.ovr} OVR
                            </span>
                          </div>
                          <div className="text-xs text-[var(--text-muted)] mt-0.5">
                            {c.club?.name || "Free Agent"} • Peak POT {c.potential} • {c.trophyCabinet.length} Trophies • {c.awardsWon.length} Awards
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-xs font-bold text-emerald-400">€{c.marketValue}M</div>
                          <div className="text-[10px] font-bold text-amber-400">{c.status}</div>
                        </div>
                      </div>
                    ))}

                  {(saveState.formerClients || []).map((fc) => (
                    <div
                      key={`former-${fc.id}`}
                      className="p-3 rounded-xl paper-bg border border-[var(--border-color)] flex justify-between items-center"
                    >
                      <div>
                        <div className="font-bold text-sm text-[var(--text-primary)]">
                          {fc.name} <span className="text-[10px] text-[var(--text-muted)]">({fc.position})</span>
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          Peak {fc.peakOvr} OVR • {fc.yearsWithAgency || 1} yrs represented • {fc.currentRole || fc.currentOccupation || "Football Icon"}
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-xs font-bold text-emerald-400">
                          €{fc.totalCommissionsGenerated.toLocaleString()}k
                        </div>
                        <div className="text-[10px] text-indigo-400">{fc.departureReason || fc.reason}</div>
                      </div>
                    </div>
                  ))}

                  {saveState.clients.filter((c) => c.status === "RETIRED" || c.ovr >= 80 || c.trophyCabinet.length > 0).length === 0 &&
                    (saveState.formerClients || []).length === 0 && (
                      <div className="text-xs text-[var(--text-muted)] text-center py-6">
                        Develop your clients to 80+ OVR or win silverware to induct them into the Agency Hall of Fame.
                      </div>
                    )}
                </div>
              </div>

              {/* Multi-Season Agency Financial & Milestone History */}
              <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
                    Multi-Season Agency Chronicle
                  </h3>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    {(saveState.agencyHistory || []).length} Seasons Logged
                  </span>
                </div>
                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
                  {[...(saveState.agencyHistory || [])].reverse().map((hist, hIdx) => (
                    <div key={`${hist.year}-${hIdx}`} className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)]">
                      <div className="flex justify-between items-center mb-2 border-b border-[var(--border-color)] pb-2">
                        <div>
                          <span className="font-black text-sm text-[var(--text-primary)]">Season {hist.year}</span>
                          <span className="text-[10px] text-[var(--text-muted)] ml-2 font-mono">
                            {hist.clientsCount} Clients • {hist.trophiesWon} Trophies
                          </span>
                        </div>
                        <div className="text-xs font-mono font-bold text-emerald-400">
                          +€{hist.commissionsEarned.toLocaleString()}
                        </div>
                      </div>
                      <ul className="list-disc pl-4 space-y-1">
                        {hist.notableEvents.map((evt, idx) => (
                          <li key={idx} className="text-[11px] text-[var(--text-secondary)] leading-tight">
                            {evt}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Completed Transfer Deal Ledger */}
            <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
                  Completed Transfer & Contract Deal Ledger
                </h3>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">
                  {(saveState.historicalTransfers || []).length} Historical Deals
                </span>
              </div>

              {(saveState.historicalTransfers || []).length === 0 ? (
                <div className="text-xs text-[var(--text-muted)] text-center py-6">
                  No completed transfers logged yet. Broker transfers, free-agent signings, or swap deals to populate your historical ledger.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border-color)]">
                        <th className="pb-2.5 px-3">Season</th>
                        <th className="pb-2.5 px-3">Player</th>
                        <th className="pb-2.5 px-3">Movement</th>
                        <th className="pb-2.5 px-3">Transfer Fee</th>
                        <th className="pb-2.5 px-3">Wage</th>
                        <th className="pb-2.5 px-3">Agency Cut</th>
                        <th className="pb-2.5 px-3">Rating</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-color)] font-medium">
                      {(saveState.historicalTransfers || []).slice(0, 15).map((deal) => (
                        <tr key={deal.id} className="hover:paper-bg transition-colors">
                          <td className="py-3 px-3 font-mono text-[11px] text-[var(--text-muted)]">
                            {deal.season || deal.year}
                          </td>
                          <td className="py-3 px-3 font-bold text-[var(--text-primary)]">{deal.playerName}</td>
                          <td className="py-3 px-3 text-[var(--text-secondary)]">
                            {deal.fromClub} ➔ <strong className="text-[var(--text-primary)]">{deal.toClub}</strong>
                          </td>
                          <td className="py-3 px-3 font-mono font-bold text-amber-400">
                            {deal.fee > 0
                              ? `€${(deal.fee >= 100000 ? deal.fee / 1000000 : deal.fee).toFixed(1)}M`
                              : "Free / Loan"}
                          </td>
                          <td className="py-3 px-3 font-mono text-emerald-400">€{deal.weeklyWage}k/wk</td>
                          <td className="py-3 px-3 font-mono font-bold text-indigo-400">
                            €{Math.round((deal.agentCommission || 0) / 1000).toLocaleString()}k
                          </td>
                          <td className="py-3 px-3">
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                              {deal.transferRating}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
        </div>
        </main>
      </div>

      {/* Sticky Mobile Action Bar */}
      <div className="lg:hidden sticky-mobile-bar paper-darker border-t border-[var(--border-color)] px-2.5 py-2 flex items-center justify-between gap-1.5 shadow-2xl">
        <button
          onClick={() => navigateToTab("ACTIONS")}
          className={`min-h-[44px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border transition-colors ${
            activeTab === "ACTIONS"
              ? "bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40"
              : "paper-bg text-[var(--text-secondary)] border-[var(--border-color)]"
          }`}
        >
          <Zap className="w-3.5 h-3.5 shrink-0" />
          <span>AP ({saveState.actionPoints ?? 3})</span>
        </button>

        <button
          onClick={() => navigateToTab("ROSTER")}
          className={`min-h-[44px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border transition-colors ${
            activeTab === "ROSTER"
              ? "bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40"
              : "paper-bg text-[var(--text-secondary)] border-[var(--border-color)]"
          }`}
        >
          <Users className="w-3.5 h-3.5 shrink-0" />
          <span>Clients</span>
        </button>

        <button
          onClick={() => navigateToTab("TRANSFERS")}
          className={`min-h-[44px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border transition-colors ${
            activeTab === "TRANSFERS"
              ? "bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40"
              : "paper-bg text-[var(--text-secondary)] border-[var(--border-color)]"
          }`}
        >
          <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
          <span>Market</span>
        </button>

        <button
          onClick={handleAdvanceSeason}
          disabled={isSimulatingSeason}
          className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-95 disabled:opacity-50 text-slate-950 font-black text-xs shadow-lg shadow-orange-500/25 flex items-center justify-center gap-1.5"
        >
          {isSimulatingSeason ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Play className="w-4 h-4 fill-slate-950 text-slate-950 shrink-0" />
          )}
          <span>{isSimulatingSeason ? "Sim..." : "Advance"}</span>
        </button>
      </div>

      {/* MODAL: Client Dossier */}
      {selectedClientDossier && (
        <AgentClientDossierModal
          client={selectedClientDossier}
          currentYear={currentYear}
          saveState={saveState}
          onUpdateSave={(next) => {
            const synced = { ...next, agencyStage: computeAgencyStage(next) };
            setSaveState(synced);
            flushSave(synced);
            const refreshed = synced.clients.find((c) => c.id === selectedClientDossier.id);
            if (refreshed) setSelectedClientDossier(refreshed);
          }}
          onClose={() => setSelectedClientDossier(null)}
          onUpdateDevelopmentPlan={handleUpdateDevelopmentPlan}
          onOpenContractNegotiation={(c) => {
            setActiveNegotiationClient({ client: c, targetClub: c.club });
          }}
          onOpenTransferMarket={(c) => {
            // Find an external interested club matching the client's ability
            const currentClubName = c.club?.name || "";
            const suitorProfile =
              (saveState.clubProfiles || []).find(
                (cp) => cp.clubName !== currentClubName && Math.abs(cp.reputation - c.ovr) <= 12
              ) ||
              (saveState.clubProfiles || []).find((cp) => cp.clubName !== currentClubName);
            const target: Club = suitorProfile
              ? {
                  id: suitorProfile.id,
                  name: suitorProfile.clubName,
                  league: suitorProfile.league,
                  tier: suitorProfile.tier,
                  reputation: suitorProfile.reputation,
                }
              : c.club;
            setActiveNegotiationClient({ client: c, targetClub: target });
          }}
          onOpenSponsorshipDeal={(c) => {
            // Add a commercial endorsement deal and credit agency commission
            const dealValue = Math.round(c.ovr * 1.5);
            const signingBonusEuros = Math.round(dealValue * 0.15 * 1000);
            const brandPool = ["Nike Football", "Adidas Originals", "Puma Global", "EA Sports FC", "Hublot Luxury"];
            const chosenBrand = brandPool[c.endorsements.length % brandPool.length];
            const newEndorsement = {
              id: makeUniqueId("endorsement"),
              brand: chosenBrand,
              category: "Boots" as const,
              annualValue: dealValue,
              agencyCutPercent: 15,
              yearsLeft: 3,
            };
            const updated = {
              ...c,
              happiness: Math.min(100, c.happiness + 5),
              trustWithAgent: Math.min(100, c.trustWithAgent + 4),
              endorsements: [...c.endorsements, newEndorsement],
            };
            setSaveState((prev) => ({
              ...prev,
              clients: prev.clients.map((item) => (item.id === c.id ? updated : item)),
              agent: {
                ...prev.agent,
                funds: prev.agent.funds + signingBonusEuros,
              },
            }));
            setSelectedClientDossier(updated);
            showToast(`Brokered ${chosenBrand} endorsement for ${c.name} (+€${(signingBonusEuros / 1000).toFixed(1)}k agency cut)!`, "success");
          }}
          onChatWithClient={(c) => {
            setSelectedClientDossier(null);
            setActiveMeetingClient(c);
          }}
          onRenewRepresentation={handleRenewRepresentation}
          onTerminateRepresentation={handleTerminateRepresentation}
        />
      )}

      {/* MODAL: Client Meeting */}
      {activeMeetingClient && (
        <AgentClientMeetingModal
          client={activeMeetingClient}
          onClose={() => setActiveMeetingClient(null)}
          onUpdateClient={(updatedClient) => {
            setSaveState(prev => ({
              ...prev,
              clients: prev.clients.map(c => c.id === updatedClient.id ? updatedClient : c)
            }));
            setActiveMeetingClient(updatedClient);
          }}
          onMakePromise={(clientId, type, targetYear) => {
            setSaveState(prev => {
              const newClients = prev.clients.map(c => {
                if (c.id === clientId) {
                  return {
                    ...c,
                    promises: [
                      ...(c.promises || []),
                      { id: `prom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, type, targetYear: prev.currentYear + targetYear, status: "PENDING" as "PENDING" }
                    ]
                  };
                }
                return c;
              });
              return { ...prev, clients: newClients };
            });
          }}
        />
      )}

      {/* MODAL: Boardroom Negotiation */}
      {activeNegotiationClient && (
        <AgentBoardroomNegotiationModal
          client={activeNegotiationClient.client}
          targetClub={activeNegotiationClient.targetClub}
          agent={agent}
          currentYear={currentYear}
          onClose={() => setActiveNegotiationClient(null)}
          onCompleteNegotiation={handleCompleteNegotiation}
        />
      )}

      {/* MODAL: Dilemma Counsel */}
      {activeDilemma && (
        <AgentDilemmaModal
          dilemma={activeDilemma}
          agent={agent}
          onClose={() => setActiveDilemma(null)}
          onResolveOption={handleResolveDilemma}
        />
      )}

      {/* MODAL: Season Review Gala */}
      {showSeasonReview && (currentReviewData || saveState.seasonReviewData) && (
        <AgentSeasonReviewModal
          reviewData={(currentReviewData || saveState.seasonReviewData)!}
          onProceedToNextSeason={() => {
            setShowSeasonReview(false);
            setCurrentReviewData(null);
          }}
        />
      )}

      {/* MODAL: Client Emotional Crises & Loyalty Manager */}
      {showCrisisModal && (
        <AgentClientCrisisManagerModal
          crises={activeCrises}
          agent={saveState.agent}
          clients={saveState.clients}
          onClose={() => setShowCrisisModal(false)}
          onResolveCrisis={handleResolveClientCrisis}
        />
      )}

      {/* MODAL: Deadline Day Frenzy */}
      {showDeadlineDayModal && (
        <AgentDeadlineDayFrenzyModal
          saveState={saveState}
          onClose={() => setShowDeadlineDayModal(false)}
          onCompleteTransfer={handleCompleteDeadlineTransfer}
        />
      )}

      {/* MODAL: Agent Career Interactive Playbook & Game Flow Guide */}
      {showHandbookModal && (
        <ModeHowToPlayModal
          mode="AGENT"
          onClose={() => setShowHandbookModal(false)}
          onStartSpotlightTour={() => openTour("agent_career")}
          onJumpToSection={(target) => {
            if (target === "MARKET") navigateToTab("TRANSFERS");
            else if (target === "CLUBS") navigateToTab("CLUBS");
            else if (target === "MATCHES") navigateToTab("MATCHES");
            else if (target === "SCOUTING") navigateToTab("SCOUTING");
            else if (target === "CLIENTS") navigateToTab("ROSTER");
            else navigateToTab("DASHBOARD");
          }}
        />
      )}

      {/* MODAL: FIFA Licensing & Exam */}
      {showLicensingModal && (
        <AgentFifalicensingModal
          agent={saveState.agent}
          clients={saveState.clients}
          onClose={() => setShowLicensingModal(false)}
          onUpgradeTierSuccess={(newTier, bonusRep) => {
            const spec = LICENSE_TIER_SPECS[newTier];
            const updated: AgentCareerSave = {
              ...saveState,
              agent: {
                ...saveState.agent,
                agencyTier: newTier,
                reputation: Math.min(100, saveState.agent.reputation + bonusRep),
              },
              inbox: [
                {
                  id: `fifa_license_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                  date: saveState.dateString || `${saveState.currentDay} August ${saveState.currentYear}`,
                  sender: "FIFA Agent Licensing Dept",
                  senderRole: "Accreditation Bureau",
                  subject: `Official FIFA Accreditation: ${spec.name}`,
                  body: `Congratulations! ${saveState.agent.agencyName} has passed the FIFA licensing board for the ${spec.name}. Commission cap raised to ${spec.commissionCap}% and client capacity expanded to ${spec.maxClients === 999 ? "Unlimited" : spec.maxClients}.`,
                  type: "NEWS" as const,
                  isRead: false,
                },
                ...(saveState.inbox || []),
              ],
            };
            setSaveState(updated);
            flushSave(updated);
          }}
        />
      )}

      {/* MODAL: Day 1 Agency Launch Briefing */}
      {showFirstDayModal && (
        <AgentFirstDayModal
          save={saveState}
          onClose={() => {
            setShowFirstDayModal(false);
            if (saveState.firstDayState && !saveState.firstDayState.dismissed) {
              const updated: AgentCareerSave = {
                ...saveState,
                firstDayState: { ...saveState.firstDayState, dismissed: true },
              };
              setSaveState(updated);
              flushSave(updated);
            }
          }}
          onStartFirstAcquisition={(player) => {
            const base: AgentCareerSave = {
              ...saveState,
              firstDayState: saveState.firstDayState
                ? { ...saveState.firstDayState, dismissed: true }
                : saveState.firstDayState,
            };
            const res = startClientAcquisitionMeeting(base, player);
            setSaveState(res.updatedSave);
            flushSave(res.updatedSave);
            setShowFirstDayModal(false);
            setActiveAcquisitionMeetingId(res.meeting.id);
          }}
          onGoToMarket={() => {
            setShowFirstDayModal(false);
            if (saveState.firstDayState && !saveState.firstDayState.dismissed) {
              const updated: AgentCareerSave = {
                ...saveState,
                firstDayState: { ...saveState.firstDayState, dismissed: true },
              };
              setSaveState(updated);
              flushSave(updated);
            }
            setScoutingSubMode("DISCOVERY");
            navigateToTab("SCOUTING");
          }}
        />
      )}

      {/* MODAL: 10-Step Client Acquisition Meeting */}
      {activeAcquisitionMeetingId && (
        <AgentClientAcquisitionModal
          save={saveState}
          meetingId={activeAcquisitionMeetingId}
          onUpdateSave={(next) => {
            const synced = { ...next, agencyStage: computeAgencyStage(next) };
            setSaveState(synced);
            flushSave(synced);
          }}
          onClose={() => setActiveAcquisitionMeetingId(null)}
          onToast={showToast}
        />
      )}

      {/* MODAL: Month-1 Agency Progress Review */}
      {(() => {
        const evalId = activeMonthlyEvalId || saveState.pendingMonthlyEvaluationId;
        const evaluation = evalId
          ? (saveState.monthlyEvaluations || []).find((e) => e.id === evalId)
          : null;
        if (!evaluation) return null;
        return (
          <AgentFirstMonthReviewModal
            save={saveState}
            evaluation={evaluation}
            onAcknowledge={(id) => {
              const updated = acknowledgeAgentMonthlyEvaluation(saveState, id);
              setSaveState(updated);
              flushSave(updated);
              setActiveMonthlyEvalId(null);
              showToast("Monthly review confirmed — next month objectives active.", "success");
            }}
            onClose={() => {
              setActiveMonthlyEvalId(null);
              if (saveState.pendingMonthlyEvaluationId === evaluation.id) {
                const updated = acknowledgeAgentMonthlyEvaluation(saveState, evaluation.id);
                setSaveState(updated);
                flushSave(updated);
              }
            }}
          />
        );
      })()}

      {/* MODAL: Two-Stage Transfer & Contract Negotiation */}
      {activeTwoStageDealId && (
        <AgentTwoStageTransferModal
          save={saveState}
          dealId={activeTwoStageDealId}
          onUpdateSave={(next) => {
            const synced = { ...next, agencyStage: computeAgencyStage(next) };
            setSaveState(synced);
            flushSave(synced);
          }}
          onClose={() => setActiveTwoStageDealId(null)}
          onToast={showToast}
        />
      )}

      <SpotlightTourOverlay
        tourId="agent_career"
        tourTitle="Agent Career Tour"
        steps={agentTourSteps}
        intro={TOUR_INTROS.agent_career}
        onFinish={() => navigateToTabSilent("DASHBOARD")}
      />
      {activeAgentTabTour && (
        <SpotlightTourOverlay
          key={activeAgentTabTour.id}
          tourId={activeAgentTabTour.id}
          tourTitle={activeAgentTabTour.title}
          steps={activeAgentTabTour.steps}
        />
      )}

      <SimulationLoadingOverlay
        visible={isSimulatingSeason || Boolean(simLoadingState)}
        mode="agent"
        accent="amber"
        title={
          isSimulatingSeason
            ? `Concluding ${saveState.currentYear}/${String((saveState.currentYear + 1) % 100).padStart(2, "0")} Campaign`
            : simLoadingState?.title || "Simulating…"
        }
        subtitle={
          isSimulatingSeason
            ? "Calculating global tables, promotions, client awards & agency earnings"
            : simLoadingState?.subtitle
        }
        steps={
          isSimulatingSeason
            ? [
                "Finalizing standings across 66 global divisions (Tiers 1–7)",
                "Applying official promotions & relegations",
                "Calculating client stats, valuations & commissions",
                "Generating next season fixtures & transfer market",
              ]
            : simLoadingState?.steps || []
        }
      />
      <ThemeSwitcherModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
      />
    </div>
  );
};
