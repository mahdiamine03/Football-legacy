import { makeUniqueId } from "../utils/uniqueId";
import { getCurrency } from "../utils/currency";
import { AwardBadge } from "./AwardBadge";
import { getGameStorage } from "../utils/storage";
import {
  getAppScrollTop,
  getMainScrollContainer,
  isElementScrollable,
  scheduleScrollAfterSettle,
  scrollAppTo,
  scrollAppToTop,
  scrollElementIntoAppView,
  scrollWorkspaceToTop,
} from "../utils/scroll";
import { Building2 } from "lucide-react";
import { SavedSlotsIcon, SettingsDialIcon } from "./TacticalIcons";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CustomPlayer, JourneyState, ContractNegotiationOffer, StakeholderImpact } from "../types";
import { TransferSagaModal } from "./TransferSagaModal";
import { SummerVacationModal } from "./SummerVacationModal";
import { VACATION_DESTINATIONS, SummerVacationRecord } from "../data/vacationData";
import { FreeAgencyHubModal } from "./FreeAgencyHubModal";
import { DecisionOutcomeModal } from "./DecisionOutcomeModal";
import { AgentHubModal } from "./AgentHubModal";
import { ContractNegotiationModal } from "./ContractNegotiationModal";
import { PlayerFUTCard } from "./PlayerFUTCard";
import { CardCollectionTab } from "./CardCollectionTab";
import { RealisticContractPaper } from "./RealisticContractPaper";
import { CareerScreen } from "./CareerScreen";
import { TrophyRoom } from "./TrophyRoom";
import { FrivolityExplorer } from "./FrivolityExplorer";
import { NewRecordNotificationModal } from "./NewRecordNotificationModal";
import {
  discoverAllFrivolities,
  detectNewlyBrokenFrivolityRecords,
} from "../engine/FrivolityEngine";
import { FrivolityItem } from "../types/frivolities";
import { BusinessEmpirePanel } from "./BusinessEmpirePanel";
import {
  initJourneyState,
  initSocialFeed,
  buildTransferSocialPosts,
  simulateJourneySingleSeason,
  finalizeSeasonDivisionAndWorldEvolution,
} from "../engine/JourneyEngine";
import { simulateFullTournament, isTournamentYear, getInternationalSeasonCalendar } from "../engine/TournamentEngine";
import {
  PRE_SEASON_AP_BUDGET,
  MID_SEASON_AP_BUDGET,
  executeAutoTrainingSession,
  getTrainingAutomationConfig,
} from "../engine/TrainingAutomationEngine";
import {
  isClubActiveInYear,
  getHistoricalLeagueSpec,
  getContinentalCompetitionsForYear,
  importCareerDivisionOverrides,
  setCareerDivisionOverride,
} from "../utils/historicalCompetitions";
import { HistoricalDatabaseModal } from "./HistoricalDatabaseModal";
import {
  calculateOvr,
  getPotentialValue,
  getPotentialTier,
  getDevelopmentMilestone,
  getOvrBenchmark,
  getLeagueAndClubStandard,
  evaluatePlayerSquadRole,
  calculateEraTransferFee,
  calculateEraReleaseClause,
} from "../utils/ovrSystem";
import {
  JourneyScenario,
  generateTransferOffers,
  generateRandomScenario,
  generateNegotiationScenario,
  generatePressConferenceScenario,
} from "../data/scenarios";
import { generateKeyMatch } from "../data/keyMatches";
import { CLUBS } from "../data/db";
import { MANAGERS, sample } from "../engine/SimulationEngine";
import { generateInterestedTeams, isContractLockoutActive } from "../utils/generateInterestedTeams";
import {
  formatSalaryYearly,
  formatSalaryMonthly,
  formatSalaryWeekly,
  formatMoneyRaw,
  formatBonus,
} from "../utils/contractFormatter";
import { getClubLogoUrl, NATION_CODES, getNationFlagUrl } from "../utils/logos";
import { RealPlayerImage } from "./RealPlayerImage";
import { TrainingHub } from "./TrainingHub";
import { AvatarStudioTab } from "./AvatarStudioTab";
import { SeasonOverviewTab } from "./SeasonOverviewTab";
import { PlayerStatsPage } from "./PlayerStatsPage";
import { getSeasonStatLeaders } from "../utils/statLeaders";
import { ScrollableTabs } from "./ScrollableTabs";
import { PositionStatsSpotlight } from "./PositionStatsSpotlight";
import { unlockAchievement } from "../data/achievements";
import { ClubLogo } from "./ClubLogo";
import { CompetitionLogo } from "./CompetitionLogo";
import {
  X,
  Trophy,
  TrendingUp,
  TrendingDown,
  Users,
  Coins,
  Heart,
  Newspaper,
  Dumbbell,
  Star,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  LogOut,
  User,
  Briefcase,
  Activity,
  Compass,
  Award,
  Medal,
  Shield,
  Globe,
  Camera,
  Mic,
  Apple,
  Smartphone,
  Plane,
  Megaphone,
  Stethoscope,
  Gamepad,
  Droplet,
  Building,
  Target,
  BookOpen,
  MessageSquare,
  Share2,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Info,
  CheckCircle,
  FileText,
  Play,
  FastForward,
  Calendar,
  Cpu,
  Monitor,
  BarChart2,
  Mail,
  HeartPulse,
  History,
  ArrowRight,
  ArrowUp,
  HelpCircle,
  Phone,
  PhoneOff,
  FolderOpen,
  ShieldAlert,
  AlertCircle,
  Zap,
  Lock,
  Database,
  Scale,
  Clock,
} from "lucide-react";
import { SemanticIcon } from "./SemanticIcon";
import { SavedCareersModal } from "./SavedCareersModal";
import { CareerSaveSlot, getActiveSlotId, saveToSlot } from "../utils/saveSlots";
import { evaluateCareerObjective } from "../data/careerObjectives";
import { calculateGoatScore } from "../utils/goatScore";
import { GOAT_RANKINGS } from "../data/rankings";
import {
  getLiveGoatRank,
  generateSeasonCommentary,
  detectSignatureMoments,
  calculateLegacyMeters,
  getHistoryMilestones,
  LegacyMeters,
} from "../utils/legacy";
import { playSound } from "../utils/audio";
import { PlayerAvatar } from "./PlayerAvatar";
import { INITIAL_RECORDS } from "../data/recordsBook";
import { FootballRecord } from "../types";
import { generateTOTSLineup, LineupPlayer } from "../utils/awardsSystem";
import { updateSocialProfile } from "../utils/socialHistoryGenerator";
import { SocialHistoryTab } from "./SocialHistoryTab";
import { TransferMarketTab } from "./TransferMarketTab";
import { SeasonSimulationView, SimStepDelta } from "./SeasonSimulationView";
import {
  computeDecisionImpacts,
  buildDecisionSnapshot,
  DecisionOutcomeSnapshot,
} from "../utils/decisionOutcomeHelper";
import {
  applyStageTacticsToSeason,
  getDefaultStageDecisions,
  normalizeStageDecisionsForPosition,
  StageDecisionOption,
} from "../engine/StageTacticsEngine";
import { useTutorial } from "./tutorials/TutorialContext";
import { SpotlightTourOverlay } from "./tutorials/SpotlightTourOverlay";
import {
  buildCareerJourneySteps,
  getJourneyTabTourConfig,
  TOUR_INTROS,
} from "./tutorials/tutorialScripts";
import {
  generateFullSeasonStageData,
  computeScaledLeagueStandings,
  SeasonStageData,
  getRegionForLeague,
  isTopDivisionLeague,
  getLeagueScheduleProfile,
  LeagueTimelineStep,
} from "../engine/SeasonStageEngine";
import { getLeagueTier } from "../utils/clubUtils";
import { isReserveOrBTeam } from "../utils/clubUtils";
import { SponsorsTab } from "./SponsorsTab";
import { LifestyleTab } from "./LifestyleTab";
import { EliteAssetsTab } from "./EliteAssetsTab";
import { InterviewsTab } from "./InterviewsTab";
import { EraThemeWrapper } from "./EraThemeWrapper";
import { CareerIntro } from "./CareerIntro";
import { SeasonIntroPanel } from "./SeasonIntroPanel";
import { InboxSheet } from "./InboxSheet";
import { InternationalTournamentPanel } from "./InternationalTournamentPanel";
import { EraSettingsPanel } from "./EraSettingsPanel";
import { PremiumSigningTool } from "./PremiumSigningTool";
import { SeasonReviewPanel } from "./SeasonReviewPanel";

interface Props {
  player: CustomPlayer;
  onRetire: (finalPlayer: CustomPlayer, finalState?: JourneyState) => void;
  onExit?: () => void;
  onSwitchSlot?: (slot: CareerSaveSlot) => void;
}

type Phase =
  | "INIT"
  | "INTRO"
  | "SEASON_INTRO"
  | "TRANSFER"
  | "AGENT_CALL"
  | "CONTRACT_SIGNING"
  | "PRE_SEASON_HUB"
  | "MID_SEASON_HUB"
  | "SCENARIO_1"
  | "SCENARIO_1_B"
  | "KEY_MATCH"
  | "POST_MATCH_PRESS"
  | "JANUARY_WINDOW"
  | "SCENARIO_2"
  | "SCENARIO_2_B"
  | "KEY_MATCH_2"
  | "POST_MATCH_PRESS_2"
  | "SIMULATION"
  | "SEASON_REVIEW"
  | "FAN_INTERACTION"
  | "SUMMER_VACATION"
  | "RETIRED"
  | "INTERNATIONAL_TOURNAMENT";

// Renders scannable, high-contrast effect deltas for decision choices
const renderChoiceEffects = (effectText: string) => {
  if (!effectText) return null;
  const parts = effectText
    .split(/,|\.|;|\||·/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5 pt-2.5 border-t border-[var(--border-color)]/60 relative z-10">
      {parts.map((part, index) => {
        const lower = part.toLowerCase();
        const isNegative =
          part.startsWith("-") ||
          lower.includes("lose") ||
          lower.includes("drop") ||
          lower.includes("fine") ||
          lower.includes("miss ") ||
          lower.includes("benched") ||
          lower.includes("injury") ||
          lower.includes("risk") ||
          lower.includes("caution") ||
          lower.includes("-matches");
        const isPositive =
          !isNegative &&
          (part.startsWith("+") ||
            lower.includes("save") ||
            lower.includes("winner") ||
            lower.includes("boost") ||
            lower.includes("sharp"));
        const isNeutral = !isPositive && !isNegative;

        let colorClass = "text-emerald-700 dark:text-emerald-400";
        if (isNegative) {
          colorClass = "text-rose-700 dark:text-rose-400";
        } else if (isNeutral) {
          colorClass = "text-[var(--text-muted)]";
        }

        let IconElement = Star;
        if (lower.includes("manager")) {
          IconElement = Briefcase;
        } else if (lower.includes("fan")) {
          IconElement = Users;
        } else if (lower.includes("team") || lower.includes("squad")) {
          IconElement = User;
        } else if (
          lower.includes("fitness") ||
          lower.includes("stamina") ||
          lower.includes("recovery")
        ) {
          IconElement = Dumbbell;
        } else if (lower.includes("morale")) {
          IconElement = Heart;
        } else if (
          lower.includes("money") ||
          lower.includes("pay") ||
          lower.includes("$") ||
          lower.includes("fee") ||
          lower.includes("payout")
        ) {
          IconElement = Coins;
        } else if (lower.includes("reputation") || lower.includes("fame")) {
          IconElement = Star;
        } else if (
          lower.includes("trophy") ||
          lower.includes("ucl") ||
          lower.includes("title")
        ) {
          IconElement = Trophy;
        } else {
          IconElement = isNegative ? TrendingDown : TrendingUp;
        }

        return (
          <span
            key={index}
            className={`inline-flex items-center gap-1 text-[11px] font-mono font-semibold tabular-nums ${colorClass}`}
          >
            <IconElement className="w-3 h-3 shrink-0 opacity-85" />
            <span>{part}</span>
          </span>
        );
      })}
    </div>
  );
};

const AVAILABLE_INVESTMENTS = [
  {
    id: "physio",
    title: "Personal Elite Physio",
    cost: 750000,
    desc: "Permanent reduction to fatigue.",
    icon: "Stethoscope",
  },
  {
    id: "nutritionist",
    title: "World-Class Nutritionist",
    cost: 450000,
    desc: "Improves fitness recovery routines.",
    icon: "Apple",
  },
  {
    id: "hyperbaric",
    title: "Hyperbaric Chamber",
    cost: 150000,
    desc: "Boosts stamina, reduces injury risk.",
    icon: "Activity",
  },
  {
    id: "social_manager",
    title: "Elite Social Manager",
    cost: 300000,
    desc: "Steady boost to fans and reputation.",
    icon: "Smartphone",
  },
  {
    id: "pr_agency",
    title: "Retain PR Agency",
    cost: 1200000,
    desc: "Reputation rises faster.",
    icon: "Megaphone",
  },
  {
    id: "private_jet",
    title: "Purchase Private Jet",
    cost: 40000000,
    desc: "Permanent flat boost to stamina limits.",
    icon: "Plane",
  },
  {
    id: "winery",
    title: "Purchase a Winery",
    cost: 12000000,
    desc: "Passive income and Morale.",
    icon: "Droplet",
  },
  {
    id: "esports",
    title: "Buy Esports Org",
    cost: 6500000,
    desc: "Passive income and Morale.",
    icon: "Gamepad",
  },
  {
    id: "fashion_label",
    title: "Start Fashion Label",
    cost: 12000000,
    desc: "Sizable passive income stream.",
    icon: "Briefcase",
  },
  {
    id: "foundation",
    title: "Charity Foundation",
    cost: 10000000,
    desc: "Massive permanent boost to Fans.",
    icon: "Heart",
  },
  {
    id: "real_estate",
    title: "Real Estate Portfolio",
    cost: 35000000,
    desc: "Massive passive income generation.",
    icon: "Building",
  },
  {
    id: "childhood_club",
    title: "Buy Childhood Club",
    cost: 85000000,
    desc: "Ultimate status. Generates fans and reputation.",
    icon: "Shield",
  },
];

const RETIREMENT_QUESTIONS = [
  {
    reporter: "La Gazzetta dello Sport",
    avatar: "🇮🇹",
    question:
      "Your tactical intelligence was legendary over your playing career. As you hang up your boots, how do you expect your deep tactical understanding to express itself next?",
    options: [
      {
        text: "I am already preparing my UEFA coaching badges. I want to build a meticulously disciplined, possession-focused dynasty from the touchline.",
        path: "The Tactical Mastermind",
        score: { tactical: 1, media: 0, ambassador: 0 },
      },
      {
        text: "I want to share my unfiltered analysis with the world. I'll be joining international sports broadcasters to break down tactics on screen.",
        path: "The Icon Pundit",
        score: { tactical: 0, media: 1, ambassador: 0 },
      },
      {
        text: "I want to work with the grassroots. True tactical wisdom is built by investing in youth academies and helping young players succeed.",
        path: "The Sporting Ambassador",
        score: { tactical: 0, media: 0, ambassador: 1 },
      },
    ],
  },
  {
    reporter: "Sky Sports News",
    avatar: "🇬🇧",
    question:
      "You performed under deep boardroom scrutiny and experienced high-stakes transfers. How do you plan to handle the sudden absence of this adrenaline in your daily life?",
    options: [
      {
        text: "I will seek the high performance of sporting direction. Managing club contracts, scouting structures, and boardroom strategy will keep me sharp.",
        path: "The Tactical Mastermind",
        score: { tactical: 1, media: 0, ambassador: 0 },
      },
      {
        text: "I will launch a premium sports media network and brand projects. I thrive under the spotlights, and the airwaves are my next arena.",
        path: "The Icon Pundit",
        score: { tactical: 0, media: 1, ambassador: 0 },
      },
      {
        text: "I am retreating to my organic farm and vineyard. I have run my race under the high-pressure lights; I now crave the quiet of nature.",
        path: "The Enigmatic Hermit",
        score: { tactical: 0, media: 0, ambassador: 0 },
      },
    ],
  },
  {
    reporter: "ESPN FC",
    avatar: "🇺🇸",
    question:
      "As you speak to the microphone for the last time as an active player, what is the single most important message you wish to leave with your millions of young fans?",
    options: [
      {
        text: "Study the game's details. Raw talent will only get you through the door; it is obsessiveness, listening to mentors, and tactical work that builds icons.",
        path: "The Tactical Mastermind",
        score: { tactical: 1, media: 0, ambassador: 0 },
      },
      {
        text: "Believe in your own artistic expression. Managers will try to restrict your flair; represent the beauty and fun of the sport above all else.",
        path: "The Icon Pundit",
        score: { tactical: 0, media: 1, ambassador: 0 },
      },
      {
        text: "Support your communities. Use whatever success, money, and power you achieve to lift others, build charity academies, and heal the world.",
        path: "The Sporting Ambassador",
        score: { tactical: 0, media: 0, ambassador: 1 },
      },
    ],
  },
];

const generateFanInteraction = (state: JourneyState) => {
  const types = [
    "shirt",
    "selfie_photo",
    "signed_ball",
    "charity_plaque",
    "autograph_card",
  ];
  const weights = [0.4, 0.2, 0.2, 0.1, 0.1]; // 40% chance of shirt signing

  const rand = Math.random();
  let cumulative = 0;
  let selectedType = types[0];
  for (let i = 0; i < types.length; i++) {
    cumulative += weights[i];
    if (rand <= cumulative) {
      selectedType = types[i];
      break;
    }
  }

  const fanNames = [
    "Lucas",
    "Emma",
    "Mateo",
    "Sophie",
    "Ahmed",
    "Isabella",
    "Kenji",
    "Olivia",
    "Diego",
    "Mia",
  ];
  const fanName = fanNames[Math.floor(Math.random() * fanNames.length)];

  let title = "Fan Interaction";
  let description = "A dedicated fan approached you.";

  if (selectedType === "shirt") {
    title = `Shirt Signing for ${fanName}`;
    description = `One of your biggest supporters, ${fanName}, has waited hours outside the training ground just to ask for your signature on their prized ${state.club?.name || "FC"} shirt.`;
  } else if (selectedType === "selfie_photo") {
    title = `Selfie with ${fanName}`;
    description = `${fanName} spotted you in the city center and kindly asked for a quick selfie.`;
  } else if (selectedType === "signed_ball") {
    title = `Signed Match Ball for ${fanName}`;
    description = `A young fan, ${fanName}, threw you a ball from the stands asking for your autograph.`;
  } else if (selectedType === "charity_plaque") {
    title = `Charity Appearance for ${fanName}'s School`;
    description = `You visited a local school in ${state.club?.name || "FC"}'s community, leaving a signed plaque for their trophy cabinet.`;
  } else if (selectedType === "autograph_card") {
    title = `Autograph Card for ${fanName}`;
    description = `${fanName} presented a pristine trading card of yours, hoping for a signature.`;
  }

  return {
    id: `fan_event_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    type: selectedType,
    title,
    description,
    year: state.year,
    club: state.club?.name || "FC",
    fanName,
    dateCollected: new Date().toISOString(),
    reputationBoost: Math.floor(Math.random() * 3) + 1,
  };
};

export const CareerJourneyScreen: React.FC<Props> = ({
  player,
  onRetire,
  onExit,
  onSwitchSlot,
}) => {
  const [activePlayer, setActivePlayer] = useState<CustomPlayer>(player);
  const [state, setState] = useState<JourneyState>(() => initJourneyState(player));
  const [phase, setPhase] = useState<Phase>("INIT");
  const [introStep, setIntroStep] = useState<number>(0);
  const [contractOffers, setContractOffers] = useState<any[]>([]);
  const [trialStats, setTrialStats] = useState<any>(null);
  const [retirementStage, setRetirementStage] = useState<number>(0);
  const [selectedRetiredTrophy, setSelectedRetiredTrophy] = useState<
    string | null
  >(null);
  const [selectedTimelineSeason, setSelectedTimelineSeason] = useState<
    number | null
  >(null);
  const [activeCabinetTab, setActiveCabinetTab] = useState<
    "summary" | "trophies" | "memorabilia" | "frivolities"
  >("summary");
  const [currentScenario, setCurrentScenario] =
    useState<JourneyScenario | null>(null);
  const [currentKeyMatch, setCurrentKeyMatch] =
    useState<JourneyScenario | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [latestSeasonResult, setLatestSeasonResult] = useState<any>(null);
  const [showRetireConfirm, setShowRetireConfirm] = useState(false);
  const [showNegotiationModal, setShowNegotiationModal] = useState(false);
  const [manualNegotiationOffer, setManualNegotiationOffer] = useState<ContractNegotiationOffer | null>(null);
  const [activeTransferSaga, setActiveTransferSaga] = useState<{
    targetClub: any;
    targetManager: any;
    contractDetails: any;
    transferFee: number;
    weeklyWage: number;
    isLoan?: boolean;
    signedSignatureUrl?: string | null;
  } | null>(null);
  const [showFreeAgencyHub, setShowFreeAgencyHub] = useState<boolean>(false);
  const [showAgentHubModal, setShowAgentHubModal] = useState<boolean>(false);
  const [answersSelected, setAnswersSelected] = useState<number[]>([]);
  const [recordCategoryFilter, setRecordCategoryFilter] =
    useState<string>("all");
  const [pendingOutcome, setPendingOutcome] = useState<{
    title: string;
    headline: string;
    story: string;
    impacts: StakeholderImpact[];
    agentComment?: string;
    snapshotStats?: DecisionOutcomeSnapshot;
    onContinue: () => void;
  } | null>(null);
  const [recordAlertQueue, setRecordAlertQueue] = useState<FrivolityItem[]>([]);
  const [showLiveFrivolityModal, setShowLiveFrivolityModal] = useState<boolean>(false);

  const actionContainerRef = useRef<HTMLDivElement>(null);
  const workspaceScrollRef = useRef<HTMLDivElement>(null);
  const [mobileJourneyView, setMobileJourneyView] = useState<"EVENT" | "PROFILE">("EVENT");

  const [activeSeasonStageData, setActiveSeasonStageData] = useState<SeasonStageData | null>(null);
  const simStageDataRef = useRef<SeasonStageData | null>(null);

  // Memoize expensive OVR, club standard, squad role, and historical era lookups
  // so tab switches, hovers, and scrolling never recompute them on every render
  const journeyHudMetrics = useMemo(() => {
    const liveOvr = state.ovr || calculateOvr(activePlayer.attributes, activePlayer.position);
    const livePot =
      state.dynamicPotential ||
      getPotentialValue({ ...activePlayer, ovr: liveOvr, age: state.age });
    const leagueStd = getLeagueAndClubStandard(state.club, state.year);
    const roleEval = evaluatePlayerSquadRole(liveOvr, livePot, state.age, state.club, state.year);
    const rawLeague =
      typeof state.club === "object" ? state.club?.league || "Premier League" : "Premier League";
    const eraLeague = getHistoricalLeagueSpec(rawLeague, state.year);
    const isTopDiv = isTopDivisionLeague(rawLeague);
    const isReserveClub = isReserveOrBTeam(state.club?.name || "");
    const prevSameClubSeason = [...(state.careerSeasons || [])]
      .reverse()
      .find((s) => s.club === state.club?.name);
    const qualifiedFromLastSeason = prevSameClubSeason
      ? (prevSameClubSeason.leagueFinish || 99) <= 6 || (prevSameClubSeason.trophies?.length || 0) > 0
      : (state.club?.reputation || 0) >= 82;
    const isEligibleForCont =
      !isReserveClub &&
      (activeSeasonStageData?.ucl
        ? activeSeasonStageData.ucl.isPlayerInUcl
        : isTopDiv && qualifiedFromLastSeason);
    const eraCont = isEligibleForCont
      ? activeSeasonStageData?.ucl?.isPlayerInUcl
        ? { name: activeSeasonStageData.ucl.name }
        : getContinentalCompetitionsForYear(state.year, getRegionForLeague(rawLeague))[0]
      : undefined;
    return { liveOvr, livePot, leagueStd, roleEval, eraLeague, eraCont };
  }, [activePlayer, state.ovr, state.dynamicPotential, state.age, state.club, state.year, state.careerSeasons, activeSeasonStageData]);

  const liveGoalData = useMemo(() => {
    const obj = activePlayer.objective || player.objective;
    if (!obj) return null;
    return evaluateCareerObjective(obj, {
      careerStats: activePlayer.careerStats,
      careerSeasons: state.careerSeasons,
      goatScore:
        activePlayer.goatScore ||
        getLiveGoatRank(activePlayer, state.careerSeasons).score,
      currentAge: state.age,
      currentClubName: state.club?.name,
      isRetired: state.isRetired,
    });
  }, [
    activePlayer,
    player.objective,
    state.careerSeasons,
    state.age,
    state.club?.name,
    state.isRetired,
  ]);

  const prevPhaseRef = useRef<Phase>(phase);
  const prevMobileViewRef = useRef<"EVENT" | "PROFILE">(mobileJourneyView);

  useEffect(() => {
    setMobileJourneyView("EVENT");
    if (prevPhaseRef.current === phase) return;
    prevPhaseRef.current = phase;

    const autoScrollPhases: Phase[] = [
      "SEASON_INTRO",
      "SCENARIO_1",
      "SCENARIO_1_B",
      "SCENARIO_2",
      "SCENARIO_2_B",
      "TRANSFER",
      "JANUARY_WINDOW",
      "AGENT_CALL",
      "CONTRACT_SIGNING",
      "KEY_MATCH",
      "KEY_MATCH_2",
      "POST_MATCH_PRESS",
      "POST_MATCH_PRESS_2",
      "FAN_INTERACTION",
      "SUMMER_VACATION",
      "PRE_SEASON_HUB",
      "MID_SEASON_HUB",
      "SIMULATION",
      "SEASON_REVIEW",
      "INTERNATIONAL_TOURNAMENT",
      "RETIRED",
    ];
    if (autoScrollPhases.includes(phase)) {
      const raf = requestAnimationFrame(() => {
        scrollWorkspaceToTop(workspaceScrollRef.current, "auto");
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [phase]);

  // Align mobile view when toggling between Profile Dossier and Active Hub/Event
  useEffect(() => {
    if (prevMobileViewRef.current === mobileJourneyView) return;
    prevMobileViewRef.current = mobileJourneyView;
    if (getAppScrollTop() > 48) {
      const raf = requestAnimationFrame(() => {
        scrollAppToTop("auto");
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [mobileJourneyView]);

  const [showOnlyBroken, setShowOnlyBroken] = useState<boolean>(false);
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  const [currentFanEvent, setCurrentFanEvent] = useState<any>(null);

  // Return workspace to top immediately when consecutive scenarios, fan events, or key matches swap inside the same phase
  useEffect(() => {
    const activeEventId = currentScenario?.id || currentKeyMatch?.id || currentFanEvent?.id;
    if (!activeEventId) return;
    const ws = workspaceScrollRef.current;
    const activeTop = ws && isElementScrollable(ws) ? ws.scrollTop : getAppScrollTop();
    if (activeTop > 40) {
      const raf = requestAnimationFrame(() => {
        scrollWorkspaceToTop(workspaceScrollRef.current, "auto");
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [currentScenario?.id, currentKeyMatch?.id, currentFanEvent?.id]);

  // Hub States
  const [hubTab, setHubTab] = useState<
    | "overview"
    | "stats"
    | "training"
    | "lookbook"
    | "assets"
    | "social"
    | "agent"
    | "international"
    | "transfer_market"
    | "sponsors"
    | "lifestyle"
    | "interviews"
    | "player_card"
  >("overview");
  const [prepPointsLeft, setPrepPointsLeft] = useState<number>(PRE_SEASON_AP_BUDGET);
  const [completedActions, setCompletedActions] = useState<string[]>([]);
  const [playerCardSubTab, setPlayerCardSubTab] = useState<"fut" | "milestones">("fut");
  const [agentHubSubTab, setAgentHubSubTab] = useState<"actions" | "radar">("actions");
  const [agentRadarFilter, setAgentRadarFilter] = useState<"all" | "ready">("all");

  // Review States
  const [reviewTab, setReviewTab] = useState<
    "overview" | "awards" | "documentary" | "timeline" | "world"
  >("overview");
  const prevReviewTabRef = useRef(reviewTab);

  useEffect(() => {
    if (prevReviewTabRef.current === reviewTab) return;
    prevReviewTabRef.current = reviewTab;
    const ws = workspaceScrollRef.current;
    const activeTop = ws && isElementScrollable(ws) ? ws.scrollTop : getAppScrollTop();
    if (activeTop > 120) {
      return scheduleScrollAfterSettle(() => {
        scrollWorkspaceToTop(workspaceScrollRef.current, "smooth");
      }, 40);
    }
  }, [reviewTab]);

  const [showDetailedAttrs, setShowDetailedAttrs] = useState(false);
  const [isAttrsCollapsed, setIsAttrsCollapsed] = useState(false);
  const signatureCanvasRef = useRef<HTMLCanvasElement>(null);
  const contractCanvasRef = useRef<HTMLCanvasElement>(null);
  const pendingTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      pendingTimeoutsRef.current.forEach((t) => clearTimeout(t));
      pendingTimeoutsRef.current = [];
    };
  }, []);

  const [isDrawingSignature, setIsDrawingSignature] = useState(false);
  const [showEraSettings, setShowEraSettings] = useState(false);
  const [showInbox, setShowInbox] = useState(false);
  const [showSavedCareersModal, setShowSavedCareersModal] = useState(false);
  const [showHistoricalDbModal, setShowHistoricalDbModal] = useState(false);

  const [isRestored, setIsRestored] = useState(false);
  const [paceMode, setPaceMode] = useState<"streamlined" | "full">(() => {
    const saved = getGameStorage().getItem("journey_pace_mode");
    return saved === "full" ? "full" : "streamlined";
  });

  useEffect(() => {
    if (phase === "AGENT_CALL" && !state.pendingNegotiation) {
      setPhase(state.isMidSeason ? "MID_SEASON_HUB" : "SEASON_INTRO");
    }
  }, [phase, state.pendingNegotiation, state.isMidSeason]);

  const activeAgentName = state.currentAgent?.name || "Your Agent";
  const agentInitials = activeAgentName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "AG";

  const togglePaceMode = (nextMode: "streamlined" | "full") => {
    setPaceMode(nextMode);
    getGameStorage().setItem("journey_pace_mode", nextMode);
    playSound("tick");
    showToast(
      nextMode === "streamlined"
        ? "Streamlined Pace active: concise season rhythm with quick-skip controls."
        : "Full Story Pace active: all secondary dilemmas and fan interactions enabled.",
      "info"
    );
  };

  
  // Background Achievements Checker - Triggers efficiently only upon season advancement or milestone review
  useEffect(() => {
    if (!state.careerSeasons || state.careerSeasons.length === 0) return;

    let totalGoals = 0;
    let totalAssists = 0;
    let totalMatches = 0;
    let bdos = 0;
    let wcs = 0;
    let cls = 0;
    
    let hasLeague = false;
    let hasCup = false;
    let hasContinental = false;
    
    let clubsPlayed = new Set<string>();
    
    let bdoStreak = 0;
    let maxBdoStreak = 0;
    
    let seasonsAtCurrentClub = 0;
    let lastClub = "";

    const catastrophicInjuryYear = (activePlayer.injuryHistory || []).reduce<number | null>(
      (earliest, inj) =>
        inj.severity === "catastrophic"
          ? earliest === null
            ? inj.seasonYear
            : Math.min(earliest, inj.seasonYear)
          : earliest,
      null
    );
    const hasCatastrophicHistory = Boolean(
      catastrophicInjuryYear !== null ||
        state.historyEvents?.some((e) => e.toLowerCase().includes("catastrophic"))
    );

    unlockAchievement("pro_debut");

    state.careerSeasons.forEach(s => {
      totalGoals += s.goals;
      totalAssists += s.assists;
      totalMatches += (s.matches || 0);
      if (totalGoals > 0) unlockAchievement("first_goal");
      if (totalAssists > 0) unlockAchievement("first_assist");
      if (s.trophies.length > 0) unlockAchievement("first_trophy");
      
      if (s.goals >= 30) unlockAchievement("hat_trick");
      if (s.goals >= 40) unlockAchievement("score_40");
      if (s.assists >= 20) unlockAchievement("playmaker_20");
      if (s.goals >= 10 && s.assists >= 10) unlockAchievement("double_digits");
      if (s.individualAwards?.some(a => a.toLowerCase().includes("golden boot"))) unlockAchievement("golden_boot");
      if (s.averageRating >= 8.0) unlockAchievement("tots");
      if (s.averageRating >= 9.0) unlockAchievement("perfect_10");
      if (s.seasonReview?.grade === "A+" || s.seasonReview?.grade === "A") unlockAchievement("manager_favorite");
      
      let wonLeague = s.trophies.some((t) =>
        t.includes("Premier League") ||
        t.includes("La Liga") ||
        t.includes("Bundesliga") ||
        t.includes("Serie A") ||
        t.includes("Ligue 1") ||
        t.includes("Eredivisie") ||
        t.includes("Primeira") ||
        t.includes("MLS Cup") ||
        t.includes("Saudi Pro League") ||
        t.includes("Domestic League") ||
        t.toLowerCase().includes("title")
      );
      let wonUcl = s.trophies.some((t) => t.toLowerCase().includes("champions league") || t.toLowerCase().includes("ucl"));
      let wonBdo = s.individualAwards?.includes("Ballon d'Or") || s.trophies?.includes("Ballon d'Or");
      
      let wonDomesticCup = s.trophies.some((t) => t.toLowerCase().includes("domestic cup") || t.toLowerCase().includes("fa cup") || t.toLowerCase().includes("copa del rey") || t.toLowerCase().includes("dfb-pokal") || t.toLowerCase().includes("coppa italia") || t.toLowerCase().includes("cup"));
      let wonContinental = s.trophies.some((t) => t.includes("Continental Cup") || t.includes("Euros") || t.includes("Copa América") || t.includes("AFCON") || t.includes("Gold Cup") || t.includes("Asian Cup"));
      
      if (wonLeague) {
        hasLeague = true;
        unlockAchievement("league_champ");
      }
      if (wonDomesticCup) hasCup = true;
      if (wonContinental) hasContinental = true;

      if (wonLeague && wonUcl) unlockAchievement("double_winner");
      if (wonLeague && wonDomesticCup && wonUcl) unlockAchievement("the_treble");
      
      if (wonBdo) {
        if (bdos === 0 && s.age >= 30) unlockAchievement("late_bloomer");
        bdos++;
        unlockAchievement("first_bdor");
        if (s.age < 21) unlockAchievement("golden_boy");
        if (s.age >= 37) unlockAchievement("bdor_old");
        bdoStreak++;
        if (bdoStreak > maxBdoStreak) maxBdoStreak = bdoStreak;
        
        if (
          hasCatastrophicHistory &&
          (catastrophicInjuryYear === null || s.year >= catastrophicInjuryYear)
        ) {
          unlockAchievement("the_phoenix");
        }
      } else {
        bdoStreak = 0;
      }
      
      if (s.trophies.some((t) => t.toLowerCase().includes("world cup") && !t.toLowerCase().includes("club"))) {
        wcs++;
        if (hasContinental) unlockAchievement("national_hero");
      }
      if (wonUcl) {
         cls++;
         unlockAchievement("ucl_winner");
         
         const giants = ["Real Madrid", "Barcelona", "Bayern Munich", "Manchester City", "Liverpool", "PSG", "Juventus", "Manchester United", "Arsenal", "Chelsea", "AC Milan", "Inter Milan", "Atletico Madrid"];
         if (!giants.includes(s.club)) {
           unlockAchievement("against_all_odds");
         }
      }
      
      clubsPlayed.add(s.club);
      if (s.club !== lastClub) {
        seasonsAtCurrentClub = 1;
        lastClub = s.club;
      } else {
        seasonsAtCurrentClub++;
      }
      
      if (seasonsAtCurrentClub >= 10 && activePlayer.ovr >= 90) unlockAchievement("club_legend");
      if (seasonsAtCurrentClub >= 20) unlockAchievement("one_club_20");
    });

    if (totalGoals >= 100) unlockAchievement("goal_100");
    if (totalGoals >= 500) unlockAchievement("goal_500");
    if (totalGoals >= 1000) unlockAchievement("goal_1000");

    if (totalAssists >= 100) unlockAchievement("assist_100");
    if (totalAssists >= 250) unlockAchievement("assist_250");
    if (totalMatches >= 1000) unlockAchievement("appearances_1000");

    if (bdos >= 5) unlockAchievement("bdor_5");
    if (bdos >= 10) unlockAchievement("bdor_10");
    if (wcs >= 1) unlockAchievement("wc_winner");
    if (cls >= 5) unlockAchievement("ucl_5");
    
    if (maxBdoStreak >= 3) unlockAchievement("bdor_3_row");
    if (activePlayer.ovr >= 95) unlockAchievement("ovr_95");
    
    if (clubsPlayed.size >= 5) unlockAchievement("trophies_5_countries");
    if (hasLeague && hasCup && cls > 0 && wcs > 0 && hasContinental) unlockAchievement("all_major_trophies");

    if (state.money >= 100000000) unlockAchievement("wealth_100m");
    if (state.money >= 1000000000) unlockAchievement("wealth_1b");
    
    if (state.year < 1990) unlockAchievement("era_80s");
    else if (state.year < 2000) unlockAchievement("era_90s");
    else if (state.year < 2010) unlockAchievement("era_00s");
    else unlockAchievement("era_modern");

    if (state.agentLevel && state.agentLevel >= 3) unlockAchievement("agent_super");

    if (state.investments && state.investments.includes("football_club_ownership")) unlockAchievement("club_owner");
    if (state.investments && state.investments.includes("charity_foundation")) unlockAchievement("charity_founder");

    if (hasCatastrophicHistory) {
      unlockAchievement("injury_catastrophic");
    }

    if (activePlayer.nickname && (activePlayer.nickname.toLowerCase().includes("phenomenon") || activePlayer.nickname.toLowerCase().includes("o rei") || activePlayer.nickname.toLowerCase().includes("el pibe"))) unlockAchievement("rare_nickname");
  }, [state.careerSeasons?.length, phase]);

  // Restore active career journey state from LocalStorage on mount
  useEffect(() => {
    const savedPlayerName = getGameStorage().getItem("legacy_journey_player_name");
    const savedSlotId = getGameStorage().getItem("legacy_journey_slot_id");
    const currentSlotId = getActiveSlotId();
    const isSameSlot = !currentSlotId || !savedSlotId || savedSlotId === currentSlotId;
    if (savedPlayerName === player.name && isSameSlot) {
      const savedActivePlayer = getGameStorage().getItem("legacy_journey_active_player");
      const savedState = getGameStorage().getItem("legacy_journey_state");
      const savedPhase = getGameStorage().getItem("legacy_journey_phase");
      const savedLatestSeasonResult = getGameStorage().getItem("legacy_journey_latest_season_result");
      const savedHubTab = getGameStorage().getItem("legacy_journey_hub_tab");
      const savedPrepPoints = getGameStorage().getItem("legacy_journey_prep_points");
      const savedCompletedActions = getGameStorage().getItem("legacy_journey_completed_actions");

      try {
        if (savedActivePlayer) setActivePlayer(JSON.parse(savedActivePlayer));
        if (savedState) {
          const parsed = JSON.parse(savedState);
          importCareerDivisionOverrides(parsed?.divisionOverrides, parsed?.evolvedWorldYear);
          if (
            !parsed?.divisionOverrides &&
            parsed?.club?.name &&
            parsed?.club?.league &&
            Array.isArray(parsed?.careerSeasons) &&
            parsed.careerSeasons.length > 0
          ) {
            setCareerDivisionOverride(parsed.club.name, {
              league: parsed.club.league,
              tier: parsed.club.tier ?? 3,
              reputation: parsed.club.reputation,
            });
          }
          setState((prev) => ({
            ...prev,
            fans: 50000,
            aura: 50,
            investments: [],
            socialFeed: [],
            usedScenarios: [],
            ...parsed,
            careerSeasons: Array.isArray(parsed?.careerSeasons)
              ? parsed.careerSeasons
              : prev.careerSeasons ?? [],
            historyEvents: Array.isArray(parsed?.historyEvents)
              ? parsed.historyEvents
              : prev.historyEvents ?? [],
            money:
              typeof parsed?.money === "number" && Number.isFinite(parsed.money)
                ? parsed.money
                : prev.money ?? 0,
            club: parsed?.club?.name ? parsed.club : prev.club,
            manager: parsed?.manager?.name ? parsed.manager : prev.manager,
          }));
        }
        if (savedPhase) setPhase(savedPhase as Phase);

        if (savedLatestSeasonResult) {
          setLatestSeasonResult(JSON.parse(savedLatestSeasonResult));
        } else {
          setLatestSeasonResult(null);
        }
        if (savedHubTab) setHubTab(savedHubTab as any);
        if (savedPrepPoints) setPrepPointsLeft(parseInt(savedPrepPoints, 10));
        if (savedCompletedActions)
          setCompletedActions(JSON.parse(savedCompletedActions));
      } catch (e) {
        console.error("Failed to restore career journey state", e);
      }
    }
    setIsRestored(true);
  }, [player.name]);

  const latestFlushRef = useRef<(() => void) | null>(null);
  const hubBodyRef = useRef<HTMLDivElement | null>(null);
  const { triggerFirstTimeTour, openTour, activeTour } = useTutorial();

  const handleSafeExit = () => {
    latestFlushRef.current?.();
    onExit?.();
  };

  const activeTabTourConfig = React.useMemo(
    () => getJourneyTabTourConfig(hubTab),
    [hubTab],
  );

  const hubScrollCancelRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      hubScrollCancelRef.current?.();
    };
  }, []);

  const handleSelectHubTab = React.useCallback(
    (tab: typeof hubTab) => {
      setHubTab(tab);
      hubScrollCancelRef.current?.();
      hubScrollCancelRef.current = scheduleScrollAfterSettle(() => {
        const ws = workspaceScrollRef.current;
        if (ws && isElementScrollable(ws)) {
          if (ws.scrollTop > 24) {
            scrollWorkspaceToTop(ws, "smooth");
          }
          return;
        }
        const el = hubBodyRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const maxComfortableTop = Math.min(vh * 0.45, vh - 140);
        if (rect.top < 64 || rect.top > maxComfortableTop) {
          scrollElementIntoAppView(el, 76, "smooth");
        }
      }, 40);
      if (!activeTour) {
        const cfg = getJourneyTabTourConfig(tab);
        if (cfg) {
          window.setTimeout(() => triggerFirstTimeTour(cfg.id), 240);
        }
      }
    },
    [activeTour, triggerFirstTimeTour],
  );

  const journeyTourSteps = React.useMemo(
    () =>
      buildCareerJourneySteps({
        setHubTab,
        hasLifestyle: Boolean(activePlayer.lifestyle?.enabled),
        hasInternational: isTournamentYear(state.year, activePlayer.nation),
      }),
    [activePlayer.lifestyle?.enabled, state.year, activePlayer.nation],
  );

  // Trigger first-time Career Journey tour once player reaches the interactive Hub
  useEffect(() => {
    if (!isRestored) return;
    if (phase === "PRE_SEASON_HUB" || phase === "MID_SEASON_HUB") {
      const timer = setTimeout(() => triggerFirstTimeTour("career_journey"), 350);
      return () => clearTimeout(timer);
    }
  }, [isRestored, phase, triggerFirstTimeTour]);

  // Lightweight hub tab persistence (never triggers heavy full-slot JSON serialization)
  useEffect(() => {
    if (!isRestored) return;
    const storage = getGameStorage();
    if (storage.getItem("legacy_journey_hub_tab") !== hubTab) {
      storage.setItem("legacy_journey_hub_tab", hubTab);
    }
  }, [hubTab, isRestored]);

  // Persist current career journey state on meaningful updates (Idle-deferred + debounced to prevent UI lag, flushed on exit/unmount)
  useEffect(() => {
    if (!isRestored) return;

    const flushSave = () => {
      try {
        const storage = getGameStorage();
        const activeSlotId = getActiveSlotId();
        if (activeSlotId && storage.getItem("legacy_journey_slot_id") !== activeSlotId) {
          storage.setItem("legacy_journey_slot_id", activeSlotId);
        }

        const safeStringify = (value: unknown): string => {
          try {
            return JSON.stringify(value);
          } catch {
            const seen = new WeakSet<object>();
            return JSON.stringify(value, (_key, val) => {
              if (typeof window !== "undefined" && (val === window || val === document)) {
                return undefined;
              }
              if (val && typeof val === "object") {
                if ("nativeEvent" in val && "currentTarget" in val) {
                  return undefined;
                }
                if (seen.has(val)) {
                  return undefined;
                }
                seen.add(val);
              }
              return val;
            });
          }
        };

        const playerJson = safeStringify(activePlayer);
        const stateJson = safeStringify(state);
        const completedJson = safeStringify(completedActions);
        const latestResultJson = latestSeasonResult ? safeStringify(latestSeasonResult) : undefined;

        if (storage.getItem("legacy_journey_player_name") !== player.name) {
          storage.setItem("legacy_journey_player_name", player.name);
        }
        if (storage.getItem("legacy_journey_active_player") !== playerJson) {
          storage.setItem("legacy_journey_active_player", playerJson);
        }
        if (storage.getItem("legacy_journey_state") !== stateJson) {
          storage.setItem("legacy_journey_state", stateJson);
        }
        if (storage.getItem("legacy_journey_phase") !== phase) {
          storage.setItem("legacy_journey_phase", phase);
        }
        const prepStr = prepPointsLeft.toString();
        if (storage.getItem("legacy_journey_prep_points") !== prepStr) {
          storage.setItem("legacy_journey_prep_points", prepStr);
        }
        if (storage.getItem("legacy_journey_completed_actions") !== completedJson) {
          storage.setItem("legacy_journey_completed_actions", completedJson);
        }

        if (latestResultJson !== undefined) {
          if (storage.getItem("legacy_journey_latest_season_result") !== latestResultJson) {
            storage.setItem("legacy_journey_latest_season_result", latestResultJson);
          }
        } else {
          storage.removeItem("legacy_journey_latest_season_result");
        }

        if (activeSlotId) {
          saveToSlot(
            activeSlotId,
            {
              player: activePlayer,
              journeyState: state,
              journeyPhase: phase,
              latestSeasonResult: latestSeasonResult,
            },
            {
              playerJson,
              journeyStateJson: stateJson,
              latestSeasonResultJson: latestResultJson,
            },
          );
        }
      } catch (err) {
        console.error("Failed to flush career save", err);
      }
    };

    latestFlushRef.current = flushSave;
    let idleHandle: number | null = null;
    const win = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const timer = window.setTimeout(() => {
      if (win.requestIdleCallback) {
        idleHandle = win.requestIdleCallback(() => flushSave(), { timeout: 1200 });
      } else {
        flushSave();
      }
    }, 1100);

    window.addEventListener("beforeunload", flushSave);

    return () => {
      window.clearTimeout(timer);
      if (idleHandle !== null && win.cancelIdleCallback) {
        win.cancelIdleCallback(idleHandle);
      }
      window.removeEventListener("beforeunload", flushSave);
    };
  }, [
    activePlayer,
    state,
    phase,
    latestSeasonResult,
    prepPointsLeft,
    completedActions,
    player.name,
    isRestored,
  ]);

  // Flush any pending unsaved changes when leaving Career Journey
  useEffect(() => {
    return () => {
      latestFlushRef.current?.();
    };
  }, []);

  // Memoized career aggregates so hub renders & scroll events don't recompute season reductions
  const careerAggregates = React.useMemo(() => {
    const pastStats = activePlayer.careerStats || player.careerStats || {
      totalMatches: 0,
      totalGoals: 0,
      totalAssists: 0,
      averageRating: 0,
      ballonDors: 0,
      championsLeagues: 0,
      leagueTitles: 0,
      worldCups: 0,
      goldenBoots: 0,
      europeanGoldenShoes: 0,
      legendarySeasons: 0,
      continentalCups: 0,
    };
    const validSeasons = state.careerSeasons || [];

    const totalGoals =
      validSeasons.reduce((sum, s) => sum + (s.goals || 0), 0) +
        (pastStats.totalGoals || 0) || 0;
    const totalAssists =
      validSeasons.reduce((sum, s) => sum + (s.assists || 0), 0) +
        (pastStats.totalAssists || 0) || 0;
    const totalMatches =
      validSeasons.reduce(
        (sum, s) => sum + (s.matches || s.appearances || 0),
        0,
      ) + (pastStats.totalMatches || 0) || 0;

    const simAvgRating =
      validSeasons.length > 0
        ? validSeasons.reduce((sum, s) => sum + (s.averageRating || 0), 0) /
          validSeasons.length
        : 0;

    const rawPastRating = pastStats.averageRating || 7.0;
    const rawPastMatches = pastStats.totalMatches || 0;
    const simMatchesNum =
      validSeasons.reduce((sum, s) => sum + (s.matches || 0), 0) ||
      validSeasons.length * 40;

    const avgRating =
      totalMatches > 0
        ? parseFloat(
            (
              (rawPastRating * rawPastMatches + simAvgRating * simMatchesNum) /
                (rawPastMatches + simMatchesNum) ||
              simAvgRating ||
              7.0
            ).toFixed(2),
          )
        : 7.0;

    const ballonDors =
      (pastStats.ballonDors || 0) +
      validSeasons.filter((s) => s.individualAwards?.includes("Ballon d'Or"))
        .length;
    const ucls =
      (pastStats.championsLeagues || 0) +
      validSeasons.filter((s) => s.trophies?.includes("Champions League")).length;
    const leagues =
      (pastStats.leagueTitles || 0) +
      validSeasons.filter((s) =>
        s.trophies?.some((t) => t.toLowerCase().includes("title")),
      ).length;
    const worldCups =
      (pastStats.worldCups || 0) +
      validSeasons.filter((s) => s.trophies?.includes("World Cup")).length;
    const goldenBoots =
      (pastStats.goldenBoots || 0) +
      validSeasons.filter((s) =>
        s.individualAwards?.some(
          (a) =>
            a === "Golden Boot" ||
            (a.includes("Golden Boot") &&
              !a.includes("World Cup") &&
              !a.includes("Champions League") &&
              !a.includes("Euro") &&
              !a.includes("Copa")),
        ),
      ).length;
    const europeanGoldenShoes =
      (pastStats.europeanGoldenShoes || 0) +
      validSeasons.filter((s) =>
        s.individualAwards?.includes("European Golden Shoe"),
      ).length;
    const legendarySeasons =
      (pastStats.legendarySeasons || 0) +
      validSeasons.filter(
        (s) =>
          s.averageRating >= 9.6 ||
          s.goals >= 60 ||
          s.individualAwards?.includes("Ballon d'Or"),
      ).length;
    const continentalCups =
      (pastStats.continentalCups || 0) +
      validSeasons.filter((s) =>
        s.trophies?.some(
          (t) =>
            t.includes("Copa América") ||
            t.includes("African Cup of Nations") ||
            t.includes("European Championship") ||
            (t.includes("Continental Cup") || t.includes("Euros") || t.includes("Copa América") || t.includes("AFCON") || t.includes("Gold Cup") || t.includes("Asian Cup")) ||
            t.includes("Copa America") ||
            t.includes("Euros") ||
            t.includes("AFCON") ||
            t.includes("Asian Cup"),
        ),
      ).length;

    const recordsBroken: string[] = Array.from(new Set([
      ...(activePlayer.recordsBroken || []),
      ...(totalGoals > 820 ? ["All-Time Goalscorer"] : []),
      ...(totalAssists > 380 ? ["All-Time Playmaker"] : []),
      ...(ucls >= 6 ? ["Most Champions Leagues"] : []),
      ...(ballonDors >= 8 ? ["Most Ballon d'Ors"] : []),
      ...(worldCups >= 3 ? ["Most World Cups"] : [])
    ]));

    const isGoatTier =
      ballonDors >= 3 ||
      (totalMatches >= 500 && totalGoals + totalAssists >= 400) ||
      (worldCups >= 2 && ballonDors >= 1) ||
      recordsBroken.length >= 2;
    const isEliteTier =
      !isGoatTier &&
      (totalMatches >= 300 ||
        ballonDors > 0 ||
        ucls > 1 ||
        totalGoals >= 150 ||
        totalAssists >= 100);
    const isJourneymanTier = !isGoatTier && !isEliteTier && totalMatches >= 100;
    const isShortTier = !isGoatTier && !isEliteTier && !isJourneymanTier;

    return {
      pastStats,
      validSeasons,
      totalGoals,
      totalAssists,
      totalMatches,
      avgRating,
      ballonDors,
      ucls,
      leagues,
      worldCups,
      goldenBoots,
      europeanGoldenShoes,
      legendarySeasons,
      continentalCups,
      recordsBroken,
      isGoatTier,
      isEliteTier,
      isJourneymanTier,
      isShortTier,
    };
  }, [activePlayer.careerStats, player.careerStats, state.careerSeasons, activePlayer.recordsBroken]);

  const {
    pastStats,
    validSeasons,
    totalGoals,
    totalAssists,
    totalMatches,
    avgRating,
    ballonDors,
    ucls,
    leagues,
    worldCups,
    goldenBoots,
    europeanGoldenShoes,
    legendarySeasons,
    continentalCups,
    recordsBroken,
    isGoatTier,
    isEliteTier,
    isJourneymanTier,
    isShortTier,
  } = careerAggregates;

  let standingOvationP1 = "";
  let standingOvationP2 = "";
  let standingOvationQuote = "";

  if (isGoatTier) {
    standingOvationP1 =
      "Minute 89. Your number boards light up in red. You look up as a hushed silence sweeps through the crowded stadium, only to be instantly broken by an absolute thunderclap of roaring applause that echoes across the city.";
    standingOvationP2 =
      "Every single soul in the stadium rises—some in tears, others bowing in reverence. Teammates form a guard of honor, opponents applaud in awe, and the entire sport stops to salute the retirement of a true immortal. Tears swell in your eyes as you raise your hands to wave goodbye one last time.";
    standingOvationQuote = `"After ${totalMatches} legendary matches, your golden boots find their rest. An undisputed king of football exits the arena, but an immortal legacy remains."`;
  } else if (isEliteTier) {
    standingOvationP1 =
      "Minute 89. Your number boards light up in red. A standing ovation erupts around the stadium, shaking the concrete beneath. Waves of banners bear your name, and the roar from the ultras is absolutely deafening.";
    standingOvationP2 =
      "You have been the talisman, the leader of the line, and the author of unforgettable moments of magic. Opponents queue up to shake your hand, acknowledging you as one of the finest of your age, while teammates rush over to embrace you.";
    standingOvationQuote = `"After ${totalMatches} majestic matches, your long boots find their rest. A hero exits the stadium, leaving major honors and an indelible mark on the game."`;
  } else if (isJourneymanTier) {
    standingOvationP1 =
      "Minute 89. Your number boards light up in red. You walk off to a warm, heartfelt ovation from the stands. The fans chant your name, recognizing years of honest sweat, loyalty, and solid shifts.";
    standingOvationP2 =
      "You weren't always in the flashing headlines of the global press, but your managers knew they could count on you. Opposing players exchange genuine nods of respect as you cross the white line for the last time.";
    standingOvationQuote = `"After ${totalMatches} hard-fought matches, your journey reaches its conclusion. A true professional leaves the arena with their head held high."`;
  } else {
    // isShortTier
    standingOvationP1 =
      "Minute 89. Your number boards light up in red. You walk off the pitch of a partially filled stadium to a polite, appreciative ripple of applause from the faithful few who followed your brief journey.";
    standingOvationP2 =
      "Though your time at the top level was fleeting and your matches numbered, you shared moments on the pitch that few can ever claim. Teammates offer warm handshakes on the touchline as you head down the tunnel.";
    standingOvationQuote = `"After ${totalMatches} brief matches, you hang up your boots. It wasn't a glittering dynasty, but you laced them up and played on the grandest stages."`;
  }

  // Also customize the press conference dialogue based on the tiers!
  let reporterQuestion = "";
  let finalAnswer = "";

  if (isShortTier) {
    reporterQuestion = `"You are hanging up your boots after a brief sequence of professional appearances. As you look back on your short time under the big lights, how do you reflect on your journey?"`;
    finalAnswer = `"I am extremely grateful for the chance to play at the highest level. Even if my career was short, living the dream of walking onto these pitches is something nobody can ever take away from me. I gave it my all."`;
  } else if (isJourneymanTier) {
    reporterQuestion = `"You are hanging up your boots after a solid, highly respectable career of professional football. As you look back, what are you most proud of?"`;
    finalAnswer = `"I am proud of the consistency, the hard work, and always giving 100% for the badge. I might not have swept all individual trophies, but being a teammate who was always there for the squad is my greatest peace."`;
  } else {
    // Elite / GOAT
    reporterQuestion = `"You are hanging up your boots after an absolutely majestic era of football dominance. If you look back across your long cabinet, what are the accomplishments you are most proud of?"`;
    finalAnswer = `"I am extremely proud of the records we broke, the trophies we brought home to our loving fans, and the relationships built with my team members. Each goal, assist, and tackle carried our determination to do things the right way. I leave with absolute peace in my soul."`;
  }

  // Dynamic Simulation Ticker states
  const [simProgress, setSimProgress] = useState<number>(0);
  const [simPeriod, setSimPeriod] = useState<string>("August Pre-Season");
  const [simTickerLines, setSimTickerLines] = useState<string[]>([]);
  const [simIntermediateStats, setSimIntermediateStats] = useState<{
    goals: number;
    assists: number;
    matches: number;
    starts: number;
    rating: number;
    cleanSheets: number;
    saves: number;
    tackles: number;
    interceptions: number;
    keyPasses: number;
  }>({
    goals: 0,
    assists: 0,
    matches: 0,
    starts: 0,
    rating: 6.0,
    cleanSheets: 0,
    saves: 0,
    tackles: 0,
    interceptions: 0,
    keyPasses: 0,
  });
  const [simLastStepDelta, setSimLastStepDelta] = useState<SimStepDelta | null>(null);
  const [simCurrentStep, setSimCurrentStep] = useState<number>(0);
  const [simTimeline, setSimTimeline] = useState<LeagueTimelineStep[]>([]);
  const [simPendingState, setSimPendingState] = useState<JourneyState | null>(null);
  const [simPendingSeason, setSimPendingSeason] = useState<any>(null);
  const [selectedStageDecisions, setSelectedStageDecisions] = useState<Record<number, string>>(() =>
    getDefaultStageDecisions(player.position)
  );
  const selectedStageDecisionsRef = useRef<Record<number, string>>(selectedStageDecisions);
  const simIsFirstHalfRef = useRef<boolean>(true);
  const simFirstHalfBaselineRef = useRef<any>(null);
  const lastDecisionResetYearRef = useRef<number>(state.year);

  useEffect(() => {
    setSelectedStageDecisions((prev) => {
      const normalized = normalizeStageDecisionsForPosition(prev, activePlayer.position);
      selectedStageDecisionsRef.current = normalized;
      return normalized;
    });
  }, [activePlayer.position]);

  useEffect(() => {
    if (lastDecisionResetYearRef.current !== state.year) {
      lastDecisionResetYearRef.current = state.year;
      const fresh = getDefaultStageDecisions(activePlayer.position);
      selectedStageDecisionsRef.current = fresh;
      setSelectedStageDecisions(fresh);
    }
  }, [state.year, activePlayer.position]);

  const computeStepIntermediateStats = (
    stepIndex: number,
    timelineLength: number,
    rawSeason: any,
    rawState: JourneyState,
    decisions: Record<number, string>,
    isFirstHalfWindow: boolean,
    firstHalfBase: any
  ) => {
    const stepRatio = timelineLength > 1 ? Math.min(1, Math.max(0, stepIndex / (timelineLength - 1))) : 1;
    const { season: previewSeason } = applyStageTacticsToSeason(
      rawSeason,
      rawState,
      decisions,
      activePlayer.position,
      isFirstHalfWindow ? "first" : "second",
      firstHalfBase
    );

    const baseMatches = firstHalfBase ? (firstHalfBase.matches || 0) : 0;
    const baseStarts = firstHalfBase ? (firstHalfBase.starts ?? firstHalfBase.matches ?? 0) : 0;
    const baseGoals = firstHalfBase ? (firstHalfBase.goals || 0) : 0;
    const baseAssists = firstHalfBase ? (firstHalfBase.assists || 0) : 0;
    const baseRating = firstHalfBase ? (firstHalfBase.averageRating || 6.8) : 6.0;
    const baseCleanSheets = firstHalfBase ? (firstHalfBase.cleanSheets || 0) : 0;
    const baseSaves = firstHalfBase ? (firstHalfBase.saves || 0) : 0;
    const baseTackles = firstHalfBase ? (firstHalfBase.tackles || 0) : 0;
    const baseInterceptions = firstHalfBase ? (firstHalfBase.interceptions || 0) : 0;
    const baseKeyPasses = firstHalfBase ? (firstHalfBase.keyPasses || 0) : 0;

    return {
      matches: Math.round(baseMatches + ((previewSeason.matches || 0) - baseMatches) * stepRatio),
      starts: Math.round(baseStarts + ((previewSeason.starts ?? previewSeason.matches ?? 0) - baseStarts) * stepRatio),
      goals: Math.round(baseGoals + ((previewSeason.goals || 0) - baseGoals) * stepRatio),
      assists: Math.round(baseAssists + ((previewSeason.assists || 0) - baseAssists) * stepRatio),
      cleanSheets: Math.round(baseCleanSheets + ((previewSeason.cleanSheets || 0) - baseCleanSheets) * stepRatio),
      saves: Math.round(baseSaves + ((previewSeason.saves || 0) - baseSaves) * stepRatio),
      tackles: Math.round(baseTackles + ((previewSeason.tackles || 0) - baseTackles) * stepRatio),
      interceptions: Math.round(baseInterceptions + ((previewSeason.interceptions || 0) - baseInterceptions) * stepRatio),
      keyPasses: Math.round(baseKeyPasses + ((previewSeason.keyPasses || 0) - baseKeyPasses) * stepRatio),
      rating: Number(
        (
          baseRating +
          ((previewSeason.averageRating || 6.8) - baseRating) * stepRatio
        ).toFixed(2)
      ),
    };
  };

  const handleSelectStageDecision = (stageNum: number, option: StageDecisionOption) => {
    if (phase === "SIMULATION") {
      const activeStageNum = simTimeline[simCurrentStep]?.stageNumber || 1;
      if (stageNum < activeStageNum) return;
      if (simIsFirstHalfRef.current && stageNum > 2) return;
    }
    const next = { ...selectedStageDecisionsRef.current, [stageNum]: option.id };
    selectedStageDecisionsRef.current = next;
    setSelectedStageDecisions(next);
  };

  const applySeasonResults = (
    season: any,
    postSimState: JourneyState,
    isFirstHalf: boolean,
    isInstant: boolean = false
  ) => {
    if (!isFirstHalf) {
      const stageTable = simStageDataRef.current?.leagueTable;
      if (stageTable && stageTable.length > 0) {
        season.leagueTableSnapshot = stageTable;
        if (Array.isArray(postSimState.careerSeasons) && postSimState.careerSeasons.length > 0) {
          const lastIdx = postSimState.careerSeasons.length - 1;
          if (postSimState.careerSeasons[lastIdx]?.year === season.year) {
            postSimState.careerSeasons[lastIdx] = {
              ...postSimState.careerSeasons[lastIdx],
              leagueTableSnapshot: stageTable,
            };
          }
        }
      }
      const evo = finalizeSeasonDivisionAndWorldEvolution(
        season.league || postSimState.club?.league || state.club?.league || "Premier League",
        postSimState.club,
        season,
        stageTable
      );
      postSimState.divisionOverrides = evo.divisionOverrides;
      postSimState.evolvedWorldYear = evo.evolvedWorldYear;
      postSimState.activeFirstHalfSnapshot = null;
    }

    // Sound effect based on simulation trophy performance
    const wonSilverware = season.trophies && season.trophies.length > 0;
    const wonIndividualAccolade = season.individualAwards && season.individualAwards.length > 0;

    if (wonSilverware) {
      playSound("trophy");
    } else if (wonIndividualAccolade) {
      playSound("award");
    } else {
      playSound("completed");
    }

    // Sync attribute updates and progression computed authoritatively by JourneyEngine
    setActivePlayer((prev) => {
      const updated = { ...prev };
      const attrs = season.attributes ? { ...season.attributes } : { ...updated.attributes };
      const ageVal = postSimState.age || state.age;

      const prevOvr =
        updated.ovr ||
        calculateOvr(updated.attributes, updated.position || "ST");
      const potValue = postSimState.dynamicPotential || getPotentialValue(updated);
      const potTier = postSimState.potentialTier || updated.potentialTier || getPotentialTier(potValue);

      if (
        !updated.nickname &&
        postSimState.reputation > 75 &&
        season.averageRating > 7.5 &&
        Math.random() < 0.2
      ) {
        const nicknames = [
          "El Fenomeno", "The Magician", "The Wall", "Golden Boy", "The Architect",
          "El Matador", "The Engine", "El Rey", "The Sniper", "Maestro", "El Jefe", "El Pibe",
        ];
        updated.nickname = nicknames[Math.floor(Math.random() * nicknames.length)];
      }

      const newOvr = season.ovr || calculateOvr(attrs, updated.position || "ST");
      const ovrChange = season.ovrChange !== undefined ? season.ovrChange : (newOvr - prevOvr);
      const devMilestone = season.devMilestone || getDevelopmentMilestone(
        ageVal,
        ovrChange,
        newOvr,
        potValue,
        updated.secretCareerType
      );

      updated.traits = updated.traits || [];
      const unlockTrait = (traitName: string, condition: boolean) => {
        if (condition && !updated.traits!.includes(traitName)) {
          updated.traits!.push(traitName);
          postSimState.historyEvents = postSimState.historyEvents || [];
          postSimState.historyEvents.push(`Unlocked Player Trait: ${traitName}`);
        }
      };

      if (!isFirstHalf) {
        unlockTrait("Finesse Shot", attrs.finishing >= 85 && attrs.curve >= 85);
        unlockTrait("Leadership", attrs.composure >= 85 && postSimState.teammatesRel >= 85);
        unlockTrait("Dives Into Tackles", attrs.tackling >= 85 && attrs.aggression >= 85);
        unlockTrait("Speedster", attrs.pace >= 90 && attrs.acceleration >= 90);
        unlockTrait("Playmaker", attrs.passing >= 85 && attrs.vision >= 85);
        unlockTrait("Injury Prone", (updated.hiddenAttributes?.injuryRisk ?? 50) >= 80);
        unlockTrait("Technical Dribbler", attrs.dribbling >= 85 && attrs.agility >= 85);
        unlockTrait("Power Header", attrs.jumping >= 85 && attrs.heading >= 85);
      }

      updated.attributes = attrs;
      updated.ovr = newOvr;
      updated.potentialTier = potTier;
      if (updated.hiddenAttributes && postSimState.dynamicPotential) {
        updated.hiddenAttributes = {
          ...updated.hiddenAttributes,
          dynamicPotential: postSimState.dynamicPotential,
        };
      }

      season.ovr = newOvr;
      season.ovrChange = ovrChange;
      season.devMilestone = devMilestone;

      postSimState.ovr = newOvr;
      postSimState.potentialTier = potTier;

      const updatedSeasons = [...(postSimState.careerSeasons || [])];
      updated.careerSeasons = updatedSeasons;

      const wasTransferred =
        completedActions.includes("transfer_request") ||
        season.isTransfer ||
        false;
      const newCommentary = generateSeasonCommentary(
        updated,
        season,
        updatedSeasons,
        wasTransferred,
      );
      updated.legacyCommentary = [
        ...(updated.legacyCommentary || []),
        ...newCommentary,
      ];

      const goatStats = getLiveGoatRank(updated, updatedSeasons);
      updated.goatScore = goatStats.score;

      if (goatStats.rankChange > 0 && goatStats.previousRank > goatStats.rank) {
        const msg = `📈 LEGACY ALERT: Rose ${goatStats.rankChange} spots in GOAT rankings to #${goatStats.rank}! (${goatStats.nearestLegendBelow ? goatStats.nearestLegendBelow.name : "Legend"} passed)`;
        showToast(msg, "success");
      }

      updated.signatureMoments = detectSignatureMoments(updated, updatedSeasons);

      // Preserve verified pre-scenario baseline stats for Time Traveler & What-If legends
      const base = updated.preCareerBaseline || {};
      let totalMatches = base.totalMatches || 0;
      let totalGoals = base.totalGoals || 0;
      let totalAssists = base.totalAssists || 0;
      let totalSaves = base.totalSaves || 0;
      let totalMotms = base.totalMotms || 0;
      let totalCleanSheets = base.totalCleanSheets || 0;
      let nationalMatches = base.nationalMatches || 0;
      let nationalGoals = base.nationalGoals || 0;
      let nationalAssists = base.nationalAssists || 0;
      let ballonDors = base.ballonDors || 0;
      let goldenBoots = base.goldenBoots || 0;
      let europeanGoldenShoes = base.europeanGoldenShoes || 0;
      let championsLeagues = base.championsLeagues || 0;
      let leagueTitles = base.leagueTitles || 0;
      let worldCups = base.worldCups || 0;
      let continentalCups = base.continentalCups || 0;

      let simMatches = 0;

      for (const s of updatedSeasons) {
        totalMatches += s.matches || 0;
        simMatches += s.matches || 0;
        totalGoals += s.goals || 0;
        totalAssists += s.assists || 0;
        totalSaves += s.saves || 0;
        totalMotms += s.motms || 0;
        totalCleanSheets += s.cleanSheets || 0;
        nationalMatches += s.nationalMatches || 0;
        nationalGoals += s.nationalGoals || 0;
        nationalAssists += s.nationalAssists || 0;

        const awards = s.individualAwards || [];
        if (awards.includes("Ballon d'Or")) ballonDors++;
        if (
          awards.some(
            (a: string) =>
              a === "Golden Boot" ||
              (a.includes("Golden Boot") &&
                !a.includes("World Cup") &&
                !a.includes("Champions League") &&
                !a.includes("Euro") &&
                !a.includes("Copa")),
          )
        )
          goldenBoots++;
        if (awards.includes("European Golden Shoe")) europeanGoldenShoes++;

        const trophiesList = s.trophies || [];
        if (
          trophiesList.some((t: string) => {
            const tl = t.toLowerCase();
            return tl.includes("champions league") || tl.includes("european cup") || tl.includes("ucl");
          })
        )
          championsLeagues++;
        if (
          trophiesList.some((t: string) => {
            const tl = t.toLowerCase();
            if (
              tl.includes("world cup") ||
              tl.includes("champions league") ||
              tl.includes("european cup") ||
              tl.includes("super cup") ||
              tl.includes("community shield") ||
              tl.includes("copa") ||
              tl.includes("euro")
            ) {
              return false;
            }
            return (
              t.includes("Premier League") ||
              t.includes("La Liga") ||
              t.includes("Bundesliga") ||
              t.includes("Serie A") ||
              t.includes("Ligue 1") ||
              t.includes("Eredivisie") ||
              t.includes("Primeira") ||
              t.includes("MLS Cup") ||
              t.includes("Saudi Pro League") ||
              t.includes("Domestic League") ||
              t.includes("First Division") ||
              t.includes("Brasileirão") ||
              t.includes("Primera División") ||
              t.includes("Süper Lig") ||
              tl.includes("league title")
            );
          })
        )
          leagueTitles++;
        if (trophiesList.some((t: string) => t.toLowerCase().includes("world cup") && !t.toLowerCase().includes("club"))) worldCups++;
        if (trophiesList.some((t: string) =>
          t.includes("Copa América") ||
          t.includes("African Cup of Nations") ||
          t.includes("European Championship") ||
          t.includes("Continental Cup") ||
          t.includes("Euros") ||
          t.includes("AFCON") ||
          t.includes("Gold Cup") ||
          t.includes("Asian Cup")
        )) continentalCups++;
      }

      const avgRatingVal = updatedSeasons.length > 0
        ? updatedSeasons.reduce((acc, s) => acc + (s.averageRating || 6.0) * (s.matches || 1), 0) / Math.max(1, simMatches)
        : (base.averageRating || 6.0);

      const legendarySeasons =
        (base.legendarySeasons || 0) +
        updatedSeasons.filter(
          (s) => (s.goals || 0) >= 45 || (s.averageRating || 0) >= 8.25
        ).length;

      updated.careerStats = {
        totalMatches,
        totalGoals,
        totalAssists,
        totalSaves,
        totalMotms,
        totalCleanSheets,
        nationalMatches,
        nationalGoals,
        nationalAssists,
        ballonDors,
        goldenBoots,
        europeanGoldenShoes,
        championsLeagues,
        leagueTitles,
        worldCups,
        continentalCups,
        legendarySeasons,
        averageRating: Number(avgRatingVal.toFixed(2)),
      };

      updated.legacyMeters = calculateLegacyMeters(
        updated,
        postSimState,
        updatedSeasons,
      );

      updated.socialProfile = updateSocialProfile(updated, season);
      
      if (postSimState.inbox) {
         updated.inbox = postSimState.inbox;
      }

      // Live newly broken record detection on full season completion
      if (!isFirstHalf) {
        try {
          const prevItems = discoverAllFrivolities(prev, state);
          const nextItems = discoverAllFrivolities(updated, postSimState);
          const newlyBroken = detectNewlyBrokenFrivolityRecords(updated, prevItems, nextItems);
          if (newlyBroken.length > 0) {
            updated.recordsBroken = Array.from(
              new Set([...(updated.recordsBroken || []), ...newlyBroken.map((r) => r.title)])
            );
            const recTimer = setTimeout(() => {
              playSound("milestone");
              setRecordAlertQueue((q) => {
                const existingIds = new Set(q.map((x) => x.id));
                const fresh = newlyBroken.filter((n) => !existingIds.has(n.id));
                return [...q, ...fresh];
              });
            }, isInstant ? 250 : 1650);
            pendingTimeoutsRef.current.push(recTimer);
          }
        } catch {
          // Non-fatal record diff guard
        }
      }

      return updated;
    });

    setLatestSeasonResult(season);

    const transitionPhase = () => {
      setIsSimulating(false);
      if (isFirstHalf) {
        const midSeasonState: JourneyState = {
          ...postSimState,
          isMidSeason: true,
        };
        midSeasonState.interestedClubs = generateInterestedTeams(midSeasonState, activePlayer);
        setState(midSeasonState);
        setCurrentScenario(generateRandomScenario(activePlayer, midSeasonState));
        setPhase("SCENARIO_1");
      } else {
        const finishedSeasonState: JourneyState = { ...postSimState, isMidSeason: false };
        setState(finishedSeasonState);
        if (isInstant || finishedSeasonState.isRetired) {
          if (finishedSeasonState.activeTournament) {
            setPhase("INTERNATIONAL_TOURNAMENT");
          } else if (finishedSeasonState.isRetired) {
            setPhase("RETIRED");
          } else {
            setReviewTab("overview");
            setPhase("SEASON_REVIEW");
          }
        } else {
          // Chronologically logical climax: 2nd half fixtures concluded -> play the decisive Key Match -> Post-Match Press -> Season Review
          setCurrentKeyMatch(generateKeyMatch(activePlayer, finishedSeasonState, season));
          setPhase("KEY_MATCH");
        }
      }
    };

    if (isInstant) {
      transitionPhase();
    } else {
      const transTimer = setTimeout(transitionPhase, 120);
      pendingTimeoutsRef.current.push(transTimer);
    }
  };

  const handleSimulateSeason = () => {
    if (phase === "RETIRED" || state.isRetired) {
      showToast("Career ended! Your player is retired.", "info");
      return;
    }

    if ((state.contractYearsLeft || 0) <= 0) {
      showToast("You are a Free Agent! You must sign a contract before simulating.", "warning");
      setShowFreeAgencyHub(true);
      return;
    }

    if (isSimulating) return;

    playSound("click");
    showToast(`⚡ Simulating Season ${state.year}/${state.year + 1}... Processing fixtures & league table!`, "info");

    const isSecondHalf = Boolean(state.isMidSeason);
    const firstHalfBaseline =
      isSecondHalf && state.careerSeasons && state.careerSeasons.length > 0
        ? state.careerSeasons[state.careerSeasons.length - 1]
        : null;
    const { season: rawSeason, newState: rawPostSimState } = simulateJourneySingleSeason(
      activePlayer,
      state,
      isSecondHalf ? 'second' : 'none',
      false,
      { deferWorldEvolution: true }
    );

    const { season, state: postSimState } = applyStageTacticsToSeason(
      rawSeason,
      rawPostSimState,
      selectedStageDecisionsRef.current,
      activePlayer.position,
      isSecondHalf ? "second" : "full",
      firstHalfBaseline
    );

    // Ensure full-season completion resets mid-season flag cleanly and syncs fresh stage breakdown
    postSimState.isMidSeason = false;
    const simClubParts = (season.club || state.club?.name || "").split(/\s*(?:&|\/)\s*/).map((s) => s.trim()).filter(Boolean);
    const simClubName = (simClubParts.length > 1 ? simClubParts[simClubParts.length - 1] : simClubParts[0]) || state.club?.name || "FC";
    const simPlayedClub = {
      ...(state.club || postSimState.club),
      name: simClubName,
      league: season.league || state.club?.league || postSimState.club?.league || "Premier League",
    };
    const simSnap = state.activeFirstHalfSnapshot;
    const simFirstHalfTable =
      isSecondHalf &&
      simSnap &&
      simSnap.year === season.year &&
      getHistoricalLeagueSpec(simSnap.leagueName, season.year).canonicalName ===
        getHistoricalLeagueSpec(simPlayedClub.league, season.year).canonicalName
        ? simSnap.table
        : undefined;
    const freshStageData = generateFullSeasonStageData(simPlayedClub, season.year, season, {
      isFirstHalf: false,
      skipWorldMutation: true,
      firstHalfTable: simFirstHalfTable,
    });
    simStageDataRef.current = freshStageData;
    setActiveSeasonStageData(freshStageData);

    // Apply the full season results and transition directly to the Season Review
    applySeasonResults(season, postSimState, false, true);
    playSound("whistle");
    showToast(`🏆 Season ${season.year} Complete! ${season.goals} Goals, ${season.assists} Assists (${season.matches} Apps).`, "success");
  };

  const triggerJourneySim = (targetState: JourneyState) => {
    if ((targetState.contractYearsLeft || 0) <= 0 && (targetState.careerSeasons?.length || 0) > 0) {
      showToast("Your contract has expired. Renew or sign with a club before kicking off.", "warning");
      setShowFreeAgencyHub(true);
      return;
    }

    const isFirstHalf = !targetState.isMidSeason;
    const firstHalfSeason =
      !isFirstHalf && targetState.careerSeasons && targetState.careerSeasons.length > 0
        ? targetState.careerSeasons[targetState.careerSeasons.length - 1]
        : null;

    simIsFirstHalfRef.current = isFirstHalf;
    simFirstHalfBaselineRef.current = firstHalfSeason;

    // 1. Instantly calculate the half seasonal result in memory (deferring promotion/relegation world evolution until applySeasonResults)
    const { season, newState: postSimState } = simulateJourneySingleSeason(
      activePlayer,
      targetState,
      isFirstHalf ? 'first' : 'second',
      false, // skipTournamentSimulation
      { deferWorldEvolution: true }
    );

    const playedClubParts = (season.club || targetState.club?.name || "").split(/\s*(?:&|\/)\s*/).map((s) => s.trim()).filter(Boolean);
    const playedClubName = (playedClubParts.length > 1 ? playedClubParts[playedClubParts.length - 1] : playedClubParts[0]) || targetState.club?.name || "FC";
    const playedClubForStage = {
      ...(targetState.club || postSimState.club),
      name: playedClubName,
      league: season.league || targetState.club?.league || postSimState.club?.league || "Premier League",
    };

    const prevHalfSnap = targetState.activeFirstHalfSnapshot;
    const matchedFirstHalfTable =
      !isFirstHalf &&
      prevHalfSnap &&
      prevHalfSnap.year === season.year &&
      getHistoricalLeagueSpec(prevHalfSnap.leagueName, season.year).canonicalName ===
        getHistoricalLeagueSpec(playedClubForStage.league, season.year).canonicalName
        ? prevHalfSnap.table
        : undefined;

    // Generate segmented stage data for realistic League, Cup, and Continental simulation
    const stageData = generateFullSeasonStageData(playedClubForStage, season.year, season, {
      isFirstHalf,
      skipWorldMutation: true,
      firstHalfTable: matchedFirstHalfTable,
    });
    simStageDataRef.current = stageData;
    setActiveSeasonStageData(stageData);

    if (isFirstHalf) {
      const halfSnapshotTable = computeScaledLeagueStandings(
        stageData.leagueTable,
        0.5,
        stageData.pointsPerWin ?? 3
      );
      postSimState.activeFirstHalfSnapshot = {
        year: season.year,
        clubName: playedClubForStage.name,
        leagueName: playedClubForStage.league,
        finish: season.leagueFinish || 5,
        table: halfSnapshotTable,
      };
    }

    // If Fast Simulation is enabled in Settings, apply active stage tactics and skip progress bars instantly
    if (getGameStorage().getItem("fast_sim") === "true") {
      const { season: adjustedSeason, state: adjustedState } = applyStageTacticsToSeason(
        season,
        postSimState,
        selectedStageDecisionsRef.current,
        activePlayer.position,
        isFirstHalf ? "first" : "second",
        firstHalfSeason
      );
      applySeasonResults(adjustedSeason, adjustedState, isFirstHalf, false);
      return;
    }

    const scheduleProfile = getLeagueScheduleProfile(playedClubForStage.league || "Premier League", season.year);
    const timeline = scheduleProfile.buildTimeline(
      isFirstHalf,
      season.goals || 0,
      (season.trophies || []).length
    );
    const openingPeriod = isFirstHalf ? scheduleProfile.windowLabels.preSeason : scheduleProfile.windowLabels.midSeason;

    // Enter simulation rendering phase and initialize dynamic states
    setIsSimulating(true);
    setPhase("SIMULATION");
    setSimProgress(0);
    setSimLastStepDelta(null);
    setSimPeriod(openingPeriod);
    setSimTickerLines([
      "[INIT] Booting simulation core...",
      `📍 Club: ${(playedClubForStage.name || "FC").toUpperCase()} | ${scheduleProfile.cycleLabel} | Age: ${targetState.age}`,
      timeline[0]?.line || (isFirstHalf ? "Pre-season tactical playbook active." : "Mid-season tactical adjustments applied."),
    ]);

    if (firstHalfSeason) {
      setSimIntermediateStats({
        goals: firstHalfSeason.goals || 0,
        assists: firstHalfSeason.assists || 0,
        matches: firstHalfSeason.matches || 0,
        starts: firstHalfSeason.starts ?? firstHalfSeason.matches ?? 0,
        rating: firstHalfSeason.averageRating || 6.8,
        cleanSheets: firstHalfSeason.cleanSheets || 0,
        saves: firstHalfSeason.saves || 0,
        tackles: firstHalfSeason.tackles || 0,
        interceptions: firstHalfSeason.interceptions || 0,
        keyPasses: firstHalfSeason.keyPasses || 0,
      });
    } else {
      setSimIntermediateStats({
        goals: 0,
        assists: 0,
        matches: 0,
        starts: 0,
        rating: 6.0,
        cleanSheets: 0,
        saves: 0,
        tackles: 0,
        interceptions: 0,
        keyPasses: 0,
      });
    }

    setSimTimeline(timeline);
    setSimPendingState(postSimState);
    setSimPendingSeason(season);
    setSimCurrentStep(0);
  };

  const advanceSimStep = () => {
    if (!simPendingState || !simPendingSeason || simTimeline.length === 0) return;

    const nextStep = simCurrentStep + 1;
    setSimCurrentStep(nextStep);

    const isFirstHalf = simIsFirstHalfRef.current;
    const firstHalfRecord = simFirstHalfBaselineRef.current;

    if (nextStep < simTimeline.length) {
      const progress = Math.round((nextStep / (simTimeline.length - 1)) * 100);
      const stepData = simTimeline[nextStep];

      setSimProgress(progress);
      setSimPeriod(stepData.name);
      setSimTickerLines((prev) => [
        ...prev,
        `[${stepData.name.toUpperCase()}] ${stepData.line}`,
      ]);

      const rawNext = computeStepIntermediateStats(
        nextStep,
        simTimeline.length,
        simPendingSeason,
        simPendingState,
        selectedStageDecisionsRef.current,
        isFirstHalf,
        firstHalfRecord
      );

      // Keep cumulative match counters non-decreasing across future stage goal toggles
      const nextStats = {
        ...rawNext,
        matches: Math.max(simIntermediateStats.matches, rawNext.matches),
        starts: Math.max(simIntermediateStats.starts, rawNext.starts),
        goals: Math.max(simIntermediateStats.goals, rawNext.goals),
        assists: Math.max(simIntermediateStats.assists, rawNext.assists),
        cleanSheets: Math.max(simIntermediateStats.cleanSheets, rawNext.cleanSheets),
        saves: Math.max(simIntermediateStats.saves, rawNext.saves),
        tackles: Math.max(simIntermediateStats.tackles, rawNext.tackles),
        interceptions: Math.max(simIntermediateStats.interceptions, rawNext.interceptions),
        keyPasses: Math.max(simIntermediateStats.keyPasses, rawNext.keyPasses),
      };

      const stepDelta: SimStepDelta = {
        periodTitle: stepData.name,
        headline: stepData.line,
        stageNumber: stepData.stageNumber,
        matches: nextStats.matches - simIntermediateStats.matches,
        starts: nextStats.starts - simIntermediateStats.starts,
        goals: nextStats.goals - simIntermediateStats.goals,
        assists: nextStats.assists - simIntermediateStats.assists,
        cleanSheets: nextStats.cleanSheets - simIntermediateStats.cleanSheets,
        saves: nextStats.saves - simIntermediateStats.saves,
        tackles: nextStats.tackles - simIntermediateStats.tackles,
        interceptions: nextStats.interceptions - simIntermediateStats.interceptions,
        keyPasses: nextStats.keyPasses - simIntermediateStats.keyPasses,
        ratingDelta: Number((nextStats.rating - simIntermediateStats.rating).toFixed(2)),
      };

      setSimIntermediateStats(nextStats);
      setSimLastStepDelta(stepDelta);

      playSound("tick");
    } else {
      const { season: adjustedSeason, state: adjustedState } = applyStageTacticsToSeason(
        simPendingSeason,
        simPendingState || state,
        selectedStageDecisionsRef.current,
        activePlayer.position,
        isFirstHalf ? "first" : "second",
        firstHalfRecord
      );
      applySeasonResults(adjustedSeason, adjustedState, isFirstHalf, false);
    }
  };

  // RPG Interactive growth workshop states (REMOVED)

  // Memoized end-of-season lineups to ensure stable rendering during review
  const endOfSeasonLineups = React.useMemo(() => {
    if (phase !== "SEASON_REVIEW" || !latestSeasonResult) {
      return { league: [], world: [] };
    }
    const wonTots =
      latestSeasonResult.individualAwards?.includes("Team of the Season") ||
      false;
    const wonWorldXi =
      latestSeasonResult.individualAwards?.includes("World XI") || false;

    const clubNameSafe = state.club?.name || "FC";
    const clubLeagueSafe = state.club?.league || "Premier League";
    const playerNameSafe = activePlayer?.name || "Player";
    const playerPosSafe = activePlayer?.position || "ST";

    const lLineup = generateTOTSLineup(
      playerNameSafe,
      playerPosSafe,
      clubNameSafe,
      state.ovr,
      wonTots,
      clubLeagueSafe,
      false,
    );

    const wLineup = generateTOTSLineup(
      playerNameSafe,
      playerPosSafe,
      clubNameSafe,
      state.ovr,
      wonWorldXi,
      clubLeagueSafe,
      true,
    );

    return { league: lLineup, world: wLineup };
  }, [
    phase,
    latestSeasonResult,
    activePlayer?.name,
    activePlayer?.position,
    state.club?.name,
    state.club?.league,
    state.ovr,
  ]);

  // IMMERSIVE LEGACY, SOCIAL ECONOMY & PREDICTIONS STATES
  const [selectedTrophyType, setSelectedTrophyType] = useState<string | null>(
    null,
  );
  const [userVotes, setUserVotes] = useState<Record<string, number>>({});
  const [showPredictionsModal, setShowPredictionsModal] =
    useState<boolean>(false);

  const [careerToasts, setCareerToasts] = useState<
    { id: number; message: string; type: "success" | "warning" | "info" | "error" }[]
  >([]);
  const toastIdRef = useRef(0);
  const toastTimersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = (id: number) => {
    const existingTimer = toastTimersRef.current.get(id);
    if (existingTimer) {
      window.clearTimeout(existingTimer);
      toastTimersRef.current.delete(id);
    }
    setCareerToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const showToast = (
    rawMessage: string,
    type: "success" | "warning" | "info" | "error" = "info",
  ) => {
    const message = rawMessage
      .replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]+\s*/gu, "")
      .trim();
    if (!message) return;
    const id = toastIdRef.current++;
    setCareerToasts((prev) => {
      const deduped = prev.filter((t) => t.message !== message);
      return [...deduped.slice(-2), { id, message, type }];
    });
    const timer = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      setCareerToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4600);
    toastTimersRef.current.set(id, timer);
  };

  const prevInboxLengthRef = useRef(activePlayer.inbox?.length || 0);

  useEffect(() => {
    const currentLength = activePlayer.inbox?.length || 0;
    if (currentLength > prevInboxLengthRef.current) {
      const diff = currentLength - prevInboxLengthRef.current;
      playSound("click");
      showToast(
        `${diff} new message${diff > 1 ? 's' : ''} in your inbox!`,
        "info"
      );
    }
    prevInboxLengthRef.current = currentLength;
  }, [activePlayer.inbox?.length]);

  // Generates first team debut scenario
  const getDebutScenario = (currentState: JourneyState): JourneyScenario => {
    // Generate 3 random lower tier academy starting options
    const getRandomInt = (min: number, max: number) =>
      Math.floor(Math.random() * (max - min + 1)) + min;

    const availableClubs = [...CLUBS].filter((c: any) => c.tier >= 3 && isClubActiveInYear(c.name, currentState.year));
    const offers: any[] = [];
    while (offers.length < 3 && availableClubs.length > 0) {
      const idx = getRandomInt(0, availableClubs.length - 1);
      const c = availableClubs[idx];
      if (!offers.find((o) => o.id === c.id)) offers.push(c);
      else availableClubs.splice(idx, 1);
    }

    // Add current club if we don't have enough, or just push it
    if (offers.length === 0) offers.push(currentState.club);

    return {
      id: "career_debut_choice",
      title: "Academy Graduation - Your First Choice",
      description: `You are ${currentState.age} years old and have just graduated from the youth academy. Your agent has laid out several professional contracts on the table. Where will you begin your professional journey?`,
      imageType: "transfer",
      choices: offers.map((offerClub: any) => {
        const mgr = sample(MANAGERS || [currentState.manager]);
        return {
          text: `Negotiate with ${offerClub.name} (${offerClub.league})`,
          effectText: `Enter contract talks to join ${offerClub.name} under manager ${mgr.name}.`,
          onChoose: (s: JourneyState) => ({
            ...s,
            pendingNegotiation: {
              club: offerClub,
              manager: mgr,
              fee: 0,
              wage: 5, // starting wage 5k/week
              situationContext: `Academy graduation standard contract.`,
            },
          }),
        };
      }),
    };
  };

  useEffect(() => {
    // Enter initial scene immediately once state is restored
    if (phase === "INIT" && isRestored) {
      setPhase("INTRO");
    }
  }, [phase, isRestored]);

  // Auto-resume simulation if we reloaded during the SIMULATION phase
  useEffect(() => {
    if (isRestored && phase === "SIMULATION" && !isSimulating) {
      triggerJourneySim(state);
    }
  }, [phase, isSimulating, isRestored]);

  const runAutoTrainingIfEnabled = (baseState: JourneyState): JourneyState => {
    const cfg = getTrainingAutomationConfig(baseState);
    if (cfg.mode !== "auto" || prepPointsLeft <= 0) {
      return baseState;
    }
    const res = executeAutoTrainingSession(activePlayer, baseState, prepPointsLeft, cfg);
    if (res.apSpent > 0) {
      setActivePlayer(res.updatedPlayer);
      setState(res.updatedState);
      setPrepPointsLeft(0);
      const highlight = res.unlockedPlaystyles.length > 0
        ? `Unlocked ${res.unlockedPlaystyles[0]}`
        : res.ovrDelta > 0
          ? `+${res.ovrDelta} OVR`
          : res.summaryLines[res.summaryLines.length - 1] || "Session complete";
      showToast(`Auto-Training applied (${res.apSpent} AP): ${highlight}`, "success");
      return res.updatedState;
    }
    return baseState;
  };

  const advanceToNext = (overrideState?: JourneyState) => {
    const isValidJourneyState = (candidate: unknown): candidate is JourneyState =>
      Boolean(
        candidate &&
          typeof candidate === "object" &&
          "club" in candidate &&
          Array.isArray((candidate as JourneyState).careerSeasons) &&
          !("nativeEvent" in candidate) &&
          !("view" in candidate) &&
          !("currentTarget" in candidate),
      );
    const s = isValidJourneyState(overrideState) ? overrideState : state;

    if (phase === "TRANSFER" || phase === "CONTRACT_SIGNING") {
      setLatestSeasonResult(null);
      if (s.isMidSeason) {
        setPhase("MID_SEASON_HUB");
        setPrepPointsLeft(MID_SEASON_AP_BUDGET);
        setActivePlayer((prev) => {
          if (prev.lifestyle?.enabled) {
            return { ...prev, lifestyle: { ...prev.lifestyle, points: 8 } };
          }
          return prev;
        });
        setCompletedActions([]);
        setHubTab("agent");
      } else {
        setPhase("SEASON_INTRO");
        setPrepPointsLeft(PRE_SEASON_AP_BUDGET);
        setCompletedActions([]);
        if (isTournamentYear(s.year, activePlayer.nation)) {
          setHubTab("international");
        } else {
          setHubTab("training");
        }
        setActivePlayer((prev) => {
          if (prev.lifestyle?.enabled) {
            return { ...prev, lifestyle: { ...prev.lifestyle, points: 8 } };
          }
          return prev;
        });
      }
    } else if (phase === "MID_SEASON_HUB") {
      runAutoTrainingIfEnabled(s);
      setPhase("JANUARY_WINDOW");
    } else if (phase === "JANUARY_WINDOW") {
      setPhase("SCENARIO_2");
    } else if (phase === "PRE_SEASON_HUB") {
      const trainedState = runAutoTrainingIfEnabled(s);
      triggerJourneySim(trainedState);
    } else if (phase === "SCENARIO_1") {
      if (paceMode === "streamlined") {
        setPhase("MID_SEASON_HUB");
        setPrepPointsLeft(MID_SEASON_AP_BUDGET);
        setCompletedActions([]);
        setHubTab("agent");
      } else {
        setPhase("SCENARIO_1_B");
        setCurrentScenario(generateRandomScenario(activePlayer, s));
      }
    } else if (phase === "SCENARIO_1_B") {
      setPhase("MID_SEASON_HUB");
      setPrepPointsLeft(MID_SEASON_AP_BUDGET);
      setCompletedActions([]);
      setHubTab("agent");
    } else if (phase === "SCENARIO_2") {
      if (paceMode === "streamlined") {
        // Chronologically logical: finish winter/spring off-pitch story -> simulate 2nd half -> Key Match climax
        triggerJourneySim(s);
      } else {
        setPhase("SCENARIO_2_B");
        setCurrentScenario(generateRandomScenario(activePlayer, s));
      }
    } else if (phase === "SCENARIO_2_B") {
      triggerJourneySim(s);
    } else if (phase === "KEY_MATCH" || phase === "KEY_MATCH_2") {
      setCurrentScenario(generatePressConferenceScenario(activePlayer, s));
      setPhase("POST_MATCH_PRESS");
    } else if (phase === "POST_MATCH_PRESS" || phase === "POST_MATCH_PRESS_2") {
      if (s.activeTournament) {
        setPhase("INTERNATIONAL_TOURNAMENT");
      } else if (s.isRetired) {
        setPhase("RETIRED");
      } else {
        setReviewTab("overview");
        setPhase("SEASON_REVIEW");
      }
    } else if (phase === "SEASON_REVIEW") {
      // Reset prep for new season in a single atomic state update
      const offSeasonRecovery =
        35 + (activePlayer.attributes.stamina / 100) * 15;
      const nextState: JourneyState = {
        ...s,
        isMidSeason: false,
        fitness: Math.min(100, (s.fitness || 70) + offSeasonRecovery),
        interestedClubs: generateInterestedTeams({ ...s, isMidSeason: false }, activePlayer),
      };
      setState(nextState);

      // In Full Story Pace, 15% chance of an off-season fan interaction before summer vacation
      if (paceMode === "full" && Math.random() < 0.15) {
        setCurrentFanEvent(generateFanInteraction(nextState));
        setPhase("FAN_INTERACTION");
      } else {
        setPhase("SUMMER_VACATION");
      }
    } else if (phase === "FAN_INTERACTION") {
      setPhase("SUMMER_VACATION");
    } else if (phase === "SUMMER_VACATION") {
      setPhase("TRANSFER");
    }
  };

  const pendingSponsorCount = React.useMemo(() => {
    const rep = state.reputation || 0;
    const aura = state.aura || 10;
    const ovr = state.ovr || calculateOvr(activePlayer.attributes, activePlayer.position) || 60;
    const cloutScore = Math.round(rep * 0.4 + aura * 0.3 + ovr * 0.3);
    let count = 0;
    const baseSeed = state.year + (state.isMidSeason ? 0.5 : 0);
    const rng = (offset: number) => { const x = Math.sin(baseSeed + offset) * 10000; return x - Math.floor(x); };
    if (cloutScore >= 15 && rng(1) > 0.2 && !completedActions.includes(`sponsor_local_${state.year}_${state.isMidSeason}`)) count++;
    if (cloutScore >= 40 && rng(2) > 0.35 && !completedActions.includes(`sponsor_national_${state.year}_${state.isMidSeason}`)) count++;
    if (cloutScore >= 65 && rng(3) > 0.3 && !completedActions.includes(`sponsor_global_${state.year}_${state.isMidSeason}`)) count++;
    if ((state.wonBallonDor || cloutScore >= 85) && rng(4) > 0.4 && !completedActions.includes(`sponsor_elite_${state.year}_${state.isMidSeason}`)) count++;
    return count;
  }, [state.reputation, state.aura, state.ovr, state.year, state.isMidSeason, state.wonBallonDor, activePlayer.attributes, activePlayer.position, completedActions]);

  const pendingInterviewCount = React.useMemo(() => {
    const rep = state.reputation || 0;
    const aura = state.aura || 10;
    const ovr = state.ovr || calculateOvr(activePlayer.attributes, activePlayer.position) || 60;
    const cloutScore = Math.round(rep * 0.4 + aura * 0.3 + ovr * 0.3);
    let count = 0;
    const baseSeed = state.year + (state.isMidSeason ? 0.7 : 0.2);
    const rng = (offset: number) => { const x = Math.sin(baseSeed + offset) * 10000; return x - Math.floor(x); };
    if (cloutScore >= 10 && rng(1) > 0.1 && !completedActions.includes(`interview_podcast_${state.year}_${state.isMidSeason}`)) count++;
    if (cloutScore >= 35 && rng(2) > 0.25 && !completedActions.includes(`interview_magazine_${state.year}_${state.isMidSeason}`)) count++;
    if (cloutScore >= 60 && rng(3) > 0.35 && !completedActions.includes(`interview_tv_${state.year}_${state.isMidSeason}`)) count++;
    if ((state.wonBallonDor || cloutScore >= 80) && rng(4) > 0.4 && !completedActions.includes(`interview_documentary_${state.year}_${state.isMidSeason}`)) count++;
    return count;
  }, [state.reputation, state.aura, state.ovr, state.year, state.isMidSeason, state.wonBallonDor, activePlayer.attributes, activePlayer.position, completedActions]);

  const getPendingSponsorCount = () => pendingSponsorCount;
  const getPendingInterviewCount = () => pendingInterviewCount;

  const handleScenarioChoice = (choiceIndex: number, isAutoplay = false) => {
    if (!currentScenario) return;
    const choice = currentScenario.choices[choiceIndex];
    const newState = choice.onChoose(state);

    const outcomeStory = newState.latestScenarioOutcome || choice.effectText || "Decision recorded with immediate impact on your career status.";
    const currency = getCurrency();
    const impacts = computeDecisionImpacts(state, newState, choice.effectText, currency);
    const snapshotStats = buildDecisionSnapshot(newState, currency);

    if (newState.latestScenarioOutcome) {
      delete newState.latestScenarioOutcome;
    }

    const agentComment = choice.agentCounsel || `${activeAgentName}: "Good judgment. We'll leverage this outcome to build momentum with management."`;

    const finishChoice = () => {
      if ((newState as any).newNation) {
        setActivePlayer(prev => ({ ...prev, nation: (newState as any).newNation }));
        delete (newState as any).newNation;
      }

      if ((newState as any).playstyleEvolution) {
        const evo = (newState as any).playstyleEvolution;
        setActivePlayer(prev => ({
          ...prev,
          position: evo.newPosition || prev.position,
          attributes: Object.keys(prev.attributes).reduce((acc, key) => {
            acc[key] = Math.max(1, Math.min(99, (prev.attributes[key] || 50) + (evo.adjustments[key] || 0)));
            return acc;
          }, {} as any)
        }));
        delete (newState as any).playstyleEvolution;
      }

      setState(newState);
      setCurrentScenario(null);

      if (newState.isForcingTransfer) {
        const forcedState = { ...newState };
        delete forcedState.isForcingTransfer;
        setState(forcedState);
        setCurrentScenario(generateTransferOffers(forcedState, true, activePlayer)); // use live activePlayer
        return;
      }

      if (newState.pendingNegotiation) {
        setPhase("AGENT_CALL");
        return;
      }

      if (newState.pendingTransfer) {
        setPhase("CONTRACT_SIGNING");
        return;
      }

      // Debut year skips scenario_1 and goes straight to simulation of season 1
      if (state.careerSeasons.length === 0) {
        triggerJourneySim(newState);
      } else {
        advanceToNext(newState);
      }
    };

    if (isAutoplay) {
      finishChoice();
    } else {
      setPendingOutcome({
        title: currentScenario.title,
        headline: choice.text,
        story: outcomeStory,
        impacts,
        agentComment,
        snapshotStats,
        onContinue: () => {
          setPendingOutcome(null);
          finishChoice();
        }
      });
    }
  };

  const handleKeyMatchChoice = (choiceIndex: number) => {
    if (!currentKeyMatch) return;
    const choice = currentKeyMatch.choices[choiceIndex];
    const newState = choice.onChoose(state);

    const outcomeStory =
      newState.latestScenarioOutcome ||
      choice.effectText ||
      "Your decisive matchday action shaped the closing moments of the campaign.";
    const currency = getCurrency();
    const impacts = computeDecisionImpacts(state, newState, choice.effectText, currency);
    const snapshotStats = buildDecisionSnapshot(newState, currency);

    if (newState.latestScenarioOutcome) {
      delete newState.latestScenarioOutcome;
    }

    const agentComment =
      choice.agentCounsel ||
      `${activeAgentName}: "Moments like that define how the football world remembers your entire season."`;

    const finishKeyMatch = () => {
      if ((newState as any).playstyleEvolution) {
        const evo = (newState as any).playstyleEvolution;
        setActivePlayer(prev => ({
          ...prev,
          position: evo.newPosition || prev.position,
          attributes: Object.keys(prev.attributes).reduce((acc, key) => {
            acc[key] = Math.max(1, Math.min(99, (prev.attributes[key] || 50) + (evo.adjustments[key] || 0)));
            return acc;
          }, {} as any)
        }));
        delete (newState as any).playstyleEvolution;
      }

      setState(newState);
      setCurrentKeyMatch(null);
      advanceToNext(newState);
    };

    setPendingOutcome({
      title: currentKeyMatch.title,
      headline: choice.text,
      story: outcomeStory,
      impacts,
      agentComment,
      snapshotStats,
      onContinue: () => {
        setPendingOutcome(null);
        finishKeyMatch();
      },
    });
  };

  const handleTransferPhase = () => {
    const careerSeasons = Array.isArray(state.careerSeasons) ? state.careerSeasons : [];
    if (state.pendingNegotiation) {
      setCurrentScenario(generateNegotiationScenario(state, activePlayer));
    } else if (careerSeasons.length === 0) {
      // Special debut instead of transfer list
      setCurrentScenario(getDebutScenario(state));
    } else {
      if ((state.contractYearsLeft || 0) <= 0) {
        const extensionYears = 3;
        const currentW = state.currentWage || 15;
        const managerTrust = state.managerRel || 50;
        const fanTrust = state.fansRel || 50;
        const clubTrust = Math.round(managerTrust * 0.6 + fanTrust * 0.4);
        const isTrustRefused = clubTrust < 30;

        const trustWageMultiplier = clubTrust >= 70 ? 1.30 : clubTrust >= 45 ? 1.18 : 1.05;
        const proposedWage = Math.round(currentW * trustWageMultiplier);

        const expiryScenario: JourneyScenario = {
          id: `contract_expiry_${state.year}`,
          title: "Contract Expired • Decision Required",
          description: isTrustRefused
            ? `Your contract with ${(state.club?.name || "FC")} has officially EXPIRED! Due to low Manager Trust (${managerTrust}%), the board has REFUSED to offer a contract extension. You MUST enter Free Agency to sign with a new club!`
            : `Your contract with ${(state.club?.name || "FC")} has officially EXPIRED! You are now a Free Agent.\n\n${(state.club?.name || "FC")} has submitted a contract extension proposal: a ${extensionYears}-Year contract at ${formatSalaryYearly(proposedWage)} (${formatSalaryMonthly(proposedWage)} • ${formatSalaryWeekly(proposedWage)}) based on Club Trust: ${clubTrust}%. Do you wish to extend your stay or explore Free Agency?`,
          imageType: "contract",
          choices: isTrustRefused
            ? [
                {
                  text: `Open Free Agency Hub & Review Offers`,
                  effectText: `Board refused extension (${managerTrust}% Manager Trust). Review transfer offers from external clubs worldwide.`,
                  onChoose: (s) => {
                    showToast(`The board at ${(s.club?.name || "FC")} refused to offer an extension. Reviewing Free Agency market...`, "warning");
                    setTimeout(() => {
                      setShowFreeAgencyHub(true);
                    }, 50);
                    return s;
                  }
                }
              ]
            : [
                {
                  text: `Sign ${extensionYears}-Year Extension with ${(state.club?.name || "FC")}`,
                  effectText: `${extensionYears}-Year Contract (${formatSalaryYearly(proposedWage)} • ${formatSalaryWeekly(proposedWage)}), +10 Morale, +10 Fans Relation`,
                  onChoose: (s) => {
                    showToast(`Signed ${extensionYears}-year contract extension with ${(s.club?.name || "FC")}!`, "success");
                    return {
                      ...s,
                      contractYearsLeft: extensionYears,
                      currentWage: proposedWage,
                      morale: Math.min(100, (s.morale || 50) + 10),
                      fansRel: Math.min(100, (s.fansRel || 50) + 10),
                      historyEvents: [...(s.historyEvents || []), `Signed a ${extensionYears}-year contract extension with ${(s.club?.name || "FC")}.`]
                    };
                  }
                },
                {
                  text: `Enter Free Agency Hub & Search for New Club`,
                  effectText: `Enter free agency. Search and review transfer offers from clubs around the world with no transfer fee barrier.`,
                  onChoose: (s) => {
                    showToast("Entered Free Agency! Reviewing transfer offers...", "info");
                    setTimeout(() => {
                      setShowFreeAgencyHub(true);
                    }, 50);
                    return {
                      ...s,
                      historyEvents: [...(s.historyEvents || []), `Contract expired at ${(s.club?.name || "FC")}. Entered free agency.`]
                    };
                  }
                }
              ]
        };

        setCurrentScenario(expiryScenario);
      } else {
        const lastSeason = careerSeasons[careerSeasons.length - 1];
        const isLocked = Boolean(activePlayer.lockClub || activePlayer.stayAtStartingClub);
        const clubRep = state.club?.reputation || 70;
        const tier = getLeagueTier(state.club?.league || "");
        const playerOvr = state.ovr || calculateOvr(activePlayer.attributes, activePlayer.position) || 70;
        const isHappy = (state.morale ?? 70) >= 62 && (state.managerRel ?? 60) >= 58 && (state.fansRel ?? 60) >= 58;
        const isClubLegend =
          (state.club?.name || "FC") === state.parentClub?.name ||
          (state.fansRel >= 85 && careerSeasons.length >= 3);
        const isUnhappyOrBenched =
          (state.morale ?? 70) < 42 ||
          (state.managerRel ?? 60) < 38 ||
          Boolean(lastSeason && (lastSeason.matches || 0) < 15 && playerOvr >= 72);
        const significantOvrGap = clubRep < 88 && playerOvr >= clubRep + (tier === 1 ? 10 : 8);
        const wonMajorIndividual = Boolean(
          lastSeason?.individualAwards?.some(
            (a) => a === "Ballon d'Or" || a.includes("Golden Boot") || a === "European Golden Shoe",
          ),
        );
        const finalContractYear = (state.contractYearsLeft || 0) === 1;
        const isForcing = Boolean((state as any).isForcingTransfer);
        const isLoanReturning = Boolean(
          state.parentClub && state.parentClub.name !== state.club?.name,
        );

        const hasUnsolicitedInterest =
          !isLocked &&
          (isUnhappyOrBenched ||
            (significantOvrGap && (!isHappy || Math.random() < (isClubLegend ? 0.25 : 0.65))) ||
            (wonMajorIndividual && clubRep < 85 && Math.random() < 0.55) ||
            (finalContractYear && (!isHappy || Math.random() < 0.45)));

        if (isForcing || isLoanReturning || hasUnsolicitedInterest) {
          setCurrentScenario(generateTransferOffers(state, false, activePlayer));
        } else {
          // Player is settled and happy under an active contract — continue quietly to season prep
          if (careerSeasons.length > 0 && (state.contractYearsLeft || 0) > 1) {
            setState((prev) => ({
              ...prev,
              historyEvents: [
                ...(prev.historyEvents || []),
                `Quiet summer window: Remained settled and committed to ${(prev.club?.name || "FC")}.`,
              ],
            }));
          }
          advanceToNext();
        }
      }
    }
  };

  const handleJanuaryWindowPhase = () => {
    const careerSeasons = Array.isArray(state.careerSeasons) ? state.careerSeasons : [];
    const lastSeason = careerSeasons[careerSeasons.length - 1];
    const isLocked = Boolean(activePlayer.lockClub || activePlayer.stayAtStartingClub);
    const clubRep = state.club?.reputation || 70;
    const tier = getLeagueTier(state.club?.league || "");
    const playerOvr = state.ovr || calculateOvr(activePlayer.attributes, activePlayer.position) || 70;
    const isHappy = (state.morale ?? 70) >= 62 && (state.managerRel ?? 60) >= 58 && (state.fansRel ?? 60) >= 58;
    const isClubLegend =
      (state.club?.name || "FC") === state.parentClub?.name ||
      (state.fansRel >= 85 && (state.careerSeasons?.length || 0) >= 3);
    const isUnhappyOrBenched =
      (state.morale ?? 70) < 42 ||
      (state.managerRel ?? 60) < 38 ||
      Boolean(lastSeason && (lastSeason.matches || 0) < 12 && playerOvr >= 72);
    const isBosmanEligible = (state.contractYearsLeft || 0) <= 1;
    const isForcing = Boolean((state as any).isForcingTransfer);
    const significantOvrGap = clubRep < 88 && playerOvr >= clubRep + (tier === 1 ? 10 : 8);

    if (isForcing) {
      setCurrentScenario(generateTransferOffers(state, true, activePlayer));
      return;
    }

    const shouldOpenWinterCheckpoint =
      !isLocked &&
      (isUnhappyOrBenched ||
        (isBosmanEligible && (!isHappy || Math.random() < 0.35)) ||
        (significantOvrGap && (!isHappy || Math.random() < (isClubLegend ? 0.12 : 0.25))));

    if (!shouldOpenWinterCheckpoint) {
      setState((prev) => ({
        ...prev,
        historyEvents: [
          ...(prev.historyEvents || []),
          `Mid-season window passed quietly as you stayed focused at ${(prev.club?.name || "FC")}.`,
        ],
      }));
      advanceToNext();
      return;
    }

    const scheduleProfile = getLeagueScheduleProfile(state.club?.league || "Premier League", state.year);
    const windowTitle = scheduleProfile.windowLabels.midSeason;

    const winterCheckpoint: JourneyScenario = {
      id: `jan_window_${state.year}`,
      title: `${windowTitle} • ${state.year + 1}`,
      description: isBosmanEligible
        ? `With under a year left on your ${(state.club?.name || "FC")} contract, rival clubs are circling for a Bosman pre-agreement during the ${windowTitle.toLowerCase()}.`
        : significantOvrGap
          ? `Scouts have packed the stands watching your standout form (${playerOvr} OVR) at ${(state.club?.name || "FC")}. Your representative reports concrete mid-season approaches if you want to listen.`
          : `Unsettled mood and tense squad status at ${(state.club?.name || "FC")} have put rival sporting directors on alert during the ${windowTitle.toLowerCase()}.`,
      imageType: "transfer",
      choices: [
        {
          text: `Commit to ${(state.club?.name || "FC")} for the Second Half`,
          effectText: "+5 Morale, +5 Fans Relation, +4 Manager Trust",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, (s.morale || 50) + 5),
            fansRel: Math.min(100, (s.fansRel || 50) + 5),
            managerRel: Math.min(100, (s.managerRel || 50) + 4),
            latestScenarioOutcome: `You shut down all mid-season transfer noise and pledged full commitment to ${(s.club?.name || "FC")}'s push.`,
            historyEvents: [...s.historyEvents, `Committed to ${(s.club?.name || "FC")} through the ${windowTitle} (${s.year + 1}).`],
          }),
        },
        {
          text: `Ask Agent to Field Mid-Season Offers`,
          effectText: "Review mid-season bids from interested clubs (-4 Manager Trust if you stay)",
          onChoose: (s: JourneyState) => ({
            ...s,
            isForcingTransfer: true,
            managerRel: Math.max(0, (s.managerRel || 50) - 4),
            latestScenarioOutcome: `Your representative quietly opened transfer lines with rival sporting directors.`,
          }),
        },
        {
          text: `Focus on Extra Recovery & Tactical Prep`,
          effectText: "+12 Fitness, +3 Morale, Sharp for Decisive Stretch",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, (s.fitness || 75) + 12),
            morale: Math.min(100, (s.morale || 50) + 3),
            latestScenarioOutcome: `You tuned out transfer deadline rumors and logged extra conditioning ahead of decisive fixtures.`,
          }),
        },
      ],
    };

    setCurrentScenario(winterCheckpoint);
  };

  useEffect(() => {
    if (!isRestored) return;

    if (!currentScenario && (phase === "TRANSFER" || phase === "JANUARY_WINDOW" || phase === "SCENARIO_1" || phase === "SCENARIO_1_B" || phase === "SCENARIO_2" || phase === "SCENARIO_2_B" || phase === "POST_MATCH_PRESS" || phase === "POST_MATCH_PRESS_2")) {
      if (phase === "TRANSFER") {
        handleTransferPhase();
      } else if (phase === "JANUARY_WINDOW") {
        handleJanuaryWindowPhase();
      } else if (phase === "SCENARIO_1" || phase === "SCENARIO_1_B" || phase === "SCENARIO_2" || phase === "SCENARIO_2_B") {
        setCurrentScenario(generateRandomScenario(activePlayer, state));
      } else if (phase === "POST_MATCH_PRESS" || phase === "POST_MATCH_PRESS_2") {
        setCurrentScenario(generatePressConferenceScenario(activePlayer, state));
      }
    }

    if (!currentKeyMatch && (phase === "KEY_MATCH" || phase === "KEY_MATCH_2")) {
      const lastSeason = latestSeasonResult || state.careerSeasons?.[state.careerSeasons.length - 1] || null;
      setCurrentKeyMatch(generateKeyMatch(activePlayer, state, lastSeason));
    }

    // Auto-recover transient phases that previously caused blank-screen soft-locks on reload
    if (phase === "FAN_INTERACTION" && !currentFanEvent) {
      setCurrentFanEvent(generateFanInteraction(state));
    }

    if (phase === "SEASON_REVIEW" && !latestSeasonResult && !isSimulating) {
      const lastSeason = state.careerSeasons?.[state.careerSeasons.length - 1];
      if (lastSeason) {
        setLatestSeasonResult(lastSeason);
      } else {
        setPhase(state.isMidSeason ? "MID_SEASON_HUB" : "PRE_SEASON_HUB");
      }
    }

    if (phase === "AGENT_CALL" && !state.pendingNegotiation) {
      setPhase(state.isMidSeason ? "MID_SEASON_HUB" : "PRE_SEASON_HUB");
    }

    if (phase === "CONTRACT_SIGNING" && !state.pendingTransfer) {
      setPhase(state.isMidSeason ? "MID_SEASON_HUB" : "PRE_SEASON_HUB");
    }

    if (phase === "INTERNATIONAL_TOURNAMENT" && !state.activeTournament) {
      setPhase(state.isRetired ? "RETIRED" : "SEASON_REVIEW");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentScenario, currentKeyMatch, currentFanEvent, latestSeasonResult, isSimulating, isRestored, state.pendingNegotiation, state.pendingTransfer, state.activeTournament]);

  const handleManualRetire = () => {
    playSound("milestone");
    setState((prev) => ({
      ...prev,
      isRetired: true,
      historyEvents: [...prev.historyEvents, `Announced retirement mid-season.`],
    }));
    setPhase("RETIRED");
  };

  const handleFinalizeRetirement = (finalWealth: number) => {
    playSound("trophy");
    let tactical = 0;
    let media = 0;
    let ambassador = 0;
    answersSelected.forEach((ansIndex, qIndex) => {
      const score = RETIREMENT_QUESTIONS[qIndex]?.options[ansIndex]?.score || {
        tactical: 0,
        media: 0,
        ambassador: 0,
      };
      tactical += score.tactical;
      media += score.media;
      ambassador += score.ambassador;
    });

    const postRetirementDestiny: CustomPlayer["postRetirementDestiny"] =
      tactical >= 2
        ? {
            title: "The Tactical Mastermind",
            summary:
              "Obtained UEFA Pro License immediately after retiring and became one of the most sought-after head coaches in world football.",
            path: "tactical",
          }
        : media >= 2
          ? {
              title: "The Maverick Media Pundit",
              summary:
                "Signed flagship international broadcasting contracts, renowned for sharp tactical breakdowns and iconic studio commentary.",
              path: "media",
            }
          : ambassador >= 2
            ? {
                title: "The Sporting Ambassador",
                summary:
                  "Launched a global youth football foundation building academies and pitches across underserved communities worldwide.",
                path: "ambassador",
              }
            : {
                title: "The Enigmatic Hermit",
                summary:
                  "Stepped gracefully away from the spotlight on their own terms, leaving a timeless myth that grows with every generation.",
                path: "hermit",
              };

    const finalState: JourneyState = {
      ...state,
      isRetired: true,
      money: finalWealth,
    };

    const finalPlayer: CustomPlayer = {
      ...activePlayer,
      postRetirementDestiny,
      recordsBroken: Array.from(new Set([...(activePlayer.recordsBroken || []), ...recordsBroken])),
    };

    onRetire(finalPlayer, finalState);
  };

  const handleScenarioDecision = (choice: any) => {
    playSound("click");
    if (choice.onChoose) {
      setState((prev) => choice.onChoose(prev));
    }
    setCurrentScenario(null);
    advanceToNext();
  };

  const handleKeyMatchDecision = (choice: any) => {
    playSound("whistle");
    if (choice.onChoose) {
      setState((prev) => choice.onChoose(prev));
    }
    setCurrentKeyMatch(null);
    advanceToNext();
  };

  const currentScenarioIsContract = (currentScenario as any)?.type === "contract_offer";

  if (phase === "INTRO") {
    return (
      <EraThemeWrapper player={activePlayer} currentYear={state.year}>
        <CareerIntro 
          player={activePlayer} 
          year={state.year} 
          onComplete={(offer) => {
            const clubObj = offer?.club || {
              id: offer?.id || (offer?.name ? offer.name.toLowerCase().replace(/\s+/g, "_") : "local_fc"),
              name: offer?.name || "Local FC",
              league: offer?.league || "National Tier 4",
              reputation: offer?.tier === 1 ? 90 : offer?.tier === 2 ? 75 : offer?.tier === 3 ? 60 : 45,
              tier: offer?.tier || 4,
              manager: offer?.manager,
              wage: offer?.wage || 5
            };
            const managerObj = offer?.manager || clubObj.manager || { name: "Coach Harris", style: "Direct Counter" };
            const clubName = clubObj.name || "Local FC";
            const managerName = managerObj.name || "Coach Harris";
            const managerStyle = managerObj.style || "Direct Counter";
            const wage = offer?.wage || 5;
            const squadRole = offer?.role || "Key Starter";

            const debutPosts = initSocialFeed(activePlayer, state.year, clubObj, {
              clubTier: clubObj.tier,
              league: clubObj.league,
              clubReputation: clubObj.reputation,
              ovr: state.ovr,
              fans: state.fans,
              reputation: state.reputation,
              contractYears: state.contractYearsLeft || 3,
              stage: "debut",
            });

            const updatedState: JourneyState = {
              ...state,
              club: clubObj,
              manager: managerObj,
              currentWage: wage,
              squadRole: squadRole,
              hasSignedThisSeason: true,
              signedContractPeriod: { year: state.year, isMidSeason: Boolean(state.isMidSeason) },
              contractLockoutMonthsRemaining: 6,
              contractSignedDate: state.isMidSeason ? `January ${state.year}` : `July ${state.year}`,
              interestedClubs: [], // Removed for 6 months after signing
              socialFeed: debutPosts,
            };
            if (updatedState.pendingNegotiation) delete updatedState.pendingNegotiation;
            setState(updatedState);
            
            const welcomeMessages = [
              { id: "msg1", date: "Jul 1", sender: clubName + " Board", subject: "Welcome to " + clubName, body: "Welcome to the club! We are thrilled to have you here and we expect great things from you this season.", read: false },
              { id: "msg2", date: "Jul 1", sender: managerName, subject: "Manager Expectations", body: "I run a tight ship here. Play well, train hard, and you'll get your minutes. Our playstyle is " + managerStyle + ", so be ready to adapt.", read: false },
              { id: "msg3", date: "Jul 2", sender: "Club Secretary", subject: "Training Schedule", body: "Pre-season training begins tomorrow at 8:00 AM sharp. Don't be late.", read: false },
              { id: "msg4", date: "Jul 2", sender: "Club Captain", subject: "Squad Introduction", body: "Welcome to the dressing room, lad. Looking forward to seeing what you can do on the pitch.", read: false },
              { id: "msg5", date: "Jul 3", sender: "League Admin", subject: "League Information", body: "The " + clubObj.league + " season will commence shortly. Ensure all your documentation is in order.", read: false }
            ];
            
            setActivePlayer((p) => ({
              ...p,
              inbox: [...(p.inbox || []), ...welcomeMessages]
            }));
            
            setPhase("SEASON_INTRO");
          }} 
        />
      </EraThemeWrapper>
    );
  }

  if (phase === "SEASON_INTRO") {
    return (
      <EraThemeWrapper player={activePlayer} currentYear={state.year}>
        <div className="w-full lg:h-[calc(100dvh-4.65rem)] flex flex-col z-10 relative">
          <SeasonIntroPanel
            player={activePlayer}
            state={state}
            playSound={playSound}
            onComplete={(focusRegime) => {
              // Apply 1-Click Season Focus Regime Buffs to state and attributes
              setActivePlayer((prev) => {
                const attrs = { ...prev.attributes };
                if (focusRegime === "poacher") {
                  attrs.finishing = Math.min(99, (attrs.finishing || 70) + 2);
                  attrs.shotPower = Math.min(99, (attrs.shotPower || 70) + 2);
                  attrs.positioning = Math.min(99, (attrs.positioning || 70) + 2);
                } else if (focusRegime === "playmaker") {
                  attrs.passing = Math.min(99, (attrs.passing || 70) + 2);
                  attrs.vision = Math.min(99, (attrs.vision || attrs.passing || 70) + 2);
                } else if (focusRegime === "tactical") {
                  attrs.composure = Math.min(99, (attrs.composure || 70) + 2);
                  attrs.positioning = Math.min(99, (attrs.positioning || 70) + 1);
                } else if (focusRegime === "physical") {
                  attrs.strength = Math.min(99, (attrs.strength || 70) + 2);
                  attrs.stamina = Math.min(99, (attrs.stamina || 70) + 2);
                }
                return { ...prev, attributes: attrs };
              });

              setState((s) => {
                let managerBoost = 0;
                let fanBoost = 0;
                let moraleBoost = 0;
                let fitnessBoost = 0;
                let teammatesBoost = 0;
                let auraBoost = 0;

                if (focusRegime === "poacher") {
                  moraleBoost = 6;
                  fanBoost = 4;
                } else if (focusRegime === "playmaker") {
                  managerBoost = 6;
                  teammatesBoost = 5;
                } else if (focusRegime === "tactical") {
                  managerBoost = 8;
                  teammatesBoost = 5;
                  moraleBoost = 4;
                } else if (focusRegime === "physical") {
                  fitnessBoost = 12;
                  managerBoost = 4;
                } else if (focusRegime === "media") {
                  fanBoost = 12;
                  auraBoost = 12;
                  moraleBoost = 5;
                } else if (focusRegime === "leadership") {
                  teammatesBoost = 15;
                  moraleBoost = 8;
                  managerBoost = 5;
                }

                return {
                  ...s,
                  managerRel: Math.min(100, (s.managerRel || 50) + managerBoost),
                  fansRel: Math.min(100, (s.fansRel || 50) + fanBoost),
                  teammatesRel: Math.min(100, (s.teammatesRel || 60) + teammatesBoost),
                  morale: Math.min(100, (s.morale || 70) + moraleBoost),
                  fitness: Math.min(100, (s.fitness || 90) + fitnessBoost),
                  aura: Math.min(100, (s.aura || 30) + auraBoost),
                };
              });

              setPhase("PRE_SEASON_HUB");
            }}
          />
        </div>
      </EraThemeWrapper>
    );
  }



  if (phase === "INIT") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 z-10 relative panel-enter">
        <div className="paper-bg border border-[var(--border-color)] rounded-2xl p-8 shadow-sm flex flex-col items-center text-center max-w-md w-full space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            <span>Initializing Career</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-display uppercase font-black text-[var(--text-primary)] tracking-tight">
            The Journey Begins
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] font-medium">
            Preparing <span className="text-[var(--text-primary)] font-bold">{player.name}'s</span>{" "}
            first interactive season...
          </p>
          <div className="w-9 h-9 border-[3px] border-[var(--border-color)] border-t-indigo-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <EraThemeWrapper player={activePlayer} currentYear={state.year}>
      <div
        className="w-full max-w-full min-h-[calc(100dvh-4.25rem)] lg:h-[calc(100dvh-4.35rem)] lg:overflow-hidden flex flex-col lg:flex-row gap-2.5 lg:gap-3 pt-0.5 pb-16 lg:pb-0 relative z-10"
      >
        {/* Settings Modal */}
        {showEraSettings && (
          <EraSettingsPanel
            player={activePlayer}
            onUpdateSettings={(settings) => {
              setActivePlayer((p) => ({ ...p, eraSettings: settings }));
            }}
            onClose={() => setShowEraSettings(false)}
          />
        )}

        {/* Inbox Sheet */}
        {showInbox && (
          <InboxSheet
            messages={activePlayer.inbox || []}
            onClose={() => setShowInbox(false)}
            onMarkRead={(id) => {
               setActivePlayer(p => ({
                 ...p,
                 inbox: p.inbox?.map(m => m.id === id ? { ...m, read: true } : m)
               }));
            }}
            onAction={(msg, actionType, _label, summaryText) => {
              playSound(actionType === "claim_bonus" ? "milestone" : "click");
              setActivePlayer((p) => ({
                ...p,
                inbox: p.inbox?.map((m) =>
                  m.id === msg.id
                    ? { ...m, read: true, replied: true, replyText: summaryText }
                    : m,
                ),
              }));
              setState((s) => {
                if (actionType === "claim_bonus") {
                  showToast("Milestone Bonus Claimed: +€25,000 added to balance!", "success");
                  return {
                    ...s,
                    money: (s.money || 0) + 25000,
                    morale: Math.min(100, (s.morale || 50) + 3),
                  };
                }
                if (actionType === "accept_praise") {
                  showToast("Supporters & board appreciated your response! (+4 Morale, +4 Fans)", "success");
                  return {
                    ...s,
                    morale: Math.min(100, (s.morale || 50) + 4),
                    fansRel: Math.min(100, (s.fansRel || 50) + 4),
                  };
                }
                showToast("Reply sent! (+3 Morale, +3 Manager Trust)", "info");
                return {
                  ...s,
                  morale: Math.min(100, (s.morale || 50) + 3),
                  managerRel: Math.min(100, (s.managerRel || 50) + 3),
                };
              });
            }}
          />
        )}

        {/* Saved Careers Modal */}
        {showSavedCareersModal && (
          <SavedCareersModal
            isOpen={showSavedCareersModal}
            onClose={() => setShowSavedCareersModal(false)}
            activeContext={{
              currentSlotId: getActiveSlotId(),
              player: activePlayer,
              journeyState: state,
              journeyPhase: phase,
              latestSeasonResult,
              onFlushSave: () => latestFlushRef.current?.(),
              onForkSaved: (newSlot) => {
                showToast(`Saved separate timeline "${newSlot.slotName}"`, "success");
              },
            }}
            onSelectSlot={(slot) => {
              setShowSavedCareersModal(false);
              // Clear all transient modal/event states to prevent cross-save leakage
              setCurrentScenario(null);
              setCurrentKeyMatch(null);
              setCurrentFanEvent(null);
              setActiveTransferSaga(null);
              setPendingOutcome(null);
              setShowNegotiationModal(false);
              setManualNegotiationOffer(null);
              setShowFreeAgencyHub(false);
              if (onSwitchSlot) {
                onSwitchSlot(slot);
              } else {
                setActivePlayer(slot.player);
                if (slot.journeyState) {
                  setState((prev) => ({
                    ...prev,
                    ...slot.journeyState,
                    careerSeasons: Array.isArray(slot.journeyState?.careerSeasons)
                      ? slot.journeyState.careerSeasons
                      : prev.careerSeasons ?? [],
                    historyEvents: Array.isArray(slot.journeyState?.historyEvents)
                      ? slot.journeyState.historyEvents
                      : prev.historyEvents ?? [],
                    money:
                      typeof slot.journeyState?.money === "number" && Number.isFinite(slot.journeyState.money)
                        ? slot.journeyState.money
                        : prev.money ?? 0,
                    club: slot.journeyState?.club?.name ? slot.journeyState.club : prev.club,
                    manager: slot.journeyState?.manager?.name ? slot.journeyState.manager : prev.manager,
                  }));
                }
                if (slot.journeyPhase) setPhase(slot.journeyPhase as Phase);
                setLatestSeasonResult(slot.latestSeasonResult || null);
              }
            }}
          />
        )}
        {/* Editorial Notification Stack */}
        <div
          aria-live="polite"
          className="fixed bottom-20 right-3 left-3 sm:left-auto sm:right-6 lg:bottom-6 z-[70] flex flex-col gap-2.5 pointer-events-none sm:w-[360px]"
        >
          <AnimatePresence initial={false}>
            {careerToasts.map((toast) => {
              const tone =
                toast.type === "success"
                  ? {
                      bar: "bg-emerald-600 dark:bg-emerald-400",
                      iconWrap: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
                      label: "Confirmed",
                    }
                  : toast.type === "warning"
                    ? {
                        bar: "bg-amber-600 dark:bg-amber-400",
                        iconWrap: "bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25",
                        label: "Notice",
                      }
                    : toast.type === "error"
                      ? {
                          bar: "bg-rose-600 dark:bg-rose-400",
                          iconWrap: "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25",
                          label: "Alert",
                        }
                      : {
                          bar: "bg-[var(--theme-accent)]",
                          iconWrap: "bg-[var(--bg-secondary)] text-[var(--theme-accent)] border-[var(--border-color)]",
                          label: "Update",
                        };

              return (
                <motion.div
                  key={toast.id}
                  layout="position"
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-auto relative overflow-hidden rounded-xl border border-[var(--border-color)] shadow-[0_14px_34px_-12px_rgba(15,23,42,0.34)]"
                  style={{ backgroundColor: "var(--bg-primary)" }}
                >
                  <div className={`h-[2px] w-full ${tone.bar}`} />
                  <div className="flex items-start gap-3 px-3.5 py-3">
                    <div
                      className={`shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center mt-0.5 ${tone.iconWrap}`}
                    >
                      {toast.type === "success" && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {toast.type === "warning" && <AlertTriangle className="w-3.5 h-3.5" />}
                      {toast.type === "error" && <AlertTriangle className="w-3.5 h-3.5" />}
                      {toast.type === "info" && <Info className="w-3.5 h-3.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-0.5">
                        {tone.label}
                      </div>
                      <p className="text-[12.5px] font-medium leading-snug text-[var(--text-primary)] break-words">
                        {toast.message}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => dismissToast(toast.id)}
                      aria-label="Dismiss notification"
                      className="shrink-0 w-6 h-6 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] flex items-center justify-center transition-colors cursor-pointer -mr-1 -mt-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* MOBILE / TABLET TOP HUD (Compact, < 10% height, with accessible collapsible profile toggle) */}
        <div className="lg:hidden flex flex-col gap-1.5 w-full">
          <div className="paper-bg border border-[var(--border-color)] rounded-xl p-2.5 shadow-xs flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <ClubLogo
                  clubName={state.club?.name || "Free Agent"}
                  year={state.year}
                  className="w-8 h-8 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs sm:text-sm text-[var(--text-primary)] truncate">
                      {activePlayer.name}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[var(--text-secondary)] tabular-nums shrink-0">
                      {journeyHudMetrics.liveOvr}
                      <span className="text-[var(--text-faint)] mx-0.5">/</span>
                      <span className="text-amber-600 dark:text-amber-400">{journeyHudMetrics.livePot}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                    <span className="font-semibold text-[var(--text-secondary)]">{activePlayer.position}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[110px] sm:max-w-[190px]">{state.club?.name || "Free Agent"}</span>
                    <span aria-hidden="true">·</span>
                    <span>{state.year}</span>
                  </div>
                </div>
              </div>

              {/* Mobile Quick Action Buttons + Collapsible Profile Toggle */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setMobileJourneyView((prev) => (prev === "PROFILE" ? "EVENT" : "PROFILE"))
                  }
                  aria-expanded={mobileJourneyView === "PROFILE"}
                  className={
                    mobileJourneyView === "PROFILE"
                      ? "fl-btn-primary !min-h-[36px] !h-9 !px-2.5 !text-[11px]"
                      : "fl-btn !min-h-[36px] !h-9 !px-2.5 !text-[11px]"
                  }
                >
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden xs:inline">Profile</span>
                  {mobileJourneyView === "PROFILE" ? (
                    <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSavedCareersModal(true)}
                  className="fl-btn-icon !w-9 !h-9"
                  title="Saved Careers"
                  aria-label="Saved Careers"
                >
                  <SavedSlotsIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowEraSettings(true)}
                  className="fl-btn-icon !w-9 !h-9"
                  title="Settings"
                  aria-label="Settings"
                >
                  <SettingsDialIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowInbox(true)}
                  className="relative fl-btn-icon !w-9 !h-9"
                  title="Inbox"
                  aria-label="Inbox"
                >
                  <Mail className="w-4 h-4" />
                  {activePlayer.inbox?.some(m => !m.read) && (
                    <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-rose-500" />
                  )}
                </button>
                {onExit && (
                  <button
                    type="button"
                    onClick={handleSafeExit}
                    className="fl-btn-icon !w-9 !h-9 text-rose-600 dark:text-rose-400"
                    title="Exit to Main Menu"
                    aria-label="Exit to Main Menu"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Compact 4-Stat Live Vitals Strip */}
            <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-[var(--border-color)] text-[11px] font-mono tabular-nums">
              <div className="paper-darker rounded-lg px-2 py-1 flex items-center justify-between border border-[var(--border-color)]">
                <span className="text-[var(--text-muted)]">Fit</span>
                <span className={`font-bold ${state.fitness >= 75 ? "text-emerald-600 dark:text-emerald-400" : state.fitness >= 50 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {state.fitness}%
                </span>
              </div>
              <div className="paper-darker rounded-lg px-2 py-1 flex items-center justify-between border border-[var(--border-color)]">
                <span className="text-[var(--text-muted)]">Morale</span>
                <span className={`font-bold ${state.morale >= 70 ? "text-emerald-600 dark:text-emerald-400" : state.morale >= 45 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {state.morale}%
                </span>
              </div>
              <div className="paper-darker rounded-lg px-2 py-1 flex items-center justify-between border border-[var(--border-color)]">
                <span className="text-[var(--text-muted)]">Boss</span>
                <span className={`font-bold ${state.managerRel >= 70 ? "text-emerald-600 dark:text-emerald-400" : state.managerRel >= 45 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {state.managerRel}%
                </span>
              </div>
              <div className="paper-darker rounded-lg px-2 py-1 flex items-center justify-between border border-[var(--border-color)]">
                <span className="text-[var(--text-muted)]">AP</span>
                <span className="font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-0.5 tabular-nums">
                  {prepPointsLeft}
                  <Zap className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Left Career Sidebar — Viewport-fitted compact dossier on desktop, toggleable panel on mobile */}
        <aside className={`w-full lg:w-[258px] xl:w-[274px] lg:h-full lg:overflow-y-auto lg:scroll-gpu-layer custom-scrollbar lg:pr-1 flex-col gap-2 shrink-0 ${mobileJourneyView === "PROFILE" ? "flex" : "hidden lg:flex"}`}>
          {/* Desktop Utility Strip */}
          <div data-tour="journey-sidebar-utils" className="hidden lg:grid grid-cols-4 gap-1.5">
            <button
              type="button"
              data-tour="journey-btn-saves"
              onClick={() => setShowSavedCareersModal(true)}
              className="fl-btn fl-btn-compact !px-1 !gap-1 !min-h-[31px] !h-[31px] !text-[10.5px]"
              title="Saved Careers"
            >
              <SavedSlotsIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Saves</span>
            </button>
            <button
              type="button"
              data-tour="journey-btn-settings"
              onClick={() => setShowEraSettings(true)}
              className="fl-btn fl-btn-compact !px-1 !gap-1 !min-h-[31px] !h-[31px] !text-[10.5px]"
              title="Era & Display Settings"
            >
              <SettingsDialIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Opts</span>
            </button>
            <button
              type="button"
              data-tour="journey-btn-inbox"
              onClick={() => setShowInbox(true)}
              className="relative fl-btn fl-btn-compact !px-1 !gap-1 !min-h-[31px] !h-[31px] !text-[10.5px]"
              title="Player Inbox"
            >
              <Mail className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
              <span>Inbox</span>
              {activePlayer.inbox?.some(m => !m.read) && (
                <span className="absolute top-1 right-1 flex h-2 w-2 rounded-full bg-rose-500" />
              )}
            </button>
            {onExit && (
              <button
                type="button"
                data-tour="journey-btn-exit"
                onClick={handleSafeExit}
                className="fl-btn fl-btn-compact !px-1 !gap-1 !min-h-[31px] !h-[31px] !text-[10.5px] hover:!border-rose-500/60 hover:text-rose-600 dark:hover:text-rose-400"
                title="Save & Exit to Main Menu"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Exit</span>
              </button>
            )}
          </div>

          {/* Section 1 & 2: Player Identity + Club Status + Career Condition */}
          <div data-tour="journey-dossier" className="paper-bg border border-[var(--border-color)] rounded-xl p-3 shadow-xs space-y-2.5">
            {(() => {
              const { liveOvr, livePot, leagueStd, roleEval } = journeyHudMetrics;
              return (
                <>
                  {/* Player Identity Header */}
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-16 paper-darker border border-[var(--border-color)] rounded-lg flex items-center justify-center relative overflow-hidden shrink-0 transform-gpu [contain:layout_paint_style]">
                      {activePlayer.avatar ? (
                        <PlayerAvatar
                          playerName={player.name}
                          avatarOpts={activePlayer.avatar}
                          clubName={state.club?.name || "Free Agent"}
                          nationName={player.nation}
                          sponsorBrand={state.activeSponsor?.brand}
                          size={72}
                          className="w-[115%] h-[115%] object-cover object-top translate-y-1.5"
                        />
                      ) : (
                        <RealPlayerImage
                          name={player.name}
                          fallbackBg="transparent"
                          position={player.position}
                          className="w-[92%] h-[92%] object-cover"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="text-[15px] font-display font-bold text-[var(--text-primary)] leading-tight truncate">
                            {activePlayer.name}
                          </h2>
                          {activePlayer.nickname && (
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              &ldquo;{activePlayer.nickname}&rdquo;
                            </div>
                          )}
                        </div>
                        <div data-tour="journey-dossier-ovr" className="flex items-baseline gap-1 font-mono tabular-nums shrink-0 text-right">
                          <span className="text-lg font-extrabold text-[var(--text-primary)] leading-none">
                            {liveOvr}
                          </span>
                          <span className="text-[11px] text-[var(--text-faint)]">/</span>
                          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 leading-none">
                            {livePot}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-1.5 text-[11px] font-mono text-[var(--text-secondary)] tabular-nums">
                        <img
                          src={getNationFlagUrl(player.nation)}
                          className="w-4 h-3 object-cover rounded-[2px] border border-[var(--border-color)] shrink-0"
                          alt={player.nation}
                        />
                        <span className="truncate max-w-[78px] font-sans text-[11px] text-[var(--text-muted)]">
                          {player.nation}
                        </span>
                        <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          {player.position || "N/A"}
                        </span>
                        <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                        <span>{state.age}y</span>
                        {state.shirtNumber && (
                          <>
                            <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                            <span className="text-amber-700 dark:text-amber-400 font-semibold">
                              #{state.shirtNumber}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="mt-1 text-[10px] font-mono text-[var(--text-muted)] tabular-nums">
                        OVR {liveOvr} · POT {livePot} · END {player.hiddenAttributes?.longevity ?? 60}
                      </div>
                    </div>
                  </div>

                  {/* Current Club & Team Status */}
                  <div className="pt-2.5 border-t border-[var(--border-color)] space-y-2">
                    <div className="flex items-center gap-2">
                      <ClubLogo
                        clubName={state.club?.name || "Free Agent"}
                        year={state.year}
                        className="w-7 h-7 object-contain shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[10.5px] text-[var(--text-muted)] font-mono truncate tabular-nums">
                          {state.year - 1}/{String(state.year).slice(-2)} · {leagueStd.leagueName} (Div {leagueStd.divisionLevel})
                        </div>
                        <div className="text-[13px] text-[var(--text-primary)] font-bold leading-tight truncate">
                          {state.club?.name || "Free Agent"}
                        </div>
                      </div>
                    </div>

                    <div data-tour="journey-dossier-club-status" className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[var(--border-color)]/60 text-[10.5px] font-mono tabular-nums">
                      <div>
                        <span className="text-[9.5px] text-[var(--text-muted)] block font-sans">League Avg</span>
                        <span className="font-bold text-[var(--text-primary)]">{leagueStd.leagueStrength} OVR</span>
                      </div>
                      <div>
                        <span className="text-[9.5px] text-[var(--text-muted)] block font-sans">Club XI</span>
                        <span className="font-bold text-[var(--text-primary)]">{leagueStd.clubExpectedOvr} OVR</span>
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9.5px] text-[var(--text-muted)] block font-sans">Role</span>
                        <span className={`font-bold truncate block ${roleEval.ovrDeltaVsClub >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>
                          {roleEval.shortRole}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Career Condition (Compact 2x2 Grid) */}
                  <div data-tour="journey-dossier-gauges" className="pt-2.5 border-t border-[var(--border-color)] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Career Condition
                      </span>
                      {state.fitness < 50 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                          <HeartPulse className="w-3 h-3 shrink-0" />
                          Injury Risk
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-x-2.5 gap-y-2">
                      <StatusBar
                        icon={<Activity className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                        label="Morale"
                        value={state.morale}
                        color="bg-emerald-500"
                      />
                      <StatusBar
                        icon={<Dumbbell className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />}
                        label="Fitness"
                        value={state.fitness}
                        color={
                          state.fitness < 50
                            ? "bg-rose-500"
                            : state.fitness < 75
                              ? "bg-amber-500"
                              : "bg-cyan-500"
                        }
                      />
                      <StatusBar
                        icon={<Star className="w-3 h-3 text-amber-500" />}
                        label="Rep"
                        value={state.reputation}
                        color="bg-amber-500"
                      />
                      <StatusBar
                        icon={<Briefcase className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />}
                        label="Manager"
                        value={state.managerRel}
                        color="bg-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Unlocked Traits (compact inline list) */}
                  {activePlayer.traits && activePlayer.traits.length > 0 && (
                    <div className="pt-2.5 border-t border-[var(--border-color)]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Traits
                        </span>
                        <span className="text-[10.5px] font-mono text-[var(--text-secondary)] tabular-nums">
                          {activePlayer.traits.length} Active
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {activePlayer.traits.map((trait, tIdx) => (
                          <span
                            key={`${trait}-${tIdx}`}
                            className="px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--text-secondary)] paper-darker border border-[var(--border-color)] rounded-md inline-flex items-center gap-1"
                          >
                            <Star className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                            <span>{trait}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Matchday & Simulation Control */}
          <div data-tour="journey-fast-sim" className="paper-bg border border-[var(--border-color)] rounded-xl p-2.5 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                <span>Matchday & Sim</span>
              </h3>
              <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {prepPointsLeft} AP
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              {(phase === "PRE_SEASON_HUB" || phase === "MID_SEASON_HUB") && (
                <button
                  type="button"
                  data-tour="journey-sidebar-kickoff"
                  onClick={() => {
                    if ((state.contractYearsLeft || 0) <= 0) {
                      showToast("You are a Free Agent! You must sign a contract before starting the season.", "warning");
                      setShowFreeAgencyHub(true);
                    } else {
                      playSound("whistle");
                      advanceToNext();
                    }
                  }}
                  className="w-full h-8 px-3 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span>{phase === "MID_SEASON_HUB" ? "Resume Season" : "Kickoff Season"}</span>
                </button>
              )}

              <button
                type="button"
                data-tour="journey-sidebar-sim"
                onClick={handleSimulateSeason}
                disabled={isSimulating}
                className="w-full h-8 px-3 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 border cursor-pointer paper-darker hover:border-[var(--theme-accent)] border-[var(--border-color)] text-[var(--text-primary)] disabled:opacity-50 whitespace-nowrap"
              >
                <FastForward className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  {phase === "MID_SEASON_HUB" ? "Sim Rest of Season" : "Simulate Season"}
                </span>
              </button>
            </div>
          </div>

          {/* Section 3: Career Objective (Live Progress Tracker) */}
          {liveGoalData && (
            <div className="paper-bg border border-[var(--border-color)] rounded-xl p-2.5 shadow-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Career Objective</span>
                </h3>
                <span className="text-[10px] font-mono text-[var(--text-faint)]">
                  {liveGoalData.def.difficulty}
                </span>
              </div>
              <p className="text-[13px] font-semibold text-[var(--text-primary)] leading-snug">
                {liveGoalData.def.label}
              </p>
              <div className="h-1.5 w-full rounded-full bg-[var(--bg-tertiary)] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    liveGoalData.completed
                      ? "bg-emerald-500"
                      : liveGoalData.failed
                        ? "bg-rose-500"
                        : "bg-[var(--theme-accent)]"
                  }`}
                  style={{ width: `${liveGoalData.progressPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                <span
                  className={
                    liveGoalData.completed
                      ? "text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1"
                      : liveGoalData.failed
                        ? "text-rose-600 dark:text-rose-400 font-semibold"
                        : "text-[var(--text-muted)]"
                  }
                >
                  {liveGoalData.completed && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                  <span className="truncate">{liveGoalData.progressText}</span>
                </span>
                <span className="font-bold text-[var(--text-primary)] shrink-0">
                  {liveGoalData.progressPercent}%
                </span>
              </div>
              <p className="text-[10.5px] text-[var(--text-faint)] leading-snug">
                {liveGoalData.completed
                  ? "Objective achieved — locked into your legacy."
                  : liveGoalData.failed
                    ? "Requirement missed on current path."
                    : liveGoalData.def.targetLabel}
              </p>
            </div>
          )}

          {player.secretCareerType && player.secretCareerType !== "none" && (
            <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 shadow-xs space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span>Hidden Destiny Aura</span>
              </h3>
              <div className="text-[var(--text-primary)] font-semibold text-sm flex items-center gap-2">
                <SemanticIcon
                  icon={
                    player.secretCareerType === "genius"
                      ? "zap"
                      : player.secretCareerType === "bloomer"
                        ? "trending"
                        : player.secretCareerType === "immortal"
                          ? "clock"
                          : player.secretCareerType === "survivor"
                            ? "shield"
                            : player.secretCareerType === "mercenary"
                              ? "briefcase"
                              : player.secretCareerType === "loyal"
                                ? "heart"
                                : player.secretCareerType === "flop"
                                  ? "warning"
                                  : "alert"
                  }
                  className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0"
                />
                <span>
                  {player.secretCareerType === "genius" && "The Unfulfilled Genius"}
                  {player.secretCareerType === "bloomer" && "The Late Bloomer"}
                  {player.secretCareerType === "immortal" && "The Immortal"}
                  {player.secretCareerType === "survivor" && "The Injury Survivor"}
                  {player.secretCareerType === "mercenary" && "The Mercenary"}
                  {player.secretCareerType === "loyal" && "The Loyal Legend"}
                  {player.secretCareerType === "flop" && "The Certified Flop"}
                  {player.secretCareerType === "injury_prone" && "Glass Ankles"}
                </span>
              </div>
              <p className="text-[var(--text-muted)] text-xs leading-relaxed">
                {player.secretCareerType === "genius" &&
                  "Your synapses operate on an elite technical frequency that leaves coaches speechless. A majestic light that may burn exceptionally bright and fast."}
                {player.secretCareerType === "bloomer" &&
                  "Obscurity governs your early chapters. Your elite power is currently sealed deep inside, preparing for a sudden, late boom."}
                {player.secretCareerType === "immortal" &&
                  "Time and physical wear hold no dominion over your biological engine. You represent absolute stamina and limitless, timeless survival."}
                {player.secretCareerType === "survivor" &&
                  "You are marked by fate for a devastating trial of sinew and bone at your summit. Refusing to yield, you are born to rebuild."}
                {player.secretCareerType === "mercenary" &&
                  "You carry no loyalty to flags or colors. Wherever cold gold, massive wages, and heavy silverware call, your spurs will wander."}
                {player.secretCareerType === "loyal" &&
                  "Your devotion to the starting club is sacred. Rejecting tempting transfers and foreign silver, stability is your absolute power."}
                {player.secretCareerType === "flop" &&
                  "Hype precedes your footsteps, but consistency evaporates reality. A devastating trajectory where early potential fails completely."}
                {player.secretCareerType === "injury_prone" &&
                  "Brilliance cursed by chronic fragility. A heartbreaking narrative of immense talent repeatedly shadowed by the medical room."}
              </p>
            </div>
          )}

          {/* DNA */}
          {player.dna && player.dna.length > 0 && (
            <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 shadow-xs space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Football DNA</span>
              </h3>
              <div className="space-y-1.5">
                {player.dna.map((d, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center py-1 border-b border-[var(--border-color)]/50 last:border-b-0 text-xs"
                  >
                    <span className="text-[var(--text-secondary)] font-medium">{d.name}</span>
                    <span className="text-blue-600 dark:text-blue-400 font-mono font-bold tabular-nums">
                      {d.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 4: Collapsible Attributes Tracker */}
          {(() => {
            const attrs = activePlayer.attributes;
            const getAttrTier = (rawVal: number) => {
              const v = Math.round(rawVal ?? 0);
              if (v >= 90) {
                return {
                  text: "text-teal-700 dark:text-teal-300",
                  bar: "bg-teal-500",
                  bg: "bg-teal-500/10",
                  border: "border-teal-500/30",
                  badge: "bg-teal-500/15 text-teal-800 dark:text-teal-200",
                };
              }
              if (v >= 80) {
                return {
                  text: "text-emerald-700 dark:text-emerald-400",
                  bar: "bg-emerald-500",
                  bg: "bg-emerald-500/10",
                  border: "border-emerald-500/25",
                  badge: "bg-emerald-500/14 text-emerald-800 dark:text-emerald-200",
                };
              }
              if (v >= 70) {
                return {
                  text: "text-sky-700 dark:text-sky-400",
                  bar: "bg-sky-500",
                  bg: "bg-sky-500/10",
                  border: "border-sky-500/25",
                  badge: "bg-sky-500/12 text-sky-800 dark:text-sky-200",
                };
              }
              if (v >= 60) {
                return {
                  text: "text-amber-700 dark:text-amber-400",
                  bar: "bg-amber-500",
                  bg: "bg-amber-500/10",
                  border: "border-amber-500/25",
                  badge: "bg-amber-500/12 text-amber-800 dark:text-amber-200",
                };
              }
              if (v >= 45) {
                return {
                  text: "text-orange-700 dark:text-orange-400",
                  bar: "bg-orange-500",
                  bg: "bg-orange-500/10",
                  border: "border-orange-500/25",
                  badge: "bg-orange-500/12 text-orange-800 dark:text-orange-200",
                };
              }
              return {
                text: "text-rose-700 dark:text-rose-400",
                bar: "bg-rose-500",
                bg: "bg-rose-500/10",
                border: "border-rose-500/25",
                badge: "bg-rose-500/12 text-rose-800 dark:text-rose-200",
              };
            };

            const categorySummary = [
              {
                name: "PAC",
                desc: "Pace",
                val: Math.round(attrs.pace * 0.55 + attrs.acceleration * 0.45),
                subs: `Acc ${attrs.acceleration} · Spd ${attrs.pace}`,
                stats: [
                  { label: "Acceleration", val: attrs.acceleration },
                  { label: "Sprint Speed", val: attrs.pace },
                ],
              },
              {
                name: "SHO",
                desc: "Shooting",
                val: Math.round(
                  attrs.finishing * 0.45 +
                    attrs.positioning * 0.25 +
                    attrs.longShots * 0.2 +
                    attrs.penalties * 0.1,
                ),
                subs: `Fin ${attrs.finishing} · L.S ${attrs.longShots} · Pos ${attrs.positioning}`,
                stats: [
                  { label: "Positioning", val: attrs.positioning },
                  { label: "Finishing", val: attrs.finishing },
                  { label: "Shot Power", val: attrs.shotPower },
                  { label: "Long Shots", val: attrs.longShots },
                  { label: "Volleys", val: attrs.volleys },
                  { label: "Penalties", val: attrs.penalties },
                ],
              },
              {
                name: "PAS",
                desc: "Passing",
                val: Math.round(
                  attrs.passing * 0.4 +
                    attrs.vision * 0.3 +
                    attrs.crossing * 0.2 +
                    attrs.freeKicks * 0.1,
                ),
                subs: `Pas ${attrs.passing} · Vis ${attrs.vision} · Cro ${attrs.crossing}`,
                stats: [
                  { label: "Vision", val: attrs.vision },
                  { label: "Crossing", val: attrs.crossing },
                  { label: "Free Kicks", val: attrs.freeKicks },
                  { label: "Short Pass", val: attrs.passing },
                  { label: "Long Pass", val: attrs.longPassing },
                  { label: "Curve", val: attrs.curve },
                ],
              },
              {
                name: "DRI",
                desc: "Dribbling",
                val: Math.round(
                  attrs.dribbling * 0.5 +
                    attrs.ballControl * 0.3 +
                    attrs.agility * 0.2,
                ),
                subs: `Dri ${attrs.dribbling} · Agi ${attrs.agility} · Bal ${attrs.ballControl}`,
                stats: [
                  { label: "Agility", val: attrs.agility },
                  { label: "Balance", val: attrs.balance },
                  { label: "Reactions", val: attrs.reactions },
                  { label: "Ball Control", val: attrs.ballControl },
                  { label: "Dribbling", val: attrs.dribbling },
                  { label: "Composure", val: attrs.composure },
                ],
              },
              {
                name: "DEF",
                desc: "Defending",
                val: Math.round(
                  attrs.defensiveAwareness * 0.6 + attrs.tackling * 0.4,
                ),
                subs: `Awa ${attrs.defensiveAwareness} · Tac ${attrs.tackling}`,
                stats: [
                  { label: "Interceptions", val: attrs.interceptions },
                  { label: "Heading Accuracy", val: attrs.heading },
                  { label: "Def Awareness", val: attrs.defensiveAwareness },
                  { label: "Stand Tackle", val: attrs.tackling },
                  { label: "Slide Tackle", val: attrs.slidingTackle },
                ],
              },
              {
                name: "PHY",
                desc: "Physical",
                val: Math.round(
                  attrs.strength * 0.5 +
                    attrs.stamina * 0.3 +
                    attrs.heading * 0.2,
                ),
                subs: `Str ${attrs.strength} · Sta ${attrs.stamina} · Hea ${attrs.heading}`,
                stats: [
                  { label: "Jumping", val: attrs.jumping },
                  { label: "Stamina", val: attrs.stamina },
                  { label: "Strength", val: attrs.strength },
                  { label: "Aggression", val: attrs.aggression },
                ],
              },
            ];

            const tierLegend = [
              { label: "90+", dot: "bg-teal-500" },
              { label: "80+", dot: "bg-emerald-500" },
              { label: "70+", dot: "bg-sky-500" },
              { label: "60+", dot: "bg-amber-500" },
              { label: "45+", dot: "bg-orange-500" },
              { label: "<45", dot: "bg-rose-500" },
            ];

            return (
              <div data-tour="journey-attrs" className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAttrsCollapsed((prev) => !prev)}
                    aria-expanded={!isAttrsCollapsed}
                    className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)] hover:text-[var(--theme-accent)] transition-colors cursor-pointer whitespace-nowrap min-w-0"
                  >
                    <Dumbbell className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Attributes</span>
                    {isAttrsCollapsed ? (
                      <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    ) : (
                      <ChevronUp className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    )}
                  </button>

                  {!isAttrsCollapsed && (
                    <button
                      type="button"
                      data-tour="journey-attrs-detail-btn"
                      onClick={() => setShowDetailedAttrs(!showDetailedAttrs)}
                      className="text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] paper-darker px-2.5 py-1 rounded-md border border-[var(--border-color)] hover:border-[var(--theme-accent)]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {showDetailedAttrs ? "Summary" : "Detailed"}
                    </button>
                  )}
                </div>

                {!isAttrsCollapsed && (
                  <div className="mt-3">
                    {!showDetailedAttrs ? (
                      <div data-tour="journey-attrs-grid" className="grid grid-cols-3 gap-2">
                        {categorySummary.map((attr) => {
                          const tier = getAttrTier(attr.val);
                          return (
                            <button
                              key={attr.name}
                              type="button"
                              onClick={() => setShowDetailedAttrs(true)}
                              className={`${tier.bg} border ${tier.border} px-2.5 py-2 rounded-lg flex flex-col gap-1 text-left transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer`}
                              title={`${attr.desc}: ${attr.subs} (Click for detailed breakdown)`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10px] font-bold tracking-wider text-[var(--text-secondary)]">
                                  {attr.name}
                                </span>
                                <span className={`text-[15px] font-mono font-extrabold tabular-nums leading-none ${tier.text}`}>
                                  {attr.val}
                                </span>
                              </div>
                              <div className="h-1.5 bg-[var(--bg-primary)]/80 rounded-full overflow-hidden mt-0.5">
                                <div
                                  className={`h-full rounded-full ${tier.bar}`}
                                  style={{ width: `${Math.min(100, Math.max(0, attr.val))}%` }}
                                />
                              </div>
                              <span className="text-[9px] font-medium text-[var(--text-muted)] leading-none truncate">
                                {attr.desc}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="pt-2.5 border-t border-[var(--border-color)] space-y-3">
                        {categorySummary.map((group) => {
                          const groupTier = getAttrTier(group.val);
                          return (
                            <div key={group.name} className="space-y-1">
                              <div className="flex items-center justify-between pb-1 border-b border-[var(--border-color)]/70">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                                  {group.desc}
                                </span>
                                <span className={`text-[11px] font-mono font-extrabold tabular-nums px-1.5 py-0.5 rounded leading-none ${groupTier.badge}`}>
                                  {group.val}
                                </span>
                              </div>

                              <div className="divide-y divide-[var(--border-color)]/35">
                                {group.stats.map((stat) => {
                                  const v = Math.round(stat.val ?? 0);
                                  const tier = getAttrTier(v);
                                  return (
                                    <div
                                      key={stat.label}
                                      className="flex items-center justify-between gap-2 py-1 px-1 -mx-1 rounded hover:bg-[var(--bg-secondary)]/60 transition-colors"
                                    >
                                      <span className="text-[11px] font-medium text-[var(--text-secondary)] whitespace-nowrap">
                                        {stat.label}
                                      </span>
                                      <div className="flex items-center gap-2 shrink-0">
                                        <div className="w-11 h-1.5 rounded-full bg-[var(--border-color)]/60 overflow-hidden">
                                          <div
                                            className={`h-full rounded-full ${tier.bar}`}
                                            style={{ width: `${Math.min(100, Math.max(0, v))}%` }}
                                          />
                                        </div>
                                        <span className={`w-5 text-right text-[11px] font-mono font-bold tabular-nums leading-none ${tier.text}`}>
                                          {v}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}

                        <div className="pt-2 border-t border-[var(--border-color)]/70 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                          {tierLegend.map((item) => (
                            <span
                              key={item.label}
                              className="inline-flex items-center gap-1 text-[9px] font-mono font-semibold text-[var(--text-muted)] tabular-nums"
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                              {item.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </aside>

        {/* Main Content Area — Viewport-fitted desktop workspace with pinned phase stepper */}
        <div className={`flex-1 min-w-0 lg:h-full lg:min-h-0 flex flex-col gap-2 ${mobileJourneyView === "EVENT" ? "block" : "hidden lg:flex"}`} ref={actionContainerRef}>
          {/* Season Phase Stepper & Inline Pace / Skip Bar */}
          {phase !== "RETIRED" && (
            <div data-tour="journey-timeline" className="shrink-0 paper-bg border border-[var(--border-color)] rounded-xl px-3 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 shadow-2xs">
              {(() => {
                const steps = [
                  { id: "pre", label: "Pre-Season" },
                  { id: "h1", label: "1st Half" },
                  { id: "winter", label: "Winter" },
                  { id: "h2", label: "2nd Half" },
                  { id: "key", label: "Key Match" },
                  { id: "review", label: "Review" },
                  { id: "offseason", label: "Off-Season" },
                ];
                const activeStepIdx =
                  phase === "PRE_SEASON_HUB"
                    ? 0
                    : phase === "SIMULATION" && !state.isMidSeason
                      ? 1
                      : phase === "SCENARIO_1" || phase === "SCENARIO_1_B"
                        ? 1
                        : phase === "MID_SEASON_HUB" || phase === "JANUARY_WINDOW"
                          ? 2
                          : phase === "SCENARIO_2" || phase === "SCENARIO_2_B" || (phase === "SIMULATION" && state.isMidSeason)
                            ? 3
                            : phase === "KEY_MATCH" || phase === "KEY_MATCH_2" || phase === "POST_MATCH_PRESS" || phase === "POST_MATCH_PRESS_2"
                              ? 4
                              : phase === "SEASON_REVIEW" || phase === "INTERNATIONAL_TOURNAMENT"
                                ? 5
                                : 6;
                const isSkippableEvent =
                  phase === "SCENARIO_1" ||
                  phase === "SCENARIO_1_B" ||
                  phase === "SCENARIO_2" ||
                  phase === "SCENARIO_2_B" ||
                  phase === "POST_MATCH_PRESS" ||
                  phase === "POST_MATCH_PRESS_2" ||
                  phase === "FAN_INTERACTION";

                return (
                  <>
                    <div data-tour="journey-timeline-steps" className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0 py-0.5">
                      {steps.map((st, idx) => {
                        const isDone = idx < activeStepIdx;
                        const isCurrent = idx === activeStepIdx;
                        return (
                          <React.Fragment key={st.id}>
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                                isCurrent
                                  ? "font-bold text-[var(--theme-accent)]"
                                  : isDone
                                    ? "text-[var(--text-secondary)]"
                                    : "text-[var(--text-muted)] opacity-65"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  isCurrent
                                    ? "bg-[var(--theme-accent)]"
                                    : isDone
                                      ? "bg-emerald-500"
                                      : "bg-[var(--border-color)]"
                                }`}
                              />
                              <span>{st.label}</span>
                            </span>
                            {idx < steps.length - 1 && (
                              <ChevronRight className="w-3 h-3 text-[var(--text-muted)] opacity-35 shrink-0" />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 justify-between sm:justify-end">
                      <div
                        data-tour="journey-pace-toggle"
                        className="inline-flex items-center p-0.5 rounded-lg paper-darker border border-[var(--border-color)] text-[11px] font-semibold"
                        role="group"
                        aria-label="Season pacing mode"
                      >
                        <button
                          type="button"
                          onClick={() => togglePaceMode("streamlined")}
                          className={`px-2.5 py-0.5 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                            paceMode === "streamlined"
                              ? "bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-2xs"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          Streamlined
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePaceMode("full")}
                          className={`px-2.5 py-0.5 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                            paceMode === "full"
                              ? "bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-2xs"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          Full Story
                        </button>
                      </div>

                      {isSkippableEvent && (
                        <button
                          type="button"
                          onClick={() => {
                            playSound("tick");
                            setCurrentScenario(null);
                            setCurrentFanEvent(null);
                            advanceToNext();
                          }}
                          className="px-2.5 py-1 rounded-lg paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors"
                          title="Skip this optional event and move to the next milestone"
                        >
                          <FastForward className="w-3 h-3" />
                          <span>Skip Event</span>
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          <div
            ref={workspaceScrollRef}
            className={`flex-1 min-w-0 lg:min-h-0 custom-scrollbar ${
              phase === "SEASON_REVIEW" || phase === "SIMULATION"
                ? "lg:overflow-hidden"
                : "lg:overflow-y-auto lg:scroll-gpu-layer lg:pr-1 pb-2"
            }`}
          >
            {phase === "SIMULATION" && (
              <SeasonSimulationView
                stageData={activeSeasonStageData}
                simPeriod={simPeriod}
                simProgress={simProgress}
                simIntermediateStats={simIntermediateStats}
                simTickerLines={simTickerLines}
                onNextStage={advanceSimStep}
                clubName={
                  activeSeasonStageData?.leagueTable?.find((t) => t.isPlayerTeam)?.name ||
                  (() => {
                    const parts = (simPendingSeason?.club || "").split(/\s*(?:&|\/)\s*/).map((s) => s.trim()).filter(Boolean);
                    return parts.length > 1 ? parts[parts.length - 1] : parts[0];
                  })() ||
                  state.club?.name ||
                  "FC"
                }
                year={simPendingSeason?.year || state.year}
                playerPosition={activePlayer.position}
                selectedDecisions={selectedStageDecisions}
                onSelectDecision={handleSelectStageDecision}
                simStageNumber={simTimeline[simCurrentStep]?.stageNumber}
                simSeasonFraction={simTimeline[simCurrentStep]?.seasonFraction}
                simMode={simIsFirstHalfRef.current ? "first" : "second"}
                lastStepDelta={simLastStepDelta}
              />
            )}

            {(phase === "TRANSFER" ||
              phase === "JANUARY_WINDOW" ||
              phase === "SCENARIO_1" ||
              phase === "SCENARIO_1_B" ||
              phase === "SCENARIO_2" ||
              phase === "SCENARIO_2_B" ||
              phase === "POST_MATCH_PRESS" ||
              phase === "POST_MATCH_PRESS_2") &&
              currentScenario &&
              !isSimulating && (
                <div
                  key={`scenario-${currentScenario.id || phase}`}
                  className="paper-bg border border-[var(--border-color)] rounded-2xl shadow-sm overflow-hidden flex flex-col panel-enter"
                >
                  {/* Editorial Decision Header */}
                  <div className="px-4 py-3 sm:px-5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/60">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono mb-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-bold uppercase tracking-wider">
                        <span className="inline-flex items-center gap-1 text-[var(--theme-accent)]">
                          <Compass className="w-3.5 h-3.5 shrink-0" />
                          <span>{currentScenario.category || "Career Crossroads"}</span>
                        </span>
                        <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                        <span
                          className={`inline-flex items-center gap-1 ${
                            currentScenario.urgency === "High Stakes"
                              ? "text-rose-600 dark:text-rose-400"
                              : currentScenario.urgency === "Controversial"
                                ? "text-purple-600 dark:text-purple-400"
                                : "text-indigo-600 dark:text-indigo-400"
                          }`}
                        >
                          {currentScenario.urgency === "High Stakes" ? (
                            <Zap className="w-3 h-3 shrink-0" />
                          ) : currentScenario.urgency === "Controversial" ? (
                            <Flame className="w-3 h-3 shrink-0" />
                          ) : (
                            <Scale className="w-3 h-3 shrink-0" />
                          )}
                          <span>{currentScenario.urgency || "Crucial Decision"}</span>
                        </span>
                      </div>

                      <div className="text-[var(--text-muted)] flex items-center gap-1.5 tabular-nums">
                        <span>{state.club?.name || "Free Agent"}</span>
                        <span aria-hidden="true">·</span>
                        <span>Season {state.year}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center border ${
                          currentScenario.imageType === "press"
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
                            : currentScenario.imageType === "manager"
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25"
                              : "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/25"
                        }`}
                      >
                        {currentScenario.imageType === "press" ? (
                          <Mic className="w-5 h-5" />
                        ) : currentScenario.imageType === "manager" ? (
                          <Briefcase className="w-5 h-5" />
                        ) : (
                          <Newspaper className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="text-lg sm:text-2xl font-display font-black text-[var(--text-primary)] tracking-tight leading-snug">
                          {currentScenario.title}
                        </h2>
                      </div>
                    </div>

                    {/* Inline Live Standing Telemetry */}
                    <div className="mt-3 pt-2.5 border-t border-[var(--border-color)]/70 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                      <span>
                        Manager{" "}
                        <strong className={state.managerRel >= 70 ? "text-emerald-700 dark:text-emerald-400" : state.managerRel <= 40 ? "text-rose-700 dark:text-rose-400" : "text-amber-700 dark:text-amber-400"}>
                          {state.managerRel}%
                        </strong>
                      </span>
                      <span>
                        Fans{" "}
                        <strong className={state.fansRel >= 70 ? "text-emerald-700 dark:text-emerald-400" : "text-sky-700 dark:text-sky-400"}>
                          {state.fansRel}%
                        </strong>
                      </span>
                      <span>
                        Squad{" "}
                        <strong className={state.teammatesRel >= 70 ? "text-emerald-700 dark:text-emerald-400" : "text-indigo-700 dark:text-indigo-400"}>
                          {state.teammatesRel}%
                        </strong>
                      </span>
                      <span>
                        Fitness{" "}
                        <strong className={state.fitness >= 80 ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}>
                          {state.fitness}%
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Narrative Briefing + Transfer Offers + Structured Choices */}
                  <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col">
                    <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)] font-normal whitespace-pre-wrap max-w-3xl">
                      {currentScenario.description}
                    </p>

                    {currentScenario.customData?.offers && currentScenario.customData.offers.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {currentScenario.customData.offers.map((offer: any, idx: number) => {
                          const oClubName = offer?.club?.name || offer?.name || "Club";
                          return (
                            <div key={idx} className="paper-darker border border-[var(--border-color)] rounded-xl p-3.5 flex gap-3 items-start">
                              <div className="w-11 h-11 paper-bg rounded-lg border border-[var(--border-color)] flex items-center justify-center shrink-0">
                                <ClubLogo clubName={oClubName} year={state.year} className="w-8 h-8 object-contain" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-[var(--text-primary)] text-sm truncate">{oClubName}</h4>
                                <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums mt-0.5">
                                  <span className={offer?.isLoan ? "font-bold text-amber-700 dark:text-amber-400" : "font-bold text-emerald-700 dark:text-emerald-400"}>
                                    {offer?.isLoan ? "Loan" : "Permanent"}
                                  </span>
                                  <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                                  <span className="text-[var(--text-muted)]">{formatSalaryYearly(offer?.wageBonus || 0)}</span>
                                </div>
                                {offer?.description && (
                                  <p className="text-xs text-[var(--text-muted)] mt-1.5 line-clamp-2 leading-relaxed">
                                    {offer.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Interactive Decision Choices */}
                    <div className="space-y-2.5 pt-1">
                      <div className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        Choose Your Response ({currentScenario.choices.length} Options)
                      </div>
                      <div
                        className={`grid grid-cols-1 gap-2.5 ${
                          currentScenario.choices.length === 2 || currentScenario.choices.length === 4
                            ? "xl:grid-cols-2"
                            : ""
                        }`}
                      >
                        {currentScenario.choices.map((choice, idx) => {
                          const riskLabel =
                            choice.riskReward ||
                            (idx === 0 ? "Calculated Ambition" : idx === 1 ? "Safe & Steady" : "Selfless Leadership");
                          const riskTone = riskLabel.includes("High Risk")
                            ? "text-rose-700 dark:text-rose-400"
                            : riskLabel.includes("Selfless")
                              ? "text-indigo-700 dark:text-indigo-400"
                              : riskLabel.includes("Controversial")
                                ? "text-purple-700 dark:text-purple-400"
                                : "text-emerald-700 dark:text-emerald-400";

                          return (
                            <button
                              type="button"
                              key={idx}
                              onClick={() => handleScenarioChoice(idx)}
                              className="w-full text-left p-3 rounded-xl border border-[var(--border-color)] paper-darker hover:border-[var(--theme-accent)] hover:bg-[var(--bg-primary)] transition-all duration-150 group flex flex-col justify-between cursor-pointer"
                            >
                              <div className="flex items-start gap-3 w-full">
                                <span className="w-6 h-6 rounded-md paper-bg border border-[var(--border-color)] group-hover:border-[var(--theme-accent)] group-hover:text-[var(--theme-accent)] text-[11px] font-mono font-bold text-[var(--text-muted)] flex items-center justify-center shrink-0 mt-0.5 tabular-nums transition-colors">
                                  0{idx + 1}
                                </span>
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className={`text-[10px] font-mono uppercase font-bold tracking-wider ${riskTone}`}>
                                    {riskLabel}
                                  </div>
                                  <span className="text-sm font-bold text-[var(--text-primary)] leading-snug block">
                                    {choice.text}
                                  </span>
                                  {choice.agentCounsel && (
                                    <p className="text-[11px] text-[var(--text-muted)] italic leading-snug pt-0.5">
                                      "{choice.agentCounsel}"
                                    </p>
                                  )}
                                </div>
                                <ChevronRight className="w-4 h-4 text-[var(--text-faint)] group-hover:text-[var(--theme-accent)] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                              </div>
                              {renderChoiceEffects(choice.effectText)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            {(phase === "KEY_MATCH" || phase === "KEY_MATCH_2") &&
              currentKeyMatch &&
              !isSimulating && (
                <div
                  key={`key_match_${currentKeyMatch.id || phase}`}
                  className="paper-bg border border-[var(--border-color)] rounded-2xl shadow-sm overflow-hidden flex flex-col panel-enter"
                >
                  {/* Key Match Header */}
                  <div className="px-4 py-3 sm:px-5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/60">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono mb-2">
                      <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                        <Zap className="w-3.5 h-3.5 shrink-0" />
                        <span>{currentKeyMatch.category || "Decisive Matchday Climax"} · Live Pitch Decision</span>
                      </span>
                      <span className="text-[var(--text-muted)] tabular-nums">
                        {state.club?.name} · Season {state.year}
                      </span>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/25 flex items-center justify-center shrink-0">
                        <Zap className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="text-lg sm:text-2xl font-display font-black text-[var(--text-primary)] tracking-tight leading-snug">
                          {currentKeyMatch.title}
                        </h2>
                        {latestSeasonResult && (
                          <div className="mt-1 text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                            Campaign Output: {latestSeasonResult.goals}G · {latestSeasonResult.assists}A · {latestSeasonResult.averageRating?.toFixed(2)} Avg Rating
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col">
                    <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap max-w-3xl">
                      {currentKeyMatch.description}
                    </p>

                    <div className="space-y-2.5 pt-1">
                      <div className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        Make Your Matchday Call ({currentKeyMatch.choices.length} Options)
                      </div>
                      <div
                        className={`grid grid-cols-1 gap-2.5 ${
                          currentKeyMatch.choices.length === 2 || currentKeyMatch.choices.length === 4
                            ? "xl:grid-cols-2"
                            : ""
                        }`}
                      >
                        {currentKeyMatch.choices.map((choice, idx) => {
                          const riskLabel =
                            choice.riskReward ||
                            (idx === 0 ? "High Risk / High Reward" : idx === 1 ? "Selfless Leadership" : "Calculated Ambition");
                          const riskTone = riskLabel.includes("High Risk")
                            ? "text-rose-700 dark:text-rose-400"
                            : riskLabel.includes("Selfless")
                              ? "text-indigo-700 dark:text-indigo-400"
                              : "text-emerald-700 dark:text-emerald-400";

                          return (
                            <button
                              type="button"
                              key={idx}
                              onClick={() => handleKeyMatchChoice(idx)}
                              className="w-full text-left p-3 rounded-xl border border-[var(--border-color)] paper-darker hover:border-rose-500/70 hover:bg-[var(--bg-primary)] transition-all duration-150 group flex flex-col justify-between cursor-pointer"
                            >
                              <div className="flex items-start gap-3 w-full">
                                <span className="w-6 h-6 rounded-md paper-bg border border-[var(--border-color)] group-hover:border-rose-500/60 group-hover:text-rose-600 dark:group-hover:text-rose-400 text-[11px] font-mono font-bold text-[var(--text-muted)] flex items-center justify-center shrink-0 mt-0.5 tabular-nums transition-colors">
                                  0{idx + 1}
                                </span>
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className={`text-[10px] font-mono uppercase font-bold tracking-wider ${riskTone}`}>
                                    {riskLabel}
                                  </div>
                                  <span className="text-sm font-bold text-[var(--text-primary)] leading-snug block">
                                    {choice.text}
                                  </span>
                                  {choice.agentCounsel && (
                                    <p className="text-[11px] text-[var(--text-muted)] italic leading-snug pt-0.5">
                                      "{choice.agentCounsel}"
                                    </p>
                                  )}
                                </div>
                                <ChevronRight className="w-4 h-4 text-[var(--text-faint)] group-hover:text-rose-600 dark:group-hover:text-rose-400 group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                              </div>
                              {renderChoiceEffects(choice.effectText)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}


            {phase === "INTERNATIONAL_TOURNAMENT" && state.activeTournament && (
              <InternationalTournamentPanel
                player={activePlayer}
                state={state}
                tournamentData={state.activeTournament}
                onProgress={(t) => setState({ ...state, activeTournament: t })}
                onComplete={(finishedTournament) => {
                  let completedTournament = finishedTournament;
                  if (completedTournament && completedTournament.currentStage !== "FINISHED") {
                    completedTournament = simulateFullTournament(completedTournament, activePlayer.ovr || 80);
                  }

                  const updatedPlayer = { ...activePlayer };
                  const newSeasons = [...(updatedPlayer.careerSeasons || [])];
                  
                  // Modify the last season with tournament stats
                  if (newSeasons.length > 0) {
                     const lastSeasonIndex = newSeasons.length - 1;
                     const targetSeason = { ...newSeasons[lastSeasonIndex] };
                     
                     targetSeason.nationalMatches = (targetSeason.nationalMatches || 0) + completedTournament.playerStats.matches;
                     targetSeason.nationalGoals = (targetSeason.nationalGoals || 0) + completedTournament.playerStats.goals;
                     targetSeason.nationalAssists = (targetSeason.nationalAssists || 0) + completedTournament.playerStats.assists;
                     targetSeason.internationalTournament = completedTournament;
                     
                     if (completedTournament.winner === activePlayer.nation) {
                        const currentTrophies = targetSeason.trophies || [];
                        if (!currentTrophies.includes(completedTournament.type)) {
                          targetSeason.trophies = [...currentTrophies, completedTournament.type];
                        }
                        // Massive Boost for winning
                        updatedPlayer.hiddenAttributes = {
                          ...updatedPlayer.hiddenAttributes,
                          clutchFactor: Math.min(100, (updatedPlayer.hiddenAttributes?.clutchFactor || 50) + 15)
                        };
                     } else if (!completedTournament.isPlayerEliminated && completedTournament.currentStage === "FINISHED") {
                        // Reached final but lost
                        updatedPlayer.hiddenAttributes = {
                          ...updatedPlayer.hiddenAttributes,
                          clutchFactor: Math.min(100, (updatedPlayer.hiddenAttributes?.clutchFactor || 50) + 5)
                        };
                     }
                     
                     // Boost Reputation massively for just playing well
                     const avgRating = completedTournament.playerStats.matches > 0
                       ? completedTournament.playerStats.ratings.reduce((a: number, b: number) => a + b, 0) / completedTournament.playerStats.matches
                       : 0;
                     if (completedTournament.playerStats.goals > 3 || avgRating > 7.5) {
                        updatedPlayer.hiddenAttributes = {
                          ...updatedPlayer.hiddenAttributes,
                          clutchFactor: Math.min(100, (updatedPlayer.hiddenAttributes?.clutchFactor || 50) + 10)
                        };
                     }
                     
                     newSeasons[lastSeasonIndex] = targetSeason;
                     updatedPlayer.careerSeasons = newSeasons;
                     setLatestSeasonResult(targetSeason);
                  }
                  
                  // Update current phase and state
                  const newState = { 
                    ...state, 
                    activeTournament: completedTournament,
                    reputation: Math.min(100, state.reputation + (completedTournament.winner === activePlayer.nation ? 30 : completedTournament.playerStats.matches * 3))
                  };
                  
                  setActivePlayer(updatedPlayer);
                  if ((newState as any).playstyleEvolution) {
      const evo = (newState as any).playstyleEvolution;
      setActivePlayer(prev => ({
        ...prev,
        position: evo.newPosition || prev.position,
        attributes: Object.keys(prev.attributes).reduce((acc, key) => {
          acc[key] = Math.max(1, Math.min(99, (prev.attributes[key] || 50) + (evo.adjustments[key] || 0)));
          return acc;
        }, {} as any)
      }));
      delete (newState as any).playstyleEvolution;
    }

    setState(newState);
                  if (newState.isRetired) {
                    setPhase("RETIRED");
                  } else {
                    setPhase("SEASON_REVIEW");
                    setReviewTab("overview");
                  }
                }}
              />
            )}

            {phase === "SEASON_REVIEW" &&
              latestSeasonResult &&
              !isSimulating && (
                <SeasonReviewPanel
                  player={activePlayer}
                  state={state}
                  season={latestSeasonResult}
                  reviewTab={reviewTab}
                  setReviewTab={setReviewTab}
                  showRetireConfirm={showRetireConfirm}
                  setShowRetireConfirm={setShowRetireConfirm}
                  handleManualRetire={handleManualRetire}
                  advanceToNext={() => advanceToNext()}
                  playSound={playSound}
                />
              )}

            {phase === "AGENT_CALL" && state.pendingNegotiation && (
              <div
                key="agent_call"
                className="paper-bg border border-[var(--border-color)] rounded-2xl shadow-sm overflow-hidden h-full flex flex-col items-center justify-center relative p-6 panel-enter"
              >
                <div className="absolute inset-0 paper-bg z-0"></div>
                <div className="absolute inset-0  z-0"></div>

                <div className="z-10 flex flex-col items-center">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl paper-darker border-2 border-[var(--border-color)] flex items-center justify-center mb-5 shadow-md">
                    <span className="font-display font-black text-3xl sm:text-4xl text-[var(--text-primary)] tracking-tight select-none">
                      {state.currentAgent?.icon || agentInitials}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-1 font-display tracking-tight text-center">
                    {activeAgentName}
                  </h2>
                  <p className="text-xs font-mono text-[var(--text-muted)] mb-2 text-center">
                    {state.currentAgent?.specializationName || "Official Representative"}
                  </p>
                  <p className="text-indigo-600 dark:text-indigo-400 font-semibold text-sm sm:text-base mb-10 text-center">
                    {state.isMidSeason
                      ? `Incoming Transfer Call · ${state.pendingNegotiation.club?.name || "Suitor Club"} (January Window)`
                      : `Incoming Transfer Call · ${state.pendingNegotiation.club?.name || "Suitor Club"}`}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 w-full max-w-sm">
                    <button
                      onClick={() => {
                        playSound("tick");
                        setShowNegotiationModal(true);
                      }}
                      className="flex-1 bg-green-500 hover:bg-green-400 text-[var(--text-primary)] rounded-md p-4 sm:p-5 shadow-sm transition-all transform hover:scale-105 flex items-center justify-center gap-3 font-bold text-lg"
                    >
                      <Phone className="w-6 h-6" />
                      Answer
                    </button>
                    <button
                      onClick={() => {
                        playSound("tick");
                        const cancelledState = { ...state };
                        delete cancelledState.pendingNegotiation;
                        setState(cancelledState);
                        
                        if (cancelledState.careerSeasons && cancelledState.careerSeasons.length > 0) {
                           if (cancelledState.isMidSeason) {
                             setPhase("MID_SEASON_HUB");
                             setPrepPointsLeft(MID_SEASON_AP_BUDGET);
                             setCompletedActions([]);
                             setHubTab("agent");
                           } else {
                             setPhase("SEASON_INTRO");
                             setPrepPointsLeft(PRE_SEASON_AP_BUDGET);
                             setCompletedActions([]);
                             if (isTournamentYear(cancelledState.year, activePlayer.nation)) {
                               setHubTab("international");
                             } else {
                               setHubTab("training");
                             }
                           }
                           setCurrentScenario(null);
                        } else {
                           setCurrentScenario(
                             generateTransferOffers(
                               cancelledState,
                               false,
                               activePlayer,
                             ),
                           );
                           setPhase("TRANSFER");
                        }
                      }}
                      className="flex-none paper-bg hover:bg-red-500/40 border border-[var(--border-color)] text-[#b91c1c] rounded-md p-4 sm:p-5 transition-all transform hover:scale-105 flex items-center justify-center"
                    >
                      <PhoneOff className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {phase === "CONTRACT_SIGNING" && state.pendingTransfer && (() => {
              const signingClub = state.futureTransfer?.club || state.pendingTransfer?.club || state.club;
              const signingManager = state.futureTransfer?.manager || state.pendingTransfer?.manager || state.manager;
              const clubName = signingClub?.name || "FC";
              const managerName = signingManager?.name || "Manager";

              return (
                <div
                  key="contract_signing"
                  className="paper-bg border border-[var(--border-color)] rounded-2xl p-4 sm:p-6 shadow-xl flex flex-col panel-enter"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 paper-bg rounded-sm flex items-center justify-center text-xl text-amber-500 border border-[var(--border-color)]">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-display tracking-wide uppercase font-black text-[var(--text-primary)] leading-tight">
                        Official Contract Signing
                      </h2>
                      <p className="text-amber-500 font-bold uppercase tracking-widest text-[11px] mt-0.5">
                        Effective: {state.isMidSeason ? `January Transfer Window (${state.year})` : `Summer Window (July 1st, ${state.year})`}
                      </p>
                    </div>
                  </div>

                  <div className="max-w-2xl mx-auto w-full my-auto">
                    <RealisticContractPaper
                      clubName={clubName}
                      clubLeague={signingClub?.league}
                      playerName={activePlayer.name}
                      playerPosition={activePlayer.position}
                      contractLengthYears={state.futureTransfer?.contractLength || 3}
                      roleAtClub={state.pendingTransfer?.contractDetails?.squadRole || "Important Player"}
                      weeklyWage={state.pendingTransfer?.transferInfo?.wage || signingClub?.wage || state.currentWage || 10}
                      yearlyWage={formatSalaryYearly(state.pendingTransfer?.transferInfo?.wage || signingClub?.wage || state.currentWage || 10)}
                      signingOnFee={state.pendingTransfer?.contractDetails?.signingBonus || ((state.pendingTransfer?.transferInfo?.wage || signingClub?.wage || state.currentWage || 10) * 3)}
                      releaseClause={state.pendingTransfer?.contractDetails?.releaseClause}
                      transferFee={state.pendingTransfer?.transferInfo?.fee || 0}
                      goalBonus={state.pendingTransfer?.contractDetails?.goalBonus}
                      assistBonus={state.pendingTransfer?.contractDetails?.assistBonus}
                      cleanSheetBonus={state.pendingTransfer?.contractDetails?.cleanSheetBonus}
                      trophyBonus={state.pendingTransfer?.contractDetails?.trophyBonus}
                      contractType={
                        state.futureTransfer?.isLoan
                          ? "LOAN"
                          : (state.pendingTransfer?.transferInfo?.fee || 0) <= 0
                            ? "FREE_TRANSFER"
                            : "TRANSFER"
                      }
                      effectiveDate={state.isMidSeason ? `January ${state.year}` : `July ${state.year}`}
                      seasonYear={state.year}
                      isSigned={false}
                      savedSignature={activePlayer.savedSignature}
                      interactive={true}
                      showHandsAndDesk={true}
                      managerName={managerName}
                      onSign={(signatureDataUrl) => {
                        playSound("milestone");
                        const signedWage = state.pendingTransfer?.transferInfo?.wage || signingClub?.wage || state.currentWage || 10;
                        const signedYears = state.futureTransfer?.isLoan ? 1 : (state.futureTransfer?.contractLength || 3);
                        const signedBonusK = state.pendingTransfer?.contractDetails?.signingBonus ?? Math.round(signedWage * 3);
                        const isLoanSigning = Boolean(state.futureTransfer?.isLoan || state.pendingTransfer?.contractDetails?.isLoan);

                        const contractMemorabilia = {
                          id: makeUniqueId("contract"),
                          type: "contract" as const,
                          title: `${clubName} Professional Contract`,
                          description: `Signed ${signedYears}-year professional contract with ${clubName} securing ${formatSalaryWeekly(signedWage)} under manager ${managerName}.`,
                          year: state.year,
                          club: clubName,
                          fanName: "The Board",
                          signatureDataUrl: signatureDataUrl || undefined,
                          dateCollected: new Date().toISOString(),
                          reputationBoost: 4,
                        };

                        setActivePlayer((prev) => ({
                          ...prev,
                          club: clubName,
                          savedSignature: signatureDataUrl || prev.savedSignature,
                          memorabilia: [
                            ...(prev.memorabilia || []),
                            contractMemorabilia,
                          ],
                        }));

                        showToast(
                          `Contract signed with ${clubName}!`,
                          "success",
                        );

                        const isFirstContract = (state.careerSeasons?.length || 0) === 0;
                        const nextFeed = isFirstContract
                          ? initSocialFeed(activePlayer, state.year, signingClub, {
                              clubTier: signingClub?.tier,
                              league: signingClub?.league,
                              clubReputation: signingClub?.reputation,
                              ovr: state.ovr,
                              fans: state.fans,
                              reputation: state.reputation,
                              contractYears: signedYears,
                              stage: "debut",
                            })
                          : [
                              ...buildTransferSocialPosts(activePlayer, state.year, signingClub, {
                                clubTier: signingClub?.tier,
                                league: signingClub?.league,
                                clubReputation: signingClub?.reputation,
                                ovr: state.ovr,
                                fans: state.fans,
                                reputation: state.reputation,
                                stage: isLoanSigning ? "loan" : "transfer",
                                fromClubName: state.club?.name,
                                transferFee: state.pendingTransfer?.transferInfo?.fee || 0,
                                weeklyWage: signedWage,
                                contractYears: signedYears,
                              }),
                              ...(state.socialFeed || []),
                            ].slice(0, 30);

                        const commissionPct = state.currentAgent?.commissionPercent || 0;
                        const netSigningBonusMoney = isFirstContract
                          ? 0
                          : Math.round(signedBonusK * (1 - commissionPct / 100)) * 1000;

                        const resolvedContractDetails = state.pendingTransfer?.contractDetails || {
                          wage: signedWage,
                          yearsLeft: signedYears,
                          totalYears: signedYears,
                          squadRole: "Key Player" as const,
                          signingBonus: signedBonusK,
                          goalBonus: activePlayer.position === "GK" ? 0 : 5,
                          assistBonus: 3,
                          cleanSheetBonus: activePlayer.position === "GK" ? 5 : 0,
                          trophyBonus: 25,
                          releaseClause: null,
                          loyaltyBonus: Math.round(signedWage * 2),
                          isLoan: isLoanSigning,
                          agentCommissionPercent: commissionPct,
                        };

                        // Proceed
                        const updatedState: JourneyState = {
                          ...state,
                          club: signingClub,
                          parentClub: isLoanSigning ? state.club : undefined,
                          manager: signingManager,
                          currentWage: signedWage,
                          contractYearsLeft: signedYears,
                          contractDetails: resolvedContractDetails,
                          squadRole: resolvedContractDetails.squadRole || state.squadRole,
                          money:
                            (typeof state.money === "number" && Number.isFinite(state.money) ? state.money : 0) +
                            (Number.isFinite(netSigningBonusMoney) ? netSigningBonusMoney : 0),
                          hasSignedThisSeason: true,
                          signedContractPeriod: { year: state.year, isMidSeason: Boolean(state.isMidSeason) },
                          contractLockoutMonthsRemaining: 6,
                          contractSignedDate: state.isMidSeason ? `January ${state.year}` : `July ${state.year}`,
                          interestedClubs: [], // Removed for 6 months after signing
                          socialFeed: nextFeed,
                        };
                        delete updatedState.pendingTransfer;
                        delete updatedState.futureTransfer;
                        if (updatedState.pendingNegotiation) delete updatedState.pendingNegotiation;
                        setState(updatedState);
                        setCurrentScenario(null);
                        setLatestSeasonResult(null);

                        if ((updatedState.careerSeasons?.length || 0) === 0) {
                          setPrepPointsLeft(PRE_SEASON_AP_BUDGET);
                          setCompletedActions([]);
                          setHubTab("training");
                          setPhase("SEASON_INTRO");
                        } else if (updatedState.isMidSeason) {
                          setPrepPointsLeft(MID_SEASON_AP_BUDGET);
                          setCompletedActions([]);
                          setHubTab("agent");
                          setPhase("MID_SEASON_HUB");
                        } else {
                          setPrepPointsLeft(PRE_SEASON_AP_BUDGET);
                          setCompletedActions([]);
                          setHubTab(
                            isTournamentYear(updatedState.year, activePlayer.nation)
                              ? "international"
                              : "training",
                          );
                          setPhase("SEASON_INTRO");
                        }
                      }}
                    />
                  </div>
                </div>
              );
            })()}

            {(phase === "PRE_SEASON_HUB" || phase === "MID_SEASON_HUB") && (
              <div
                key={phase}
                className="paper-bg border border-[var(--border-color)] rounded-2xl p-3 sm:p-3.5 shadow-xs flex flex-col relative panel-enter"
              >
                {/* Consolidated Workspace Header: Context, Resources & Simulation Controls */}
                <div className="space-y-2 pb-2.5 border-b border-[var(--border-color)]">
                  <div data-tour="journey-header" className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                    {/* Left: Activity Title & Season Context */}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
                        <span className="text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                          {phase === "MID_SEASON_HUB" ? "Winter Window" : "Pre-Season"}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums text-[var(--text-secondary)]">
                          Season {state.year}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-indigo-600 dark:text-indigo-400 tabular-nums">
                          {journeyHudMetrics.eraLeague.eraDisplayName} ({journeyHudMetrics.eraLeague.teamCount} Teams · {journeyHudMetrics.eraLeague.pointsPerWin} Pts/W)
                        </span>
                        {journeyHudMetrics.eraCont && (
                          <>
                            <span aria-hidden="true" className="hidden md:inline">·</span>
                            <span className="hidden md:inline truncate max-w-[220px]">
                              {journeyHudMetrics.eraCont.name}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h2 className="text-xl sm:text-2xl font-display tracking-tight font-extrabold text-[var(--text-primary)] leading-tight">
                          {phase === "MID_SEASON_HUB" ? "January Window Hub" : "Pre-Season Hub"}
                        </h2>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-mono tabular-nums text-[var(--text-muted)]">
                          <span data-tour="journey-finances">
                            Wage <strong className="text-[var(--text-primary)]">{formatSalaryYearly(state.currentWage || 0)}</strong>
                            <span aria-hidden="true" className="opacity-40 mx-1.5">·</span>
                            Bank <strong className="text-emerald-700 dark:text-emerald-400">{getCurrency()}{(state.money || 0).toLocaleString()}</strong>
                          </span>
                          <span aria-hidden="true" className="opacity-40">·</span>
                          <span data-tour="journey-ap" className="text-amber-700 dark:text-amber-400 font-bold">
                            {prepPointsLeft} AP
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Secondary Context Actions + Primary Simulation Controls */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        data-tour="journey-contract-btn"
                        onClick={() => {
                          playSound("click");
                          if ((state.contractYearsLeft || 0) <= 0) {
                            setShowFreeAgencyHub(true);
                          } else {
                            handleSelectHubTab("transfer_market");
                            showToast(
                              (state.contractYearsLeft || 0) === 1
                                ? `Final contract year at ${(state.club?.name || "FC")}. Review extension terms below.`
                                : `Opened Contract & Financial Hub (${state.contractYearsLeft}Y remaining).`,
                              "info"
                            );
                          }
                        }}
                        className={`h-8 px-2.5 rounded-lg text-xs font-semibold transition-colors border flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                          (state.contractYearsLeft || 0) <= 0
                            ? "bg-rose-600 hover:bg-rose-500 text-white border-rose-500"
                            : (state.contractYearsLeft || 0) === 1
                              ? "bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border-amber-500/40"
                              : "paper-darker hover:border-[var(--theme-accent)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border-color)]"
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {(state.contractYearsLeft || 0) <= 0
                            ? "Free Agent — Sign Now"
                            : (state.contractYearsLeft || 0) === 1
                              ? "Contract: 1Y (Renew)"
                              : `Contract: ${state.contractYearsLeft}Y`}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-tour="journey-era-db-btn"
                        onClick={() => setShowHistoricalDbModal(true)}
                        className="h-8 px-2.5 rounded-lg paper-darker hover:border-[var(--theme-accent)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-color)] text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        title={`Inspect ${state.year} Era Clubs, Logos & Competition Formats`}
                      >
                        <Database className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
                        <span>{state.year} DB</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          playSound("click");
                          openTour("career_journey");
                        }}
                        className="h-8 px-2.5 rounded-lg paper-darker hover:border-[var(--theme-accent)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-color)] text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        title="Replay Interactive Career Journey Tour"
                      >
                        <Compass className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                        <span>Tour</span>
                      </button>

                      <div className="hidden sm:block w-px h-5 bg-[var(--border-color)] mx-0.5" />

                      <button
                        type="button"
                        data-tour="journey-kickoff-btn"
                        onClick={() => {
                          if ((state.contractYearsLeft || 0) <= 0) {
                            showToast("You are a Free Agent! You must sign a contract before starting the season.", "warning");
                            setShowFreeAgencyHub(true);
                          } else {
                            playSound("whistle");
                            advanceToNext();
                          }
                        }}
                        title={phase === "MID_SEASON_HUB" ? "Resume Season (Jan – May)" : "Kickoff Season (Aug – Dec)"}
                        className="h-8 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap shadow-xs"
                      >
                        <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span>{phase === "MID_SEASON_HUB" ? "Resume Season" : "Kickoff Season"}</span>
                      </button>

                      <button
                        type="button"
                        data-tour="journey-sim-btn"
                        onClick={handleSimulateSeason}
                        disabled={isSimulating}
                        title="Fast-Simulate Full Season"
                        className="h-8 px-3 rounded-lg bg-[var(--theme-accent)] hover:opacity-90 text-[var(--bg-primary)] text-xs font-bold flex items-center gap-1.5 transition-opacity cursor-pointer shrink-0 disabled:opacity-50 whitespace-nowrap"
                      >
                        <FastForward className="w-3.5 h-3.5 shrink-0" />
                        <span>Sim</span>
                      </button>
                    </div>
                  </div>

                  {/* Unified 2-Tier Hub Navigation */}
                  {(() => {
                    const sponsorBadge = getPendingSponsorCount();
                    const mediaBadge = getPendingInterviewCount();
                    const showLifestyle = Boolean(activePlayer.lifestyle?.enabled);
                    const showInternational = true;

                    type JourneyTabId = typeof hubTab;
                    type JourneyGroupId = "pitch" | "deals" | "media" | "identity";

                    const latestCareerSeason = (state.careerSeasons || activePlayer.careerSeasons || []).slice(-1)[0] || null;
                    const activeLeaderCount = getSeasonStatLeaders(latestCareerSeason).length;

                    const journeyGroups: Array<{
                      id: JourneyGroupId;
                      label: string;
                      badgeCount?: number;
                      tabs: Array<{
                        id: JourneyTabId;
                        label: string;
                        tourId: string;
                        icon: React.ComponentType<{ className?: string }>;
                        count?: number;
                      }>;
                    }> = [
                      {
                        id: "pitch",
                        label: "Pitch & Growth",
                        badgeCount: activeLeaderCount > 0 ? activeLeaderCount : undefined,
                        tabs: [
                          { id: "overview", label: "Overview", tourId: "journey-tab-overview", icon: Star },
                          { id: "stats", label: "Stats", tourId: "journey-tab-stats", icon: BarChart2, count: activeLeaderCount > 0 ? activeLeaderCount : undefined },
                          { id: "training", label: "Training", tourId: "journey-tab-training", icon: Dumbbell },
                          ...(showInternational
                            ? [{ id: "international" as const, label: "International", tourId: "journey-tab-international", icon: Globe }]
                            : []),
                        ],
                      },
                      {
                        id: "deals",
                        label: "Agent & Deals",
                        badgeCount: sponsorBadge > 0 ? sponsorBadge : undefined,
                        tabs: [
                          { id: "agent", label: "Agent Hub", tourId: "journey-tab-agent", icon: Briefcase },
                          { id: "transfer_market", label: "Contracts & Market", tourId: "journey-tab-transfer_market", icon: Globe },
                          { id: "sponsors", label: "Sponsors", tourId: "journey-tab-sponsors", icon: Building2, count: sponsorBadge > 0 ? sponsorBadge : undefined },
                        ],
                      },
                      {
                        id: "media",
                        label: "Press & Life",
                        badgeCount: mediaBadge > 0 ? mediaBadge : undefined,
                        tabs: [
                          { id: "interviews", label: "Media", tourId: "journey-tab-interviews", icon: Mic, count: mediaBadge > 0 ? mediaBadge : undefined },
                          { id: "social", label: "Social Feed", tourId: "journey-tab-social", icon: MessageSquare },
                          { id: "assets", label: "Assets", tourId: "journey-tab-assets", icon: Coins },
                          ...(showLifestyle
                            ? [{ id: "lifestyle" as const, label: "Lifestyle", tourId: "journey-tab-lifestyle", icon: Heart }]
                            : []),
                        ],
                      },
                      {
                        id: "identity",
                        label: "Player Look",
                        tabs: [
                          { id: "lookbook", label: "Avatar", tourId: "journey-tab-lookbook", icon: User },
                          { id: "player_card", label: "FUT Card", tourId: "journey-tab-player_card", icon: Star },
                        ],
                      },
                    ];

                    const activeGroup =
                      journeyGroups.find((g) => g.tabs.some((t) => t.id === hubTab)) || journeyGroups[0];

                    return (
                      <div className="space-y-2 pt-0.5">
                        {/* Tier 1: Domain Group Switcher + Tab Tour */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar p-1 rounded-lg paper-darker border border-[var(--border-color)] max-w-full">
                            {journeyGroups.map((group) => {
                              const isGroupActive = group.id === activeGroup.id;
                              return (
                                <button
                                  key={group.id}
                                  type="button"
                                  onClick={() => {
                                    if (!isGroupActive) {
                                      handleSelectHubTab(group.tabs[0].id);
                                    }
                                  }}
                                  className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                                    isGroupActive
                                      ? "bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-2xs"
                                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                                  }`}
                                >
                                  <span>{group.label}</span>
                                  {group.badgeCount !== undefined && (
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono leading-none tabular-nums bg-[var(--theme-accent)]/15 text-[var(--theme-accent)] font-bold">
                                      {group.badgeCount}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {!completedActions.includes(`captain_speech_${phase}`) && (
                              <button
                                type="button"
                                onClick={() => {
                                  playSound("tick");
                                  setCompletedActions((prev) => [...prev, `captain_speech_${phase}`]);
                                  setState((s) => ({
                                    ...s,
                                    teammatesRel: Math.min(100, (s.teammatesRel || 50) + 12),
                                    morale: Math.min(100, (s.morale || 50) + 10),
                                    managerRel: Math.min(100, (s.managerRel || 50) + 6),
                                    historyEvents: [
                                      ...s.historyEvents,
                                      `Delivered an inspiring players-only dressing room speech at ${(s.club?.name || "FC")}.`,
                                    ],
                                  }));
                                  showToast("🗣️ Locker room speech delivered! +12 Chemistry, +10 Morale, +6 Manager Trust", "success");
                                }}
                                title="Deliver Captain's Locker Room Speech (+12 Chemistry, +10 Morale, +6 Manager Trust)"
                                className="h-8 px-2.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                              >
                                <Shield className="w-3.5 h-3.5 shrink-0" />
                                <span>Rally Squad</span>
                              </button>
                            )}
                            {activeTabTourConfig && (
                              <button
                                type="button"
                                onClick={() => {
                                  playSound("click");
                                  openTour(activeTabTourConfig.id);
                                }}
                                title={`Replay ${activeTabTourConfig.title}`}
                                aria-label={`Replay ${activeTabTourConfig.title}`}
                                className="w-8 h-8 rounded-lg paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-muted)] hover:text-[var(--theme-accent)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                              >
                                <HelpCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Tier 2: Sub-Tabs for Active Group */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {activeGroup.tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = hubTab === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                data-tour={tab.tourId}
                                aria-selected={isActive}
                                onClick={() => handleSelectHubTab(tab.id)}
                                className={`whitespace-nowrap h-8 px-3 rounded-lg text-xs font-semibold transition-colors border flex items-center gap-1.5 cursor-pointer ${
                                  isActive
                                    ? "bg-[var(--theme-accent)] text-[var(--bg-primary)] border-[var(--theme-accent)] shadow-2xs"
                                    : "paper-darker text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)] hover:border-[var(--theme-accent)]/60"
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5 shrink-0" />
                                <span>{tab.label}</span>
                                {tab.count !== undefined && (
                                  <span
                                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded leading-none tabular-nums ${
                                      isActive
                                        ? "bg-black/20 text-current"
                                        : "bg-[var(--theme-accent)]/15 text-[var(--theme-accent)]"
                                    }`}
                                  >
                                    {tab.count}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div ref={hubBodyRef} data-tour="journey-tab-body" className="min-w-0 pt-3">
                {hubTab === "overview" && (
                  <SeasonOverviewTab
                    player={activePlayer}
                    state={state}
                    prepPointsLeft={prepPointsLeft}
                    onNavigateTab={(tab) => handleSelectHubTab(tab)}
                    onOpenFreeAgency={() => setShowFreeAgencyHub(true)}
                    onOpenHistoricalDatabase={() => setShowHistoricalDbModal(true)}
                  />
                )}

                {hubTab === "stats" && (
                  <PlayerStatsPage player={activePlayer} state={state} />
                )}

                {hubTab === "training" && (
                  <TrainingHub 
                    player={activePlayer} 
                    setPlayer={setActivePlayer} 
                    state={state} 
                    setState={setState} 
                    prepPointsLeft={prepPointsLeft} 
                    setPrepPointsLeft={setPrepPointsLeft} 
                    playSound={playSound} 
                  />
                )}

                {hubTab === "lookbook" && (
                  <AvatarStudioTab
                    player={activePlayer}
                    state={state}
                    setActivePlayer={setActivePlayer}
                    setState={setState}
                    playSound={playSound}
                    showToast={showToast}
                  />
                )}

                {hubTab === "lifestyle" && (
                  <LifestyleTab player={activePlayer} state={state} setPlayer={setActivePlayer} setState={setState} playSound={playSound} showToast={showToast} />
                )}

                {hubTab === "assets" && (
                  <EliteAssetsTab player={activePlayer} state={state} setState={setState} setActivePlayer={setActivePlayer} playSound={playSound} showToast={showToast} completedActions={completedActions} setCompletedActions={setCompletedActions} />
                )}

                

                {hubTab === "agent" && (
                  <div className="space-y-4 animate-slideUp">
                    {/* Active Agent Banner */}
                    <div data-tour="agent-banner" className="paper-bg p-4 sm:p-5 rounded-xl border border-[var(--border-color)] flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-lg bg-[var(--theme-accent)]/12 border border-[var(--theme-accent)]/30 flex items-center justify-center shrink-0">
                          <SemanticIcon
                            icon={state.currentAgent?.icon || "briefcase"}
                            className="w-5 h-5 text-[var(--theme-accent)]"
                            fallback="briefcase"
                          />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-black text-[var(--text-primary)] text-lg sm:text-xl">
                              {state.currentAgent?.name || "Jorge Mendes"}
                            </h4>
                            <span className="text-[10px] font-mono font-bold text-[var(--theme-accent)] uppercase tracking-wider">
                              · {state.currentAgent?.specializationName || "Super Agent"}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-muted)] mt-1 font-medium tabular-nums">
                            {state.currentAgent?.title || "Global Football Executive"} · Agency Trust: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{state.agentTrust || 85}%</span> · Commission: <span className="text-amber-600 dark:text-amber-400 font-bold">{state.currentAgent?.commissionPercent ?? 8}%</span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (playSound) playSound("tick");
                          setShowAgentHubModal(true);
                        }}
                        className="px-4 py-2.5 rounded-lg bg-[var(--theme-accent)] hover:opacity-90 text-[var(--bg-primary)] font-bold text-xs uppercase tracking-wider transition-opacity flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <Briefcase className="w-4 h-4" /> Switch Agency / Representative
                      </button>
                    </div>

                    {/* Agent Strategic Briefing & Market Counsel */}
                    <div data-tour="agent-counsel" className="paper-darker p-4 rounded-xl border border-[var(--border-color)]">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg paper-bg border border-[var(--border-color)] flex items-center justify-center shrink-0 text-[var(--theme-accent)]">
                          <Mic className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="text-xs font-black uppercase tracking-wider text-[var(--theme-accent)] mb-1">
                            {state.currentAgent?.name || "Your Agent"}'s Strategic Counsel
                          </h5>
                          <p className="text-xs text-[var(--text-secondary)] italic leading-relaxed">
                            {state.contractYearsLeft && state.contractYearsLeft <= 1
                              ? `"${activePlayer.name}, we hold all the cards now. With just 1 year left on your deal, the club knows they must either pay our demands or watch us negotiate a record Bosman pre-contract elsewhere."`
                              : (state.managerRel || 50) < 40
                              ? `"The manager is putting unnecessary pressure on you. Let me handle the boardroom politics while you focus on training. A well-placed media quote can turn the tide."`
                              : (state.aura || 0) > 75
                              ? `"Your global star power is skyrocketing. European superpowers and luxury brands are blowing up my phone daily. Let's make sure your contract reflects world-class status."`
                              : `"Keep putting in the work on the pitch. I am quietly laying the groundwork with sporting directors across the top 5 leagues."`}
                          </p>
                          {state.currentAgent?.perks && state.currentAgent.perks.length > 0 && (
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 pt-2 border-t border-[var(--border-color)] text-[11px] text-[var(--text-muted)] font-medium">
                              {state.currentAgent.perks.map((perk, i) => (
                                <span key={i}>· {perk}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Clean Sub-Section Switcher inside Agent Hub */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                      <div className="inline-flex items-center p-0.5 rounded-lg paper-darker border border-[var(--border-color)] self-start">
                        <button
                          type="button"
                          onClick={() => setAgentHubSubTab("actions")}
                          className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                            agentHubSubTab === "actions"
                              ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          Strategy &amp; Actions (6)
                        </button>
                        <button
                          type="button"
                          onClick={() => setAgentHubSubTab("radar")}
                          className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                            agentHubSubTab === "radar"
                              ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <span>Transfer Radar</span>
                          <span className="font-mono text-[10px] opacity-80 tabular-nums">
                            ({state.interestedClubs?.length || 0})
                          </span>
                        </button>
                      </div>

                      {agentHubSubTab === "radar" && (
                        <div className="inline-flex items-center gap-1 p-0.5 rounded-lg paper-darker border border-[var(--border-color)] self-start sm:self-auto">
                          <button
                            type="button"
                            onClick={() => setAgentRadarFilter("all")}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                              agentRadarFilter === "all"
                                ? "bg-[var(--theme-accent)] text-[var(--bg-primary)]"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            All Suitors
                          </button>
                          <button
                            type="button"
                            onClick={() => setAgentRadarFilter("ready")}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                              agentRadarFilter === "ready"
                                ? "bg-[var(--theme-accent)] text-[var(--bg-primary)]"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            Talks Ready (40%+)
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Agent Actions Grid */}
                    {agentHubSubTab === "actions" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {[
                        {
                          id: "renegotiate_contract",
                          title: "Demand Contract Renewal",
                          desc: `Force ${(state.club?.name || "FC")} to increase your wages and extend your contract with ${state.currentAgent?.name || "your agent"}'s leverage.`,
                          cost: 0,
                          effect: "+Wage Increase, +2-4 Years Contract, Depends on Manager Trust & Morale",
                          action: () => {
                            const agentName = state.currentAgent?.name || "Your Agent";
                            const trust = state.managerRel || 50;
                            if (trust < 30) {
                              if (playSound) playSound("fail");
                              showToast(`❌ Manager ${state.manager?.name || "Manager"} & Board refused contract talks: "Your trust rating (${trust}%) is too low to demand a renewal!"`, "warning");
                              return;
                            }

                            if ((state.morale || 50) < 35) {
                              showToast(`⚠️ ${agentName}: "Your morale is low (${state.morale}%). Demanding an extension locks you in. Make sure you want this!"`, "warning");
                            } else {
                              if (playSound) playSound("tick");
                            }

                            const ovr = (activePlayer?.attributes ? calculateOvr(activePlayer.attributes, activePlayer.position) : 0) || state.ovr || 70;
                            const agentMultiplier = state.currentAgent?.salaryMultiplier || 1.15;
                            const trustMultiplier = trust >= 70 ? 1.35 : trust >= 50 ? 1.22 : 1.10;
                            const proposedWage = Math.round((state.currentWage || 10) * trustMultiplier * (agentMultiplier / 1.15));
                            setManualNegotiationOffer({
                              club: state.club,
                              manager: state.manager,
                              fee: 0,
                              proposedWage,
                              suggestedYears: 3,
                              suggestedRole: state.contractDetails?.squadRole || (ovr >= 80 ? "Crucial Starter" : "Key Player"),
                              signingBonus: Math.round(proposedWage * 4),
                              goalBonus: state.contractDetails?.goalBonus ?? (activePlayer.position === "GK" ? 0 : 5),
                              assistBonus: state.contractDetails?.assistBonus ?? 3,
                              cleanSheetBonus: state.contractDetails?.cleanSheetBonus ?? 0,
                              trophyBonus: state.contractDetails?.trophyBonus ?? 25,
                              releaseClause:
                                state.contractDetails?.releaseClause ??
                                calculateEraReleaseClause({
                                  ovr,
                                  age: state.age,
                                  year: state.year,
                                  position: activePlayer.position || "ST",
                                  potential: getPotentialValue(activePlayer),
                                  clubTier: state.club?.tier ?? 3,
                                  leagueName: state.club?.league || "Premier League",
                                }),
                              isExtension: true,
                              situationContext: trust >= 70 
                                ? `Boardroom Extension Talks: As an indispensable key asset (Manager Trust: ${trust}%), ${(state.club?.name || "FC")} is eager to lock down your future.`
                                : `Agent Renewal Demands: ${agentName} has requested an urgent summit with ${(state.club?.name || "FC")} (Manager Trust: ${trust}%, Morale: ${state.morale || 50}%).`,
                            });
                          },
                        },
                        {
                          id: "agent_sponsor_deal",
                          title: "Pitch Commercial Brand Deal",
                          desc: `${state.currentAgent?.name || "Agent"} taps their commercial network to secure an immediate brand endorsement deal.`,
                          cost: 0,
                          effect: "+Immediate Cash based on Aura & Agent Prestige, +5 Aura",
                          action: () => {
                            const agent = state.currentAgent;
                            const aura = state.aura || 20;
                            const brandMult = agent?.brandPayoutBoost || 1.1;
                            const stars = agent?.reputationStars || 3;
                            const payout = Math.round((aura * 15000 + stars * 25000) * brandMult);
                            if (playSound) playSound("award");
                            setState((s) => ({
                              ...s,
                              money:
                                (typeof s.money === "number" && Number.isFinite(s.money) ? s.money : 0) +
                                (Number.isFinite(payout) ? payout : 0),
                              aura: Math.min(100, (s.aura || 0) + 5),
                              historyEvents: [
                                ...s.historyEvents,
                                `${agent?.name || "Agent"} secured a ${formatMoneyRaw(payout)} commercial brand endorsement deal.`,
                              ],
                            }));
                            showToast(`💼 ${agent?.name || "Agent"} locked in a ${formatMoneyRaw(payout)} endorsement partnership! (+5 Aura)`, "success");
                          },
                        },
                        {
                          id: "leak_speculation",
                          title: "Leak Transfer Speculation",
                          desc: `${state.currentAgent?.name || "Agent"} discreetly leaks interest from European giants to build massive hype.`,
                          cost: 50000,
                          effect: "+15 Aura, Boosts Interested Clubs Radar, -10 Manager Trust",
                          action: () => {
                            if (playSound) playSound("tick");
                            setState((s) => ({
                              ...s,
                              money: Math.max(0, s.money - 50000),
                              aura: Math.min(100, (s.aura || 0) + 15),
                              managerRel: Math.max(0, (s.managerRel || 50) - 10),
                              historyEvents: [
                                ...s.historyEvents,
                                `${state.currentAgent?.name || "Agent"} orchestrated media leaks linking you with continental heavyweights.`,
                              ],
                            }));
                            showToast(`📰 Rumors leaked: European tabloids headline your potential blockbuster exit! (+15 Aura)`, "success");
                          },
                        },
                        {
                          id: "agent_crisis_defense",
                          title: "Boardroom & Media Crisis Defense",
                          desc: `${state.currentAgent?.name || "Agent"} shields you in the press, shutting down critics and defending your honor.`,
                          cost: 150000,
                          effect: "+15 Morale, +15 Fan Relation, +10 Manager Trust",
                          action: () => {
                            if (playSound) playSound("tick");
                            setState((s) => ({
                              ...s,
                              money: Math.max(0, s.money - 150000),
                              morale: Math.min(100, (s.morale || 50) + 15),
                              fansRel: Math.min(100, (s.fansRel || 50) + 15),
                              managerRel: Math.min(100, (s.managerRel || 50) + 10),
                              historyEvents: [
                                ...s.historyEvents,
                                `${state.currentAgent?.name || "Agent"} held an authoritative press conference silencing critics.`,
                              ],
                            }));
                            showToast(`🛡️ ${state.currentAgent?.name || "Agent"} shut down critical press: Morale & Fan admiration restored!`, "success");
                          },
                        },
                        {
                          id: "force_transfer_demand",
                          title: "Demand Transfer List",
                          desc: `${state.currentAgent?.name || "Agent"} publicly hands in a formal transfer request demanding a new challenge.`,
                          cost: 0,
                          effect:
                            "Guarantees High-Priority Transfer Offers Next Window, -25 Fan Trust, -20 Manager Trust",
                          action: () => {
                            playSound("tick");
                            setState((s) => ({
                              ...s,
                              fansRel: Math.max(0, s.fansRel - 25),
                              managerRel: Math.max(0, s.managerRel - 20),
                              historyEvents: [
                                ...s.historyEvents,
                                "Handed in a formal transfer request.",
                              ],
                            }));
                            showToast("Transfer request officially submitted.", "warning");
                          },
                        },
                        {
                          id: "pr_campaign",
                          title: "Media PR Campaign",
                          desc: `${state.currentAgent?.name || "Agent"} runs a slick social and broadcast PR blitz to boost your star reputation.`,
                          cost: 500000,
                          effect: "+20 Aura, +15 Fan Relation",
                          action: () => {
                            playSound("tick");
                            setState((s) => ({
                              ...s,
                              money: Math.max(0, s.money - 500000),
                              aura: Math.min(100, (s.aura || 0) + 20),
                              fansRel: Math.min(100, (s.fansRel || 50) + 15),
                            }));
                            showToast("PR Campaign successful.", "success");
                          },
                        },
                        {
                          id: "team_dinner",
                          title: "Host Luxury Squad Dinner",
                          desc: `${state.currentAgent?.name || "Agent"} books a private 3-Michelin-star dinner for the entire first-team squad.`,
                          cost: 100000,
                          effect: "+20 Teammates Chemistry, +10 Morale",
                          action: () => {
                            playSound("tick");
                            setState((s) => ({
                              ...s,
                              money: Math.max(0, s.money - 100000),
                              teammatesRel: Math.min(100, s.teammatesRel + 20),
                              morale: Math.min(100, (s.morale || 50) + 10),
                            }));
                            showToast("Squad morale & chemistry boosted.", "success");
                          },
                        },
                        {
                          id: "negotiate_release_clause",
                          title: "Negotiate Low Release Clause",
                          desc: `${state.currentAgent?.name || "Agent"} inserts a manageable buyout clause to facilitate easy future transfers.`,
                          cost: 250000,
                          effect: "Easier Transfers, -15 Manager Trust",
                          action: () => {
                            playSound("tick");
                            setState((s) => ({
                              ...s,
                              money: Math.max(0, s.money - 250000),
                              managerRel: Math.max(0, s.managerRel - 15),
                              historyEvents: [
                                ...s.historyEvents,
                                `${state.currentAgent?.name || "Agent"} successfully negotiated a low release clause.`,
                              ],
                            }));
                            showToast(
                              "Release clause inserted into contract.",
                              "success",
                            );
                          },
                        },
                      ].map((act) => {
                        const isRisky =
                          act.id === "leak_speculation" ||
                          act.id === "force_transfer_demand" ||
                          act.id === "negotiate_release_clause";
                        const isDone = completedActions.includes(act.id);
                        const isBlocked = state.money < act.cost || isDone;

                        return (
                          <button
                            key={act.id}
                            type="button"
                            disabled={isBlocked}
                            onClick={() => {
                              act.action();
                              setCompletedActions((prev) => [...prev, act.id]);
                            }}
                            className={`w-full flex flex-col p-4 rounded-xl border transition-colors text-left ${
                              isBlocked
                                ? "paper-bg border-[var(--border-color)] opacity-55 cursor-not-allowed"
                                : "paper-darker border-[var(--border-color)] hover:border-[var(--theme-accent)] cursor-pointer"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3 w-full mb-1.5">
                              <h4
                                className={`font-bold text-sm ${
                                  isRisky
                                    ? "text-rose-600 dark:text-rose-400"
                                    : "text-[var(--text-primary)]"
                                }`}
                              >
                                {act.title}
                              </h4>
                              <span className="font-mono font-bold text-[11px] text-[var(--text-muted)] shrink-0 tabular-nums">
                                {isDone ? "Done" : act.cost === 0 ? "Free" : formatMoneyRaw(act.cost)}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--text-muted)] mb-3 flex-1 leading-relaxed">
                              {act.desc}
                            </p>
                            <div className="pt-2 border-t border-[var(--border-color)] text-[11px] font-medium text-[var(--text-secondary)]">
                              {act.effect}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    )}

                    {agentHubSubTab === "radar" && (
                    <div className="mt-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                        <div>
                          <h4 className="font-bold text-[var(--text-primary)] flex items-center gap-2 text-base">
                            <Globe className="w-4 h-4 text-[var(--theme-accent)]" /> Transfer Market Radar: Clubs Monitoring You
                          </h4>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            Sporting directors actively tracking your development. Run backchannel inquiries or open boardroom talks once interest hits 40%.
                          </p>
                        </div>
                        {state.interestedClubs && state.interestedClubs.length >= 2 && !isContractLockoutActive(state) && (
                          <button
                            type="button"
                            disabled={state.money < 50000 || completedActions.includes("bidding_war")}
                            onClick={() => {
                              if (state.money < 50000) {
                                showToast("Need €50,000 to initiate a bidding war campaign.", "warning");
                                return;
                              }
                              playSound("tick");
                              setCompletedActions((prev) => [...prev, "bidding_war"]);
                              setState((s) => ({
                                ...s,
                                money: Math.max(0, s.money - 50000),
                                interestedClubs: s.interestedClubs?.map((c) => ({
                                  ...c,
                                  estimatedWage: Math.round(c.estimatedWage * 1.15),
                                  interestLevel: Math.min(100, c.interestLevel + 10),
                                })),
                                historyEvents: [
                                  ...s.historyEvents,
                                  `${activeAgentName} triggered a multi-club suitor bidding war. Proposed wages surged across all monitoring teams!`,
                                ],
                              }));
                              showToast("⚔️ Multi-club bidding war initiated! Suitor wage proposals increased by +15%!", "success");
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0 ${
                              state.money < 50000 || completedActions.includes("bidding_war")
                                ? "paper-darker text-[var(--text-faint)] cursor-not-allowed opacity-60 border border-[var(--border-color)]"
                                : "bg-amber-600 hover:bg-amber-500 text-white cursor-pointer"
                            }`}
                          >
                            <Flame className="w-3.5 h-3.5" /> Trigger Bidding War (€50k)
                          </button>
                        )}
                      </div>

                      {isContractLockoutActive(state) ? (
                        <div className="p-6 paper-bg rounded-xl border border-dashed border-amber-500/40 text-center space-y-3">
                          <div className="w-11 h-11 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-600">
                            <Lock className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="font-bold text-base text-[var(--text-primary)]">
                              6-Month Transfer &amp; Negotiation Moratorium Active
                            </h5>
                            <p className="text-xs text-[var(--text-muted)] max-w-lg mx-auto mt-1">
                              You signed a new contract with <span className="font-bold text-[var(--text-primary)]">{(state.club?.name || "FC")}</span> ({state.contractSignedDate || "This Window"}). Under squad stability rules, transfer negotiations unlock at the next window.
                            </p>
                          </div>
                        </div>
                      ) : state.interestedClubs && state.interestedClubs.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {state.interestedClubs
                            .filter((ic) => agentRadarFilter === "all" || ic.interestLevel >= 40)
                            .map((ic, i) => (
                            <div
                              key={i}
                              className={`paper-bg border rounded-md p-4 flex flex-col justify-between relative overflow-hidden transition-colors shadow-sm ${
                                (ic as any).isRival
                                  ? "border-rose-500/50 bg-rose-950/10"
                                  : (ic as any).isFormerClub
                                  ? "border-amber-500/50 bg-amber-950/10"
                                  : "border-[var(--border-color)]"
                              }`}
                            >
                              <div>
                                <div className="flex justify-between items-start mb-2.5">
                                  <div className="flex items-center gap-3">
                                    <ClubLogo
                                      clubName={ic.club?.name || "FC"}
                                      year={state.year}
                                      className="w-10 h-10 object-contain drop-shadow-sm"
                                    />
                                    <div>
                                      <div className="font-bold text-[var(--text-secondary)] text-sm flex items-center gap-1.5">
                                        {ic.club?.name || "Suitor Club"}
                                      </div>
                                      <div className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                                        <span>{ic.club?.league || "Domestic League"}</span>
                                        <span>•</span>
                                        <span className="font-medium text-indigo-600">{ic.expectedRole}</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {(ic as any).motiveBadge && (
                                  <div className="mb-3">
                                    <span
                                      className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-black tracking-wider uppercase ${
                                        (ic as any).isRival
                                          ? "bg-rose-500/20 text-rose-500 border border-rose-500/30"
                                          : (ic as any).isFormerClub
                                          ? "bg-amber-500/20 text-amber-600 border border-amber-500/30"
                                          : "bg-indigo-500/15 text-indigo-600 border border-indigo-500/25"
                                      }`}
                                    >
                                      {(ic as any).motiveBadge}
                                    </span>
                                    {(ic as any).motiveDescription && (
                                      <p className="text-[11px] text-[var(--text-faint)] italic mt-1 leading-snug">
                                        "{(ic as any).motiveDescription}"
                                      </p>
                                    )}
                                  </div>
                                )}

                                <div className="mb-3">
                                  <div className="flex justify-between items-center text-xs mb-1">
                                    <span className="text-[var(--text-faint)] font-medium">Scouting Interest:</span>
                                    <span className="text-indigo-600 font-bold font-mono">{ic.interestLevel}%</span>
                                  </div>
                                  <div className="w-full h-1.5 rounded-full paper-darker border border-[var(--border-color)]/40 overflow-hidden">
                                    <div
                                      className={`h-full transition-[width] duration-500 ${
                                        ic.interestLevel >= 70
                                          ? "bg-emerald-500"
                                          : ic.interestLevel >= 45
                                          ? "bg-indigo-500"
                                          : "bg-amber-500"
                                      }`}
                                      style={{ width: `${Math.min(100, ic.interestLevel)}%` }}
                                    />
                                  </div>
                                </div>

                                <div className="paper-darker border border-[var(--border-color)] rounded p-2 mb-3 text-xs">
                                  <div className="flex justify-between items-baseline">
                                    <span className="text-[var(--text-faint)] text-[11px]">Benchmark Salary:</span>
                                    <span className="font-bold text-emerald-600 font-mono">
                                      {formatSalaryYearly(ic.estimatedWage)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center text-[10px] text-[var(--text-muted)] font-mono mt-0.5 tabular-nums">
                                    <span>{formatSalaryWeekly(ic.estimatedWage)}</span>
                                    <span>Sign-on ~{formatBonus(Math.round(ic.estimatedWage * 3))}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-1.5 mt-auto pt-2 border-t border-[var(--border-color)]">
                                <div className="grid grid-cols-3 gap-1.5">
                                  <button
                                    disabled={state.money < 25000 || completedActions.includes(`inquiry_${ic.club?.id || ic.club?.name}`)}
                                    onClick={() => {
                                      const clubKey = ic.club?.id || ic.club?.name || "";
                                      if (state.money < 25000) {
                                        showToast(`Need €25,000 for ${activeAgentName}'s confidential inquiry.`, "warning");
                                        return;
                                      }
                                      playSound("tick");
                                      setCompletedActions((prev) => [...prev, `inquiry_${clubKey}`]);
                                      setState((s) => ({
                                        ...s,
                                        money: Math.max(0, s.money - 25000),
                                        interestedClubs: s.interestedClubs?.map((c) =>
                                          (c.club?.id || c.club?.name) === clubKey
                                            ? {
                                                ...c,
                                                interestLevel: Math.min(100, c.interestLevel + 15),
                                                estimatedWage: Math.round(c.estimatedWage * 1.05),
                                              }
                                            : c,
                                        ),
                                        historyEvents: [
                                          ...s.historyEvents,
                                          `${activeAgentName} held discreet backchannel talks with ${ic.club?.name || "the suitor club"}. Interest rose to ${Math.min(100, ic.interestLevel + 15)}%.`,
                                        ],
                                      }));
                                      showToast(`${activeAgentName} inquired quietly with ${ic.club?.name || "the suitor club"}. Interest +15%!`, "success");
                                    }}
                                    title="Discreet inquiry by your agent to boost interest without alerting your current manager."
                                    className={`text-[10px] font-bold py-1.5 px-1 rounded transition-colors text-center ${
                                      state.money < 25000 || completedActions.includes(`inquiry_${ic.club?.id || ic.club?.name}`)
                                        ? "paper-darker text-[var(--text-faint)] cursor-not-allowed opacity-60"
                                        : "paper-darker hover:bg-[var(--bg-quaternary)] text-[var(--text-primary)] border border-[var(--border-color)] cursor-pointer"
                                    }`}
                                  >
                                    Inquiry (€25k)
                                  </button>

                                  <button
                                    disabled={state.money < 75000 || completedActions.includes(`leak_${ic.club?.id || ic.club?.name}`)}
                                    onClick={() => {
                                      const clubKey = ic.club?.id || ic.club?.name || "";
                                      if (state.money < 75000) {
                                        showToast("Need €75,000 for a media press leak campaign.", "warning");
                                        return;
                                      }
                                      playSound("tick");
                                      setCompletedActions((prev) => [...prev, `leak_${clubKey}`]);
                                      setState((s) => ({
                                        ...s,
                                        money: Math.max(0, s.money - 75000),
                                        managerRel: Math.max(0, s.managerRel - 8),
                                        interestedClubs: s.interestedClubs?.map((c) =>
                                          (c.club?.id || c.club?.name) === clubKey
                                            ? {
                                                ...c,
                                                interestLevel: Math.min(100, c.interestLevel + 25),
                                              }
                                            : c,
                                        ),
                                        historyEvents: [
                                          ...s.historyEvents,
                                          `${activeAgentName} leaked ${ic.club?.name || "the suitor club"}'s interest to the tabloids. Manager was irritated.`,
                                        ],
                                      }));
                                      showToast(`Press leak ignited transfer rumors for ${ic.club?.name || "the suitor club"}! Interest +25%.`, "warning");
                                    }}
                                    title="Leak interest to the media to force momentum (costs manager trust)."
                                    className={`text-[10px] font-bold py-1.5 px-1 rounded transition-colors text-center ${
                                      state.money < 75000 || completedActions.includes(`leak_${ic.club?.id || ic.club?.name}`)
                                        ? "paper-darker text-[var(--text-faint)] cursor-not-allowed opacity-60"
                                        : "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer"
                                    }`}
                                  >
                                    Leak (€75k)
                                  </button>

                                  <button
                                    disabled={completedActions.includes(`loyalty_${ic.club?.id || ic.club?.name}`)}
                                    onClick={() => {
                                      const clubKey = ic.club?.id || ic.club?.name || "";
                                      playSound("tick");
                                      setCompletedActions((prev) => [...prev, `loyalty_${clubKey}`]);
                                      setState((s) => ({
                                        ...s,
                                        managerRel: Math.min(100, s.managerRel + 12),
                                        morale: Math.min(100, s.morale + 10),
                                        interestedClubs: s.interestedClubs?.filter((c) => (c.club?.id || c.club?.name) !== clubKey),
                                        historyEvents: [
                                          ...s.historyEvents,
                                          `Publicly dismissed speculation linking you to ${ic.club?.name || "the suitor club"}, pledging loyalty to ${(s.club?.name || "FC")}.`,
                                        ],
                                      }));
                                      showToast(`Pledged loyalty to ${(state.club?.name || "FC")}! Manager trust & morale boosted.`, "success");
                                    }}
                                    title="Publicly shut down transfer rumors to boost manager and fan trust."
                                    className={`text-[10px] font-bold py-1.5 px-1 rounded transition-colors text-center ${
                                      completedActions.includes(`loyalty_${ic.club?.id || ic.club?.name}`)
                                        ? "paper-darker text-[var(--text-faint)] cursor-not-allowed opacity-60"
                                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer"
                                    }`}
                                  >
                                    Loyalty
                                  </button>
                                </div>

                                <button
                                  onClick={() => {
                                    if (ic.interestLevel < 40) {
                                      showToast("Interest level too low for formal boardroom negotiations (minimum 40% required).", "warning");
                                      return;
                                    }
                                    playSound("tick");
                                    const playerOvr = state.ovr || 75;
                                    const playerPot = getPotentialValue(activePlayer);
                                    const randomManager = MANAGERS[Math.floor(Math.random() * MANAGERS.length)];
                                    const assignedRole = ((ic.expectedRole as any) || (playerOvr >= 80 ? "Crucial Starter" : "Key Player")) as "Crucial Starter" | "Key Player" | "Rotation" | "Prospect" | "Backup";
                                    setState((s) => {
                                      const eraFeeResult = calculateEraTransferFee({
                                        ovr: playerOvr,
                                        age: s.age,
                                        year: s.year,
                                        position: activePlayer.position || "ST",
                                        potential: playerPot,
                                        contractYearsRemaining: s.contractYearsLeft ?? s.contractDetails?.yearsLeft ?? 2,
                                        buyingClubTier: ic.club?.tier || 2,
                                        sellingLeagueName: s.club?.league || "Premier League",
                                        buyingLeagueName: ic.club?.league || "Premier League",
                                        randomize: true,
                                      });
                                      const eraReleaseClause = calculateEraReleaseClause({
                                        ovr: playerOvr,
                                        age: s.age,
                                        year: s.year,
                                        position: activePlayer.position || "ST",
                                        potential: playerPot,
                                        clubTier: ic.club?.tier || 2,
                                        leagueName: ic.club?.league || "Premier League",
                                      });
                                      return {
                                        ...s,
                                        pendingNegotiation: {
                                          club: ic.club,
                                          manager: randomManager,
                                          fee: eraFeeResult.fee,
                                          wage: ic.estimatedWage,
                                          years: 3,
                                          squadRole: assignedRole,
                                          signingBonus: Math.round(ic.estimatedWage * 3),
                                          goalBonus: activePlayer.position === "GK" ? 0 : 5,
                                          assistBonus: 3,
                                          cleanSheetBonus: 0,
                                          trophyBonus: 25,
                                          releaseClause: eraReleaseClause,
                                          situationContext: `Formal Boardroom Negotiations: ${activeAgentName} arranged direct contract talks with ${ic.club?.name || "the suitor club"}.`,
                                          isExtension: false,
                                        },
                                      };
                                    });
                                    setShowNegotiationModal(true);
                                  }}
                                  className={`w-full min-h-[42px] text-xs font-bold py-2 rounded transition-all flex items-center justify-center gap-1.5 shadow-sm ${
                                    ic.interestLevel < 40
                                      ? "paper-darker text-[var(--text-faint)] border border-[var(--border-color)] cursor-not-allowed opacity-60"
                                      : "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                                  }`}
                                >
                                  <Briefcase className="w-3.5 h-3.5" /> Enter Contract Boardroom Talks
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center p-8 paper-bg rounded-xl border border-[var(--border-color)] text-[var(--text-faint)] text-sm">
                          No significant interest from other clubs at the
                          moment.
                        </div>
                      )}
                    </div>
                    )}
                  </div>
                )}

                {hubTab === "social" && (
                  <SocialHistoryTab player={activePlayer} state={state} setState={setState} />
                )}

                {hubTab === "transfer_market" && (
                  <div className="animate-slideUp w-full">
                    <TransferMarketTab player={activePlayer} state={state} setState={setState} showToast={showToast} playSound={playSound} />
                  </div>
                )}

                {hubTab === "sponsors" && (
                  <SponsorsTab
                    player={activePlayer}
                    state={state}
                    setState={setState}
                    completedActions={completedActions}
                    setCompletedActions={setCompletedActions}
                    showToast={showToast}
                    playSound={playSound}
                  />
                )}

                {hubTab === "interviews" && (
                  <InterviewsTab
                    player={activePlayer}
                    state={state}
                    setState={setState}
                    completedActions={completedActions}
                    setCompletedActions={setCompletedActions}
                    showToast={showToast}
                    playSound={playSound}
                  />
                )}
                {hubTab === "player_card" && (
                  <div className="flex flex-col items-center justify-center py-6 animate-slideUp w-full max-w-4xl mx-auto">
                    {/* View Switcher */}
                    <div data-tour="fut-switcher" className="flex items-center gap-2 mb-6 paper-darker p-1 rounded-lg border border-[var(--border-color)] shadow-xs">
                      <button
                        onClick={() => setPlayerCardSubTab("fut")}
                        className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-md transition-all cursor-pointer ${
                          playerCardSubTab === "fut"
                            ? "paper-bg text-[var(--text-primary)] shadow-xs border border-[var(--border-color)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        Ultimate Team Card
                      </button>
                      <button
                        onClick={() => setPlayerCardSubTab("milestones")}
                        className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
                          playerCardSubTab === "milestones"
                            ? "paper-bg text-[var(--text-primary)] shadow-xs border border-[var(--border-color)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span>Career Milestone Cards</span>
                        {state.cards && state.cards.length > 0 && (
                          <span className="bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-sm font-bold border border-amber-500/30">
                            {state.cards.length}
                          </span>
                        )}
                      </button>
                    </div>

                    {playerCardSubTab === "fut" ? (
                      <div className="flex flex-col items-center justify-center">
                        <h3 className="text-xl font-black text-[var(--text-primary)] mb-6 text-center">Your Ultimate Team Card</h3>
                        <PlayerFUTCard player={activePlayer} currentOvr={state.ovr} size="lg" />
                        <p className="mt-8 text-sm text-[var(--text-muted)] text-center max-w-md leading-relaxed">
                          This card dynamically reflects your player's overall rating, primary position, and core attributes derived from your historical development.
                        </p>
                      </div>
                    ) : (
                      <div className="w-full">
                        <CardCollectionTab
                          player={{
                            ...activePlayer,
                            cards: state.cards && state.cards.length > 0 ? state.cards : activePlayer.cards || [],
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {hubTab === "international" && (() => {
                  const playerOvrForIntl =
                    state.ovr ||
                    calculateOvr(activePlayer.attributes, activePlayer.position) ||
                    75;
                  const intlCalendar = getInternationalSeasonCalendar(
                    state.year,
                    activePlayer.nation,
                    playerOvrForIntl
                  );

                  return (
                    <div className="space-y-4 animate-slideUp">
                      <div
                        data-tour="intl-banner"
                        className="paper-bg p-5 rounded-xl border border-[var(--border-color)]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] font-mono mb-1">
                              <span>{intlCalendar.nation}</span>
                              <span aria-hidden="true">·</span>
                              <span>{intlCalendar.confederation}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                {intlCalendar.callUpStatus}
                              </span>
                            </div>
                            <h4 className="text-xl font-black text-[var(--text-primary)] uppercase font-display tracking-tight">
                              {intlCalendar.cycleTitle}
                            </h4>
                            <p className="text-sm text-[var(--text-tertiary)] mt-1">
                              {intlCalendar.cycleSubtitle}
                            </p>
                          </div>
                          <div className="shrink-0 text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-[var(--border-color)]">
                            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                              Projected Caps
                            </div>
                            <div className="text-lg font-black tabular-nums text-emerald-700 dark:text-emerald-400">
                              {intlCalendar.expectedCaps}
                            </div>
                          </div>
                        </div>

                        {/* FIFA International Matchday Calendar */}
                        <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
                          <div className="flex items-center justify-between mb-2.5">
                            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)]">
                              International Break Calendar ({state.year}/{state.year + 1})
                            </span>
                            <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                              Nation OVR {intlCalendar.nationOvr}
                            </span>
                          </div>
                          <div className="divide-y divide-[var(--border-color)] rounded-lg border border-[var(--border-color)] overflow-hidden paper-darker">
                            {intlCalendar.breaks.map((brk, idx) => (
                              <div
                                key={`${brk.window}-${idx}`}
                                className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-bold text-[var(--text-primary)]">
                                      {brk.window}
                                    </span>
                                    <span className="text-xs text-[var(--text-muted)]" aria-hidden="true">·</span>
                                    <span className={`text-xs font-semibold ${
                                      brk.isMajorTournament
                                        ? "text-amber-700 dark:text-amber-400"
                                        : "text-emerald-700 dark:text-emerald-400"
                                    }`}>
                                      {brk.competition}
                                    </span>
                                  </div>
                                  <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                                    {brk.note}
                                  </div>
                                </div>
                                <div className="shrink-0 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                                  <span className="font-medium truncate max-w-[200px]">
                                    {brk.opponents.join(", ")}
                                  </span>
                                  <span className="text-[var(--text-muted)]" aria-hidden="true">·</span>
                                  <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
                                    {brk.matches} {brk.matches === 1 ? "cap" : "caps"}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {[
                        {
                          id: "int_training_camp",
                          title: "National Team Training Camp",
                          desc: intlCalendar.isMajorTournamentYear
                            ? "Focused preparation with the national squad ahead of the major tournament."
                            : "Tactical & conditioning camp during the FIFA international windows.",
                          cost: 1,
                          effect: "+8 Stamina, +10 Chemistry",
                          action: () => {
                            playSound("tick");
                            setActivePlayer((p) => {
                              const newAttrs = { ...p.attributes };
                              newAttrs.stamina = Math.min(
                                99,
                                (newAttrs.stamina || 0) + 15,
                              );
                              return { ...p, attributes: newAttrs };
                            });
                            setState((s) => ({
                              ...s,
                              teammatesRel: Math.min(100, s.teammatesRel + 10),
                            }));
                          },
                        },
                        {
                          id: "int_media_tour",
                          title: "National Media Tour",
                          desc: "Boost your profile in your home country.",
                          cost: 1,
                          effect: "+15 Fan Rel, +5 Aura",
                          action: () => {
                            playSound("tick");
                            setState((s) => ({
                              ...s,
                              fansRel: Math.min(100, s.fansRel + 15),
                              aura: Math.min(100, (s.aura || 0) + 5),
                            }));
                          },
                        },
                      ].map((act) => (
                        <button
                          key={act.id}
                          disabled={
                            prepPointsLeft < act.cost ||
                            completedActions.includes(act.id)
                          }
                          onClick={() => {
                            act.action();
                            setPrepPointsLeft((p) => p - act.cost);
                            setCompletedActions((prev) => [...prev, act.id]);
                            setState((s) => ({
                              ...s,
                              fitness: Math.max(
                                15,
                                (s.fitness || 100) - act.cost * 10,
                              ),
                            }));
                          }}
                          className={`w-full flex items-center justify-between p-4 rounded-sm border transition-all ${
                            prepPointsLeft < act.cost ||
                            completedActions.includes(act.id)
                              ? "paper-bg border-[var(--border-color)] opacity-50 cursor-not-allowed"
                              : "paper-darker border-[var(--border-color)] hover:border-[var(--border-color)] hover:bg-[var(--bg-quaternary)]"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-sm paper-darker flex items-center justify-center text-emerald-600 border border-[var(--border-color)] shrink-0">
                              <span className="font-bold text-xs">
                                {act.cost} AP
                              </span>
                            </div>
                            <div className="text-left">
                              <h4 className="font-bold text-emerald-600">
                                {act.title}
                              </h4>
                              <p className="text-sm text-[var(--text-muted)]">{act.desc}</p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-400/10 px-2 py-1 rounded">
                              {act.effect}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  );
                })()}
                </div>

                {/* Locker-Room Leadership & Window Leverage Strip */}
                <div className="mt-5 pt-4 border-t border-[var(--border-color)] shrink-0">
                  <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 font-bold text-xs">
                        {state.teammatesRel >= 85 && state.managerRel >= 75
                          ? "©"
                          : state.teammatesRel >= 70
                          ? "VC"
                          : "XI"}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                            {state.teammatesRel >= 85 && state.managerRel >= 75
                              ? "Club Captain & Dressing Room Leader"
                              : state.teammatesRel >= 70
                              ? "Vice-Captain & Leadership Council"
                              : "First-Team Squad Member"}
                          </span>
                          <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                            Chemistry {state.teammatesRel}% · Manager {state.managerRel}%
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                          {phase === "MID_SEASON_HUB"
                            ? "January window active: rally the squad for the run-in or apply contract leverage."
                            : "Pre-season camp: unite the dressing room before kicking off the campaign."}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={completedActions.includes(`captain_speech_${phase}`)}
                        onClick={() => {
                          playSound("tick");
                          setCompletedActions((prev) => [...prev, `captain_speech_${phase}`]);
                          setState((s) => ({
                            ...s,
                            teammatesRel: Math.min(100, (s.teammatesRel || 50) + 12),
                            morale: Math.min(100, (s.morale || 50) + 10),
                            managerRel: Math.min(100, (s.managerRel || 50) + 6),
                            historyEvents: [
                              ...s.historyEvents,
                              `Delivered an inspiring players-only dressing room speech at ${(s.club?.name || "FC")}.`,
                            ],
                          }));
                          showToast("🗣️ Locker room speech delivered! +12 Chemistry, +10 Morale, +6 Manager Trust", "success");
                        }}
                        className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                          completedActions.includes(`captain_speech_${phase}`)
                            ? "opacity-50 cursor-not-allowed paper-bg border-[var(--border-color)] text-[var(--text-muted)]"
                            : "bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-400 border-amber-500/30"
                        }`}
                      >
                        <Shield className="w-3.5 h-3.5" />
                        <span>Captain's Rally</span>
                      </button>

                      {phase === "MID_SEASON_HUB" && (
                        <button
                          type="button"
                          disabled={completedActions.includes("jan_deadline_leverage")}
                          onClick={() => {
                            playSound("tick");
                            setCompletedActions((prev) => [...prev, "jan_deadline_leverage"]);
                            const wageBump = Math.max(2, Math.round((state.currentWage || 10) * 0.12));
                            setState((s) => ({
                              ...s,
                              currentWage: (s.currentWage || 10) + wageBump,
                              aura: Math.min(100, (s.aura || 0) + 8),
                              historyEvents: [
                                ...s.historyEvents,
                                `Used January transfer window leverage to secure a +${formatSalaryWeekly(wageBump)} contract bonus adjustment at ${(s.club?.name || "FC")}.`,
                              ],
                            }));
                            showToast(`⚡ January leverage applied! Weekly wage boosted by +${formatSalaryWeekly(wageBump)} & +8 Aura`, "success");
                          }}
                          className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                            completedActions.includes("jan_deadline_leverage")
                              ? "opacity-50 cursor-not-allowed paper-bg border-[var(--border-color)] text-[var(--text-muted)]"
                              : "bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-600 dark:text-indigo-400 border-indigo-500/30"
                          }`}
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>Jan Window Leverage</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {phase === "FAN_INTERACTION" && currentFanEvent && (
              <div
                key={`fan_event_${currentFanEvent.id || "active"}`}
                className="paper-bg border border-[var(--border-color)] rounded-2xl shadow-sm overflow-hidden flex flex-col panel-enter"
              >
                <div className="px-4 py-3 sm:px-5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/60 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/25 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                        Supporter Encounter · {(state.club?.name || "FC")}
                      </div>
                      <h2 className="text-lg sm:text-2xl font-display font-black text-[var(--text-primary)] tracking-tight leading-snug">
                        {currentFanEvent.title}
                      </h2>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-3xl">
                    {currentFanEvent.description}
                  </p>

                  {currentFanEvent.type !== "selfie_photo" ? (
                    <PremiumSigningTool
                      savedSignature={activePlayer.savedSignature}
                      onSaveSignature={(s) => setActivePlayer(p => ({...p, savedSignature: s}))}
                      itemType={currentFanEvent.type}
                      clubName={(state.club?.name || "FC")}
                      playerName={activePlayer.name}
                      fanName={currentFanEvent.fanName}
                      onSign={(signatureDataUrl) => {
                        playSound("milestone");
                        const completedEvent = {
                          ...currentFanEvent,
                          signatureDataUrl,
                          jerseyColors: {
                            primary: "#1e3a8a",
                            secondary: "#ffffff",
                            number: 10,
                            name: activePlayer.name,
                          },
                        };

                        setActivePlayer((prev) => ({
                          ...prev,
                          memorabilia: [
                            ...(prev.memorabilia || []),
                            completedEvent,
                          ],
                        }));

                        setState((prev) => ({
                          ...prev,
                          reputation: Math.min(
                            100,
                            prev.reputation +
                              (completedEvent.reputationBoost || 3),
                          ),
                        }));

                        showToast(
                          `Successfully signed and gifted to ${currentFanEvent.fanName}! (+${currentFanEvent.reputationBoost || 3} Rep)`,
                          "success",
                        );
                        advanceToNext();
                      }}
                      onCancel={() => {
                        playSound("tick");
                        showToast(
                          "You politely declined the signature request.",
                          "warning",
                        );
                        advanceToNext();
                      }}
                    />
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                      <div className="relative p-3 paper-darker border border-[var(--border-color)] rounded-2xl shadow-md shrink-0">
                        <div className="relative aspect-square w-52 sm:w-56 paper-bg rounded-xl overflow-hidden border border-[var(--border-color)]">
                          {activePlayer.avatar ? (
                            <PlayerAvatar
                              playerName={player.name}
                              avatarOpts={activePlayer.avatar}
                              clubName={(state.club?.name || "FC")}
                              sponsorBrand={state.activeSponsor?.brand}
                              size={224}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <RealPlayerImage
                              name={player.name}
                              fallbackBg="transparent"
                              position={player.position}
                              className="w-full h-full object-cover"
                            />
                          )}

                          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-20">
                            <p className="text-white text-xs font-bold truncate">
                              {activePlayer.name} &amp; {currentFanEvent.fanName}
                            </p>
                            <p className="text-white/75 text-[10px] uppercase tracking-wider font-mono">
                              {(state.club?.name || "FC")} Matchday Snapshot
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="w-full flex-1 flex flex-col gap-2.5 max-w-sm">
                        <div className="text-xs text-[var(--text-muted)] font-mono">
                          Reward: <strong className="text-emerald-700 dark:text-emerald-400">+{currentFanEvent.reputationBoost || 3} Reputation</strong> · Saved to Memorabilia
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            const completedEvent = {
                              ...currentFanEvent,
                              signatureDataUrl: "",
                              jerseyColors: {
                                primary: "#1e3a8a",
                                secondary: "#ffffff",
                                number: 10,
                                name: activePlayer.name,
                              },
                            };

                            setActivePlayer((prev) => ({
                              ...prev,
                              memorabilia: [
                                ...(prev.memorabilia || []),
                                completedEvent,
                              ],
                            }));

                            setState((prev) => ({
                              ...prev,
                              reputation: Math.min(
                                100,
                                prev.reputation + completedEvent.reputationBoost,
                              ),
                            }));

                            showToast(
                              `Snapped a selfie with ${currentFanEvent.fanName}! (+${currentFanEvent.reputationBoost} Rep)`,
                              "success",
                            );
                            advanceToNext();
                          }}
                          className="h-11 px-5 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer w-full"
                        >
                          <Camera className="w-4 h-4 shrink-0" />
                          <span>Take Selfie with Fan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playSound("tick");
                            showToast(`You politely declined.`, "warning");
                            advanceToNext();
                          }}
                          className="h-10 px-5 rounded-xl font-semibold text-xs paper-darker hover:border-[var(--theme-accent)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer w-full"
                        >
                          Politely Decline
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {phase === "RETIRED" && (
              <div
                key="retired"
                className="paper-darker border border-[var(--border-color)] rounded-[2.5rem] p-6 md:p-12 text-center h-full min-h-[600px] flex flex-col justify-between overflow-hidden relative shadow-2xl panel-enter"
              >
                {/* Decorative stadium glowing backdrop for Stage 0 & 1 */}
                <div className="absolute inset-0  pointer-events-none" />
                <div className="absolute top-0 inset-x-0 h-[1.5px]  from-transparent via-white/10 to-transparent pointer-events-none" />

                {/* STAGE 0: STANDING OVATION */}
                {retirementStage === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex-1 flex flex-col items-center p-2 relative z-10 w-full animate-fadeIn"
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm paper-bg border border-[var(--border-color)] mb-6 ">
                      <Trophy className="w-4 h-4 text-amber-600" />
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.2em]">
                        The Final Whistle • Standing Ovation
                      </span>
                    </div>

                    {/* Desktop view grid: Newspaper + Chronology */}
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 w-full items-start text-left">
                      {/* LEFT COLUMN: THE GRAPHIC SPORTS BROADPAGE */}
                      <div className="xl:col-span-5 paper-bg border-4 border-[var(--border-color)] rounded-[2.5rem] p-6 text-[var(--text-primary)] shadow-[0_25px_60px_rgba(0,0,0,0.5)] relative font-serif overflow-hidden select-none">
                        {/* Grid background texture */}
                        <div className="absolute inset-0  [background-size:20px_20px] opacity-[0.035] pointer-events-none"></div>
                        <div className="absolute top-0 right-0 w-32 h-32 paper-darker[0.04] rounded-sm blur-2xl pointer-events-none"></div>

                        {/* Broadpage Masthead */}
                        <div className="text-center border-b-[3px] border-[var(--border-color)] pb-2 mb-4">
                          <div className="flex justify-between items-center text-[9px] font-sans font-black tracking-widest text-[var(--text-faint)] uppercase leading-none px-1 mb-1">
                            <span>ESTD. 1904</span>
                            <span className="font-serif italic font-bold capitalize">
                              Special Tribute Issue
                            </span>
                            <span>PRICE: 4.50</span>
                          </div>
                          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tighter uppercase font-serif text-[var(--text-primary)] my-1">
                            THE FOOTBALL GRAPHIC
                          </h1>
                          <div className="flex justify-between items-center text-[8px] font-sans font-extrabold tracking-widest text-[var(--text-faint)] border-t border-[var(--border-color)] pt-1 uppercase">
                            <span>VOL. XCVII NO. 450</span>
                            <span>LONDON, TUESDAY, JUNE 22, {state.year}</span>
                            <span>LATE SPORTS EXTRA</span>
                          </div>
                        </div>

                        {/* Header Title Banner */}
                        <div className="text-center mb-5">
                          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] leading-none py-1 uppercase font-serif border-b border-[var(--border-color)]">
                            {isGoatTier
                              ? "IMMORTALITY ACHIEVED"
                              : isEliteTier
                                ? "FOOTBALL TALISMAN RETIRES"
                                : "THE TALISMAN RELEASES BOOTS"}
                          </h2>
                          <p className="text-xs font-sans tracking-wide font-semibold text-[var(--text-faint)] mt-2 uppercase">
                            {player.name} declares formal retirement at age{" "}
                            {state.age} after {totalMatches} professional
                            matches.
                          </p>
                        </div>

                        <div className="space-y-4">
                          {/* Newspaper illustration print section */}
                          <div className="paper-darker border-2 border-[var(--border-color)] rounded-md p-4 flex flex-col items-center text-center shadow-md origin-top transition-transform hover:scale-[1.01]">
                            <div className="w-28 h-28 relative flex items-center justify-center shrink-0">
                              {activePlayer.avatar ? (
                                <PlayerAvatar
                                  playerName={player.name}
                                  avatarOpts={activePlayer.avatar}
                                  retired={true}
                                  size={110}
                                  className="w-full h-full object-cover filter brightness-[0.85] contrast-125 sepia"
                                />
                              ) : (
                                <RealPlayerImage
                                  name={player.name}
                                  fallbackBg="transparent"
                                  position={player.position}
                                  className="w-24 h-24 object-cover filter contrast-125 saturate-0 sepia opacity-85"
                                />
                              )}
                            </div>
                            <div className="mt-2.5 text-[9px] font-sans italic text-[var(--text-faint)] border-t border-[var(--border-color)] pt-1.5 w-full">
                              "{player.name} waves a tearful farewell at the
                              final whistle."
                            </div>
                          </div>

                          {/* Article Column Texts */}
                          <div className="font-sans text-xs text-[var(--text-secondary)] leading-relaxed space-y-3 font-medium">
                            <p className="first-letter:text-5xl first-letter:font-bold first-letter:text-[var(--text-primary)] first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:leading-none">
                              {standingOvationP1}
                            </p>
                            <p className="border-[var(--border-color)] border-[var(--border-color)] pl-3 py-1 italic font-serif text-[var(--text-primary)] text-[13px] bg-[var(--bg-tertiary)] rounded-r-lg font-bold my-4">
                              "{standingOvationQuote}"
                            </p>
                            <p>{standingOvationP2}</p>
                          </div>
                        </div>

                        {/* Broadside Footer */}
                        <div className="border-t-[2px] border-[var(--border-color)] pt-3 mt-5 flex justify-between items-center text-[9px] font-sans font-black tracking-widest text-[var(--text-faint)] uppercase">
                          <span>SPORTS UNION EDITORIAL</span>
                          <span>TURN TO RIGHT FOR TIMELINE</span>
                        </div>
                      </div>

                      {/* RIGHT COLUMN: INTERACTIVE CHRONOLOGICAL TIMELINE */}
                      <div className="xl:col-span-7 flex flex-col gap-6 w-full">
                        <div className="paper-bg border border-[var(--border-color)] rounded-[2rem] p-6 shadow-2xl flex flex-col gap-5">
                          <div>
                            <h3 className="text-xl font-display tracking-wide uppercase font-black text-[var(--text-primary)] uppercase tracking-tight flex items-center gap-2">
                              <TrendingUp className="w-5 h-5 text-blue-600" />{" "}
                              Career History Chronology
                            </h3>
                            <p className="text-[var(--text-muted)] text-xs mt-1">
                              Select any milestone season age badge below to
                              investigate dynamic ratings history, champion
                              honors, and silverware snapshots.
                            </p>
                          </div>

                          {/* Interactive Horizontal Timeline Navigation */}
                          {validSeasons.length > 0 ? (
                            <div className="flex flex-col gap-5 animate-slideUp">
                              {/* Horizontal scrolling strip of season age badges */}
                              <div className="flex gap-3 overflow-x-auto pb-4 pt-1 px-1 custom-scrollbar">
                                {validSeasons.map((s, idx) => {
                                  const isSelected =
                                    selectedTimelineSeason === idx ||
                                    (selectedTimelineSeason === null &&
                                      idx === validSeasons.length - 1);

                                  let biggestMoment = `Season ${idx + 1}`;
                                  const wonSeasonGoldenBoot = s.individualAwards?.some(
                                    (a) =>
                                      a === "Golden Boot" ||
                                      (a.includes("Golden Boot") &&
                                        !a.includes("World Cup") &&
                                        !a.includes("Champions League") &&
                                        !a.includes("Euro") &&
                                        !a.includes("Copa")),
                                  );
                                  if (
                                    s.individualAwards?.includes(
                                      "Ballon d'Or",
                                    ) &&
                                    !validSeasons
                                      .slice(0, idx)
                                      .some((prev) =>
                                        prev.individualAwards?.includes(
                                          "Ballon d'Or",
                                        ),
                                      )
                                  )
                                    biggestMoment = "First Ballon d'Or";
                                  else if (
                                    s.individualAwards?.includes("Ballon d'Or")
                                  )
                                    biggestMoment = "Ballon d'Or Winner";
                                  else if (s.trophies?.includes("World Cup"))
                                    biggestMoment = "World Cup Winner";
                                  else if (
                                    s.trophies?.some((t) =>
                                      t.includes("Champions League") ||
                                      t.includes("European Cup"),
                                    )
                                  )
                                    biggestMoment = "UCL Winner";
                                  else if (
                                    s.individualAwards?.includes(
                                      "European Golden Shoe",
                                    )
                                  )
                                    biggestMoment = "Golden Shoe Winner";
                                  else if (wonSeasonGoldenBoot)
                                    biggestMoment = "Golden Boot Winner";
                                  else if (idx === 0)
                                    biggestMoment = `Joined ${s.club}`;
                                  else if (s.isTransfer)
                                    biggestMoment = `Joined ${s.club}`;
                                  else if (s.daysInjured && s.daysInjured > 90)
                                    biggestMoment = "Major Injury";
                                  else if (s.age >= 34)
                                    biggestMoment = "Club Legend";
                                  else if (s.goals > 40)
                                    biggestMoment = "Golden Boot Form";

                                  return (
                                    <button
                                      type="button"
                                      key={idx}
                                      onClick={() => {
                                        playSound("click");
                                        setSelectedTimelineSeason(idx);
                                      }}
                                      className={`px-4 py-3 rounded-md flex flex-col items-center justify-center min-w-[120px] transition-all cursor-pointer border relative overflow-hidden group ${
                                        isSelected
                                          ? "bg-indigo-600 border-[var(--border-color)] text-[var(--text-primary)] shadow-sm scale-105 font-bold"
                                          : "paper-darker border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--border-color)] hover:text-[var(--text-secondary)]"
                                      }`}
                                    >
                                      {isSelected && (
                                        <div className="absolute inset-0 bg-[var(--bg-tertiary)] pointer-events-none"></div>
                                      )}
                                      <span
                                        className={`text-[9px] font-bold uppercase tracking-wider block leading-tight mb-1 max-w-[100px] truncate ${isSelected ? "text-[var(--text-secondary)]" : "text-blue-600/80"}`}
                                      >
                                        {biggestMoment}
                                      </span>
                                      <span className="text-[10px] font-mono uppercase tracking-wider block leading-tight font-extrabold opacity-60">
                                        AGE {s.age}
                                      </span>
                                      <span className="text-sm font-semibold font-mono tracking-tight leading-none mt-1">
                                        {s.year}
                                      </span>
                                      <div className="absolute bottom-1.5 right-2 flex items-center gap-1">
                                        {s.individualAwards && s.individualAwards.length > 0 && (
                                          <div
                                            className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-emerald-300" : "bg-emerald-500/80"}`}
                                            title={s.individualAwards.join(", ")}
                                          />
                                        )}
                                        {s.trophies && s.trophies.length > 0 && (
                                          <div
                                            className={`w-1.5 h-1.5 rounded-sm ${isSelected ? "bg-amber-300" : "bg-amber-500/50"}`}
                                            title="Trophy Won"
                                          />
                                        )}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Detailed Single Season Showcase Card */}
                              {(() => {
                                const activeIdx =
                                  selectedTimelineSeason !== null
                                    ? selectedTimelineSeason
                                    : validSeasons.length - 1;
                                const s = validSeasons[activeIdx];
                                if (!s) return null;

                                return (
                                  <motion.div
                                    key={activeIdx}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="paper-bg  border border-[var(--border-color)]/80 rounded-[2rem] p-6 relative overflow-hidden flex flex-col justify-between shadow-inner"
                                  >
                                    {/* Background water crest logo */}
                                    <div className="absolute -bottom-12 -right-12 w-48 h-48 opacity-[0.035] pointer-events-none">
                                      <ClubLogo
                                        clubName={s.club}
                                        year={s.year}
                                        className="w-full h-full object-contain grayscale"
                                      />
                                    </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-5 mb-5 relative z-10">
                                      <div className="flex items-center gap-4">
                                        <ClubLogo
                                          clubName={s.club}
                                          year={s.year}
                                          className="w-12 h-12 object-contain"
                                        />
                                        <div>
                                          <div className="text-[9px] text-[var(--text-faint)] font-bold uppercase tracking-widest font-mono">
                                            {s.year} SEASON • AGE {s.age}
                                          </div>
                                          <h4 className="text-xl font-bold text-[var(--text-primary)] leading-tight mt-0.5">
                                            {s.club}
                                          </h4>
                                          <div className="text-[var(--text-muted)] text-xs mt-0.5 font-sans font-bold uppercase tracking-widest leading-none">
                                            {s.league}
                                          </div>
                                        </div>
                                      </div>

                                      {/* Overall performance Rating big badge */}
                                      <div
                                        className={`flex items-center gap-3 px-4 py-2 rounded-md ${s.averageRating >= 9.0 ? "bg-sky-400 text-[var(--text-primary)]" : s.averageRating >= 8.0 ? "bg-blue-600 text-[var(--text-primary)]" : s.averageRating >= 7.5 ? "bg-emerald-600 text-[var(--text-primary)]" : s.averageRating >= 7.0 ? "bg-green-500 text-slate-900" : s.averageRating >= 6.5 ? "bg-yellow-500 text-slate-900" : s.averageRating >= 6.0 ? "bg-orange-500 text-[var(--text-primary)]" : "bg-red-500 text-[var(--text-primary)]"} shadow-sm transition-colors border border-black/10`}
                                      >
                                        <div className="text-right">
                                          <span className="text-[8px] font-mono font-black uppercase tracking-widest block leading-none opacity-75">
                                            AVG PERFORMANCE
                                          </span>
                                          <span className="text-[10px] font-bold uppercase mt-0.5 block leading-none opacity-90">
                                            {s.averageRating >= 8.2
                                              ? "Elite Icon"
                                              : s.averageRating >= 7.8
                                                ? "World-Class"
                                                : s.averageRating >= 7.2
                                                  ? "First XI"
                                                  : "Steady Hand"}
                                          </span>
                                        </div>
                                        <span className="text-3xl font-black font-mono tracking-tight leading-none pr-1 drop-shadow-sm">
                                          {s.averageRating.toFixed(2)}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Statistics Matrix */}
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 relative z-10">
                                      <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3 text-center">
                                        <span className="text-[8.5px] text-[var(--text-faint)] uppercase tracking-wider block font-bold mb-0.5">
                                          MATCHES
                                        </span>
                                        <span className="text-lg font-black font-mono text-[var(--text-secondary)]">
                                          {s.matches}
                                        </span>
                                      </div>
                                      <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3 text-center">
                                        <span className="text-[8.5px] text-blue-600 uppercase tracking-wider block font-bold mb-0.5">
                                          GOALS
                                        </span>
                                        <span className="text-lg font-black font-mono text-[var(--text-primary)]">
                                          {s.goals}
                                        </span>
                                      </div>
                                      <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3 text-center">
                                        <span className="text-[8.5px] text-emerald-600 uppercase tracking-wider block font-bold mb-0.5">
                                          ASSISTS
                                        </span>
                                        <span className="text-lg font-black font-mono text-[var(--text-primary)]">
                                          {s.assists}
                                        </span>
                                      </div>
                                      <div className="paper-darker border border-[var(--border-color)] rounded-sm p-3 text-center">
                                        <span className="text-[8.5px] text-[#b91c1c] uppercase tracking-wider block font-bold mb-0.5">
                                          OVR PEAK
                                        </span>
                                        <span className="text-lg font-black font-mono text-rose-350">
                                          {s.ovr || "N/A"}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Season Story Box */}
                                    {(s.seasonStory ||
                                      (s.story && s.story.length > 0)) && (
                                      <div className="mb-5 p-4 paper-bg border border-[var(--border-color)] rounded-sm text-left relative z-10">
                                        <h5 className="text-[10px] text-blue-600 uppercase tracking-widest font-black mb-1">
                                          {s.seasonStory?.title ||
                                            "Season Narrative"}
                                        </h5>
                                        <p className="font-sans text-sm text-[var(--text-tertiary)] leading-relaxed italic">
                                          "
                                          {s.seasonStory?.storyline ||
                                            s.story[0]}
                                          "
                                        </p>
                                      </div>
                                    )}

                                    {/* Row showing Silverwares and Awards for that specific season! */}
                                    <div className="space-y-3 relative z-10">
                                      {s.trophies && s.trophies.length > 0 && (
                                        <div className="p-3.5 bg-amber-500/5 border border-[var(--border-color)] rounded-sm text-left">
                                          <h5 className="text-[9px] text-amber-600 uppercase tracking-wide font-black font-mono flex items-center gap-1.5 mb-2">
                                            <Trophy className="w-3.5 h-3.5" />{" "}
                                            COMPETITION SILVERWARE WON
                                          </h5>
                                          <div className="flex flex-wrap gap-2">
                                            {s.trophies.map((tr, i) => (
                                              <span
                                                key={i}
                                                className="inline-flex items-center gap-1.5 paper-bg border border-[var(--border-color)] text-amber-700 font-sans font-bold text-xs px-2.5 py-1 rounded-sm"
                                              >
                                                <CompetitionLogo
                                                  competitionName={tr}
                                                  year={s.year}
                                                  className="w-4 h-4 object-contain brightness-110"
                                                />
                                                {tr}
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {s.individualAwards &&
                                        s.individualAwards.length > 0 && (
                                          <div className="p-3.5 bg-purple-500/5 border border-[var(--border-color)] rounded-sm text-left">
                                            <h5 className="text-[9px] text-purple-600 uppercase tracking-wide font-black font-mono flex items-center gap-1.5 mb-2">
                                              <Award className="w-3.5 h-3.5" />{" "}
                                              INDIVIDUAL HONORS & EXPLOITS
                                            </h5>
                                            <div className="flex flex-wrap gap-2">
                                              {s.individualAwards.map(
                                                (aw, i) => (
                                                  <AwardBadge
                                                    key={i}
                                                    award={aw}
                                                    size="md"
                                                  />
                                                ),
                                              )}
                                            </div>
                                          </div>
                                        )}
                                      {s.injuriesOccurred && s.injuriesOccurred.length > 0 && (
                                        <div className="p-3.5 bg-rose-500/5 border border-[var(--border-color)] rounded-sm text-left mt-3">
                                          <h5 className="text-[9px] text-rose-600 uppercase tracking-wide font-black font-mono flex items-center gap-1.5 mb-2">
                                            🏥 MEDICAL BULLETIN
                                          </h5>
                                          <div className="flex flex-col gap-2">
                                            {s.injuriesOccurred.map((inj, i) => (
                                              <div key={i} className="flex items-center justify-between text-xs p-2 bg-rose-500/10 rounded-sm">
                                                <span className="font-bold text-[var(--text-primary)]">{inj.name} <span className="text-rose-500 capitalize">({inj.severity})</span></span>
                                                <span className="font-mono text-rose-600 font-bold">{inj.daysOut}d out / {inj.matchesMissed} games missed</span>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                      {s.events && s.events.length > 0 && (
                                        <div className="p-3.5 bg-red-500/5 border border-[var(--border-color)] rounded-sm text-left mt-3">
                                          <h5 className="text-[9px] text-[#b91c1c] uppercase tracking-wide font-black font-mono flex items-center gap-1.5 mb-2">
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              width="14"
                                              height="14"
                                              viewBox="0 0 24 24"
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="2"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                            >
                                              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                              <line
                                                x1="12"
                                                y1="9"
                                                x2="12"
                                                y2="13"
                                              ></line>
                                              <line
                                                x1="12"
                                                y1="17"
                                                x2="12.01"
                                                y2="17"
                                              ></line>
                                            </svg>
                                            NOTABLE EVENTS
                                          </h5>
                                          <ul className="list-disc pl-5 text-sm text-[var(--text-secondary)] font-sans space-y-1">
                                            {s.events.map((evt, i) => (
                                              <li key={i}>{evt}</li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                      {s.seasonMemories &&
                                        s.seasonMemories.length > 0 && (
                                          <div className="p-3.5 bg-sky-500/5 border border-[var(--border-color)] rounded-sm text-left mt-3">
                                            <h5 className="text-[9px] text-sky-600 uppercase tracking-wide font-black font-mono flex items-center gap-1.5 mb-2">
                                              <History className="w-3.5 h-3.5" />{" "}
                                              CORE MEMORIES
                                            </h5>
                                            <ul className="list-disc pl-5 text-sm text-[var(--text-secondary)] font-sans space-y-1">
                                              {s.seasonMemories.map((m, i) => (
                                                <li key={i}>{m}</li>
                                              ))}
                                            </ul>
                                          </div>
                                        )}
                                    </div>
                                  </motion.div>
                                );
                              })()}
                            </div>
                          ) : (
                            <div className="text-center py-10 text-[var(--text-faint)] font-sans text-sm italic">
                              No simulated archives exist for this interactive
                              campaign session.
                            </div>
                          )}
                        </div>

                        {/* Next button */}
                        <div className="flex justify-end mt-2">
                          <button
                            type="button"
                            onClick={() => {
                              playSound("click");
                              setRetirementStage(1);
                            }}
                            className="px-10 py-5 rounded-md font-bold bg-indigo-600 hover:bg-indigo-500 text-[var(--text-primary)] shadow-sm border border-[var(--border-color)] transition-all flex items-center gap-2 group cursor-pointer"
                          >
                            <span className="tracking-wide">
                              Proceed to Farewell Press Conference
                            </span>
                            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STAGE 1: FAREWELL PRESS CONFERENCE */}
                {retirementStage === 1 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-1 flex flex-col items-center justify-center p-2 relative z-10 w-full"
                  >
                    {/* Simulation of Camera Flashes in Press Room */}
                    <motion.div
                      animate={{ opacity: [0, 0.4, 0, 0.5, 0, 0.2, 0, 0.6, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.8,
                        ease: "linear",
                      }}
                      className="absolute inset-0 bg-white pointer-events-none z-0 mix-blend-overlay opacity-0 rounded-[2.5rem]"
                    />

                    <div className="relative z-10 flex flex-col items-center w-full max-w-4xl">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm paper-bg border border-[var(--border-color)] mb-6 ">
                        <Camera className="w-4 h-4 text-emerald-600" />
                        <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.2em]">
                          Press Farewell Room • Live Interview
                        </span>
                      </div>

                      <h2 className="text-4xl md:text-5xl font-display tracking-wide uppercase font-black text-[var(--text-primary)] mb-2 uppercase tracking-tight text-center">
                        The Final Press Q&A
                      </h2>
                      <p className="text-[var(--text-muted)] mb-8 max-w-lg text-sm md:text-base text-center">
                        We sit down in front of a packed room of international
                        journalists capturing this final historical statement.
                      </p>

                      {answersSelected.length < 3
                        ? // Live Interactive Interview Box
                          (() => {
                            const currentQuestionIdx = answersSelected.length;
                            const qObj =
                              RETIREMENT_QUESTIONS[currentQuestionIdx];
                            return (
                              <div
                                className="w-full flex flex-col gap-6"
                                key={currentQuestionIdx}
                              >
                                {/* Progress header */}
                                <div className="flex justify-between items-center px-2">
                                  <span className="text-xs font-mono font-bold text-blue-600 uppercase tracking-widest">
                                    Question {currentQuestionIdx + 1} of 3
                                  </span>
                                  <span className="paper-bg border border-[var(--border-color)] text-[var(--text-muted)] font-bold text-[10px] px-3 py-1 rounded-sm uppercase tracking-wider">
                                    Agency: {qObj.reporter}
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-left">
                                  {/* Question Bubble */}
                                  <div className="md:col-span-5  paper-bg  border border-[var(--border-color)] p-6 md:p-8 rounded-[2rem] shadow-xl relative min-h-[200px] flex flex-col justify-between">
                                    <div className="absolute top-0 right-0 p-4 font-mono font-black text-7xl text-indigo-900/10 pointer-events-none select-none">
                                      Q
                                    </div>

                                    <div className="flex items-center gap-3 mb-4 text-[var(--text-tertiary)] font-bold border-b border-[var(--border-color)] pb-3">
                                      <span className="text-2xl">
                                        {qObj.avatar}
                                      </span>
                                      <div className="flex flex-col">
                                        <span className="text-xs text-blue-600 uppercase tracking-wider font-mono">
                                          Reporter from
                                        </span>
                                        <span className="text-sm font-black">
                                          {qObj.reporter}
                                        </span>
                                      </div>
                                    </div>
                                    <p className="text-[var(--text-secondary)] text-sm italic font-serif leading-relaxed mb-4">
                                      "{qObj.question}"
                                    </p>
                                  </div>

                                  {/* Options Column */}
                                  <div className="md:col-span-7 flex flex-col gap-3 justify-center">
                                    {qObj.options.map((opt, oIdx) => (
                                      <button
                                        key={oIdx}
                                        type="button"
                                        onClick={() => {
                                          playSound("tick");
                                          setAnswersSelected([
                                            ...answersSelected,
                                            oIdx,
                                          ]);
                                        }}
                                        className="w-full text-left p-4 md:p-5 rounded-sm md:rounded-md border border-[var(--border-color)] paper-darker hover:paper-darker hover:border-[var(--border-color)] transition-all group flex items-center gap-3 relative overflow-hidden"
                                      >
                                        <span className="w-8 h-8 rounded-sm border border-[var(--border-color)] group-hover/btn:border-[var(--border-color)] paper-bg group-hover/btn:bg-indigo-600 flex items-center justify-center text-xs font-black font-mono transition-colors shrink-0">
                                          {String.fromCharCode(65 + oIdx)}
                                        </span>
                                        <span className="text-xs md:text-sm leading-relaxed pr-2 font-medium">
                                          {opt.text}
                                        </span>
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })()
                        : // All answered - Reveal the dynamic unlocked post-retirement Destiny!
                          (() => {
                            let tactical = 0;
                            let media = 0;
                            let ambassador = 0;

                            answersSelected.forEach((ansIndex, qIndex) => {
                              const score = RETIREMENT_QUESTIONS[qIndex]
                                ?.options[ansIndex]?.score || {
                                tactical: 0,
                                media: 0,
                                ambassador: 0,
                              };
                              tactical += score.tactical;
                              media += score.media;
                              ambassador += score.ambassador;
                            });

                            let destName = "The Enigmatic Hermit";
                            let destDesc = `Having spent decades under the absolute blinding heat of global media expectation, you gracefully step away from the limelight completely. Retreting to a gorgeous, quiet estate in your country home. Refusing high-paying television invitations and coaching roles, your myth grows larger by the year, remembered as a silent giant who played for the love of the game and left on your own terms.`;
                            let destStyle =
                              "paper-bg text-[var(--text-muted)] border-[var(--border-color)]";
                            let DestIcon = Globe;

                            if (tactical >= 2) {
                              destName = "The Tactical Mastermind";
                              destDesc = `As one of the most intellectually analytical and focused players to ever grace the pitch, you swiftly obtain your UEFA Pro License. Known for a meticulous and ruthless brand of positional play, you are destined for head coaching. You are already being heralded as the next generation's premier tactical manager, directing matches from the technical area with total authority.`;
                              destStyle =
                                "paper-bg text-[#b91c1c] border-[var(--border-color)]";
                              DestIcon = Briefcase;
                            } else if (media >= 2) {
                              destName = "The Maverick Media Pundit";
                              destDesc = `Refusing to fade into the quiet background, you are destined for record-breaking multi-year broadcasting contracts as a top analyst. Known for unfiltered charisma, razor-sharp tactical breakdowns, and legendary banter on screen, your evening shows are watched by millions around the globe. You remain an indispensable, highly vocal pillar of global football culture.`;
                              destStyle =
                                "paper-bg text-purple-600 border-[var(--border-color)]";
                              DestIcon = Mic;
                            } else if (ambassador >= 2) {
                              destName = "The Sporting Ambassador";
                              destDesc = `Directing your legendary status toward altruism, you dedicate your retirement years to global charity. You establish a foundation building state-of-the-art youth coaching pitches in underserved communities worldwide. Honored by UNICEF and club boardrooms alike, you travel the world lifting the lives of the next generation, leaving a legacy of deep human warmth.`;
                              destStyle =
                                "paper-bg text-emerald-600 border-[var(--border-color)]";
                              DestIcon = Award;
                            }

                            return (
                              <div className="w-full flex flex-col items-center">
                                <motion.div
                                  initial={{ scale: 0.95, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ duration: 0.5 }}
                                  className=" paper-bg   border border-[var(--border-color)] rounded-[2.5rem] p-6 md:p-10 text-center w-full shadow-2xl relative overflow-hidden mb-8 max-w-3xl"
                                >
                                  <div className="absolute top-0 inset-x-0 h-1  from-transparent  to-transparent" />
                                  <div className="absolute -top-12 -left-12 w-32 h-32 bg-indigo-500/5 rounded-sm blur-2xl pointer-events-none" />
                                  <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-emerald-500/5 rounded-sm blur-2xl pointer-events-none" />

                                  <div className="w-16 h-16 rounded-sm paper-bg border border-[var(--border-color)] flex items-center justify-center mx-auto mb-4 text-blue-600">
                                    <DestIcon className="w-8 h-8" />
                                  </div>

                                  <span className="text-[10px] font-black uppercase text-blue-600 tracking-[0.25em] mb-1.5 block">
                                    Retirement Path Unlocked
                                  </span>
                                  <h3 className="text-3xl md:text-4xl font-display tracking-wide uppercase font-black text-[var(--text-primary)] uppercase tracking-tight mb-4">
                                    {destName}
                                  </h3>

                                  <div className="max-w-xl mx-auto mb-6 text-[var(--text-tertiary)] text-sm md:text-base leading-relaxed font-sans paper-bg border border-[var(--border-color)] p-6 rounded-md text-left">
                                    {destDesc}
                                  </div>

                                  {state.careerCommentary && (
                                    <div className="max-w-3xl mx-auto mb-8 paper-bg border border-[var(--border-color)] p-6 md:p-8 rounded-[2rem] text-left shadow-2xl relative">
                                      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                                        <Award className="w-32 h-32 text-blue-600" />
                                      </div>
                                      <span className="text-[10px] font-black uppercase text-blue-600 tracking-[0.25em] mb-2 block">
                                        Career-End Documentary Analysis
                                      </span>
                                      <h4 className="text-2xl font-black text-[var(--text-primary)] font-display tracking-wide uppercase mb-4 uppercase tracking-tight">
                                        {state.careerCommentary.title}
                                      </h4>
                                      <div className="space-y-4 mb-6 relative z-10">
                                        {state.careerCommentary.paragraphs.map(
                                          (p, pIdx) => (
                                            <p
                                              key={pIdx}
                                              className="text-sm text-[var(--text-tertiary)] leading-relaxed font-serif paper-bg p-4 rounded-sm border border-[var(--border-color)]"
                                            >
                                              {p}
                                            </p>
                                          ),
                                        )}
                                      </div>
                                      <div className="mt-6 pt-6 border-t border-[var(--border-color)] relative z-10">
                                        <h5 className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 mb-2">
                                          Historians' Verdict / Legacy Ranking
                                        </h5>
                                        <p className="text-base text-[var(--text-secondary)] font-bold italic border-[var(--border-color)] border-[var(--border-color)] pl-4 py-1">
                                          "{state.careerCommentary.goatDebate}"
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  <div className="flex justify-center gap-2">
                                    <span
                                      className={`px-4 py-1.5 rounded-sm border text-xs font-black uppercase tracking-wider font-mono ${destStyle}`}
                                    >
                                      {destName} Destiny
                                    </span>
                                  </div>
                                </motion.div>

                                {/* Greatest Records Ledger sign board */}
                                <div className="w-full max-w-3xl  paper-bg to-black/60 border border-[var(--border-color)] p-6 md:p-8 rounded-[2rem] mb-10 text-center relative overflow-hidden ">
                                  <div className="absolute inset-0  pointer-events-none" />

                                  <h3 className="text-xs font-black uppercase text-amber-600 tracking-[0.2em] mb-4 flex items-center justify-center gap-2">
                                    <Award className="w-4 h-4" /> Greatest
                                    Historic Landmarks Broken
                                  </h3>

                                  {recordsBroken.length > 0 ? (
                                    <div className="flex flex-wrap justify-center gap-3">
                                      {recordsBroken.map((record, i) => (
                                        <motion.div
                                          key={`${record}-${i}`}
                                          initial={{ scale: 0.9, opacity: 0 }}
                                          animate={{ scale: 1, opacity: 1 }}
                                          transition={{
                                            duration: 0.6,
                                            ease: [0.23, 1, 0.32, 1],
                                            delay: i * 0.15,
                                          }}
                                          className="px-4 py-2.5 rounded-sm paper-bg border border-[var(--border-color)] text-amber-700 text-sm font-bold flex items-center gap-2 shadow-sm"
                                        >
                                          <Award className="w-4 h-4 text-amber-600 shrink-0" />
                                          <span>{record}</span>
                                        </motion.div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-[var(--text-muted)] text-sm italic font-sans">
                                      "A highly consistent, faithful club
                                      stalwart who achieved global admiration
                                      through dedication and supreme teamwork."
                                    </p>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setRetirementStage(2);
                                    setSelectedRetiredTrophy(null);
                                  }}
                                  className="px-10 py-4.5 rounded-md font-bold bg-indigo-600 hover:bg-[var(--bg-quaternary)] text-[var(--text-primary)] border border-[var(--border-color)] hover:border-[var(--border-color)] transition-all flex items-center gap-2 group relative overflow-hidden shadow-xl"
                                >
                                  <span className="relative z-10 tracking-wide">
                                    Enter the Silverware Museum Cabinet
                                  </span>
                                  <ChevronRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                                </button>
                              </div>
                            );
                          })()}
                    </div>
                  </motion.div>
                )}

                {/* STAGE 2: SILVERWARE SHOWCASE CABINET */}
                {retirementStage === 2 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-1 flex flex-col justify-between p-2 relative z-10 h-full w-full"
                  >
                    <div className="flex flex-col items-center w-full">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[var(--bg-tertiary)] border border-[var(--border-color)] mb-6">
                        <Star className="w-4 h-4 text-amber-500" />
                        <span className="text-[10px] font-bold text-[var(--text-primary)]/70 uppercase tracking-[0.2em]">
                          Legends Silverware Room
                        </span>
                      </div>

                      <h2 className="text-3xl sm:text-4xl md:text-5xl font-display tracking-wide uppercase font-black text-[var(--text-primary)] mb-2 text-center">
                        The Silverware Pedestals
                      </h2>
                      <p className="text-[var(--text-muted)] mb-6 max-w-lg text-xs md:text-sm text-center">
                        Browse your earned championship trophies, individual
                        accolades, and physical signed memorabilia from your
                        career.
                      </p>

                      {/* Interactive Tab Header */}
                      <div className="flex overflow-x-auto scrollbar-none gap-1.5 border border-[var(--border-color)] paper-bg p-1.5 rounded-md mb-8 max-w-3xl w-full relative z-20">
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            setActiveCabinetTab("summary");
                          }}
                          className={`shrink-0 flex-1 min-w-[130px] min-h-[44px] py-2.5 px-3 text-center rounded-sm font-bold font-display tracking-wide uppercase text-xs transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                            activeCabinetTab === "summary"
                              ? "bg-purple-600 text-white shadow-sm"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <BarChart2 className="w-4 h-4 shrink-0" /> Career Summary
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            setActiveCabinetTab("trophies");
                          }}
                          className={`shrink-0 flex-1 min-w-[140px] min-h-[44px] py-2.5 px-3 text-center rounded-sm font-bold font-display tracking-wide uppercase text-xs transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                            activeCabinetTab === "trophies"
                              ? "bg-amber-500 text-amber-950 shadow-sm"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <Trophy className="w-4 h-4 shrink-0" /> Silverware Plinths
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            setActiveCabinetTab("memorabilia");
                          }}
                          className={`shrink-0 flex-1 min-w-[160px] min-h-[44px] py-2.5 px-3 text-center rounded-sm font-bold font-display tracking-wide uppercase text-xs transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                            activeCabinetTab === "memorabilia"
                              ? "bg-indigo-600 text-white shadow-sm"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <Award className="w-4 h-4 shrink-0" /> Signed Memorabilia ({activePlayer.memorabilia?.length || 0})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            setActiveCabinetTab("frivolities");
                          }}
                          className={`shrink-0 flex-1 min-w-[155px] min-h-[44px] py-2.5 px-3 text-center rounded-sm font-bold font-display tracking-wide uppercase text-xs transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                            activeCabinetTab === "frivolities"
                              ? "bg-amber-500 text-amber-950 shadow-sm"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <Compass className="w-4 h-4 shrink-0" /> Frivolities & Quirks
                        </button>
                      </div>

                      {activeCabinetTab === "frivolities" && (
                        <div className="w-full flex flex-col animate-fadeIn rounded-2xl overflow-hidden my-4 border border-amber-500/30">
                          <FrivolityExplorer
                            player={activePlayer}
                            state={state}
                          />
                        </div>
                      )}

                      {activeCabinetTab === "summary" && (
                        <div className="w-full flex flex-col items-center animate-fadeIn paper-bg rounded-[2rem] border border-[var(--border-color)] p-2 sm:p-4 mb-8">
                          <CareerScreen
                            player={activePlayer}
                            hideHeader={true}
                            isTimeTravel={
                              activePlayer.eraSettings?.visualEffects
                                ?.vintageColors || false
                            }
                            isSaved={true}
                          />
                        </div>
                      )}

                      {activeCabinetTab === "trophies" && (
                        <div className="w-full flex flex-col items-center animate-fadeIn">
                          <TrophyRoom
                            player={activePlayer}
                            isTimeTravel={
                              activePlayer.eraSettings?.visualEffects
                                ?.vintageColors || false
                            }
                          />
                        </div>
                      )}

                      {/* TAB B: AUTHENTICATED SIGNED MEMORABILIA EXHIBITION */}
                      {activeCabinetTab === "memorabilia" && (
                        <div className="w-full max-w-5xl mx-auto px-2 animate-fadeIn mb-8 relative z-10 text-left">
                          {activePlayer.memorabilia &&
                          activePlayer.memorabilia.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
                              {activePlayer.memorabilia.map((item, index) => (
                                <motion.div
                                  key={item.id || index}
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: index * 0.05 }}
                                  className="paper-bg border border-[var(--border-color)] rounded-[2rem] p-5 shadow-2xl relative overflow-hidden group flex flex-col justify-between"
                                >
                                  <div>
                                    <div className="flex justify-between items-start gap-4 mb-2">
                                      <div>
                                        <span className="text-[9px] font-black font-mono text-blue-600 uppercase tracking-widest block">
                                          {item.type.replace("_", " ")}
                                        </span>
                                        <h4 className="text-[var(--text-primary)] font-bold leading-tight font-display tracking-wide uppercase mt-0.5">
                                          {item.title}
                                        </h4>
                                      </div>
                                      <span className="text-xs font-mono text-[var(--text-faint)] paper-bg border border-[var(--border-color)] px-2.5 py-1 rounded-sm">
                                        {item.year}
                                      </span>
                                    </div>
                                    <p className="text-[var(--text-muted)] text-xs leading-relaxed mb-4 font-sans font-medium">
                                      {item.description}
                                    </p>
                                  </div>

                                  {/* Autograph image canvas overlay drawing */}
                                  {item.signatureDataUrl && (
                                    <div
                                      className={`rounded-md relative flex items-center justify-center p-4 overflow-hidden h-44 shadow-inner ${
                                        item.type === "contract"
                                          ? "paper-bg border border-[var(--border-color)] text-[var(--text-primary)]"
                                          : item.type === "signed_ball"
                                            ? "paper-bg border border-[var(--border-color)] text-[var(--text-primary)]"
                                            : item.type === "charity_plaque"
                                              ? "paper-bg border border-[var(--border-color)] text-[var(--text-primary)]"
                                              : item.type === "autograph_card"
                                                ? " paper-bg  border border-[var(--border-color)]"
                                                : "paper-bg border border-[var(--border-color)]"
                                      }`}
                                    >
                                      {item.type === "shirt" && (
                                        <>
                                          <div className="absolute inset-0 flex items-center justify-center opacity-70">
                                            <svg
                                              viewBox="0 0 24 24"
                                              fill="currentColor"
                                              stroke="none"
                                              className={`w-[140px] h-[140px] ${item.clubName.includes("Madrid") ? "text-[var(--text-secondary)] drop-shadow-md" : item.clubName.includes("Barcelona") ? "text-blue-800" : item.clubName.includes("United") ? "text-red-700" : "text-indigo-600"}`}
                                            >
                                              <path d="M12 2c-1.5 0-2.5.5-3.5 1.5l-6 4.5v3l2.5-1.5v11c0 1 1 1.5 2 1.5h10c1 0 2-.5 2-1.5v-11l2.5 1.5v-3l-6-4.5c-1-1-2-1.5-3.5-1.5z"></path>
                                            </svg>
                                          </div>
                                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none drop-shadow-lg">
                                            <span className="text-6xl font-display tracking-wide uppercase font-black text-[var(--text-primary)]/90 select-none tracking-tighter mix-blend-overlay">
                                              {item.shirtNumber ||
                                                (activePlayer.goals > 300
                                                  ? "10"
                                                  : "9")}
                                            </span>
                                          </div>
                                          <div className="absolute inset-0  from-black/5 via-transparent to-black/40 pointer-events-none rounded-md mix-blend-multiply"></div>
                                        </>
                                      )}

                                      {item.type === "contract" && (
                                        <>
                                          <div className="absolute inset-0 opacity-[0.03]  [background-size:12px_12px]"></div>
                                          <div className="absolute inset-0 border-[4px] border-double border-[var(--border-color)]/40 m-2 rounded-sm pointer-events-none"></div>
                                          <div className="absolute top-0 left-0 w-full p-4 flex flex-col gap-2 scale-90 origin-top-left opacity-80">
                                            <div className="h-3 w-1/2 bg-[var(--text-primary)]/80 rounded font-sans mb-1"></div>
                                            <div className="h-1.5 w-full bg-[var(--text-primary)]/80 rounded-sm"></div>
                                            <div className="h-1.5 w-11/12 bg-[var(--text-primary)]/80 rounded-sm"></div>
                                            <div className="h-1.5 w-4/5 bg-[var(--text-primary)]/80 rounded-sm"></div>
                                          </div>
                                          <div className="absolute bottom-2 right-3 border-[var(--border-color)] border-black/30 pt-1 text-center pointer-events-none">
                                            <span className="text-[9px] font-serif text-black/60 font-bold uppercase tracking-wider">
                                              authorized signature
                                            </span>
                                          </div>
                                        </>
                                      )}

                                      {item.type === "signed_ball" && (
                                        <>
                                          <div className="absolute w-32 h-32 rounded-sm bg-white shadow-[inset_0_-10px_20px_rgba(0,0,0,0.3),_0_5px_15px_rgba(0,0,0,0.5)] flex items-center justify-center opacity-90 overflow-hidden">
                                            {/* Classic Telstar Pattern pentagons */}
                                            <div className="absolute w-10 h-10 bg-[var(--text-primary)]/80 [clip-path:polygon(50%_0%,_100%_38%,_81%_100%,_19%_100%,_0%_38%)]"></div>
                                            <div className="absolute w-8 h-8 bg-[var(--text-primary)]/80 [clip-path:polygon(50%_0%,_100%_38%,_81%_100%,_19%_100%,_0%_38%)] -top-2 -left-2 rotate-45 opacity-80"></div>
                                            <div className="absolute w-8 h-8 bg-[var(--text-primary)]/80 [clip-path:polygon(50%_0%,_100%_38%,_81%_100%,_19%_100%,_0%_38%)] bottom-0 -right-2 -rotate-12 opacity-80"></div>
                                            <div className="absolute inset-0 rounded-sm border-[1px] border-[var(--border-color)] opacity-50 mix-blend-multiply"></div>
                                          </div>
                                          <div className="absolute w-32 h-32 rounded-sm  from-white/40 via-transparent to-black/60 pointer-events-none mix-blend-overlay"></div>
                                        </>
                                      )}

                                      {item.type === "charity_plaque" && (
                                        <div className="absolute inset-2 border border-dashed border-[var(--border-color)] paper-darker rounded-sm p-2 text-center pointer-events-none">
                                          <div className="text-[7.5px] font-mono text-[var(--text-faint)] uppercase tracking-wider">
                                            OFFICIAL PLAQUE OF HONOR
                                          </div>
                                        </div>
                                      )}

                                      {item.type === "autograph_card" && (
                                        <div className="absolute inset-0  rounded-sm"></div>
                                      )}

                                      {item.signatureDataUrl && item.signatureDataUrl.trim() !== "" && (
                                        <img
                                          src={item.signatureDataUrl}
                                          alt="Player signature"
                                          className={`relative z-10 w-full h-[90px] object-contain p-1 ${
                                            item.type === "contract"
                                              ? "filter drop-shadow-sm hue-rotate-[220deg] saturate-200"
                                              : item.type === "charity_plaque"
                                                ? "filter drop-shadow-sm invert brightness-125 saturate-150 text-[var(--text-secondary)]"
                                                : item.type === "autograph_card"
                                                  ? "filter drop-shadow-sm invert brightness-[1.8] saturate-150"
                                                  : "filter drop-shadow-sm invert brightness-[1.8] contrast-150"
                                          }`}
                                        />
                                      )}
                                    </div>
                                  )}

                                  <div className="mt-4 pt-3.5 border-t border-[var(--border-color)] flex justify-between items-center text-[10px] text-[var(--text-faint)] font-mono font-bold uppercase tracking-wider">
                                    <span>{item.club}</span>
                                    <span className="text-emerald-600 font-bold font-mono">
                                      +{item.reputationBoost} REP BOOST
                                    </span>
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          ) : (
                            <div className="max-w-md mx-auto text-center paper-darker border border-[var(--border-color)] p-8 rounded-[2rem] shadow-xl animate-fadeIn">
                              <span className="text-3xl block filter saturate-50 opacity-60 mb-3">
                                🖊️
                              </span>
                              <h5 className="font-bold text-[var(--text-primary)] font-display tracking-wide uppercase text-sm uppercase tracking-wide">
                                Exhibition Vault Empty
                              </h5>
                              <p className="text-xs text-[var(--text-faint)] mt-2 leading-relaxed font-sans font-medium">
                                Sign official contracts, sponsor agreements, and
                                fan jerseys during your career simulation to
                                populate this gallery room with authorized
                                physical autographs.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Grand Concluding Legacy Score billboard */}
                    <div className="w-full paper-bg border border-[var(--border-color)] rounded-[2rem] p-6 text-center max-w-2xl mx-auto mb-6 shadow-xl">
                      <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest block mb-1">
                        Concluded Score Matrix
                      </span>
                      <h3 className="text-5xl font-black font-mono text-[var(--text-primary)] mb-1 tracking-tight">

                        {Math.round(
                          calculateGoatScore(activePlayer, {
                            totalGoals,
                            totalAssists,
                            totalMatches,
                            totalSaves: activePlayer.careerStats?.totalSaves || 0,

                            ballonDors,
                            ucls,
                            leagues,
                            worldCups,
                            averageRating: avgRating,
                            recordsBroken,
                          }),
                        ).toLocaleString()}
                      </h3>
                      <p className="text-[var(--text-muted)] text-xs font-semibold uppercase tracking-wider">
                        Football Hall of Fame Entry Score
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setRetirementStage(3)}
                      className="px-10 py-5 rounded-md font-bold text-lg bg-emerald-600 hover:bg-emerald-500 text-[var(--text-primary)] shadow-sm border border-[var(--border-color)] transition-all group overflow-hidden relative"
                    >
                      <div className="absolute inset-0 bg-[var(--bg-tertiary)] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                      <span className="relative z-10 tracking-wide">
                        Build Post-Career Business Empire
                      </span>
                    </button>
                  </motion.div>
                )}

                {retirementStage === 3 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-1 flex flex-col justify-between p-2 relative z-10 h-full w-full"
                  >
                    <BusinessEmpirePanel state={state} onComplete={handleFinalizeRetirement} />
                  </motion.div>
                )}
              </div>
            )}

          {/* ATHLETE LEGACY CAREER FUTURE PREDICTIONS DIALOG */}
          {showPredictionsModal && (
            <div
              id="predictions-overlay-modal"
              className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 sim-overlay-enter"
            >
              <div
                className="paper-bg border border-[var(--border-color)] rounded-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] shadow-sm font-sans sim-modal-enter"
              >
                  {/* Gradient boundary thread */}
                  <div className="h-1  paper-bg  " />

                  <div className="p-6 overflow-y-auto space-y-5">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black uppercase text-blue-600 font-mono tracking-widest block mb-0.5">
                          Analytic Forecast Centre
                        </span>
                        <h3 className="text-xl font-black font-display tracking-wide uppercase text-[var(--text-primary)] tracking-tight uppercase">
                          Legacy Projections Audit
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowPredictionsModal(false);
                          playSound("click");
                        }}
                        className="text-[var(--text-muted)] hover:text-[var(--text-primary)] paper-bg border border-[var(--border-color)] hover:border-[var(--border-color)] w-8 h-8 rounded-sm flex items-center justify-center text-sm transition-all font-bold"
                      >
                        ✕
                      </button>
                    </div>

                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      At the genesis of your career, footballing statisticians
                      compiled an analytical prediction model of your absolute
                      limits. Here is how your live career stats match up
                      against those expectations:
                    </p>

                    {/* List of comparative parameters */}
                    {(() => {
                      const sns = (
                        state.careerSeasons ||
                        activePlayer.careerSeasons ||
                        []
                      ).filter((s) => s.club !== "Past Career Summary");
                      const totalG = sns.reduce(
                        (a, s) => a + (s.goals || 0),
                        0,
                      );
                      const totalT = sns.flatMap(
                        (s) => s.trophies || [],
                      ).length;
                      const totalB = sns
                        .flatMap((s) => s.individualAwards || [])
                        .filter((a) =>
                          a.toLowerCase().includes("ballon d'or"),
                        ).length;

                      const goatStats = getLiveGoatRank(activePlayer, sns);

                      const preds = state.predictions || {
                        expectedGoals: 200,
                        expectedTrophies: 5,
                        expectedBallonDors: 0,
                        expectedPeakOVR: 85,
                        expectedLegacyRanking: 200,
                        initialGoals: 200,
                        initialTrophies: 5,
                        initialBallonDors: 0,
                        initialPeakOVR: 85,
                        initialLegacyRanking: 200,
                      };

                      const comparisons = [
                        {
                          label: "📈 Career Peak OVR Rating",
                          expected: preds.expectedPeakOVR,
                          actual: Math.max(
                            activePlayer.ovr || 0,
                            state.ovr || 0,
                          ),
                          desc: `Algorithm forecast a physical ceiling of OVR ${preds.initialPeakOVR}.`,
                          format: (v: number) => `Ovr ${v}`,
                        },
                        {
                          label: "⚽ Total Goals Smashed",
                          expected: preds.expectedGoals,
                          actual: totalG,
                          desc: `Pace target of ${preds.initialGoals} career goals at original projection.`,
                          format: (v: number) => `${v} goals`,
                        },
                        {
                          label: "🏆 Major Team Silverware",
                          expected: preds.expectedTrophies,
                          actual: totalT,
                          desc: `Expected to lift ${preds.initialTrophies} cups at elite clubs.`,
                          format: (v: number) => `${v} trophies`,
                        },
                        {
                          label: "🌟 Ballon d'Or Conquests",
                          expected: preds.expectedBallonDors,
                          actual: totalB,
                          desc: `Predicted to collect ${preds.initialBallonDors} Golden Ball awards.`,
                          format: (v: number) => `${v} Ballon d'Ors`,
                        },
                        {
                          label: "👑 All-Time Legacy Ranking",
                          expected: preds.expectedLegacyRanking,
                          actual: goatStats.rank,
                          desc: `Stood at #${preds.initialLegacyRanking} worldwide in our launch projection.`,
                          format: (v: number) => `Rank #${v}`,
                          inverse: true, // Lower rank is better!
                        },
                      ];

                      // Calculate general pace
                      let overachievingCount = 0;
                      let behindCount = 0;
                      comparisons.forEach((c) => {
                        const diff = c.inverse
                          ? c.expected - c.actual
                          : c.actual - c.expected;
                        if (diff > 0) overachievingCount++;
                        else if (diff < 0) behindCount++;
                      });

                      let feedbackTitle = "Consistent Professional";
                      let feedbackDesc =
                        "You are tracking closely with analysts' predictive charts. Keep working hard to maintain this elite pace!";

                      if (overachievingCount >= 3) {
                        feedbackTitle = "Algorithm Shatterer 🌟";
                        feedbackDesc =
                          "Supporters are absolutely mesmerized! You have thoroughly broken our statistical projections. A generational icon.";
                      } else if (behindCount >= 3) {
                        feedbackTitle = "Underachieving Scepticism";
                        feedbackDesc =
                          "A couple of dry spells or slower rating growth has you trailing analyst sheets. Time to lift your game!";
                      }

                      return (
                        <div className="space-y-4 font-sans select-none">
                          <div className="grid grid-cols-1 gap-3">
                            {comparisons.map((item, idx) => {
                              const diff = item.inverse
                                ? item.expected - item.actual
                                : item.actual - item.expected;
                              const isAhead = diff > 0;
                              const isEqual = diff === 0;

                              return (
                                <div
                                  key={idx}
                                  className="paper-bg border border-[var(--border-color)] p-3.5 rounded-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                                >
                                  <div>
                                    <div className="text-xs font-bold text-[var(--text-secondary)] flex items-center gap-1.5 uppercase tracking-wide">
                                      {item.label}
                                    </div>
                                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                                      {item.desc}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                                    <div className="flex gap-2 text-center text-[10px] font-mono">
                                      <div className="paper-bg border border-[var(--border-color)] px-2 py-1 rounded">
                                        <span className="text-[var(--text-faint)] block text-[7px] font-bold uppercase leading-none mb-0.5">
                                          Expected
                                        </span>
                                        <span className="text-[var(--text-muted)] font-bold leading-none">
                                          {item.format(item.expected)}
                                        </span>
                                      </div>
                                      <div className="paper-bg border border-[var(--border-color)] px-2 py-1 rounded border-[var(--border-color)]">
                                        <span className="text-blue-600 block text-[7px] font-bold uppercase leading-none mb-0.5">
                                          Actual
                                        </span>
                                        <span className="text-indigo-700 font-bold leading-none">
                                          {item.format(item.actual)}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="text-[9px] font-bold uppercase tracking-wider font-mono">
                                      {isAhead ? (
                                        <span className="px-2 py-0.5 rounded paper-bg border border-[var(--border-color)] text-emerald-600">
                                          Ahead
                                        </span>
                                      ) : isEqual ? (
                                        <span className="px-2 py-0.5 rounded paper-darker border border-[var(--border-color)] text-[var(--text-muted)]">
                                          Target
                                        </span>
                                      ) : (
                                        <span className="px-2 py-0.5 rounded paper-bg border border-[var(--border-color)] text-[#b91c1c]">
                                          Behind
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Summary Verdict Badge */}
                          <div className=" paper-bg  p-4 border border-[var(--border-color)] rounded-md space-y-1 mt-4">
                            <span className="text-[8px] font-black uppercase text-blue-600 tracking-widest font-mono">
                              Statistical Audit Verdict
                            </span>
                            <h4 className="text-sm font-black text-[var(--text-primary)]">
                              {feedbackTitle}
                            </h4>
                            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed font-sans mt-0.5">
                              {feedbackDesc}
                            </p>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="paper-bg border-t border-[var(--border-color)] px-6 py-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPredictionsModal(false);
                        playSound("click");
                      }}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-sm transition-colors font-sans cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Mobile Bottom Action Bar */}
        {phase !== "RETIRED" && phase !== "SIMULATION" && (
          <div className="lg:hidden sticky-mobile-bar paper-darker border-t border-[var(--border-color)] px-2.5 pt-2 flex items-center gap-1.5 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileJourneyView("EVENT")}
              className={`min-h-[44px] px-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                mobileJourneyView === "EVENT"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "paper-bg border border-[var(--border-color)] text-[var(--text-muted)]"
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>Hub</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileJourneyView("PROFILE")}
              className={`min-h-[44px] px-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                mobileJourneyView === "PROFILE"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "paper-bg border border-[var(--border-color)] text-[var(--text-muted)]"
              }`}
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>Stats</span>
            </button>

            {(phase === "PRE_SEASON_HUB" || phase === "MID_SEASON_HUB") ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if ((state.contractYearsLeft || 0) <= 0) {
                      showToast("You are a Free Agent! You must sign a contract before starting the season.", "warning");
                      setShowFreeAgencyHub(true);
                    } else {
                      playSound("whistle");
                      setMobileJourneyView("EVENT");
                      advanceToNext();
                    }
                  }}
                  className="min-h-[44px] flex-1 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-[11px] uppercase tracking-wider shadow-md flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span className="truncate">{phase === "PRE_SEASON_HUB" ? "Kickoff Season" : "Resume Season"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSimulateSeason}
                  disabled={isSimulating}
                  className="min-h-[44px] px-3 rounded-xl paper-bg border border-amber-500/40 text-amber-500 font-black text-[11px] uppercase tracking-wider shadow-sm flex items-center justify-center gap-1 shrink-0 active:scale-95 transition-transform disabled:opacity-50 cursor-pointer"
                >
                  <FastForward className="w-3.5 h-3.5 shrink-0" />
                  <span>Sim</span>
                </button>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-end gap-1.5 min-w-0">
                <span className="text-[10px] font-mono text-[var(--text-muted)] truncate px-1.5">
                  {(state.club?.name || "FC")} · {state.year}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {(showNegotiationModal && state.pendingNegotiation) && (
        <ContractNegotiationModal
          offer={{
            club: state.pendingNegotiation.club,
            manager: state.pendingNegotiation.manager,
            fee: state.pendingNegotiation.fee,
            proposedWage: state.pendingNegotiation.wage,
            suggestedYears: state.pendingNegotiation.years || 3,
            suggestedRole: state.pendingNegotiation.squadRole || (((activePlayer?.attributes ? calculateOvr(activePlayer.attributes, activePlayer.position) : 0) || state.ovr || 70) >= 80 ? "Crucial Starter" : "Key Player"),
            signingBonus: state.pendingNegotiation.signingBonus || Math.round(state.pendingNegotiation.wage * 3),
            goalBonus: state.pendingNegotiation.goalBonus ?? (activePlayer.position === "GK" ? 0 : 5),
            assistBonus: state.pendingNegotiation.assistBonus ?? 3,
            cleanSheetBonus: state.pendingNegotiation.cleanSheetBonus ?? 0,
            trophyBonus: state.pendingNegotiation.trophyBonus ?? 25,
            releaseClause:
              state.pendingNegotiation.releaseClause !== undefined
                ? state.pendingNegotiation.releaseClause
                : calculateEraReleaseClause({
                    ovr:
                      (activePlayer?.attributes
                        ? calculateOvr(activePlayer.attributes, activePlayer.position)
                        : 0) ||
                      state.ovr ||
                      70,
                    age: state.age,
                    year: state.year,
                    position: activePlayer.position || "ST",
                    potential: getPotentialValue(activePlayer),
                    clubTier: state.pendingNegotiation.club?.tier || 2,
                    leagueName: state.pendingNegotiation.club?.league || "Premier League",
                  }),
            situationContext: state.pendingNegotiation.situationContext,
            isLoan: state.pendingNegotiation.isLoan,
            isExtension: state.pendingNegotiation.isExtension,
          }}
          state={state}
          player={activePlayer}
          onSaveSignature={(sigUrl) => {
            setActivePlayer((prev) => ({ ...prev, savedSignature: sigUrl }));
          }}
          onComplete={(updatedState, _accepted, sigUrl) => {
            const pendingNeg = state.pendingNegotiation;
            setShowNegotiationModal(false);
            setCurrentScenario(null);
            if (sigUrl) {
              setActivePlayer((prev) => ({ ...prev, savedSignature: sigUrl }));
            }
            const cleanState: JourneyState = { ...updatedState };
            if (cleanState.pendingNegotiation) delete cleanState.pendingNegotiation;

            if (cleanState.pendingTransfer && !pendingNeg?.isExtension) {
              setState(cleanState);
              setActiveTransferSaga({
                targetClub: cleanState.pendingTransfer.club || pendingNeg?.club || state.club,
                targetManager: cleanState.pendingTransfer.manager || pendingNeg?.manager || state.manager,
                contractDetails: cleanState.pendingTransfer.contractDetails || {
                  wage: pendingNeg?.wage || cleanState.currentWage || 10,
                  yearsLeft: pendingNeg?.years || 3,
                  totalYears: pendingNeg?.years || 3,
                  squadRole: pendingNeg?.squadRole || "Key Player",
                  signingBonus: pendingNeg?.signingBonus || 0,
                  goalBonus: 5,
                  assistBonus: 3,
                  cleanSheetBonus: 0,
                  trophyBonus: 25,
                  loyaltyBonus: (pendingNeg?.wage || 10) * 2,
                },
                transferFee: pendingNeg?.fee || 0,
                weeklyWage:
                  cleanState.pendingTransfer.contractDetails?.wage ||
                  cleanState.currentWage ||
                  pendingNeg?.wage ||
                  10,
                isLoan: pendingNeg?.isLoan,
                signedSignatureUrl: sigUrl || activePlayer.savedSignature || null,
              });
            } else {
              if (cleanState.pendingTransfer) delete cleanState.pendingTransfer;
              const extPosts = buildTransferSocialPosts(activePlayer, cleanState.year, cleanState.club, {
                clubTier: cleanState.club?.tier,
                league: cleanState.club?.league,
                clubReputation: cleanState.club?.reputation,
                ovr: cleanState.ovr,
                fans: cleanState.fans,
                reputation: cleanState.reputation,
                stage: "extension",
                contractYears: cleanState.contractYearsLeft || 3,
              });
              setState({
                ...cleanState,
                socialFeed: [...extPosts, ...(cleanState.socialFeed || [])].slice(0, 30),
              });
              setLatestSeasonResult(null);
              if (cleanState.isMidSeason) {
                setPrepPointsLeft(MID_SEASON_AP_BUDGET);
                setCompletedActions([]);
                setHubTab("agent");
                setPhase("MID_SEASON_HUB");
              } else {
                setPrepPointsLeft(PRE_SEASON_AP_BUDGET);
                setCompletedActions([]);
                setHubTab("training");
                setPhase("SEASON_INTRO");
              }
            }
          }}
          onCancel={(rejectedClubName) => {
            setShowNegotiationModal(false);
            const clubName = rejectedClubName || state.pendingNegotiation?.club?.name;
            const cancelledState = { ...state };
            delete cancelledState.pendingNegotiation;
            if (clubName) {
              cancelledState.rejectedOffers = Array.from(
                new Set([...(cancelledState.rejectedOffers || []), clubName])
              );
              if (showToast) showToast(`🚫 Contract offer from ${clubName} has been withdrawn.`, "info");
            }
            setState(cancelledState);
            if ((state.contractYearsLeft || 0) <= 0) {
              setShowFreeAgencyHub(true);
            }
            if (cancelledState.careerSeasons && cancelledState.careerSeasons.length > 0) {
              if (cancelledState.isMidSeason) {
                setPhase("MID_SEASON_HUB");
              } else {
                setPhase("SEASON_INTRO");
              }
            } else {
              setCurrentScenario(generateTransferOffers(cancelledState, false, activePlayer));
              setPhase("TRANSFER");
            }
          }}
          playSound={playSound}
          showToast={showToast}
        />
      )}

      {manualNegotiationOffer && (
        <ContractNegotiationModal
          offer={manualNegotiationOffer}
          state={state}
          player={activePlayer}
          onSaveSignature={(sigUrl) => {
            setActivePlayer((prev) => ({ ...prev, savedSignature: sigUrl }));
          }}
          onComplete={(updatedState, _accepted, sigUrl) => {
            const offerObj = manualNegotiationOffer;
            setManualNegotiationOffer(null);
            setShowFreeAgencyHub(false);
            if (sigUrl) {
              setActivePlayer((prev) => ({ ...prev, savedSignature: sigUrl }));
            }
            const cleanState: JourneyState = { ...updatedState };
            if (cleanState.pendingNegotiation) delete cleanState.pendingNegotiation;

            if (cleanState.pendingTransfer && !offerObj.isExtension) {
              setState(cleanState);
              setActiveTransferSaga({
                targetClub: cleanState.pendingTransfer.club || offerObj.club,
                targetManager: cleanState.pendingTransfer.manager || offerObj.manager,
                contractDetails: cleanState.pendingTransfer.contractDetails || {
                  wage: offerObj.proposedWage,
                  yearsLeft: offerObj.suggestedYears || 3,
                  totalYears: offerObj.suggestedYears || 3,
                  squadRole: offerObj.suggestedRole || "Key Player",
                  signingBonus: offerObj.signingBonus || 0,
                  goalBonus: offerObj.goalBonus || 5,
                  assistBonus: offerObj.assistBonus || 3,
                  cleanSheetBonus: offerObj.cleanSheetBonus || 0,
                  trophyBonus: offerObj.trophyBonus || 25,
                  releaseClause: offerObj.releaseClause,
                  loyaltyBonus: offerObj.proposedWage * 2,
                  isLoan: offerObj.isLoan,
                },
                transferFee: offerObj.fee || 0,
                weeklyWage:
                  cleanState.pendingTransfer.contractDetails?.wage ||
                  cleanState.currentWage ||
                  offerObj.proposedWage,
                isLoan: offerObj.isLoan,
                signedSignatureUrl: sigUrl || activePlayer.savedSignature || null,
              });
            } else {
              if (cleanState.pendingTransfer) delete cleanState.pendingTransfer;
              const extPosts = buildTransferSocialPosts(activePlayer, cleanState.year, cleanState.club, {
                clubTier: cleanState.club?.tier,
                league: cleanState.club?.league,
                clubReputation: cleanState.club?.reputation,
                ovr: cleanState.ovr,
                fans: cleanState.fans,
                reputation: cleanState.reputation,
                stage: "extension",
                contractYears: cleanState.contractYearsLeft || 3,
              });
              setState({
                ...cleanState,
                socialFeed: [...extPosts, ...(cleanState.socialFeed || [])].slice(0, 30),
              });
              if (
                phase === "TRANSFER" ||
                phase === "JANUARY_WINDOW" ||
                phase === "AGENT_CALL" ||
                phase === "CONTRACT_SIGNING"
              ) {
                setCurrentScenario(null);
                setLatestSeasonResult(null);
                if (cleanState.isMidSeason) {
                  setPrepPointsLeft(MID_SEASON_AP_BUDGET);
                  setCompletedActions([]);
                  setHubTab("agent");
                  setPhase("MID_SEASON_HUB");
                } else {
                  setPrepPointsLeft(PRE_SEASON_AP_BUDGET);
                  setCompletedActions([]);
                  setHubTab("training");
                  setPhase("SEASON_INTRO");
                }
              }
            }
          }}
          onCancel={(rejectedClubName) => {
            const clubName = rejectedClubName || manualNegotiationOffer?.club?.name;
            setManualNegotiationOffer(null);
            if (clubName) {
              setState((prev) => ({
                ...prev,
                rejectedOffers: Array.from(new Set([...(prev.rejectedOffers || []), clubName]))
              }));
              if (showToast) showToast(`Contract offer from ${clubName} has been withdrawn.`, "info");
            }
            if ((state.contractYearsLeft || 0) <= 0) {
              setShowFreeAgencyHub(true);
            }
          }}
          playSound={playSound}
          showToast={showToast}
        />
      )}

      {activeTransferSaga && (
        <TransferSagaModal
          player={activePlayer}
          state={state}
          targetClub={activeTransferSaga.targetClub}
          targetManager={activeTransferSaga.targetManager}
          contractDetails={activeTransferSaga.contractDetails}
          transferFee={activeTransferSaga.transferFee}
          weeklyWage={activeTransferSaga.weeklyWage}
          isLoan={activeTransferSaga.isLoan}
          signedSignatureUrl={activeTransferSaga.signedSignatureUrl}
          onSaveSignature={(sigUrl) => {
            setActivePlayer((p) => ({ ...p, savedSignature: sigUrl }));
          }}
          onCompleteSaga={(chosenShirtNumber, _mediaQuote, updatedState) => {
            const cleanFinalState: JourneyState = { ...updatedState };
            delete cleanFinalState.pendingTransfer;
            delete cleanFinalState.futureTransfer;
            delete cleanFinalState.pendingNegotiation;

            setActivePlayer((p) => ({
              ...p,
              club: activeTransferSaga.targetClub?.name || p.club || "Free Agent",
              shirtNumber: String(chosenShirtNumber),
            }));
            setState(cleanFinalState);
            setActiveTransferSaga(null);
            setCurrentScenario(null);
            setLatestSeasonResult(null);
            showToast(
              `Unveiled at ${activeTransferSaga.targetClub?.name || "your new club"} wearing squad #${chosenShirtNumber}.`,
              "success",
            );
            if (cleanFinalState.isMidSeason) {
              setPrepPointsLeft(MID_SEASON_AP_BUDGET);
              setCompletedActions([]);
              setHubTab("agent");
              setPhase("MID_SEASON_HUB");
            } else {
              setPrepPointsLeft(PRE_SEASON_AP_BUDGET);
              setCompletedActions([]);
              setHubTab(
                isTournamentYear(cleanFinalState.year, activePlayer.nation)
                  ? "international"
                  : "training",
              );
              setPhase("SEASON_INTRO");
            }
          }}
          playSound={playSound}
          showToast={showToast}
        />
      )}

      {phase === "SUMMER_VACATION" && (
        <SummerVacationModal
          player={activePlayer}
          state={state}
          onCompleteVacation={(updatedPlayer, updatedState, record) => {
            setActivePlayer(updatedPlayer);
            setState(updatedState);
            showToast(`🌴 Summer holiday in ${record.location} complete! Returned refreshed.`, "success");
            setPhase("TRANSFER");
          }}
          playSound={playSound}
          showToast={showToast}
        />
      )}

      {showFreeAgencyHub && (
        <FreeAgencyHubModal
          player={activePlayer}
          state={state}
          onSelectOffer={(offer) => {
            setShowFreeAgencyHub(false);
            setManualNegotiationOffer(offer);
          }}
          onReSignCurrentClub={(years, wage) => {
            setShowFreeAgencyHub(false);
            const extPosts = buildTransferSocialPosts(activePlayer, state.year, state.club, {
              clubTier: state.club?.tier,
              league: state.club?.league,
              clubReputation: state.club?.reputation,
              ovr: state.ovr,
              fans: state.fans,
              reputation: state.reputation,
              stage: "extension",
              contractYears: years,
            });
            const updatedState: JourneyState = {
              ...state,
              contractYearsLeft: years,
              currentWage: wage,
              contractDetails: state.contractDetails
                ? {
                    ...state.contractDetails,
                    wage,
                    yearsLeft: years,
                  }
                : undefined,
              morale: Math.min(100, (state.morale || 50) + 10),
              hasSignedThisSeason: true,
              signedContractPeriod: { year: state.year, isMidSeason: Boolean(state.isMidSeason) },
              contractLockoutMonthsRemaining: 6,
              contractSignedDate: state.isMidSeason ? `January ${state.year}` : `July ${state.year}`,
              interestedClubs: [], // Removed for 6 months after signing
              historyEvents: [...state.historyEvents, `Signed a ${years}-year contract extension with ${(state.club?.name || "FC")} (${formatSalaryYearly(wage)}).`],
              socialFeed: [...extPosts, ...(state.socialFeed || [])].slice(0, 30),
            };
            if (updatedState.pendingNegotiation) delete updatedState.pendingNegotiation;
            setState(updatedState);
            showToast(`Signed ${years}-year extension with ${(state.club?.name || "FC")}.`, "success");
            if (
              phase === "TRANSFER" ||
              phase === "JANUARY_WINDOW" ||
              phase === "AGENT_CALL" ||
              phase === "CONTRACT_SIGNING"
            ) {
              setCurrentScenario(null);
              setLatestSeasonResult(null);
              if (updatedState.isMidSeason) {
                setPrepPointsLeft(MID_SEASON_AP_BUDGET);
                setCompletedActions([]);
                setHubTab("agent");
                setPhase("MID_SEASON_HUB");
              } else {
                setPrepPointsLeft(PRE_SEASON_AP_BUDGET);
                setCompletedActions([]);
                setHubTab("training");
                setPhase("SEASON_INTRO");
              }
            }
          }}
          onClose={() => setShowFreeAgencyHub(false)}
          playSound={playSound}
          showToast={showToast}
        />
      )}

      <AgentHubModal
        isOpen={showAgentHubModal}
        onClose={() => setShowAgentHubModal(false)}
        state={state}
        onSelectAgent={(agent) => {
          setState((s) => ({
            ...s,
            currentAgent: agent,
            historyEvents: [
              ...s.historyEvents,
              `Hired ${agent.name} as official representative (${agent.specializationName}).`,
            ],
          }));
        }}
        playSound={playSound}
        showToast={showToast}
      />

      {pendingOutcome && (
        <DecisionOutcomeModal
          title={pendingOutcome.title}
          outcomeHeadline={pendingOutcome.headline}
          outcomeStory={pendingOutcome.story}
          impacts={pendingOutcome.impacts}
          agentComment={pendingOutcome.agentComment}
          snapshotStats={pendingOutcome.snapshotStats}
          onContinue={pendingOutcome.onContinue}
          playSound={playSound}
        />
      )}

      {showHistoricalDbModal && (
        <HistoricalDatabaseModal
          isOpen={showHistoricalDbModal}
          onClose={() => setShowHistoricalDbModal(false)}
          initialYear={state.year}
        />
      )}

      {/* Live Newly Broken Record Notification Modal */}
      {recordAlertQueue.length > 0 && (
        <NewRecordNotificationModal
          item={recordAlertQueue[0]}
          remainingCount={recordAlertQueue.length - 1}
          onClose={() => setRecordAlertQueue((q) => q.slice(1))}
          onOpenExplorer={() => setShowLiveFrivolityModal(true)}
        />
      )}

      {/* In-Career Frivolity & World Records Explorer Overlay */}
      {showLiveFrivolityModal && (
        <div
          className="fixed inset-0 z-[135] bg-black/80 flex items-center justify-center p-2 sm:p-6"
          onClick={() => setShowLiveFrivolityModal(false)}
        >
          <div
            className="paper-bg border border-[var(--border-color)] rounded-2xl w-full max-w-5xl max-h-[90dvh] overflow-y-auto shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 py-3 paper-darker border-b border-[var(--border-color)]">
              <span className="text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">
                World Records & Frivolities Explorer
              </span>
              <button
                type="button"
                onClick={() => setShowLiveFrivolityModal(false)}
                className="min-w-[40px] min-h-[40px] px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] hover:opacity-80 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="p-2 sm:p-4">
              <FrivolityExplorer player={activePlayer} state={state} />
            </div>
          </div>
        </div>
      )}

      <JourneyBackToTopButton />

      <SpotlightTourOverlay
        tourId="career_journey"
        tourTitle="Career Journey Tour"
        steps={journeyTourSteps}
        intro={TOUR_INTROS.career_journey}
        onFinish={() => setHubTab("overview")}
      />
      {activeTabTourConfig && (
        <SpotlightTourOverlay
          key={activeTabTourConfig.id}
          tourId={activeTabTourConfig.id}
          tourTitle={activeTabTourConfig.title}
          steps={activeTabTourConfig.steps}
        />
      )}
    </EraThemeWrapper>
  );
};

const JourneyBackToTopButton = React.memo(() => {
  const showRef = useRef(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const scroller = getMainScrollContainer();
    const target: EventTarget = scroller || window;
    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const next = getAppScrollTop() > 420;
      if (next !== showRef.current) {
        showRef.current = next;
        setVisible(next);
      }
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(sync);
      }
    };
    target.addEventListener("scroll", onScroll, { passive: true } as AddEventListenerOptions);
    sync();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      target.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => scrollAppTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll back to top"
      className="fixed bottom-20 lg:bottom-6 right-4 z-40 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-primary)] shadow-lg cursor-pointer transition-colors transform-gpu"
    >
      <ArrowUp className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
      <span>Top</span>
    </button>
  );
});

const StatusBar = ({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) => (
  <div>
    <div className="flex justify-between items-center mb-1">
      <div className="flex items-center gap-1.5 text-[var(--text-secondary)] font-medium text-xs">
        {icon}
        <span>{label}</span>
      </div>
      <div className="text-xs font-mono font-bold tabular-nums text-[var(--text-primary)]">{value}%</div>
    </div>
    <div className="h-1.5 w-full paper-darker rounded-full overflow-hidden">
      <div
        className={`h-full ${color} rounded-full transition-[width] duration-500 ease-out`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  </div>
);

const StatCard = ({
  label,
  value,
  highlight = false,
  isRating = false,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
  isRating?: boolean;
}) => {
  const numericValue = typeof value === "string" ? parseFloat(value) : value;
  let bgClass = "paper-darker";
  let textClass = highlight ? "text-amber-600 drop-shadow-md" : "text-[var(--text-primary)]";

  if (isRating && !isNaN(numericValue)) {
    if (numericValue >= 9.0) {
      bgClass = "bg-sky-400";
      textClass = "text-[var(--text-primary)] drop-shadow-sm";
    } else if (numericValue >= 8.0) {
      bgClass = "bg-blue-600";
      textClass = "text-[var(--text-primary)] drop-shadow-sm";
    } else if (numericValue >= 7.5) {
      bgClass = "bg-emerald-600";
      textClass = "text-[var(--text-primary)] drop-shadow-sm";
    } else if (numericValue >= 7.0) {
      bgClass = "bg-green-500";
      textClass = "text-green-950 drop-shadow-sm";
    } else if (numericValue >= 6.5) {
      bgClass = "bg-yellow-500";
      textClass = "text-yellow-950 drop-shadow-sm";
    } else if (numericValue >= 6.0) {
      bgClass = "bg-orange-500";
      textClass = "text-[var(--text-primary)] drop-shadow-sm";
    } else {
      bgClass = "bg-red-500";
      textClass = "text-[var(--text-primary)] drop-shadow-sm";
    }
  }

  return (
    <div
      className={`${bgClass} border border-[var(--border-color)] p-4 rounded-sm flex flex-col items-center justify-center transition-colors`}
    >
      <div
        className={`text-xs ${isRating ? ((numericValue >= 7.0 && numericValue < 7.5) || (numericValue >= 6.5 && numericValue < 7.0) ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]") : "text-[var(--text-muted)]"} font-bold uppercase tracking-wider mb-1 opacity-90`}
      >
        {label}
      </div>
      <div className={`text-3xl font-display tracking-wide uppercase font-black ${textClass}`}>
        {value}
      </div>
    </div>
  );
};
