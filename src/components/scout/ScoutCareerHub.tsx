import React, { useEffect, useMemo, useRef, useState } from "react";
import { scrollAppTo } from "../../utils/scroll";
import {
  ArrowLeft,
  Award,
  BarChart3,
  Binoculars,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Compass,
  Eye,
  FastForward,
  FileText,
  FolderOpen,
  Globe,
  HelpCircle,
  Home,
  Inbox,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Network,
  Palette,
  Play,
  Save,
  Search,
  Settings,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import {
  ThemePaletteIcon,
  GuideCompassIcon,
  SettingsDialIcon,
  SaveVaultIcon,
  HomeStadiumIcon,
  PlayKickoffIcon,
} from "../TacticalIcons";
import type {
  FixtureCompetitionType,
  PlayerMonitoringStatus,
  ScoutCareerSave,
  ScoutFixture,
  ScoutRegionFocus,
} from "../../types/scoutCareer";
import {
  addCustomWatchlistGroup,
  advanceScoutTimeSmart,
  compareDates,
  DEFAULT_WATCHLIST_GROUPS,
  DISCOVERY_ARCHETYPE_META,
  dismissScoutOnboarding,
  evaluatePlayerTacticalFitForClub,
  formatScoutDate,
  getDivisionLabel,
  getWindowPhaseLabel,
  REGION_META,
  respondToJobOffer,
  SCOUT_BACKGROUND_PRESETS,
  SCOUT_RANK_META,
  scoutCompetitionBatch,
  setPlayerMonitoringStatus,
  toggleAnalyticsSubscription,
  updateWatchlistSettings,
} from "../../engine/ScoutCareerEngine";
import { ClubLogo, preloadClubLogos } from "../ClubLogo";
import { CompetitionLogo } from "../CompetitionLogo";
import { PlayerAvatar, DEFAULT_AVATAR } from "../PlayerAvatar";
import { RealPlayerImage } from "../RealPlayerImage";
import { SimulationLoadingOverlay } from "../shared/SimulationLoadingOverlay";
import { playSound } from "../../utils/audio";
import { ScoutMatchAttendanceModal } from "./ScoutMatchAttendanceModal";
import { ScoutPlayerDossierModal } from "./ScoutPlayerDossierModal";
import { ScoutRecruitmentAndAssignmentsPanel } from "./ScoutRecruitmentAndAssignmentsPanel";
import { ScoutDepartmentPanel } from "./ScoutDepartmentPanel";
import { ScoutNetworkAndCareerPanel } from "./ScoutNetworkAndCareerPanel";
import { ClubTacticsBlueprintCard } from "./ClubTacticsBlueprintCard";
import { ThemeSwitcherModal } from "../ThemeSwitcherModal";
import { SpotlightTourOverlay } from "../tutorials/SpotlightTourOverlay";
import { useTutorial } from "../tutorials/TutorialContext";
import {
  buildScoutCareerSteps,
  getScoutTabTourConfig,
  TOUR_INTROS,
} from "../tutorials/tutorialScripts";
import { hydrateOrBuildScoutWorldSchedule } from "../../engine/ScoutTacticsAndSimBridge";
import {
  getDivisionTierLabel,
  type ScheduledMatchFixture,
} from "../../engine/LeagueScheduleEngine";
import { LeagueScheduleAndStandingsPanel } from "../shared/LeagueScheduleAndStandingsPanel";
import { checkScoutAchievements } from "../../data/achievements";
import { GlobalWorldExplorerPanel } from "../shared/GlobalWorldExplorerPanel";
import {
  CareerFlowMentorBar,
  ModeHowToPlayModal,
} from "../shared/CareerFlowGuide";
import {
  acknowledgeScoutPerformanceReview,
  askOnboardingStaffQuestion,
  hydrateScoutReworkState,
  runScoutFirstMonthTick,
} from "../../engine/ScoutReworkEngine";
import { ScoutClubOnboardingModal } from "./ScoutClubOnboardingModal";
import { ScoutFirstMonthReviewModal } from "./ScoutFirstMonthReviewModal";
import { ScoutJobInterviewModal } from "./ScoutJobInterviewModal";
import { ScoutStaffConversationsPanel } from "./ScoutStaffConversationsPanel";
import { ScoutRecommendationsPipelinePanel } from "./ScoutRecommendationsPipelinePanel";
import { ScoutCareerEmploymentPanel } from "./ScoutCareerEmploymentPanel";
import { ScoutSeasonReviewModal } from "./ScoutSeasonReviewModal";
import { isSoundEnabled, setSoundEnabled } from "../../utils/audio";

export type ScoutHubSection =
  | "OVERVIEW"
  | "MATCHES"
  | "DISCOVER"
  | "DOSSIERS"
  | "RECOMMENDATIONS"
  | "WATCHLIST"
  | "ASSIGNMENTS"
  | "RECRUITMENT"
  | "STAFF"
  | "CLUBS_CONTACTS"
  | "DEPARTMENT"
  | "INBOX"
  | "CALENDAR"
  | "CAREER"
  | "STATISTICS"
  | "WORLD_DB";

interface Props {
  save: ScoutCareerSave;
  onUpdateSave: (save: ScoutCareerSave) => void;
  onManualSave?: () => Promise<boolean>;
  onSaveNewSlot?: () => Promise<boolean>;
  onOpenLoadScreen?: () => void;
  onExitToMenu: () => void;
  onExitToMainMenu?: () => void;
}

const ALL_REGIONS: ScoutRegionFocus[] = [
  "EUROPE",
  "SOUTH_AMERICA",
  "EASTERN_EUROPE",
  "NORTH_AMERICA",
  "AFRICA",
  "ASIA",
];

type NavItemDef = {
  id: ScoutHubSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const NAV_GROUPS: Array<{
  title: string;
  items: NavItemDef[];
}> = [
  {
    title: "Command",
    items: [
      { id: "OVERVIEW", label: "Overview", icon: LayoutDashboard },
      { id: "INBOX", label: "Inbox", icon: Inbox },
      { id: "CALENDAR", label: "Calendar", icon: Calendar },
      { id: "MATCHES", label: "Match Center", icon: Binoculars },
    ],
  },
  {
    title: "Field Scouting",
    items: [
      { id: "DISCOVER", label: "Player Search", icon: Compass },
      { id: "DOSSIERS", label: "Player Dossiers", icon: FileText },
      { id: "RECOMMENDATIONS", label: "Recommendations", icon: ClipboardCheck },
      { id: "WATCHLIST", label: "Watchlist", icon: Bookmark },
      { id: "WORLD_DB", label: "Global World DB", icon: Globe },
    ],
  },
  {
    title: "Club & Recruitment",
    items: [
      { id: "ASSIGNMENTS", label: "Assignments", icon: ClipboardList },
      { id: "STAFF", label: "Staff & Relations", icon: MessageSquare },
      { id: "RECRUITMENT", label: "Recruitment", icon: Briefcase },
      { id: "CLUBS_CONTACTS", label: "Clubs & Contacts", icon: Building2 },
      { id: "DEPARTMENT", label: "Scouting Network", icon: Network },
    ],
  },
  {
    title: "Career & Analytics",
    items: [
      { id: "CAREER", label: "Career & Jobs", icon: Award },
      { id: "STATISTICS", label: "Statistics", icon: BarChart3 },
    ],
  },
];

export const ScoutCareerHub: React.FC<Props> = ({
  save,
  onUpdateSave,
  onManualSave,
  onSaveNewSlot,
  onOpenLoadScreen,
  onExitToMenu,
  onExitToMainMenu,
}) => {
  const [section, setSection] = useState<ScoutHubSection>("OVERVIEW");

  useEffect(() => {
    scrollAppTo(0, 0);
  }, [section]);
  const [activeFixture, setActiveFixture] = useState<ScoutFixture | null>(null);
  const [activeDossierPlayerId, setActiveDossierPlayerId] = useState<string | null>(null);
  const [activeDossierInitialTab, setActiveDossierInitialTab] = useState<
    "DOSSIER" | "WRITE_REPORT" | "REPORTS" | "TIMELINE"
  >("DOSSIER");
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showHowToPlayModal, setShowHowToPlayModal] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const [seasonReviewData, setSeasonReviewData] = useState<{
    previousSeasonLabel: string;
    record?: NonNullable<ScoutCareerSave["worldEvolutionLog"]>[number];
  } | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());

  // Hydrate backward-compatible rework data (club leadership staff, onboarding, unemployed job offers, formal recommendations, Phase 4 fields)
  useEffect(() => {
    const needsHydration =
      save.formalRecommendations === undefined ||
      save.performanceReviews === undefined ||
      save.scoutAwards === undefined ||
      save.strategicPlans === undefined ||
      !save.department?.budgetAllocation ||
      (save.employment.status === "EMPLOYED" &&
        save.employment.clubName &&
        (!save.clubStaffPersonas || save.clubStaffPersonas.length === 0)) ||
      (save.employment.status === "UNEMPLOYED" && (save.jobOffers || []).length === 0);
    if (needsHydration) {
      onUpdateSave(hydrateScoutReworkState(save));
    }
  }, [save, onUpdateSave]);

  useEffect(() => {
    checkScoutAchievements(save);
  }, [save]);

  const saveFeedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sweepNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabTourTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (saveFeedbackTimerRef.current) clearTimeout(saveFeedbackTimerRef.current);
      if (sweepNoticeTimerRef.current) clearTimeout(sweepNoticeTimerRef.current);
      if (tabTourTimerRef.current) clearTimeout(tabTourTimerRef.current);
    };
  }, []);

  const handleTriggerManualSave = async (asNewCopy = false) => {
    playSound("click");
    const ok = asNewCopy && onSaveNewSlot
      ? await onSaveNewSlot()
      : onManualSave
        ? await onManualSave()
        : true;
    if (ok) {
      setSaveFeedback(asNewCopy ? "New Slot Saved" : "Saved");
      if (saveFeedbackTimerRef.current) clearTimeout(saveFeedbackTimerRef.current);
      saveFeedbackTimerRef.current = setTimeout(() => setSaveFeedback(null), 2200);
    }
  };

  // Matches Filters & League Tables sub-view
  const [matchesSubTab, setMatchesSubTab] = useState<"CALENDAR" | "TABLES">("CALENDAR");
  const [fixtureTypeFilter, setFixtureTypeFilter] = useState<string>("ALL");
  const [fixtureRegionFilter, setFixtureRegionFilter] = useState<string>("ALL");
  const [fixtureCountryFilter, setFixtureCountryFilter] = useState<string>("ALL");
  const [fixtureDivisionFilter, setFixtureDivisionFilter] = useState<string>("ALL");
  const [fixturePosFilter, setFixturePosFilter] = useState<string>("ALL");
  const [fixtureQuery, setFixtureQuery] = useState<string>("");
  const [fixtureAgeCategory, setFixtureAgeCategory] = useState<"ALL" | "YOUTH" | "RESERVE">("ALL");
  const [selectedTableLeague, setSelectedTableLeague] = useState<string>("");
  const [inspectedTableClub, setInspectedTableClub] = useState<string | null>(null);

  // Smart Time Pause Banner & Non-Blocking Simulation Overlay
  const [timePauseBanner, setTimePauseBanner] = useState<{
    message: string;
    targetSection?: ScoutHubSection;
  } | null>(null);
  const [simOverlay, setSimOverlay] = useState<{
    title: string;
    subtitle: string;
    steps: string[];
  } | null>(null);

  // Discover Filters
  const [discoverQuery, setDiscoverQuery] = useState("");
  const [discoverPos, setDiscoverPos] = useState("ALL");
  const [discoverRegion, setDiscoverRegion] = useState("ALL");
  const [discoverLeague, setDiscoverLeague] = useState("ALL");
  const [discoverDivision, setDiscoverDivision] = useState("ALL");
  const [discoverArchetype, setDiscoverArchetype] = useState("ALL");
  const [discoverMaxAge, setDiscoverMaxAge] = useState<number>(36);
  const [discoverFoot, setDiscoverFoot] = useState<string>("ALL");
  const [discoverAvailability, setDiscoverAvailability] = useState<string>("ALL");
  const [discoverMaxValue, setDiscoverMaxValue] = useState<number>(0);
  const [discoverMinHeight, setDiscoverMinHeight] = useState<number>(0);
  const [discoverExpiringOnly, setDiscoverExpiringOnly] = useState(false);
  const [discoverTargetClub, setDiscoverTargetClub] = useState<string>("");
  const [discoverSort, setDiscoverSort] = useState<
    "FORM" | "XG_XA" | "GOALS" | "ASSISTS" | "DEF_ACTIONS" | "TACTICAL_FIT" | "YOUNGEST" | "EXPIRING" | "DEFAULT"
  >("FORM");
  const [discoverPage, setDiscoverPage] = useState(24);
  const [sweepNotice, setSweepNotice] = useState<string | null>(null);

  // Watchlist & 5-Stage Pipeline Filters
  const [watchlistPipelineFilter, setWatchlistPipelineFilter] = useState<
    "ALL" | Exclude<PlayerMonitoringStatus, "NONE">
  >("ALL");
  const [watchlistGroupFilter, setWatchlistGroupFilter] = useState<string>("ALL");
  const [watchlistPriorityFilter, setWatchlistPriorityFilter] = useState<string>("ALL");
  const [newGroupInput, setNewGroupInput] = useState<string>("");

  // Dossiers Filters
  const [dossierQuery, setDossierQuery] = useState("");
  const [dossierStageFilter, setDossierStageFilter] = useState<string>("ALL");
  const [dossierPosFilter, setDossierPosFilter] = useState<string>("ALL");
  const [dossierPage, setDossierPage] = useState(24);

  // Tutorial hooks
  const {
    activeTour,
    openTour,
    triggerFirstTimeTour,
    resetTour,
    narrationPrefs,
    narrationState,
    updateNarrationPrefs,
  } = useTutorial();

  useEffect(() => {
    const timer = setTimeout(() => {
      triggerFirstTimeTour("scout_career");
    }, 350);
    return () => clearTimeout(timer);
  }, [triggerFirstTimeTour]);

  const handleSelectSection = (next: ScoutHubSection) => {
    playSound("click");
    setSection(next);
    setMobileNavOpen(false);
    const tabTour = getScoutTabTourConfig(next);
    if (tabTour) {
      if (tabTourTimerRef.current) clearTimeout(tabTourTimerRef.current);
      tabTourTimerRef.current = setTimeout(() => triggerFirstTimeTour(tabTour.id), 250);
    }
  };

  const mainTourSteps = useMemo(
    () => buildScoutCareerSteps({ setActiveSection: setSection }),
    [],
  );

  const activeTabTour = useMemo(() => {
    const cfg = getScoutTabTourConfig(section);
    return cfg && activeTour === cfg.id ? cfg : null;
  }, [section, activeTour]);

  const unreadCount = useMemo(
    () => save.inbox.filter((m) => !m.read).length,
    [save.inbox],
  );
  const pendingStaffReportsCount = useMemo(
    () => save.department.pendingStaffReports.filter((r) => !r.reviewed).length,
    [save.department.pendingStaffReports],
  );
  const activeAssignments = useMemo(
    () => save.assignments.filter((a) => a.status === "ACTIVE"),
    [save.assignments],
  );

  const fixtureCountries = useMemo(() => {
    const set = new Set<string>();
    save.fixtures.forEach((f) => {
      if (f.completed) return;
      const homeCountry = save.clubProfiles[f.homeClub]?.country;
      const awayCountry = save.clubProfiles[f.awayClub]?.country;
      if (homeCountry) set.add(homeCountry);
      if (awayCountry) set.add(awayCountry);
    });
    return Array.from(set).sort();
  }, [save.fixtures, save.clubProfiles]);

  const upcomingFixtures = useMemo(() => {
    const q = fixtureQuery.trim().toLowerCase();
    return save.fixtures
      .filter((f) => !f.completed)
      .filter((f) => fixtureTypeFilter === "ALL" || f.competitionType === fixtureTypeFilter)
      .filter((f) => fixtureRegionFilter === "ALL" || f.region === fixtureRegionFilter)
      .filter((f) => {
        if (fixtureCountryFilter !== "ALL") {
          const homeCountry = save.clubProfiles[f.homeClub]?.country;
          const awayCountry = save.clubProfiles[f.awayClub]?.country;
          if (homeCountry !== fixtureCountryFilter && awayCountry !== fixtureCountryFilter) {
            return false;
          }
        }
        if (fixtureDivisionFilter !== "ALL") {
          const homeDiv = save.clubProfiles[f.homeClub]?.divisionLevel ?? 1;
          const awayDiv = save.clubProfiles[f.awayClub]?.divisionLevel ?? 1;
          const div = f.divisionLevel ?? Math.max(homeDiv, awayDiv);
          if (fixtureDivisionFilter === "LOWER") {
            if (div < 2) return false;
          } else if (String(div) !== fixtureDivisionFilter) {
            return false;
          }
        }
        if (fixtureAgeCategory === "YOUTH" && f.competitionType !== "YOUTH_TOURNAMENT") {
          return false;
        }
        if (fixtureAgeCategory === "RESERVE") {
          const homeRes = save.clubProfiles[f.homeClub]?.isReserveOrYouth;
          const awayRes = save.clubProfiles[f.awayClub]?.isReserveOrYouth;
          if (!homeRes && !awayRes && f.competitionType !== "YOUTH_TOURNAMENT") return false;
        }
        if (fixturePosFilter !== "ALL") {
          const hasMatchingPos = Object.values(save.players).some(
            (p) =>
              (p.club === f.homeClub || p.club === f.awayClub) &&
              (p.position === fixturePosFilter || p.secondaryPositions.includes(fixturePosFilter)),
          );
          if (!hasMatchingPos) return false;
        }
        if (!q) return true;
        if (
          f.homeClub.toLowerCase().includes(q) ||
          f.awayClub.toLowerCase().includes(q) ||
          f.competition.toLowerCase().includes(q)
        ) {
          return true;
        }
        return Object.values(save.players).some(
          (p) =>
            (p.club === f.homeClub || p.club === f.awayClub) &&
            (p.name.toLowerCase().includes(q) || p.position.toLowerCase() === q),
        );
      })
      .sort((a, b) => compareDates(a.date, b.date));
  }, [
    save.fixtures,
    save.players,
    save.clubProfiles,
    fixtureTypeFilter,
    fixtureRegionFilter,
    fixtureCountryFilter,
    fixtureDivisionFilter,
    fixturePosFilter,
    fixtureQuery,
    fixtureAgeCategory,
  ]);

  const attendedFixtures = useMemo(() => {
    return save.fixtures
      .filter((f) => f.attended && f.result)
      .sort((a, b) => compareDates(b.date, a.date));
  }, [save.fixtures]);

  const allLeagues = useMemo(() => {
    const set = new Set<string>();
    Object.values(save.players).forEach((p) => set.add(p.league));
    return Array.from(set).sort();
  }, [save.players]);

  const standingLeagues = useMemo(() => {
    const keys = Object.keys(save.leagueStandings || {});
    return keys.sort((a, b) => {
      if (a === save.employment.league) return -1;
      if (b === save.employment.league) return 1;
      return a.localeCompare(b);
    });
  }, [save.leagueStandings, save.employment.league]);

  const hydratedWorldSchedule = useMemo(
    () => hydrateOrBuildScoutWorldSchedule(save.clubProfiles, save.currentDate, save.worldSchedule),
    [save.clubProfiles, save.currentDate, save.worldSchedule],
  );

  const activeTableLeague =
    selectedTableLeague && hydratedWorldSchedule.standings[selectedTableLeague]
      ? selectedTableLeague
      : (save.employment.league && hydratedWorldSchedule.standings[save.employment.league]
          ? save.employment.league
          : standingLeagues[0] || "Premier League");

  const handleAttendScheduledFixture = (sched: ScheduledMatchFixture) => {
    playSound("click");
    const existing = save.fixtures.find(
      (f) => !f.completed && f.scheduleFixtureId === sched.id,
    );
    if (existing) {
      setActiveFixture(existing);
      return;
    }
    const baseTravelCost =
      sched.region === save.profile.preferredRegions[0]
        ? sched.divisionLevel >= 4
          ? 90
          : 200
        : 650;
    const adHoc: ScoutFixture = {
      id: `fix_sched_live_${sched.id}`,
      date: sched.date,
      competition: sched.league,
      competitionType:
        sched.divisionLevel >= 2 ? "LOWER_DIVISION" : "DOMESTIC_LEAGUE",
      region: sched.region,
      homeClub: sched.homeClub,
      awayClub: sched.awayClub,
      venue: `${sched.homeClub} Ground`,
      matchday: sched.matchday,
      divisionLevel: sched.divisionLevel,
      scheduleFixtureId: sched.id,
      travelCost: baseTravelCost,
      importance: sched.divisionLevel === 1 ? "HIGH" : "MEDIUM",
      attended: false,
      completed: false,
    };
    setActiveFixture(adHoc);
  };

  const handleJumpToDiscoverProfile = (position: string, maxAge: number, clubName?: string) => {
    setDiscoverQuery("");
    setDiscoverPos(position);
    setDiscoverRegion("ALL");
    setDiscoverLeague("ALL");
    setDiscoverMaxAge(maxAge <= 19 ? 19 : maxAge <= 21 ? 21 : maxAge <= 23 ? 23 : maxAge <= 25 ? 25 : maxAge <= 28 ? 28 : 36);
    setDiscoverExpiringOnly(false);
    if (clubName && save.clubProfiles[clubName]) {
      setDiscoverTargetClub(clubName);
      setDiscoverSort("TACTICAL_FIT");
    } else if (save.employment.clubName && save.clubProfiles[save.employment.clubName]) {
      setDiscoverTargetClub(save.employment.clubName);
      setDiscoverSort("TACTICAL_FIT");
    } else {
      setDiscoverSort("FORM");
    }
    setDiscoverPage(24);
    handleSelectSection("DISCOVER");
  };

  const discoveredEntries = useMemo(() => {
    const q = dossierQuery.trim().toLowerCase();
    return Object.values(save.knowledge)
      .map((k) => ({ knowledge: k, player: save.players[k.playerId] }))
      .filter((x) => Boolean(x.player))
      .filter((x) => {
        if (dossierStageFilter !== "ALL" && String(x.knowledge.knowledgeStage) !== dossierStageFilter)
          return false;
        if (dossierPosFilter !== "ALL" && x.player.position !== dossierPosFilter) return false;
        if (
          q &&
          !(x.player.name || "").toLowerCase().includes(q) &&
          !(x.player.club || "").toLowerCase().includes(q) &&
          !(x.player.league || "").toLowerCase().includes(q)
        )
          return false;
        return true;
      })
      .sort(
        (a, b) =>
          b.knowledge.knowledgeStage - a.knowledge.knowledgeStage ||
          b.knowledge.estPotMax - a.knowledge.estPotMax,
      );
  }, [save.knowledge, save.players, dossierQuery, dossierStageFilter, dossierPosFilter]);

  const watchedEntries = useMemo(() => {
    return Object.values(save.knowledge)
      .filter((k) => k.watched || (k.monitoringStatus && k.monitoringStatus !== "NONE"))
      .map((k) => ({ knowledge: k, player: save.players[k.playerId] }))
      .filter((x) => Boolean(x.player))
      .sort((a, b) => b.knowledge.estPotMax - a.knowledge.estPotMax);
  }, [save.knowledge, save.players]);

  useEffect(() => {
    const names = upcomingFixtures.slice(0, 24).flatMap((f) => [f.homeClub, f.awayClub]);
    if (names.length > 0) {
      preloadClubLogos(names, save.currentDate.year);
    }
  }, [upcomingFixtures, save.currentDate.year]);

  const discoverClubProfile = useMemo(
    () => (discoverTargetClub ? save.clubProfiles[discoverTargetClub] : undefined),
    [discoverTargetClub, save.clubProfiles],
  );

  const discoverList = useMemo(() => {
    const q = discoverQuery.trim().toLowerCase();
    const per90 = (p: ScoutCareerSave["players"][string]) => {
      const mins = Math.max(90, p.seasonMinutes ?? p.seasonApps * 78);
      return p.seasonApps > 0 ? 90 / mins : 0;
    };
    const filtered = Object.values(save.players).filter((p) => {
      if (discoverPos !== "ALL" && p.position !== discoverPos && !p.secondaryPositions.includes(discoverPos)) return false;
      if (discoverRegion !== "ALL" && p.region !== discoverRegion) return false;
      if (discoverLeague !== "ALL" && p.league !== discoverLeague) return false;
      if (discoverDivision !== "ALL") {
        const div = p.divisionLevel ?? 1;
        if (discoverDivision === "LOWER") {
          if (div < 2) return false;
        } else if (discoverDivision === "RESERVE") {
          const clubProf = save.clubProfiles[p.club];
          if (!clubProf?.isReserveOrYouth && (p.divisionLevel ?? 1) < 5) return false;
        } else if (discoverDivision === "4") {
          if (div < 4) return false;
        } else if (String(div) !== discoverDivision) {
          return false;
        }
      }
      if (discoverArchetype !== "ALL") {
        if (discoverArchetype === "RIVAL_INTEREST") {
          if (!p.rivalInterest || p.rivalInterest.length === 0) return false;
        } else if (p.discoveryArchetype !== discoverArchetype) {
          return false;
        }
      }
      if (p.age > discoverMaxAge) return false;
      if (discoverFoot !== "ALL" && p.preferredFoot !== discoverFoot) return false;
      if (discoverAvailability !== "ALL" && p.transferStatus !== discoverAvailability) return false;
      if (discoverMaxValue > 0 && p.marketValue > discoverMaxValue) return false;
      if (discoverMinHeight > 0 && p.height < discoverMinHeight) return false;
      if (discoverExpiringOnly && p.contractYearsLeft > 1) return false;
      if (discoverClubProfile && p.club === discoverClubProfile.clubName) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.club.toLowerCase().includes(q) &&
        !p.nationality.toLowerCase().includes(q) &&
        !p.league.toLowerCase().includes(q) &&
        !p.playingStyle.toLowerCase().includes(q)
      )
        return false;
      return true;
    });

    const fitScoreMap = new Map<string, number>();
    if (discoverClubProfile && discoverSort === "TACTICAL_FIT") {
      for (const p of filtered) {
        fitScoreMap.set(
          p.id,
          evaluatePlayerTacticalFitForClub(p, save.knowledge[p.id], discoverClubProfile).overallScore,
        );
      }
    }

    return filtered.sort((a, b) => {
      if (discoverSort === "TACTICAL_FIT" && discoverClubProfile) {
        const diff = (fitScoreMap.get(b.id) ?? 0) - (fitScoreMap.get(a.id) ?? 0);
        if (diff !== 0) return diff;
        return (b.form ?? b.avgMatchRating) - (a.form ?? a.avgMatchRating);
      }
      if (discoverSort === "FORM") {
        const aForm = a.seasonApps > 0 ? (a.form ?? a.avgMatchRating) : 0;
        const bForm = b.seasonApps > 0 ? (b.form ?? b.avgMatchRating) : 0;
        if (bForm !== aForm) return bForm - aForm;
        return b.seasonApps - a.seasonApps;
      }
      if (discoverSort === "XG_XA") {
        const aVal = ((a.seasonXG ?? 0) + (a.seasonXA ?? 0)) * per90(a);
        const bVal = ((b.seasonXG ?? 0) + (b.seasonXA ?? 0)) * per90(b);
        if (bVal !== aVal) return bVal - aVal;
        return b.seasonGoals + b.seasonAssists - (a.seasonGoals + a.seasonAssists);
      }
      if (discoverSort === "GOALS") {
        if (b.seasonGoals !== a.seasonGoals) return b.seasonGoals - a.seasonGoals;
        return b.seasonAssists - a.seasonAssists;
      }
      if (discoverSort === "ASSISTS") {
        if (b.seasonAssists !== a.seasonAssists) return b.seasonAssists - a.seasonAssists;
        return b.seasonGoals - a.seasonGoals;
      }
      if (discoverSort === "DEF_ACTIONS") {
        const aDef = ((a.seasonTackles ?? 0) + (a.seasonInterceptions ?? 0)) * per90(a);
        const bDef = ((b.seasonTackles ?? 0) + (b.seasonInterceptions ?? 0)) * per90(b);
        if (bDef !== aDef) return bDef - aDef;
        return (b.form ?? b.avgMatchRating) - (a.form ?? a.avgMatchRating);
      }
      if (discoverSort === "YOUNGEST") {
        if (a.age !== b.age) return a.age - b.age;
        return (b.form ?? b.avgMatchRating) - (a.form ?? a.avgMatchRating);
      }
      if (discoverSort === "EXPIRING") {
        if (a.contractYearsLeft !== b.contractYearsLeft) return a.contractYearsLeft - b.contractYearsLeft;
        return (b.form ?? b.avgMatchRating) - (a.form ?? a.avgMatchRating);
      }
      const aKnown = save.knowledge[a.id] ? 1 : 0;
      const bKnown = save.knowledge[b.id] ? 1 : 0;
      if (bKnown !== aKnown) return bKnown - aKnown;
      return a.name.localeCompare(b.name);
    });
  }, [
    save.players,
    save.knowledge,
    discoverQuery,
    discoverPos,
    discoverRegion,
    discoverLeague,
    discoverDivision,
    discoverArchetype,
    discoverMaxAge,
    discoverFoot,
    discoverAvailability,
    discoverMaxValue,
    discoverMinHeight,
    discoverExpiringOnly,
    discoverSort,
    discoverClubProfile,
  ]);

  const handleAdvance = (days: number, stopOnDecision: boolean = true) => {
    playSound("click");
    const execute = () => {
      try {
        const prevSeasonLabel = save.seasonLabel;
        const prevSeasonsCompleted = save.profile.seasonsCompleted || 0;
        const prevEvoCount = (save.worldEvolutionLog || []).length;
        const res = advanceScoutTimeSmart(save, days, stopOnDecision);
        const actualDays = Math.max(1, compareDates(res.updatedSave.currentDate, save.currentDate));
        const tickRes = runScoutFirstMonthTick(res.updatedSave, actualDays);
        const nextSave = tickRes.updatedSave;
        onUpdateSave(nextSave);
        const nextEvoCount = (nextSave.worldEvolutionLog || []).length;
        if (
          nextSave.seasonLabel !== prevSeasonLabel ||
          (nextSave.profile.seasonsCompleted || 0) > prevSeasonsCompleted ||
          nextEvoCount > prevEvoCount
        ) {
          setSeasonReviewData({
            previousSeasonLabel: prevSeasonLabel,
            record: nextSave.worldEvolutionLog?.[0],
          });
        }
        if (tickRes.pausedForMeeting && tickRes.pauseMessage) {
          setTimePauseBanner({
            message: tickRes.pauseMessage,
            targetSection: nextSave.pendingPerformanceReviewId ? "CAREER" : "STAFF",
          });
        } else if (res.pausedReason) {
          setTimePauseBanner({
            message: res.pausedReason,
            targetSection: res.pauseTargetSection,
          });
        } else {
          setTimePauseBanner(null);
        }
      } catch (e) {
        console.error("Scout advance time error:", e);
        setTimePauseBanner({
          message: "Time simulation encountered an issue. Your career progress is safely preserved.",
          targetSection: "OVERVIEW",
        });
      } finally {
        setSimOverlay(null);
      }
    };

    if (days >= 7) {
      setSimOverlay({
        title: `Simulating +${days} Days`,
        subtitle: "Updating 66 global divisions, player form & scouting briefs",
        steps: [
          "Simulating matchdays across Tiers 1–7 worldwide",
          "Updating watched player form, goals & market values",
          "Checking recruitment assignments, inbox & board reviews",
        ],
      });
      window.setTimeout(execute, 75);
    } else {
      execute();
    }
  };

  const handleAdvanceToDate = (targetDate: ScoutCareerSave["currentDate"]) => {
    const diff = compareDates(targetDate, save.currentDate);
    if (diff <= 0) {
      handleAdvance(1, true);
      return;
    }
    handleAdvance(Math.min(120, diff), true);
  };

  const handleAdvanceToNextMatch = () => {
    const nextFix = save.fixtures
      .filter((f) => !f.completed && compareDates(f.date, save.currentDate) > 0)
      .sort((a, b) => compareDates(a.date, b.date))[0];
    if (nextFix) {
      handleAdvanceToDate(nextFix.date);
    } else {
      handleAdvance(7, true);
    }
  };

  const handleAdvanceToNextEvent = () => {
    const allUpcoming = [
      ...save.calendarEvents.map((e) => e.date),
      ...activeAssignments.map((a) => a.deadlineDate),
      ...watchedEntries
        .filter((w) => w.knowledge.nextFollowUpDate)
        .map((w) => w.knowledge.nextFollowUpDate!),
    ]
      .filter((d) => compareDates(d, save.currentDate) > 0)
      .sort((a, b) => compareDates(a, b));
    if (allUpcoming[0]) {
      handleAdvanceToDate(allUpcoming[0]);
    } else {
      handleAdvance(7, true);
    }
  };

  const handleAdvanceToNextWindow = () => {
    playSound("click");
    setSimOverlay({
      title: "Advancing to Next Transfer Window",
      subtitle: "Simulating matchdays & stopping automatically on urgent scouting decisions",
      steps: [
        "Advancing global football pyramid (66 divisions · Tiers 1–7)",
        "Tracking watched targets & staff scout reports",
        "Monitoring transfer window opening & club briefs",
      ],
    });
    window.setTimeout(() => {
      let current = save;
      const prevSeasonLabel = save.seasonLabel;
      const prevSeasonsCompleted = save.profile.seasonsCompleted || 0;
      const prevEvoCount = (save.worldEvolutionLog || []).length;
      try {
        for (let step = 0; step < 12; step++) {
          const prevDate = current.currentDate;
          const res = advanceScoutTimeSmart(current, 14, true);
          const actualDays = Math.max(1, compareDates(res.updatedSave.currentDate, prevDate));
          const tickRes = runScoutFirstMonthTick(res.updatedSave, actualDays);
          current = tickRes.updatedSave;
          if (tickRes.pausedForMeeting && tickRes.pauseMessage) {
            setTimePauseBanner({
              message: tickRes.pauseMessage,
              targetSection: current.pendingPerformanceReviewId ? "CAREER" : "STAFF",
            });
            onUpdateSave(current);
            return;
          }
          if (res.pausedReason) {
            setTimePauseBanner({
              message: res.pausedReason,
              targetSection: res.pauseTargetSection,
            });
            onUpdateSave(current);
            return;
          }
          if (current.windowPhase === "JANUARY_OPEN" || current.windowPhase === "SUMMER_OPEN") {
            break;
          }
        }
        setTimePauseBanner(null);
        onUpdateSave(current);
      } catch (e) {
        console.error("Scout window advance error:", e);
        setTimePauseBanner({
          message: "Could not finish advancing to the next transfer window.",
          targetSection: "OVERVIEW",
        });
      } finally {
        if (
          current.seasonLabel !== prevSeasonLabel ||
          (current.profile.seasonsCompleted || 0) > prevSeasonsCompleted ||
          (current.worldEvolutionLog || []).length > prevEvoCount
        ) {
          setSeasonReviewData({
            previousSeasonLabel: prevSeasonLabel,
            record: current.worldEvolutionLog?.[0],
          });
        }
        setSimOverlay(null);
      }
    }, 85);
  };

  const handleMarkMessageRead = (msgId: string) => {
    onUpdateSave({
      ...save,
      inbox: save.inbox.map((m) => (m.id === msgId ? { ...m, read: true } : m)),
    });
  };

  const handleMarkAllRead = () => {
    playSound("click");
    onUpdateSave({
      ...save,
      inbox: save.inbox.map((m) => ({ ...m, read: true })),
    });
  };

  const handleTogglePreferredRegion = (r: ScoutRegionFocus) => {
    playSound("click");
    const curr = save.profile.preferredRegions;
    let next: ScoutRegionFocus[];
    if (curr.includes(r)) {
      next = curr.length > 1 ? curr.filter((x) => x !== r) : curr;
    } else if (curr.length >= 3) {
      next = [...curr.slice(1), r];
    } else {
      next = [...curr, r];
    }
    onUpdateSave({
      ...save,
      updatedAt: Date.now(),
      profile: {
        ...save.profile,
        preferredRegions: next,
      },
    });
  };

  const handleCompetitionSweep = (focus: "ALL" | "U21" | "BARGAINS" | "EXPIRING") => {
    playSound("click");
    const { updatedSave, discoveredIds } = scoutCompetitionBatch(save, discoverLeague, focus);
    onUpdateSave(updatedSave);
    setSweepNotice(
      discoveredIds.length > 0
        ? `Opened/deepened ${discoveredIds.length} dossiers in ${discoverLeague === "ALL" ? "Global Leagues" : discoverLeague}.`
        : "No matching players found for that sweep filter.",
    );
    if (sweepNoticeTimerRef.current) clearTimeout(sweepNoticeTimerRef.current);
    sweepNoticeTimerRef.current = setTimeout(() => setSweepNotice(null), 3500);
  };

  return (
    <div className="scout-theme-shell w-full flex-1 flex flex-col">
      {/* Executive Command Header */}
      <header
        data-tour="scout-header"
        className="scout-command-header px-4 py-3 shrink-0"
      >
        <div className="w-full max-w-full flex flex-wrap items-center justify-between gap-3">
          {/* Identity + Club */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                setMobileNavOpen((o) => !o);
              }}
              className="lg:hidden p-2 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] shrink-0 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                onExitToMenu();
              }}
              className="p-2 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] shrink-0 cursor-pointer"
              title="Back to Scout Menu"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            {save.employment.clubName ? (
              <ClubLogo
                clubName={save.employment.clubName}
                year={save.currentDate.year}
                className="w-9 h-9 object-contain shrink-0"
              />
            ) : (
              <div className="w-9 h-9 border border-[var(--border-color)] bg-[var(--bg-primary)] overflow-hidden flex items-center justify-center shrink-0">
                <PlayerAvatar
                  playerName={save.profile.name}
                  avatarOpts={{ ...DEFAULT_AVATAR, ...(save.profile.avatarConfig || {}) }}
                  age={save.profile.age}
                  size={36}
                />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold truncate">{save.profile.name}</span>
                <span className="text-[11px] font-mono font-bold text-[var(--accent-primary)] whitespace-nowrap">
                  {SCOUT_RANK_META[save.profile.rank].shortLabel}
                </span>
              </div>
              <div data-tour="scout-budget-readout" className="text-[11px] text-[var(--text-secondary)] truncate">
                {save.employment.clubName
                  ? `${save.employment.clubName} · ${save.employment.league}`
                  : save.employment.status === "UNEMPLOYED"
                    ? "Unemployed · Seeking Club Role"
                    : "Independent Scout"}{" "}
                · REP {save.profile.reputation} · ACC {save.profile.accuracyScore}% · Travel €
                {save.profile.travelBudget.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Date, Window & Time Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="px-3 py-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] text-right font-mono tabular-nums">
              <div className="text-xs font-bold leading-tight">
                {formatScoutDate(save.currentDate)}{" "}
                <span className="text-[var(--text-secondary)] font-normal">
                  ({save.seasonLabel})
                </span>
              </div>
              <div className="text-[10px] text-[var(--accent-primary)] leading-tight">
                {getWindowPhaseLabel(save.windowPhase)}
              </div>
            </div>

            <div data-tour="scout-time-controls" className="fl-dock">
              <button
                type="button"
                onClick={() => handleAdvance(1, false)}
                className="fl-dock-btn !h-[30px] !px-2.5 !text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                title="Advance 1 day"
              >
                +1d
              </button>
              <span className="fl-dock-divider" aria-hidden="true" />
              <button
                type="button"
                onClick={handleAdvanceToNextMatch}
                className="fl-dock-btn !h-[30px] !px-2.5 !text-[11px]"
                title="Advance to next scheduled fixture (pauses on major decisions)"
              >
                Next Match
              </button>
              <span className="fl-dock-divider" aria-hidden="true" />
              <button
                type="button"
                onClick={handleAdvanceToNextEvent}
                className="fl-dock-btn !h-[30px] !px-2.5 !text-[11px]"
                title="Advance to next deadline, follow-up, or calendar event"
              >
                Next Event
              </button>
              <span className="fl-dock-divider" aria-hidden="true" />
              <button
                type="button"
                onClick={() => handleAdvance(7, true)}
                className="fl-dock-btn !h-[30px] !px-2.5 !text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                title="Advance 7 days (auto-pauses on urgent decisions)"
              >
                +7d
              </button>
              <button
                type="button"
                onClick={handleAdvanceToNextWindow}
                className="fl-btn-primary !min-h-[30px] !h-[30px] !px-3 !text-[11px] ml-1"
                title="Advance to next Transfer Window (pauses on major career offers)"
              >
                <PlayKickoffIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Window</span>
              </button>
            </div>

            <button
              type="button"
              data-tour="scout-theme-btn"
              onClick={() => {
                playSound("click");
                setShowThemeModal(true);
              }}
              className="fl-btn !min-h-[36px] !px-2.5 !text-[11px]"
              title="Switch Visual Theme (26 Themes)"
            >
              <ThemePaletteIcon className="w-4 h-4 shrink-0" />
              <span>Theme</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound("click");
                setShowHowToPlayModal(true);
              }}
              className="fl-btn !min-h-[36px] !px-2.5 !text-[11px]"
              title="Open Scout Career Playbook & Game Flow Guide"
            >
              <GuideCompassIcon className="w-4 h-4 shrink-0" />
              <span>How to Play</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound("click");
                setShowOptionsModal(true);
              }}
              className="fl-btn-icon !w-9 !h-9"
              title="Scout Career Options"
              aria-label="Scout Career Options"
            >
              <SettingsDialIcon className="w-[17px] h-[17px]" />
            </button>

            <button
              type="button"
              id="btn-save-scout-career"
              onClick={() => void handleTriggerManualSave(false)}
              className="fl-btn !min-h-[36px] !px-2.5 !text-[11px]"
              title="Save Scout Career Immediately"
            >
              {saveFeedback ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="text-emerald-600 dark:text-emerald-400">{saveFeedback}</span>
                </>
              ) : (
                <>
                  <SaveVaultIcon className="w-4 h-4 shrink-0" />
                  <span>Save</span>
                </>
              )}
            </button>

            <button
              type="button"
              id="btn-exit-scout-main-menu"
              onClick={() => {
                playSound("click");
                onUpdateSave(save);
                (onExitToMainMenu || onExitToMenu)();
              }}
              className="fl-btn !min-h-[36px] !px-2.5 !text-[11px]"
              title="Save & Return to Football Legacy Main Menu"
            >
              <HomeStadiumIcon className="w-4 h-4 shrink-0" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full scout-nav-bar border-r border-[var(--border-color)] flex flex-col p-4 gap-3">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-color)] shrink-0">
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">{save.profile.name}</div>
                <div className="text-[11px] font-mono text-[var(--accent-primary)] truncate">
                  {SCOUT_RANK_META[save.profile.rank].shortLabel}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                aria-label="Close navigation menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-0.5">
              {NAV_GROUPS.map((group) => (
                <div key={group.title} className="space-y-1">
                  <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                    {group.title}
                  </div>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = section === item.id;
                    const badgeCount =
                      item.id === "INBOX"
                        ? unreadCount
                        : item.id === "DEPARTMENT"
                          ? pendingStaffReportsCount
                          : item.id === "ASSIGNMENTS"
                            ? activeAssignments.length
                            : 0;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSection(item.id)}
                        className={`w-full px-3 py-2 text-xs flex items-center justify-between gap-2 border transition-colors whitespace-nowrap ${
                          active
                            ? "border-[var(--accent-primary)]/45 bg-[var(--accent-primary)]/14 text-[var(--accent-primary)] font-bold"
                            : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]/60 font-medium"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {badgeCount > 0 && (
                          <span className="font-mono tabular-nums text-[11px] font-bold text-[var(--accent-primary)] shrink-0">
                            {badgeCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[var(--border-color)] space-y-2.5 shrink-0">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleTriggerManualSave(false)}
                  className="px-2.5 py-2 text-[11px] font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  {saveFeedback || "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setMobileNavOpen(false);
                    onUpdateSave(save);
                    (onOpenLoadScreen || onExitToMenu)();
                  }}
                  className="px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  Saves
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setMobileNavOpen(false);
                    onUpdateSave(save);
                    onExitToMenu();
                  }}
                  className="px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Scout Menu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setMobileNavOpen(false);
                    onUpdateSave(save);
                    (onExitToMainMenu || onExitToMenu)();
                  }}
                  className="px-2.5 py-2 text-[11px] font-bold uppercase tracking-wider border border-[var(--accent-primary)]/45 bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] text-[var(--accent-primary)] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                  Main Menu
                </button>
              </div>
              <div className="px-2 space-y-1 text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
                <div className="flex items-center justify-between">
                  <span className="font-sans">Reputation</span>
                  <strong className="text-[var(--text-primary)]">{save.profile.reputation} · ACC {save.profile.accuracyScore}%</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-sans">Travel Budget</span>
                  <strong className="text-[var(--accent-primary)]">€{save.profile.travelBudget.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Left Sidebar + Workspace Shell */}
      <div className="flex-1 flex min-w-0">
        <aside
          data-tour="scout-nav"
          className="hidden lg:flex flex-col w-[240px] shrink-0 border-r border-[var(--border-color)] scout-nav-bar sticky top-0 h-[100dvh] max-h-[100dvh] px-3 py-4 gap-3"
        >
          <nav aria-label="Scout primary workspaces" className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-0.5">
            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="space-y-0.5">
                <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  {group.title}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  const badgeCount =
                    item.id === "INBOX"
                      ? unreadCount
                      : item.id === "DEPARTMENT"
                        ? pendingStaffReportsCount
                        : item.id === "ASSIGNMENTS"
                          ? activeAssignments.length
                          : 0;
                  return (
                    <button
                      key={item.id}
                      id={`scout-nav-${item.id.toLowerCase()}`}
                      type="button"
                      data-tour={`scout-nav-${item.id.toLowerCase()}`}
                      data-active={active ? "true" : "false"}
                      onClick={() => handleSelectSection(item.id)}
                      className={`scout-tab-btn w-full px-2.5 py-2 text-xs flex items-center justify-between gap-2 border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? "border-[var(--accent-primary)]/45 bg-[var(--accent-primary)]/14 text-[var(--accent-primary)] font-bold"
                          : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]/60 font-medium"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? "text-[var(--accent-primary)]" : ""}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {badgeCount > 0 && (
                        <span className="font-mono tabular-nums text-[11px] font-bold text-[var(--accent-primary)] shrink-0">
                          {badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Navigation Exit & Compact Career Telemetry Footer */}
          <div className="pt-3 border-t border-[var(--border-color)] space-y-2.5 shrink-0">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => void handleTriggerManualSave(false)}
                className="px-2 py-1.5 text-[11px] font-bold flex items-center justify-center gap-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] transition-colors cursor-pointer"
                title="Save Scout Career"
              >
                <Save className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                <span>{saveFeedback ? "Saved" : "Save"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  onUpdateSave(save);
                  (onOpenLoadScreen || onExitToMenu)();
                }}
                className="px-2 py-1.5 text-[11px] font-semibold flex items-center justify-center gap-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] transition-colors cursor-pointer"
                title="Open Scout Saves Manager (Save Copies, Rename, Export/Import, Switch)"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                <span>Saves</span>
              </button>
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  onUpdateSave(save);
                  (onExitToMainMenu || onExitToMenu)();
                }}
                className="w-full px-2.5 py-2 text-xs font-bold flex items-center gap-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] transition-colors cursor-pointer"
                title="Save & Return to Football Legacy Main Menu"
              >
                <Home className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                <span>Main Menu</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  onUpdateSave(save);
                  onExitToMenu();
                }}
                className="w-full px-2.5 py-1.5 text-[11px] font-medium flex items-center gap-2.5 border border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]/60 transition-colors cursor-pointer"
                title="Switch Save Slot or Start New Scout Career"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>Scout Career Menu</span>
              </button>
            </div>
            <div className="px-2 space-y-1.5 text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans">Reputation</span>
                <strong className="text-[var(--text-primary)]">{save.profile.reputation} · ACC {save.profile.accuracyScore}%</strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans">Travel Budget</span>
                <strong className="text-[var(--accent-primary)]">€{save.profile.travelBudget.toLocaleString()}</strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans">Tracking</span>
                <strong className="text-[var(--text-primary)]">
                  {activeAssignments.length} Briefs · {watchedEntries.length} Watch
                </strong>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Right Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Persistent Contextual Game-Flow Mentor Strip */}
          {(() => {
            const hasAttended = save.stats.matchesAttended >= 1;
            const hasReport = (save.stats.manualReportsAuthored ?? 0) >= 1;
            const hasMonitored = watchedEntries.length >= 1 || save.shortlist.length >= 1;
            const firstFixture = upcomingFixtures[0];
            const firstKnownId = Object.keys(save.knowledge)[0];

            let headline = "Advance calendar to simulate the next Matchday";
            let subtext = "Full Tiers 1–7 schedules & player form update automatically.";
            let ctaLabel = "Next Matchday";
            let onCta = handleAdvanceToNextMatch;
            let activeStep = 4;

            if (!hasAttended && firstFixture) {
              headline = `Attend your first live match (${firstFixture.homeClub} vs ${firstFixture.awayClub})`;
              subtext = "Live observation unlocks player knowledge stages & match ratings.";
              ctaLabel = "Watch Match";
              onCta = () => {
                playSound("click");
                setActiveFixture(firstFixture);
              };
              activeStep = 1;
            } else if (!hasReport && firstKnownId) {
              headline = "Author your first Scouting Report";
              subtext = "Record a verdict & role projection to raise Report Quality & Reputation.";
              ctaLabel = "Write Report";
              onCta = () => {
                playSound("click");
                setActiveDossierInitialTab("WRITE_REPORT");
                setActiveDossierPlayerId(firstKnownId);
              };
              activeStep = 2;
            } else if (!hasMonitored) {
              headline = "Add a prospect to your Watchlist or Shortlist";
              subtext = "Track player development across lower divisions & top flights.";
              ctaLabel = "Browse Players";
              onCta = () => handleSelectSection("DISCOVER");
              activeStep = 3;
            } else if (activeAssignments.length > 0 && unreadCount === 0 && save.stats.matchesAttended < 3) {
              headline = `Work on your active brief (${activeAssignments[0].title})`;
              subtext = "Scout matching players in Matches or Discover and submit your pick.";
              ctaLabel = "View Briefs";
              onCta = () => handleSelectSection("ASSIGNMENTS");
              activeStep = 3;
            } else if (unreadCount > 0) {
              headline = `Read ${unreadCount} unread Inbox dispatch${unreadCount > 1 ? "es" : ""}`;
              subtext = "Club replies, transfer news & career opportunities wait inside.";
              ctaLabel = "Open Inbox";
              onCta = () => handleSelectSection("INBOX");
              activeStep = 4;
            }

            return (
              <CareerFlowMentorBar
                mode="SCOUT"
                dataTourId="scout-flow-bar"
                steps={[
                  {
                    number: 1,
                    label: "Attend Matches (T1–6)",
                    done: hasAttended,
                    active: activeStep === 1,
                    onClick: () => handleSelectSection("MATCHES"),
                  },
                  {
                    number: 2,
                    label: "Write Report",
                    done: hasReport,
                    active: activeStep === 2,
                    onClick: () => handleSelectSection("DOSSIERS"),
                  },
                  {
                    number: 3,
                    label: "Watchlist & Briefs",
                    done: hasMonitored,
                    active: activeStep === 3,
                    onClick: () => handleSelectSection(activeAssignments.length > 0 ? "ASSIGNMENTS" : "WATCHLIST"),
                  },
                  {
                    number: 4,
                    label: "Advance Calendar",
                    done:
                      (save.worldEvolutionLog?.length ?? 0) > 0 ||
                      save.currentDate.month !== 8 ||
                      save.currentDate.day > 1,
                    active: activeStep === 4,
                    onClick: handleAdvanceToNextMatch,
                  },
                ]}
                nextActionHeadline={headline}
                nextActionSubtext={subtext}
                nextActionLabel={ctaLabel}
                onNextAction={onCta}
                onOpenHowToPlay={() => {
                  playSound("click");
                  setShowHowToPlayModal(true);
                }}
                onStartSpotlightTour={() => {
                  playSound("click");
                  openTour("scout_career");
                }}
              />
            );
          })()}

          {/* Smart Decision-Pause Banner */}
          {timePauseBanner && (
            <div className="px-4 py-2.5 border-b border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/10 shrink-0">
              <div className="w-full max-w-full flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-[var(--text-primary)]">
                  {timePauseBanner.message}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {timePauseBanner.targetSection && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = timePauseBanner.targetSection!;
                        setTimePauseBanner(null);
                        handleSelectSection(target);
                      }}
                      className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90"
                    >
                      Review Now →
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTimePauseBanner(null)}
                    className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    aria-label="Dismiss notice"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Workspace */}
          <main
            data-tour="scout-tab-body"
            className="flex-1 px-4 sm:px-6 py-5"
          >
            <div key={section} className="w-full max-w-full panel-enter">
          {/* ==================== OVERVIEW ==================== */}
          {section === "OVERVIEW" && (
            <div className="space-y-6">
              {/* Unemployed Job Search Command Banner */}
              {save.employment.status !== "EMPLOYED" && (() => {
                const openOffersCount = (save.jobOffers || []).filter((o) => o.status === "PENDING").length;
                return (
                  <div className="p-4 border border-[var(--accent-primary)]/60 bg-[var(--bg-secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                        Unemployed · Active Scouting Job Search
                        {save.targetClubName ? ` · Pinned Target: ${save.targetClubName}` : ""}
                      </div>
                      <div className="text-sm font-bold text-[var(--text-primary)]">
                        {save.targetClubName
                          ? `Ready to approach ${save.targetClubName} (${save.targetClubOrigin === "SPECULATIVE_INQUIRY" ? "Speculative Inquiry" : "Published Vacancy"})`
                          : `${openOffersCount} realistic club ${openOffersCount === 1 ? "offer" : "offers"} & interview ${openOffersCount === 1 ? "invitation" : "invitations"} waiting`}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {save.profile.qualifications || "Talent Identification"} · Rep {save.profile.reputation} ·{" "}
                        {openOffersCount} active offers · Review vacancies, interview with leadership, and negotiate your first club contract.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("CAREER")}
                      className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open Career &amp; Jobs →
                    </button>
                  </div>
                );
              })()}

              {/* Pending Boardroom Review Alert */}
              {save.pendingBoardReview && (
                <div className="p-4 border-2 border-[var(--accent-primary)] bg-[var(--bg-secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                      Action Required · Boardroom Review Convened ({save.pendingBoardReview.grade})
                    </div>
                    <div className="text-xs font-bold mt-0.5">
                      {save.pendingBoardReview.clubName} leadership has scheduled a review ({save.pendingBoardReview.factors.overallScore}/100) — {save.pendingBoardReview.triggerReason}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                      Present a discovery, defend your assessments, propose a new scouting region, or request budget/contract terms.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectSection("RECRUITMENT")}
                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    Enter Boardroom →
                  </button>
                </div>
              )}

              {/* First-Day Playable Scouting Introduction */}
              {!save.onboardingDismissed && (() => {
                const bgPreset = save.profile.background
                  ? SCOUT_BACKGROUND_PRESETS[save.profile.background]
                  : null;
                const firstFixture = upcomingFixtures[0];
                const firstKnownPlayerId = Object.keys(save.knowledge)[0];
                const hasAttended = save.stats.matchesAttended >= 1;
                const hasManualReport = (save.stats.manualReportsAuthored ?? 0) >= 1;
                const hasMonitored = watchedEntries.length >= 1;
                const hasAdvanced =
                  (save.stats.daysAdvanced ?? 0) >= 1 ||
                  (save.careerStartDate ? compareDates(save.currentDate, save.careerStartDate) > 0 : false);
                const hasEngagedOpportunity =
                  save.stats.recommendationsSubmitted >= 1 ||
                  save.employment.status === "EMPLOYED";

                const roadmapSteps: Array<{
                  id: string;
                  label: string;
                  detail: string;
                  done: boolean;
                  actionLabel: string;
                  onAction: () => void;
                }> = [
                  {
                    id: "matches",
                    label: "1. Scout Your First Live Match",
                    detail: "Browse real Football Legacy fixtures, choose players to observe, and attend.",
                    done: hasAttended,
                    actionLabel: firstFixture ? "Attend Fixture" : "Open Matches",
                    onAction: () => {
                      playSound("click");
                      if (firstFixture) {
                        setActiveFixture(firstFixture);
                      } else {
                        handleSelectSection("MATCHES");
                      }
                    },
                  },
                  {
                    id: "report",
                    label: "2. Author a Scouting Report",
                    detail: "Record your own verdict, projected role, and strengths/concerns on a scouted player.",
                    done: hasManualReport,
                    actionLabel: firstKnownPlayerId ? "Write Report" : "Browse Players",
                    onAction: () => {
                      playSound("click");
                      if (firstKnownPlayerId) {
                        setActiveDossierInitialTab("WRITE_REPORT");
                        setActiveDossierPlayerId(firstKnownPlayerId);
                      } else {
                        handleSelectSection("DISCOVER");
                      }
                    },
                  },
                  {
                    id: "pipeline",
                    label: "3. Build Your Monitoring Pipeline",
                    detail: "Tag a prospect to your Watchlist, Longlist, or Shortlist to track development.",
                    done: hasMonitored,
                    actionLabel: "Open Pipeline",
                    onAction: () => handleSelectSection("WATCHLIST"),
                  },
                  {
                    id: "calendar",
                    label: "4. Advance Time & Follow Form",
                    detail: "Move the calendar forward to see real match results, form shifts, and inbox leads.",
                    done: hasAdvanced,
                    actionLabel: "Advance +1d",
                    onAction: () => handleAdvance(1, false),
                  },
                  {
                    id: "opportunity",
                    label:
                      save.employment.status === "EMPLOYED"
                        ? "5. Deliver on Your Club Brief"
                        : "5. Complete a Commission or Apply",
                    detail:
                      save.employment.status === "EMPLOYED"
                        ? "Submit a scouted candidate toward your employer's active recruitment assignment."
                        : "Take a paid freelance scouting commission or apply to clubs to grow your reputation.",
                    done: hasEngagedOpportunity,
                    actionLabel:
                      save.employment.status === "EMPLOYED" ? "Club Briefs" : "Assignments & Offers",
                    onAction: () =>
                      handleSelectSection(
                        save.assignments.some((a) => a.status === "ACTIVE") ? "ASSIGNMENTS" : "CAREER",
                      ),
                  },
                ];
                const completedCount = roadmapSteps.filter((s) => s.done).length;

                return (
                  <div className="p-4 border border-[var(--accent-primary)]/60 bg-[var(--bg-secondary)] space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                          First-Day Playable Roadmap · {completedCount}/{roadmapSteps.length} Complete
                          {bgPreset ? ` · ${bgPreset.label}` : ""}
                        </div>
                        <h3 className="text-sm font-bold mt-0.5">
                          {save.employment.status === "EMPLOYED"
                            ? `Welcome to ${save.employment.clubName}: Execute Your First Scouting Cycle`
                            : "Build Your Scouting Portfolio From Day One"}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          Every fixture, club, and player below comes directly from the Football Legacy world. Complete each step hands-on — you make every scouting call yourself.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playSound("click");
                          onUpdateSave(dismissScoutOnboarding(save, true));
                        }}
                        className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
                      >
                        Hide Guide
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
                      {roadmapSteps.map((st) => (
                        <div
                          key={st.id}
                          className={`p-3 border flex flex-col justify-between gap-2.5 ${
                            st.done
                              ? "border-emerald-500/50 bg-[var(--bg-primary)]"
                              : "border-[var(--border-color)] bg-[var(--bg-primary)]"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className={`text-xs font-bold ${
                                  st.done ? "text-emerald-600 dark:text-emerald-400" : "text-[var(--text-primary)]"
                                }`}
                              >
                                {st.label}
                              </span>
                              {st.done && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-snug">
                              {st.detail}
                            </p>
                          </div>
                          {!st.done && (
                            <button
                              type="button"
                              onClick={st.onAction}
                              className="w-full py-1.5 text-[10px] font-bold uppercase tracking-wider border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-foreground)] transition-colors"
                            >
                              {st.actionLabel} →
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Top Metrics Row */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 font-mono tabular-nums">
                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                    Reputation
                  </div>
                  <div className="text-2xl font-bold text-[var(--accent-primary)] mt-1">
                    {save.profile.reputation}
                    <span className="text-xs font-normal text-[var(--text-secondary)]">/100</span>
                  </div>
                  <div className="text-[11px] font-sans text-[var(--text-secondary)] mt-0.5">
                    {SCOUT_RANK_META[save.profile.rank].shortLabel} · Lower-Lg {save.profile.lowerLeagueReputation ?? 20}
                  </div>
                </div>
                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                    Scouting Accuracy
                  </div>
                  <div className="text-2xl font-bold mt-1">{save.profile.accuracyScore}%</div>
                  <div className="text-[11px] font-sans text-[var(--text-secondary)] mt-0.5">
                    Report Quality {save.profile.reportQualityScore}/100
                  </div>
                </div>
                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                    Active Dossiers
                  </div>
                  <div className="text-2xl font-bold mt-1">{Object.keys(save.knowledge).length}</div>
                  <div className="text-[11px] font-sans text-[var(--text-secondary)] mt-0.5">
                    {watchedEntries.length} Monitored · {save.shortlist.length} Shortlisted
                  </div>
                </div>
                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                    Matches Attended
                  </div>
                  <div className="text-2xl font-bold mt-1">{save.stats.matchesAttended}</div>
                  <div className="text-[11px] font-sans text-[var(--text-secondary)] mt-0.5">
                    {save.stats.reportsAuthored} reports · {save.stats.wonderkidsFound} wonderkids
                  </div>
                </div>
                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] col-span-2 lg:col-span-1">
                  <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                    Travel Budget
                  </div>
                  <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                    €{save.profile.travelBudget.toLocaleString()}
                  </div>
                  <div className="text-[11px] font-sans text-[var(--text-secondary)] mt-0.5">
                    Personal: €{save.profile.personalFunds.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Career-Adaptive Role Banner (Independent vs Unemployed vs Club Scout vs Department Head) */}
              {save.employment.clubName && save.clubProfiles[save.employment.clubName] ? (() => {
                const empClub = save.clubProfiles[save.employment.clubName!];
                const empTable = save.leagueStandings?.[empClub.league] || [];
                const empStanding = empTable.find((e) => e.clubName === empClub.clubName);
                const obj = empClub.seasonObjectives;
                const deptSpend = save.department.staffScouts.reduce((s, x) => s + x.monthlySalary, 0);
                return (
                  <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <ClubLogo clubName={empClub.clubName} year={save.currentDate.year} className="w-9 h-9 object-contain shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                          {empClub.clubName} · {empClub.formation} · {empClub.league}
                          {save.department.unlocked ? ` · Department Head (${save.department.staffScouts.length} Staff)` : ""}
                        </div>
                        <div className="text-xs font-bold truncate mt-0.5">
                          {save.employment.clubExpectations ||
                            (obj ? `Season Goal: ${obj.primaryGoal}` : empClub.tacticalPhilosophy)}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] truncate">
                          {save.employment.supervisorName
                            ? `Supervisor: ${save.employment.supervisorName} (${save.employment.supervisorRole || "Head of Recruitment"})`
                            : `Director: ${empClub.sportingDirector}`}
                          {save.employment.assignedTerritory
                            ? ` · Territory: ${save.employment.assignedTerritory}`
                            : ""}
                          {" · "}
                          {save.department.unlocked
                            ? `Dept Payroll €${deptSpend.toLocaleString()}/€${save.department.monthlyBudget.toLocaleString()} · ${pendingStaffReportsCount} Staff Reports`
                            : `Salary €${save.employment.monthlySalary.toLocaleString()}/mo`}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 shrink-0">
                      {empStanding && (() => {
                        const empPos = empTable.findIndex((e) => e.clubName === empClub.clubName) + 1;
                        return (
                          <div className="font-mono tabular-nums text-xs text-right">
                            <div className="font-bold">
                              <span className="text-[var(--accent-primary)]">
                                #{empPos}/{empTable.length}
                              </span>{" "}
                              · {empStanding.points} pts ({empStanding.won}W-{empStanding.drawn}D-{empStanding.lost}L)
                            </div>
                            <div className="text-[10px] text-[var(--text-secondary)]">
                              Form: {empStanding.form.join(" ") || "—"} · Pressure: {obj?.boardPressure.replace(/_/g, " ") || "CALM"}
                            </div>
                          </div>
                        );
                      })()}
                      <div className="flex items-center gap-2">
                        {save.department.unlocked && (
                          <button
                            type="button"
                            onClick={() => handleSelectSection("DEPARTMENT")}
                            className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap"
                          >
                            Department ({pendingStaffReportsCount})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleSelectSection("ASSIGNMENTS")}
                          className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
                        >
                          Club Tactics & Needs
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMatchesSubTab("TABLES");
                            handleSelectSection("MATCHES");
                          }}
                          className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
                        >
                          League Table
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })() : (() => {
                const freelanceCount = activeAssignments.filter((a) => a.isFreelanceCommission).length;
                const pendingOffersCount = save.jobOffers.filter((o) => o.status === "PENDING").length;
                const isUnemployed = save.employment.status === "UNEMPLOYED";
                return (
                  <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                        {isUnemployed
                          ? "Unemployed · Actively Seeking Club Employment"
                          : "Independent Scout Desk · Self-Directed Portfolio"}
                      </div>
                      <div className="text-xs font-bold mt-0.5">
                        {pendingOffersCount > 0
                          ? `${pendingOffersCount} Club Offer(s) / Recruitment Assessment(s) Awaiting Review`
                          : freelanceCount > 0
                            ? `${freelanceCount} Paid Freelance Commission(s) Available · Build Reports & Apply to Clubs`
                            : "Attend live matches, author scouting reports, take freelance commissions, and apply to clubs"}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                        Personal Funds €{save.profile.personalFunds.toLocaleString()} · Focus:{" "}
                        {save.profile.initialCountryFocus
                          ? `${save.profile.initialCountryFocus} (${save.profile.preferredRegions.map((r) => REGION_META[r].short).join(", ")})`
                          : save.profile.preferredRegions.map((r) => REGION_META[r].short).join(", ")}
                        {" · "}Analytics Feed:{" "}
                        {save.profile.hasAnalyticsSubscription ? "Active (€350/mo)" : "Off"}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          playSound("click");
                          onUpdateSave(toggleAnalyticsSubscription(save));
                        }}
                        className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border whitespace-nowrap ${
                          save.profile.hasAnalyticsSubscription
                            ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]"
                        }`}
                        title="Toggle €350/mo Scouting Data & Analytics Subscription for sharper stat estimates"
                      >
                        Analytics €350/mo: {save.profile.hasAnalyticsSubscription ? "ON" : "OFF"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectSection("CAREER")}
                        className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap"
                      >
                        Offers & Career {pendingOffersCount > 0 ? `(${pendingOffersCount})` : ""}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectSection("ASSIGNMENTS")}
                        className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
                      >
                        Commissions {freelanceCount > 0 ? `(${freelanceCount})` : ""}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectSection("CLUBS_CONTACTS")}
                        className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
                      >
                        Apply to Clubs
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Actionable 3-Column Overview Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Upcoming Fixtures */}
                <div className="lg:col-span-5 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                      <Binoculars className="w-4 h-4 text-[var(--accent-primary)]" />
                      Next Live Matches to Scout
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("MATCHES")}
                      className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      All Matches →
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--border-color)]">
                    {upcomingFixtures.slice(0, 5).map((fix) => (
                      <div
                        key={fix.id}
                        className="p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)] truncate">
                            {formatScoutDate(fix.date)} · {fix.competition}
                          </div>
                          <div className="text-xs font-bold truncate mt-0.5">
                            {fix.homeClub} vs {fix.awayClub}
                          </div>
                          <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                            {REGION_META[fix.region].short} · €{fix.travelCost.toLocaleString()} travel
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            setActiveFixture(fix);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap shrink-0"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Attend
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Active Assignments & Job Offers */}
                <div className="lg:col-span-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                      <ClipboardList className="w-4 h-4 text-[var(--accent-primary)]" />
                      Active Briefs & Priorities
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("ASSIGNMENTS")}
                      className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      Open Desk →
                    </button>
                  </div>
                  <div className="p-4 space-y-3">
                    {activeAssignments.length === 0 ? (
                      <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {save.employment.status === "FREELANCE"
                          ? "You are currently operating independently. Check your Inbox or Career tab to interview for a club role and unlock official recruitment assignments."
                          : "All current club briefs completed. Advance time to receive your next assignment from the Sporting Director."}
                      </div>
                    ) : (
                      activeAssignments.map((a) => (
                        <div
                          key={a.id}
                          className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-bold">
                            <span>{a.title}</span>
                            <span className="font-mono text-[var(--accent-primary)]">
                              {a.targetPosition}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)]">
                            Max {a.maxAge}y · Budget ≤ €{a.budgetMax}M · Due {formatScoutDate(a.deadlineDate)}
                          </div>
                          <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                            {a.recommendations.length}/3 candidates submitted
                          </div>
                        </div>
                      ))
                    )}

                    {/* Quick Progression Guide Card */}
                    <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        How to Progress Your Career
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                        1. Attend live matches & pick 3 Focus Players to build Stage 3–4 dossiers. 2. Submit matching candidates to Club Assignments. 3. Advance into January/Summer transfer windows to earn Accuracy, Reputation & Chief Scout department access.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recent Inbox Wire */}
                <div className="lg:col-span-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                      <Inbox className="w-4 h-4 text-[var(--accent-primary)]" />
                      Latest Inbox ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("INBOX")}
                      className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      Open →
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--border-color)]">
                    {save.inbox.slice(0, 5).map((msg) => (
                      <button
                        key={msg.id}
                        type="button"
                        onClick={() => {
                          handleMarkMessageRead(msg.id);
                          handleSelectSection("INBOX");
                        }}
                        className="w-full p-3 text-left hover:bg-[var(--bg-primary)] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--text-secondary)]">
                          <span className={!msg.read ? "font-bold text-[var(--accent-primary)]" : ""}>
                            {msg.fromName}
                          </span>
                          <span className="font-mono">{formatScoutDate(msg.date)}</span>
                        </div>
                        <div className="text-xs font-semibold truncate mt-0.5">{msg.subject}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Living Football World Activity Feed & Recent Discoveries */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-[var(--accent-primary)]" />
                      Football World Activity Wire
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMatchesSubTab("TABLES");
                        handleSelectSection("MATCHES");
                      }}
                      className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      World Market & Tables →
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--border-color)]">
                    {(save.recentWorldTransfers || []).slice(0, 4).map((tr) => (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => setActiveDossierPlayerId(tr.playerId)}
                        className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-primary)] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">
                            {tr.playerName} ({tr.position}, {tr.age}y) joined {tr.toClub}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)] truncate">
                            From {tr.fromClub} · {tr.reason}
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums shrink-0">
                          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            €{tr.fee}M
                          </div>
                          <div className="text-[10px] text-[var(--text-secondary)]">
                            {formatScoutDate(tr.date)}
                          </div>
                        </div>
                      </button>
                    ))}
                    {(!save.recentWorldTransfers || save.recentWorldTransfers.length === 0) &&
                      save.stats.milestones.slice(-3).reverse().map((m, idx) => (
                        <div key={idx} className="px-4 py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{m.title}</div>
                            <div className="text-[11px] text-[var(--text-secondary)] truncate">
                              {m.detail}
                            </div>
                          </div>
                          <span className="font-mono text-[10px] text-[var(--text-secondary)] shrink-0">
                            {formatScoutDate(m.date)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="lg:col-span-5 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                      <Bookmark className="w-4 h-4 text-[var(--accent-primary)]" />
                      Watchlist & Recent Discoveries
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("WATCHLIST")}
                      className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      Watchlist →
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--border-color)]">
                    {(watchedEntries.length > 0 ? watchedEntries : discoveredEntries)
                      .slice(0, 4)
                      .map(({ player, knowledge }) => (
                        <button
                          key={player.id}
                          type="button"
                          onClick={() => setActiveDossierPlayerId(player.id)}
                          className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-primary)] transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">
                              {player.name}{" "}
                              <span className="font-mono text-[10px] text-[var(--accent-primary)]">
                                {player.position}
                              </span>
                            </div>
                            <div className="text-[11px] text-[var(--text-secondary)] truncate">
                              {player.club} · {player.age}y · Stage {knowledge.knowledgeStage}/4
                            </div>
                          </div>
                          <div className="text-right font-mono tabular-nums shrink-0">
                            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                              POT {knowledge.estPotMin}–{knowledge.estPotMax}
                            </div>
                            <div className="text-[10px] text-[var(--text-secondary)]">
                              Form {(player.form ?? player.avgMatchRating).toFixed(1)}
                            </div>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== MATCHES & LEAGUE TABLES ==================== */}
          {section === "MATCHES" && (
            <div className="space-y-6">
              <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setMatchesSubTab("CALENDAR");
                      }}
                      className={`px-3.5 py-2 uppercase tracking-wider whitespace-nowrap ${
                        matchesSubTab === "CALENDAR"
                          ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      Fixtures Calendar ({upcomingFixtures.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setMatchesSubTab("TABLES");
                      }}
                      className={`px-3.5 py-2 uppercase tracking-wider whitespace-nowrap ${
                        matchesSubTab === "TABLES"
                          ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      League Tables & Evolution
                    </button>
                  </div>
                </div>

                {matchesSubTab === "CALENDAR" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                      <input
                        type="text"
                        value={fixtureQuery}
                        onChange={(e) => setFixtureQuery(e.target.value)}
                        placeholder="Club, league, player..."
                        className="pl-7 pr-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none focus:border-[var(--accent-primary)] w-44"
                      />
                    </div>
                    <select
                      value={fixtureCountryFilter}
                      onChange={(e) => setFixtureCountryFilter(e.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                    >
                      <option value="ALL">All Countries</option>
                      {fixtureCountries.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={fixtureAgeCategory}
                      onChange={(e) =>
                        setFixtureAgeCategory(e.target.value as "ALL" | "YOUTH" | "RESERVE")
                      }
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                    >
                      <option value="ALL">All Age Groups</option>
                      <option value="YOUTH">Youth / U21 Showcases</option>
                      <option value="RESERVE">Reserves & Youth Teams</option>
                    </select>
                    <select
                      value={fixturePosFilter}
                      onChange={(e) => setFixturePosFilter(e.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                    >
                      <option value="ALL">Any Position</option>
                      {["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"].map((pos) => (
                        <option key={pos} value={pos}>
                          Has {pos}
                        </option>
                      ))}
                    </select>
                    <select
                      value={fixtureTypeFilter}
                      onChange={(e) => setFixtureTypeFilter(e.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                    >
                      <option value="ALL">All Competitions</option>
                      <option value="DOMESTIC_LEAGUE">Domestic Leagues</option>
                      <option value="LOWER_DIVISION">Lower Divisions</option>
                      <option value="DOMESTIC_CUP">Domestic Cups</option>
                      <option value="CONTINENTAL">Continental</option>
                      <option value="INTERNATIONAL">International</option>
                      <option value="YOUTH_TOURNAMENT">Youth Showcases</option>
                    </select>
                    <select
                      value={fixtureDivisionFilter}
                      onChange={(e) => setFixtureDivisionFilter(e.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                    >
                      <option value="ALL">All Tiers (1–7)</option>
                      <option value="1">Tier 1 · Top Flight</option>
                      <option value="2">Tier 2 · 2nd Division</option>
                      <option value="3">Tier 3 · 3rd Division</option>
                      <option value="4">Tier 4 · 4th Division</option>
                      <option value="5">Tier 5 · National League</option>
                      <option value="6">Tier 6 · Regional Semi-Pro</option>
                      <option value="7">Tier 7 · Step 3 Non-League</option>
                      <option value="LOWER">All Lower Leagues (Tiers 2–7)</option>
                    </select>
                    <select
                      value={fixtureRegionFilter}
                      onChange={(e) => setFixtureRegionFilter(e.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                    >
                      <option value="ALL">All Regions</option>
                      {ALL_REGIONS.map((r) => (
                        <option key={r} value={r}>
                          {REGION_META[r].short}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="text-[11px] font-medium text-[var(--text-secondary)]">
                    66 real divisions across 20 nations (Tiers 1–7) · Round-by-round schedules & live standings
                  </div>
                )}
              </div>

              {matchesSubTab === "TABLES" ? (
                <div className="space-y-6">
                  {/* Unified Global Tier 1-6 Live Standings & Round-by-Round Schedule */}
                  <LeagueScheduleAndStandingsPanel
                    schedule={hydratedWorldSchedule}
                    currentDate={save.currentDate}
                    defaultLeague={activeTableLeague}
                    selectedLeagueOverride={activeTableLeague}
                    onLeagueChange={(lg) => setSelectedTableLeague(lg)}
                    highlightedClubs={
                      save.employment.clubName
                        ? [{ clubName: save.employment.clubName, tag: "Employer" }]
                        : []
                    }
                    onAttendScheduledFixture={handleAttendScheduledFixture}
                    onInspectClubTactics={(clubName) => {
                      if (save.clubProfiles[clubName]) {
                        playSound("click");
                        setInspectedTableClub(clubName);
                      }
                    }}
                    attendButtonLabel="Scout Live"
                    accentColor="emerald"
                  />

                  {/* League Performance Leaders (Click to Inspect Dossier) */}
                  {(() => {
                    const lgPlayers = Object.values(save.players).filter(
                      (p) => p.league === activeTableLeague && p.seasonApps > 0,
                    );
                    const topScorers = [...lgPlayers]
                      .sort((a, b) => b.seasonGoals - a.seasonGoals || b.seasonAssists - a.seasonAssists)
                      .slice(0, 5);
                    const topCreators = [...lgPlayers]
                      .sort((a, b) => b.seasonAssists - a.seasonAssists || (b.seasonKeyPasses ?? 0) - (a.seasonKeyPasses ?? 0))
                      .slice(0, 5);
                    const topForm = [...lgPlayers]
                      .filter((p) => p.seasonApps >= 2)
                      .sort((a, b) => (b.form ?? b.avgMatchRating) - (a.form ?? a.avgMatchRating))
                      .slice(0, 5);

                    return lgPlayers.length > 0 ? (
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {[
                          {
                            title: `${activeTableLeague} Top Scorers`,
                            list: topScorers,
                            stat: (p: ScoutCareerSave["players"][string]) => `${p.seasonGoals}G · ${p.seasonApps} apps`,
                          },
                          {
                            title: `${activeTableLeague} Top Creators`,
                            list: topCreators,
                            stat: (p: ScoutCareerSave["players"][string]) => `${p.seasonAssists}A · ${p.seasonKeyPasses ?? 0} KP`,
                          },
                          {
                            title: `${activeTableLeague} Highest Form`,
                            list: topForm,
                            stat: (p: ScoutCareerSave["players"][string]) => `${(p.form ?? p.avgMatchRating).toFixed(2)} avg`,
                          },
                        ].map((col) => (
                          <div
                            key={col.title}
                            className="border border-[var(--border-color)] bg-[var(--bg-secondary)]"
                          >
                            <div className="px-4 py-2.5 border-b border-[var(--border-color)] text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                              {col.title}
                            </div>
                            <div className="divide-y divide-[var(--border-color)]/60">
                              {col.list.map((p, i) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => {
                                    playSound("click");
                                    setActiveDossierPlayerId(p.id);
                                  }}
                                  className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[var(--bg-primary)] transition-colors text-xs"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-mono text-[10px] text-[var(--text-secondary)] w-4 shrink-0">
                                      {i + 1}.
                                    </span>
                                    <ClubLogo clubName={p.club} year={save.currentDate.year} className="w-4 h-4 object-contain shrink-0" />
                                    <div className="min-w-0">
                                      <div className="font-semibold truncate">{p.name}</div>
                                      <div className="text-[10px] text-[var(--text-secondary)] truncate">
                                        {p.position} · {p.age}y · {p.club}
                                      </div>
                                    </div>
                                  </div>
                                  <span className="font-mono tabular-nums font-bold text-[11px] text-[var(--accent-primary)] shrink-0">
                                    {col.stat(p)}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null;
                  })()}

                  {/* Recent Global AI Club-to-Club Transfers */}
                  {save.recentWorldTransfers && save.recentWorldTransfers.length > 0 && (
                    <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                      <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                          Living Market · Recent World Club Transfers ({save.recentWorldTransfers.length})
                        </span>
                        <span className="text-[11px] text-[var(--text-secondary)]">
                          AI clubs actively fill tactical gaps during transfer windows
                        </span>
                      </div>
                      <div className="divide-y divide-[var(--border-color)]/60 max-h-64 overflow-y-auto">
                        {save.recentWorldTransfers.slice(0, 12).map((tx) => (
                          <div
                            key={tx.id}
                            className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => setActiveDossierPlayerId(tx.playerId)}
                                className="font-bold hover:text-[var(--accent-primary)]"
                              >
                                {tx.playerName}
                              </button>
                              <span className="text-[var(--text-secondary)] ml-1.5">
                                ({tx.position}, {tx.age}y) · {tx.fromClub} →{" "}
                                <span className="font-semibold text-[var(--text-primary)]">
                                  {tx.toClub}
                                </span>{" "}
                                ({tx.toLeague})
                              </span>
                              <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                                {tx.reason}
                              </div>
                            </div>
                            <div className="text-right font-mono tabular-nums shrink-0">
                              <div className="font-bold text-emerald-600 dark:text-emerald-400">
                                €{tx.fee}M
                              </div>
                              <div className="text-[10px] text-[var(--text-secondary)]">
                                {formatScoutDate(tx.date)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* World Season-by-Season Evolution History */}
                  <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-[var(--accent-primary)]" />
                        World Evolution Chronicle ({save.worldEvolutionLog?.length || 0} Completed Seasons)
                      </span>
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        Champions, promotions, relegations & club stature shifts
                      </span>
                    </div>
                    {!save.worldEvolutionLog || save.worldEvolutionLog.length === 0 ? (
                      <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs text-[var(--text-secondary)]">
                        Complete the {save.seasonLabel} campaign to record league champions, promotions, relegations, and squad evolution across Football Legacy's world.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {save.worldEvolutionLog.map((rec, recIdx) => (
                          <div
                            key={`${rec.season}-${recIdx}`}
                            className="p-4 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                                {rec.season} Season Summary
                              </span>
                              <span className="text-[11px] text-[var(--text-secondary)]">
                                {rec.headline}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                              {rec.champions.slice(0, 6).map((ch, chIdx) => (
                                <div key={`${rec.season}-${ch.league}-${chIdx}`} className="text-[11px]">
                                  <span className="text-[var(--text-secondary)]">{ch.league}: </span>
                                  <span className="font-bold">{ch.club}</span>
                                </div>
                              ))}
                            </div>
                            {(rec.promotions.length > 0 || rec.relegations.length > 0) && (
                              <div className="pt-2 border-t border-[var(--border-color)]/60 grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                                {rec.promotions.length > 0 && (
                                  <div className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                    Promoted:{" "}
                                    <span className="text-[var(--text-primary)] font-normal">
                                      {rec.promotions.join(" · ")}
                                    </span>
                                  </div>
                                )}
                                {rec.relegations.length > 0 && (
                                  <div className="text-red-600 dark:text-red-400 font-semibold">
                                    Relegated:{" "}
                                    <span className="text-[var(--text-primary)] font-normal">
                                      {rec.relegations.join(" · ")}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {upcomingFixtures.map((fix) => {
                  const watchedInMatch = watchedEntries.filter(
                    (w) =>
                      w.player.club.toLowerCase() === fix.homeClub.toLowerCase() ||
                      w.player.club.toLowerCase() === fix.awayClub.toLowerCase(),
                  );
                  const matchesActiveBrief = activeAssignments.some((a) =>
                    a.preferredRegions.includes(fix.region),
                  );
                  const isRecommended = watchedInMatch.length > 0 || matchesActiveBrief;
                  return (
                  <div
                    key={fix.id}
                    className={`p-4 border bg-[var(--bg-secondary)] flex flex-col justify-between gap-3 cv-auto card-interactive ${
                      watchedInMatch.length > 0
                        ? "border-emerald-500/50"
                        : "border-[var(--border-color)]"
                    }`}
                  >
                    <div>
                      {isRecommended && (
                        <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 truncate">
                          {watchedInMatch.length > 0
                            ? `★ Watched Target: ${watchedInMatch[0].player.name}${watchedInMatch.length > 1 ? ` +${watchedInMatch.length - 1}` : ""}`
                            : "★ Matches Active Assignment Region"}
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <CompetitionLogo
                            competitionName={fix.competition}
                            year={save.currentDate.year}
                            className="w-4 h-4 object-contain shrink-0"
                          />
                          <span className="truncate font-semibold text-[var(--accent-primary)]">
                            {fix.competition}
                          </span>
                          {fix.matchday && (
                            <span className="font-mono font-bold text-[var(--text-primary)] shrink-0">
                              · MD {fix.matchday}
                            </span>
                          )}
                          {fix.divisionLevel && fix.divisionLevel >= 2 && (
                            <span className="font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                              · T{fix.divisionLevel}
                            </span>
                          )}
                        </span>
                        <span className="font-mono shrink-0">{formatScoutDate(fix.date)}</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <ClubLogo clubName={fix.homeClub} year={save.currentDate.year} className="w-6 h-6 object-contain shrink-0" />
                          <span className="text-xs font-bold truncate">{fix.homeClub}</span>
                        </div>
                        <span className="text-[10px] font-mono text-[var(--text-secondary)] shrink-0">
                          VS
                        </span>
                        <div className="flex items-center justify-end gap-2 min-w-0 flex-1">
                          <span className="text-xs font-bold truncate text-right">{fix.awayClub}</span>
                          <ClubLogo clubName={fix.awayClub} year={save.currentDate.year} className="w-6 h-6 object-contain shrink-0" />
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[var(--border-color)] flex items-center justify-between gap-2 text-[11px]">
                      {(() => {
                        const fixDiv = Math.max(
                          save.clubProfiles[fix.homeClub]?.divisionLevel ?? 1,
                          save.clubProfiles[fix.awayClub]?.divisionLevel ?? 1,
                        );
                        return (
                          <span className="text-[var(--text-secondary)] font-mono truncate">
                            {REGION_META[fix.region].short} · {getDivisionLabel(fixDiv)} · €
                            {fix.travelCost.toLocaleString()}
                            {fixDiv >= 3 && (
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                {" "}· Live Bonus
                              </span>
                            )}
                          </span>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => {
                          playSound("click");
                          setActiveFixture(fix);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap shrink-0"
                      >
                        <Binoculars className="w-3.5 h-3.5" />
                        Attend & Scout
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>

              {attendedFixtures.length > 0 && (
                <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="px-4 py-3 border-b border-[var(--border-color)] text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Attended Match Archive ({attendedFixtures.length})
                  </div>
                  <div className="divide-y divide-[var(--border-color)]">
                    {attendedFixtures.slice(0, 10).map((f) => (
                      <div
                        key={f.id}
                        className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-bold">
                            {f.homeClub} {f.result?.homeGoals}–{f.result?.awayGoals} {f.awayClub}
                          </span>
                          <span className="text-[var(--text-secondary)] ml-2">
                            {f.competition} · {formatScoutDate(f.date)}
                            {typeof f.result?.homeXG === "number"
                              ? ` · xG ${f.result.homeXG.toFixed(2)}–${(f.result.awayXG ?? 0).toFixed(2)}`
                              : ""}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveFixture(f)}
                          className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] hover:underline shrink-0"
                        >
                          View Report
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
                </>
              )}
            </div>
          )}

          {/* ==================== DISCOVER ==================== */}
          {section === "DISCOVER" && (
            <div className="space-y-5">
              <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold">
                      Global Player Registry ({discoverList.length} Players)
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {save.playerPoolMode === "REAL_WORLD_PLUS_REGENS"
                        ? "Real-world squads + generated lower-division depth & annual U18 intakes."
                        : save.playerPoolMode === "HYBRID_GENERATED_FIRST"
                          ? "Hybrid universe led by generated talents alongside real-world players."
                          : "Living generated talent world across global leagues & academies with weekly match stats and annual U18 intakes."}{" "}
                      Use form & output filters to spot breakout prospects behind the fog-of-war.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCompetitionSweep("U21")}
                      className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90"
                    >
                      Sweep 4 U21 Prospects
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCompetitionSweep("BARGAINS")}
                      className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]"
                    >
                      Sweep Bargains
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCompetitionSweep("EXPIRING")}
                      className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]"
                    >
                      Sweep Expiring
                    </button>
                  </div>
                </div>

                {sweepNotice && (
                  <div className="p-2.5 border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 text-xs text-[var(--accent-primary)] font-semibold">
                    {sweepNotice}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-8 gap-2.5">
                  <div className="relative lg:col-span-2">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                    <input
                      type="text"
                      value={discoverQuery}
                      onChange={(e) => {
                        setDiscoverQuery(e.target.value);
                        setDiscoverPage(24);
                      }}
                      placeholder="Name, club, nationality, league..."
                      className="w-full pl-8 pr-3 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  <select
                    value={discoverPos}
                    onChange={(e) => {
                      setDiscoverPos(e.target.value);
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    <option value="ALL">All Positions</option>
                    {["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"].map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>
                  <select
                    value={discoverRegion}
                    onChange={(e) => {
                      setDiscoverRegion(e.target.value);
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    <option value="ALL">All Regions</option>
                    {ALL_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {REGION_META[r].short}
                      </option>
                    ))}
                  </select>
                  <select
                    value={discoverLeague}
                    onChange={(e) => {
                      setDiscoverLeague(e.target.value);
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    <option value="ALL">All Leagues</option>
                    {allLeagues.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <select
                    value={discoverTargetClub}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDiscoverTargetClub(val);
                      if (val) setDiscoverSort("TACTICAL_FIT");
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                    title="Evaluate prospects against a club's tactical system & profile requirements"
                  >
                    <option value="">Tactical Fit: Off</option>
                    {save.employment.clubName && save.clubProfiles[save.employment.clubName] && (
                      <option value={save.employment.clubName}>
                        ★ {save.employment.clubName} (Club)
                      </option>
                    )}
                    {Object.values(save.clubProfiles)
                      .sort((a, b) => b.reputation - a.reputation)
                      .filter((c) => c.clubName !== save.employment.clubName)
                      .slice(0, 45)
                      .map((c, idx) => (
                        <option key={`${c.clubName}-${idx}`} value={c.clubName}>
                          Fit: {c.clubName} ({c.formation})
                        </option>
                      ))}
                  </select>
                  <select
                    value={discoverSort}
                    onChange={(e) => {
                      setDiscoverSort(e.target.value as typeof discoverSort);
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    <option value="FORM">Sort: Top Form</option>
                    <option value="XG_XA">Sort: xG+xA / 90</option>
                    <option value="GOALS">Sort: Top Scorers</option>
                    <option value="ASSISTS">Sort: Top Assisters</option>
                    <option value="DEF_ACTIONS">Sort: Def Actions / 90</option>
                    {discoverClubProfile && (
                      <option value="TACTICAL_FIT">Sort: Tactical Fit</option>
                    )}
                    <option value="YOUNGEST">Sort: Youngest</option>
                    <option value="EXPIRING">Sort: Expiring Deals</option>
                    <option value="DEFAULT">Sort: Known First</option>
                  </select>
                  <div className="flex items-center gap-2">
                    <select
                      value={discoverMaxAge}
                      onChange={(e) => {
                        setDiscoverMaxAge(Number(e.target.value));
                        setDiscoverPage(24);
                      }}
                      className="flex-1 px-2 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                    >
                      <option value={36}>Any Age</option>
                      <option value={19}>U19</option>
                      <option value={21}>U21</option>
                      <option value={23}>U23</option>
                      <option value={27}>≤ 27y</option>
                    </select>
                    <label className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)] whitespace-nowrap cursor-pointer">
                      <input
                        type="checkbox"
                        checked={discoverExpiringOnly}
                        onChange={(e) => setDiscoverExpiringOnly(e.target.checked)}
                      />
                      Exp.
                    </label>
                  </div>
                </div>

                {/* Secondary Discover Filters: Division, Archetype/Rivals, Foot, Availability, Value, Height & Reset */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-color)]">
                  <select
                    value={discoverDivision}
                    onChange={(e) => {
                      setDiscoverDivision(e.target.value);
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    <option value="ALL">All Divisions</option>
                    <option value="1">1st Division</option>
                    <option value="2">2nd Division</option>
                    <option value="3">3rd Division</option>
                    <option value="4">4th / Semi-Pro</option>
                    <option value="LOWER">Lower Leagues (2nd–4th)</option>
                    <option value="RESERVE">Reserve / B-Teams</option>
                  </select>
                  <select
                    value={discoverArchetype}
                    onChange={(e) => {
                      setDiscoverArchetype(e.target.value);
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    <option value="ALL">All Scout Profiles</option>
                    <option value="UNDERRATED_GEM">Underrated Gems</option>
                    <option value="LATE_DEVELOPER">Late Developers</option>
                    <option value="AMATEUR_TO_PRO">Amateur-to-Pro</option>
                    <option value="OVERLOOKED_RESERVE">Overlooked Reserves</option>
                    <option value="OUTPERFORMING_VETERAN">Outperforming Veterans</option>
                    <option value="EXPIRING_BARGAIN">Expiring Bargains</option>
                    <option value="RIVAL_INTEREST">Tracked by Rival Scouts</option>
                  </select>
                  <select
                    value={discoverFoot}
                    onChange={(e) => {
                      setDiscoverFoot(e.target.value);
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    <option value="ALL">Any Foot</option>
                    <option value="Right">Right Foot</option>
                    <option value="Left">Left Foot</option>
                    <option value="Both">Both Feet</option>
                  </select>
                  <select
                    value={discoverAvailability}
                    onChange={(e) => {
                      setDiscoverAvailability(e.target.value);
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    <option value="ALL">Any Availability</option>
                    <option value="AVAILABLE">Transfer Listed</option>
                    <option value="LOAN_LISTED">Loan Listed</option>
                    <option value="EXPIRING">Expiring Contract</option>
                    <option value="IN_DEMAND">In Demand</option>
                    <option value="UNTROUBLED">Settled</option>
                  </select>
                  <select
                    value={discoverMaxValue}
                    onChange={(e) => {
                      setDiscoverMaxValue(Number(e.target.value));
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none font-mono tabular-nums"
                  >
                    <option value={0}>Any Value</option>
                    <option value={2}>≤ €2M</option>
                    <option value={5}>≤ €5M</option>
                    <option value={15}>≤ €15M</option>
                    <option value={30}>≤ €30M</option>
                    <option value={60}>≤ €60M</option>
                    <option value={100}>≤ €100M</option>
                  </select>
                  <select
                    value={discoverMinHeight}
                    onChange={(e) => {
                      setDiscoverMinHeight(Number(e.target.value));
                      setDiscoverPage(24);
                    }}
                    className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none font-mono tabular-nums"
                  >
                    <option value={0}>Any Height</option>
                    <option value={175}>≥ 175 cm</option>
                    <option value={180}>≥ 180 cm</option>
                    <option value={185}>≥ 185 cm</option>
                    <option value={190}>≥ 190 cm</option>
                  </select>
                  {(discoverQuery ||
                    discoverPos !== "ALL" ||
                    discoverRegion !== "ALL" ||
                    discoverLeague !== "ALL" ||
                    discoverDivision !== "ALL" ||
                    discoverArchetype !== "ALL" ||
                    discoverMaxAge !== 36 ||
                    discoverFoot !== "ALL" ||
                    discoverAvailability !== "ALL" ||
                    discoverMaxValue > 0 ||
                    discoverMinHeight > 0 ||
                    discoverExpiringOnly ||
                    discoverTargetClub) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDiscoverQuery("");
                        setDiscoverPos("ALL");
                        setDiscoverRegion("ALL");
                        setDiscoverLeague("ALL");
                        setDiscoverDivision("ALL");
                        setDiscoverArchetype("ALL");
                        setDiscoverMaxAge(36);
                        setDiscoverFoot("ALL");
                        setDiscoverAvailability("ALL");
                        setDiscoverMaxValue(0);
                        setDiscoverMinHeight(0);
                        setDiscoverExpiringOnly(false);
                        setDiscoverTargetClub("");
                        setDiscoverSort("FORM");
                        setDiscoverPage(24);
                      }}
                      className="ml-auto px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>

              {/* Player Discovery Cards (Performance-First Inspection) */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {discoverList.slice(0, discoverPage).map((p) => {
                  const k = save.knowledge[p.id];
                  const liveForm = p.form ?? p.avgMatchRating;
                  const isHotForm = p.seasonApps >= 4 && liveForm >= 7.45;
                  const clubFit = discoverClubProfile
                    ? evaluatePlayerTacticalFitForClub(p, k, discoverClubProfile)
                    : null;
                  return (
                    <div
                      key={p.id}
                      className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-3 cv-auto"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <ClubLogo clubName={p.club} year={save.currentDate.year} className="w-8 h-8 object-contain shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => setActiveDossierPlayerId(p.id)}
                              className="text-xs font-bold hover:text-[var(--accent-primary)] truncate text-left"
                            >
                              {p.name}
                            </button>
                            {isHotForm && (
                              <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400 shrink-0">
                                · Hot Form
                              </span>
                            )}
                            {p.discoveryArchetype && (
                              <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 shrink-0">
                                · {DISCOVERY_ARCHETYPE_META[p.discoveryArchetype].shortLabel}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)] truncate">
                            {p.position} · {p.age}y · {p.nationality} · {p.club}
                            {p.divisionLevel && p.divisionLevel >= 2 ? ` (${getDivisionLabel(p.divisionLevel)})` : ""}
                          </div>
                          {/* Performance Telemetry Row FIRST */}
                          <div className="text-[11px] font-mono tabular-nums mt-0.5 truncate">
                            {p.seasonApps > 0 ? (
                              <>
                                <span className="text-[var(--text-secondary)]">{p.seasonApps} apps · </span>
                                <span className="font-semibold text-[var(--text-primary)]">
                                  {p.position === "GK"
                                    ? `${p.seasonCleanSheets || 0} CS`
                                    : `${p.seasonGoals}G/${p.seasonAssists}A`}
                                </span>
                                <span className="text-[var(--text-secondary)]"> · Form </span>
                                <span
                                  className={
                                    liveForm >= 7.4
                                      ? "text-emerald-600 dark:text-emerald-400 font-bold"
                                      : "text-[var(--text-primary)] font-semibold"
                                  }
                                >
                                  {liveForm.toFixed(1)}
                                </span>
                                {clubFit && (
                                  <span className="text-[var(--accent-primary)] font-bold">
                                    {" "}· Fit {clubFit.overallScore}
                                  </span>
                                )}
                              </>
                            ) : (
                              <span className="text-[var(--text-secondary)]">
                                0 apps · {p.league} · {p.contractYearsLeft}y deal
                                {clubFit ? ` · Fit ${clubFit.overallScore}` : ""}
                              </span>
                            )}
                          </div>
                          {/* Scouting Stage / Fog-of-War & Rival Tracking Row SECOND */}
                          <div className="text-[10px] font-mono tabular-nums text-[var(--text-secondary)] mt-0.5 truncate">
                            {k ? (
                              <span className="text-[var(--accent-primary)]">
                                Stage {k.knowledgeStage}/4 · Est OVR {k.estOvrMin}–{k.estOvrMax} · POT{" "}
                                {k.estPotMin}–{k.estPotMax}
                              </span>
                            ) : (
                              <span>
                                Fog-of-war active · Inspect stats free or attend match to scout
                              </span>
                            )}
                            {p.rivalInterest && p.rivalInterest.length > 0 && (
                              <span className="text-amber-600 dark:text-amber-400 font-semibold">
                                {" "}· {p.rivalInterest.length} rival{p.rivalInterest.length > 1 ? "s" : ""} tracking
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          playSound("click");
                          setActiveDossierPlayerId(p.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] whitespace-nowrap shrink-0"
                      >
                        <Eye className="w-3 h-3" />
                        {k ? "Dossier" : "Inspect"}
                      </button>
                    </div>
                  );
                })}
              </div>

              {discoverList.length > discoverPage && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setDiscoverPage((n) => n + 24)}
                    className="px-5 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)]"
                  >
                    Load More Players ({discoverList.length - discoverPage} remaining)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ==================== DOSSIERS ==================== */}
          {section === "DOSSIERS" && (
            <div className="space-y-5">
              <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold">
                    Scouted Player Dossiers ({discoveredEntries.length})
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Click any dossier to inspect multi-stage estimated ranges, unlocked attributes, radar profile, historical reports, or submit for club assignments.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={dossierQuery}
                    onChange={(e) => setDossierQuery(e.target.value)}
                    placeholder="Filter player or club..."
                    className="px-3 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none w-44"
                  />
                  <select
                    value={dossierPosFilter}
                    onChange={(e) => setDossierPosFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    <option value="ALL">All Pos</option>
                    {["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"].map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <select
                    value={dossierStageFilter}
                    onChange={(e) => setDossierStageFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    <option value="ALL">All Stages</option>
                    <option value="4">Stage 4 (Full)</option>
                    <option value="3">Stage 3 (Detailed)</option>
                    <option value="2">Stage 2 (Follow-Up)</option>
                    <option value="1">Stage 1 (Initial)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {discoveredEntries.slice(0, dossierPage).map(({ player, knowledge }) => {
                  const empClub = save.employment.clubName ? save.clubProfiles[save.employment.clubName] : undefined;
                  const empFit = empClub ? evaluatePlayerTacticalFitForClub(player, knowledge, empClub) : null;
                  const formVal = player.form ?? player.avgMatchRating;
                  return (
                    <button
                      key={player.id}
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setActiveDossierPlayerId(player.id);
                      }}
                      className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] text-left transition-colors cv-auto"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <RealPlayerImage
                            name={player.name}
                            position={player.position}
                            className="w-11 h-11 border border-[var(--border-color)] bg-[var(--bg-primary)] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-bold truncate">{player.name}</div>
                            <div className="text-[11px] text-[var(--text-secondary)] truncate">
                              {player.position} · {player.age}y · {player.club}
                            </div>
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums shrink-0">
                          <div className="text-xs font-bold text-[var(--accent-primary)]">
                            Stage {knowledge.knowledgeStage}/4
                          </div>
                          <div className="text-[10px] text-[var(--text-secondary)]">
                            {knowledge.confidence}% conf
                          </div>
                        </div>
                      </div>

                      {/* Performance-First Strip */}
                      <div className="mt-3 pt-2.5 border-t border-[var(--border-color)] flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                        <span className="text-[var(--text-secondary)] truncate">
                          {player.seasonApps > 0
                            ? `${player.seasonApps} apps · ${
                                player.position === "GK"
                                  ? `${player.seasonCleanSheets || 0} CS`
                                  : `${player.seasonGoals}G/${player.seasonAssists}A`
                              } · xG ${(player.seasonXG ?? 0).toFixed(1)}`
                            : "No season apps yet"}
                        </span>
                        <span
                          className={`font-bold shrink-0 ${
                            formVal >= 7.35
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-[var(--text-primary)]"
                          }`}
                        >
                          Form {player.seasonApps > 0 ? formVal.toFixed(1) : "—"}
                        </span>
                      </div>

                      {/* Scouted Ability Ranges */}
                      <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-[var(--border-color)]/60 font-mono tabular-nums text-xs">
                        <div>
                          <div className="text-[10px] font-sans text-[var(--text-secondary)]">Est. OVR</div>
                          <div className="font-bold">
                            {knowledge.estOvrMin}–{knowledge.estOvrMax}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-sans text-[var(--text-secondary)]">Est. POT</div>
                          <div className="font-bold text-emerald-600 dark:text-emerald-400">
                            {knowledge.estPotMin}–{knowledge.estPotMax}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-sans text-[var(--text-secondary)]">
                            {empFit ? "Club Fit" : "Est. Value"}
                          </div>
                          <div className="font-bold text-[var(--accent-primary)]">
                            {empFit ? `${empFit.overallScore}/100` : `€${knowledge.estMarketValueMin}–${knowledge.estMarketValueMax}M`}
                          </div>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                        <span className="truncate font-semibold text-[var(--text-primary)]">
                          {knowledge.recommendationVerdict.replace(/_/g, " ")}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[var(--accent-primary)] shrink-0">
                          Inspect <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {discoveredEntries.length > dossierPage && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setDossierPage((n) => n + 24)}
                    className="px-5 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)]"
                  >
                    Load More Dossiers ({discoveredEntries.length - dossierPage} remaining)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ==================== WATCHLIST & 5-STAGE MONITORING PIPELINE ==================== */}
          {section === "WATCHLIST" && (() => {
            const groups = save.watchlistGroups?.length ? save.watchlistGroups : DEFAULT_WATCHLIST_GROUPS;
            const PIPELINE_STAGES: Array<{
              id: Exclude<PlayerMonitoringStatus, "NONE">;
              label: string;
            }> = [
              { id: "WATCHLIST", label: "Watchlist" },
              { id: "LONGLIST", label: "Longlist" },
              { id: "SHORTLIST", label: "Shortlist" },
              { id: "RECOMMENDED", label: "Recommended" },
              { id: "REJECTED", label: "Rejected" },
            ];
            const getStage = (k: ScoutCareerSave["knowledge"][string]): Exclude<PlayerMonitoringStatus, "NONE"> => {
              if (k.monitoringStatus && k.monitoringStatus !== "NONE") return k.monitoringStatus;
              return "WATCHLIST";
            };
            const filteredWatchlist = watchedEntries.filter(({ knowledge }) => {
              if (watchlistPipelineFilter !== "ALL" && getStage(knowledge) !== watchlistPipelineFilter) {
                return false;
              }
              if (watchlistGroupFilter !== "ALL") {
                const g = knowledge.watchGroup || "Uncategorized";
                if (g !== watchlistGroupFilter) return false;
              }
              if (watchlistPriorityFilter !== "ALL") {
                const pr = knowledge.watchPriority || "MEDIUM";
                if (pr !== watchlistPriorityFilter) return false;
              }
              return true;
            });

            return (
              <div className="space-y-4">
                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold">
                        Player Monitoring Pipeline & Watchlist ({watchedEntries.length})
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        Move tracked players through Watchlist, Longlist, Shortlist, Recommended, or Rejected stages, organize custom groups, and follow breakthroughs, injuries, and contract shifts.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="text"
                        value={newGroupInput}
                        onChange={(e) => setNewGroupInput(e.target.value)}
                        placeholder="New custom group..."
                        className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none focus:border-[var(--accent-primary)] w-44"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newGroupInput.trim()) return;
                          playSound("click");
                          onUpdateSave(addCustomWatchlistGroup(save, newGroupInput));
                          setNewGroupInput("");
                        }}
                        className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 whitespace-nowrap"
                      >
                        + Add Group
                      </button>
                    </div>
                  </div>

                  {/* 5-Stage Pipeline Filter Strip */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-color)]">
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setWatchlistPipelineFilter("ALL");
                      }}
                      className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border whitespace-nowrap ${
                        watchlistPipelineFilter === "ALL"
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                          : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      All Pipeline ({watchedEntries.length})
                    </button>
                    {PIPELINE_STAGES.map((st) => {
                      const count = watchedEntries.filter((w) => getStage(w.knowledge) === st.id).length;
                      const active = watchlistPipelineFilter === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            playSound("click");
                            setWatchlistPipelineFilter(st.id);
                          }}
                          className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border whitespace-nowrap ${
                            active
                              ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                              : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {st.label} ({count})
                        </button>
                      );
                    })}
                  </div>

                  {/* Interactive Group Filter Bar + Priority Filter */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-color)]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {["ALL", ...groups].map((grp) => {
                        const active = watchlistGroupFilter === grp;
                        const count =
                          grp === "ALL"
                            ? watchedEntries.length
                            : watchedEntries.filter((w) => w.knowledge.watchGroup === grp).length;
                        return (
                          <button
                            key={grp}
                            type="button"
                            onClick={() => {
                              playSound("click");
                              setWatchlistGroupFilter(grp);
                            }}
                            className={`px-2.5 py-1 text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                              active
                                ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                                : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {grp === "ALL" ? "All Groups" : grp} ({count})
                          </button>
                        );
                      })}
                    </div>
                    <select
                      value={watchlistPriorityFilter}
                      onChange={(e) => setWatchlistPriorityFilter(e.target.value)}
                      className="px-2.5 py-1 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                    >
                      <option value="ALL">All Priorities</option>
                      <option value="HIGH">High Priority</option>
                      <option value="MEDIUM">Medium Priority</option>
                      <option value="LOW">Low Priority</option>
                    </select>
                  </div>
                </div>

                {filteredWatchlist.length === 0 ? (
                  <div className="p-8 text-center border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)]">
                    {watchedEntries.length === 0
                      ? "No players in your monitoring pipeline yet. Open any player dossier to add them to your Watchlist, Longlist, or Shortlist."
                      : "No monitored players match the selected pipeline stage, group, or priority filter."}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredWatchlist.map(({ player, knowledge }) => {
                      const latestEvent = knowledge.watchTimeline[0];
                      const priority = knowledge.watchPriority || "MEDIUM";
                      const group = knowledge.watchGroup || "";
                      const stage = getStage(knowledge);
                      return (
                        <div
                          key={player.id}
                          className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <ClubLogo clubName={player.club} year={save.currentDate.year} className="w-9 h-9 object-contain shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveDossierInitialTab("DOSSIER");
                                    setActiveDossierPlayerId(player.id);
                                  }}
                                  className="text-sm font-bold hover:text-[var(--accent-primary)] text-left"
                                >
                                  {player.name}
                                </button>
                                <span
                                  className={`text-[10px] font-mono font-bold uppercase ${
                                    stage === "RECOMMENDED" || stage === "SHORTLIST"
                                      ? "text-emerald-600 dark:text-emerald-400"
                                      : stage === "REJECTED"
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-[var(--accent-primary)]"
                                  }`}
                                >
                                  {stage}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold uppercase ${
                                    priority === "HIGH"
                                      ? "text-red-600 dark:text-red-400"
                                      : priority === "MEDIUM"
                                        ? "text-amber-600 dark:text-amber-400"
                                        : "text-[var(--text-secondary)]"
                                  }`}
                                >
                                  · {priority} PRIORITY
                                </span>
                                {player.injuryStatus.injured && (
                                  <span className="text-[10px] font-mono font-bold uppercase text-red-600 dark:text-red-400">
                                    · INJURED ({player.injuryStatus.weeksRemaining}w)
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[var(--text-secondary)]">
                                {player.position} · {player.age}y · {player.club} ({player.league}) ·{" "}
                                {player.contractYearsLeft}y deal · Stage {knowledge.knowledgeStage}/4 ·{" "}
                                {knowledge.developmentTrajectory.replace(/_/g, " ")}
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)] mt-0.5">
                                {player.seasonApps} apps ·{" "}
                                {player.position === "GK"
                                  ? `${player.seasonCleanSheets || 0} CS`
                                  : `${player.seasonGoals}G / ${player.seasonAssists}A`}{" "}
                                · Form {(player.form ?? player.avgMatchRating).toFixed(1)} · Est. €
                                {knowledge.estMarketValueMin}–{knowledge.estMarketValueMax}M
                              </div>
                              {latestEvent && (
                                <div className="text-xs mt-1 text-[var(--accent-primary)]">
                                  Latest ({formatScoutDate(latestEvent.date)}): {latestEvent.headline}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <select
                              value={stage}
                              onChange={(e) => {
                                playSound("click");
                                onUpdateSave(
                                  setPlayerMonitoringStatus(
                                    save,
                                    player.id,
                                    e.target.value as PlayerMonitoringStatus,
                                  ),
                                );
                              }}
                              className="px-2 py-1.5 text-[11px] font-semibold bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                              aria-label="Monitoring pipeline stage"
                            >
                              <option value="WATCHLIST">Stage: Watchlist</option>
                              <option value="LONGLIST">Stage: Longlist</option>
                              <option value="SHORTLIST">Stage: Shortlist</option>
                              <option value="RECOMMENDED">Stage: Recommended</option>
                              <option value="REJECTED">Stage: Rejected</option>
                              <option value="NONE">Remove from Pipeline</option>
                            </select>

                            <select
                              value={group}
                              onChange={(e) => {
                                playSound("click");
                                onUpdateSave(
                                  updateWatchlistSettings(save, player.id, {
                                    watchGroup: e.target.value || undefined,
                                  }),
                                );
                              }}
                              className="px-2 py-1.5 text-[11px] bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                              aria-label="Watchlist group"
                            >
                              <option value="">No Group</option>
                              {groups.map((g) => (
                                <option key={g} value={g}>
                                  {g}
                                </option>
                              ))}
                            </select>

                            <select
                              value={priority}
                              onChange={(e) => {
                                playSound("click");
                                onUpdateSave(
                                  updateWatchlistSettings(save, player.id, {
                                    watchPriority: e.target.value as "HIGH" | "MEDIUM" | "LOW",
                                  }),
                                );
                              }}
                              className="px-2 py-1.5 text-[11px] bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                              aria-label="Monitoring priority"
                            >
                              <option value="HIGH">High</option>
                              <option value="MEDIUM">Medium</option>
                              <option value="LOW">Low</option>
                            </select>

                            <div className="text-right font-mono tabular-nums text-xs px-1">
                              <div className="font-bold">
                                OVR {knowledge.estOvrMin}–{knowledge.estOvrMax} · POT{" "}
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  {knowledge.estPotMin}–{knowledge.estPotMax}
                                </span>
                              </div>
                              <div className="text-[10px] text-[var(--text-secondary)]">
                                {knowledge.nextFollowUpDate
                                  ? `Next check: ${formatScoutDate(knowledge.nextFollowUpDate)}`
                                  : `${knowledge.reports.length} reports`}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                playSound("click");
                                setActiveDossierInitialTab("WRITE_REPORT");
                                setActiveDossierPlayerId(player.id);
                              }}
                              className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 whitespace-nowrap"
                            >
                              Write Report
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveDossierInitialTab("DOSSIER");
                                setActiveDossierPlayerId(player.id);
                              }}
                              className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90"
                            >
                              Dossier
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* ==================== ASSIGNMENTS & RECRUITMENT ==================== */}
          {(section === "ASSIGNMENTS" || section === "RECRUITMENT") && (
            <ScoutRecruitmentAndAssignmentsPanel
              save={save}
              mode={section}
              onUpdateSave={onUpdateSave}
              onOpenDossier={(id) => setActiveDossierPlayerId(id)}
              onSearchProfile={handleJumpToDiscoverProfile}
            />
          )}

          {/* ==================== STAFF & RELATIONSHIPS ==================== */}
          {section === "STAFF" && (
            <ScoutStaffConversationsPanel
              save={save}
              onUpdateSave={onUpdateSave}
            />
          )}

          {/* ==================== FORMAL 9-STAGE RECOMMENDATIONS ==================== */}
          {section === "RECOMMENDATIONS" && (
            <ScoutRecommendationsPipelinePanel
              save={save}
              onUpdateSave={onUpdateSave}
              onOpenDossier={(id) => setActiveDossierPlayerId(id)}
            />
          )}

          {/* ==================== CAREER & EMPLOYMENT (REWORK + RECORD) ==================== */}
          {section === "CAREER" && (
            <div className="space-y-6">
              <ScoutCareerEmploymentPanel
                save={save}
                onUpdateSave={onUpdateSave}
                onInspectOffer={(offerId) => setActiveOfferId(offerId)}
              />
              <ScoutNetworkAndCareerPanel
                save={save}
                mode="CAREER"
                onUpdateSave={onUpdateSave}
                onOpenDossier={(id) => setActiveDossierPlayerId(id)}
                onSearchProfile={handleJumpToDiscoverProfile}
              />
            </div>
          )}

          {/* ==================== CLUBS & CONTACTS / STATISTICS ==================== */}
          {(section === "CLUBS_CONTACTS" || section === "STATISTICS") && (
            <ScoutNetworkAndCareerPanel
              save={save}
              mode={section}
              onUpdateSave={onUpdateSave}
              onOpenDossier={(id) => setActiveDossierPlayerId(id)}
              onSearchProfile={handleJumpToDiscoverProfile}
            />
          )}

          {/* ==================== GLOBAL WORLD DATABASE ==================== */}
          {section === "WORLD_DB" && (
            <GlobalWorldExplorerPanel
              mode="SCOUT"
              universeId={save.sharedUniverseId}
              seasonYear={save.currentDate.year}
              scoutKnowledge={save.knowledge}
              highlightedClubs={
                save.employment.clubName
                  ? [{ clubName: save.employment.clubName, tag: "YOUR CLUB" }]
                  : []
              }
              selectActionLabel="Open Dossier"
              onSelectPlayer={(p) => {
                const matched =
                  save.players[p.id] ||
                  Object.values(save.players).find(
                    (wp) => wp.name.toLowerCase() === p.name.toLowerCase()
                  );
                if (matched) {
                  setActiveDossierInitialTab("DOSSIER");
                  setActiveDossierPlayerId(matched.id);
                } else {
                  setSaveFeedback(`${p.name} (${p.clubName}) is outside your current scouting pool.`);
                  if (saveFeedbackTimerRef.current) clearTimeout(saveFeedbackTimerRef.current);
                  saveFeedbackTimerRef.current = setTimeout(() => setSaveFeedback(null), 3000);
                }
              }}
            />
          )}

          {/* ==================== SCOUTING DEPARTMENT ==================== */}
          {section === "DEPARTMENT" && (
            <ScoutDepartmentPanel
              save={save}
              onUpdateSave={onUpdateSave}
              onOpenDossier={(id) => setActiveDossierPlayerId(id)}
            />
          )}

          {/* ==================== INBOX ==================== */}
          {section === "INBOX" && (
            <div className="space-y-4">
              <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold">
                    Recruitment Inbox ({unreadCount} Unread)
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Job opportunities, interview invitations, contract proposals, club assignments, watchlist alerts, and peer scout referrals.
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]"
                  >
                    Mark All Read
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {save.inbox.map((msg) => {
                  const liveOffer = msg.jobOffer
                    ? save.jobOffers.find((o) => o.id === msg.jobOffer?.id) || msg.jobOffer
                    : null;
                  return (
                    <div
                      key={msg.id}
                      onClick={() => !msg.read && handleMarkMessageRead(msg.id)}
                      className={`p-4 border bg-[var(--bg-secondary)] space-y-2 ${
                        !msg.read
                          ? "border-[var(--accent-primary)]"
                          : "border-[var(--border-color)]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[var(--accent-primary)]">
                            {msg.fromName}
                          </span>
                          <span className="text-[var(--text-secondary)]">
                            · {msg.fromRole}
                            {msg.clubName ? ` (${msg.clubName})` : ""}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                          {formatScoutDate(msg.date)} · {msg.category.replace(/_/g, " ")}
                        </span>
                      </div>

                      <div className="text-sm font-bold">{msg.subject}</div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {msg.body}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {msg.playerId && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveDossierPlayerId(msg.playerId!);
                            }}
                            className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]"
                          >
                            Open Player Dossier
                          </button>
                        )}
                        {msg.assignmentId && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectSection("ASSIGNMENTS");
                            }}
                            className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]"
                          >
                            Go to Assignment
                          </button>
                        )}
                        {liveOffer && liveOffer.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                playSound("click");
                                setActiveOfferId(liveOffer.id);
                              }}
                              className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
                            >
                              {liveOffer.requiresInterview && !liveOffer.interviewCompleted
                                ? "Inspect Offer & Attend Interview"
                                : `Inspect & Negotiate (€${liveOffer.monthlySalary.toLocaleString()}/mo)`}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                playSound("click");
                                onUpdateSave(respondToJobOffer(save, liveOffer.id, "DECLINE"));
                              }}
                              className="px-3 py-1.5 text-xs border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-red-400 cursor-pointer"
                            >
                              Decline
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== CALENDAR ==================== */}
          {section === "CALENDAR" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Upcoming Key Dates, Windows & Follow-Ups
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    Auto-pauses on urgent offers or deadlines
                  </span>
                </div>
                <div className="divide-y divide-[var(--border-color)]">
                  {[
                    ...save.calendarEvents,
                    ...activeAssignments.map((a) => ({
                      id: `dead_${a.id}`,
                      date: a.deadlineDate,
                      type: "ASSIGNMENT_DEADLINE" as const,
                      title: `Deadline: ${a.title}`,
                      detail: `${a.clubName} · ${a.targetPosition} (Max ${a.maxAge}y, €${a.budgetMax}M)`,
                    })),
                    ...watchedEntries
                      .filter((w) => w.knowledge.nextFollowUpDate)
                      .map((w) => ({
                        id: `fup_${w.player.id}`,
                        date: w.knowledge.nextFollowUpDate!,
                        type: "FOLLOW_UP" as const,
                        title: `Scheduled Observation: ${w.player.name}`,
                        detail: `${w.player.position} · ${w.player.club} · Stage ${w.knowledge.knowledgeStage}/4`,
                      })),
                  ]
                    .filter((e) => compareDates(e.date, save.currentDate) >= 0)
                    .sort((a, b) => compareDates(a.date, b.date))
                    .map((ev) => {
                      const daysAway = compareDates(ev.date, save.currentDate);
                      return (
                        <div key={ev.id} className="p-3.5 flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                              {ev.type.replace(/_/g, " ")}
                            </div>
                            <div className="text-xs font-bold mt-0.5 truncate">{ev.title}</div>
                            <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                              {ev.detail}
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="font-mono text-xs text-[var(--text-secondary)]">
                              {formatScoutDate(ev.date)}
                            </span>
                            {daysAway > 0 && (
                              <button
                                type="button"
                                onClick={() => handleAdvanceToDate(ev.date)}
                                className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border border-[var(--border-color)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] whitespace-nowrap"
                              >
                                Advance ({daysAway}d)
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className="lg:col-span-5 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                <div className="px-4 py-3 border-b border-[var(--border-color)] text-xs font-bold uppercase tracking-wider">
                  Scheduled Fixtures ({upcomingFixtures.length})
                </div>
                <div className="divide-y divide-[var(--border-color)] max-h-[520px] overflow-y-auto">
                  {upcomingFixtures.slice(0, 15).map((f) => {
                    const daysAway = compareDates(f.date, save.currentDate);
                    return (
                      <div key={f.id} className="p-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono text-[var(--text-secondary)]">
                            {formatScoutDate(f.date)} · {f.competition}
                          </div>
                          <div className="text-xs font-semibold truncate">
                            {f.homeClub} vs {f.awayClub}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {daysAway > 0 && (
                            <button
                              type="button"
                              onClick={() => handleAdvanceToDate(f.date)}
                              className="px-2 py-1 text-[10px] font-mono border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                              title="Advance to matchday"
                            >
                              +{daysAway}d
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setActiveFixture(f)}
                            className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border border-[var(--border-color)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] shrink-0"
                          >
                            Scout
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
            </div>
          </main>
        </div>
      </div>

      {/* Modals */}
      {activeFixture && (
        <ScoutMatchAttendanceModal
          save={save}
          fixture={activeFixture}
          onClose={() => setActiveFixture(null)}
          onCompleteMatch={(nextSave) => {
            onUpdateSave(nextSave);
            const refreshed = nextSave.fixtures.find((f) => f.id === activeFixture.id);
            if (refreshed) setActiveFixture(refreshed);
          }}
          onOpenDossier={(pid, initialTab) => {
            setActiveFixture(null);
            setActiveDossierInitialTab(initialTab || "DOSSIER");
            setActiveDossierPlayerId(pid);
          }}
        />
      )}

      {activeDossierPlayerId && (
        <ScoutPlayerDossierModal
          key={`${activeDossierPlayerId}-${activeDossierInitialTab}`}
          save={save}
          playerId={activeDossierPlayerId}
          initialTab={activeDossierInitialTab}
          onClose={() => {
            setActiveDossierPlayerId(null);
            setActiveDossierInitialTab("DOSSIER");
          }}
          onUpdateSave={onUpdateSave}
        />
      )}

      {inspectedTableClub && save.clubProfiles[inspectedTableClub] && (() => {
        const club = save.clubProfiles[inspectedTableClub];
        const table = save.leagueStandings?.[club.league] || [];
        const entry = table.find((e) => e.clubName === club.clubName);
        return (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-6">
            <div className="w-full max-w-5xl max-h-[90vh] flex flex-col border border-[var(--border-color)] bg-[var(--bg-primary)] overflow-hidden">
              <div className="px-5 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-3 shrink-0">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                  Club Tactical Blueprint & Player Profile Requirements
                </span>
                <button
                  type="button"
                  onClick={() => setInspectedTableClub(null)}
                  className="p-1.5 border border-[var(--border-color)] hover:border-[var(--accent-primary)]"
                  aria-label="Close club tactical blueprint"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <ClubTacticsBlueprintCard
                  club={club}
                  standingEntry={entry}
                  leagueSize={table.length || undefined}
                  isEmployer={save.employment.clubName === club.clubName}
                  clubSquadPlayers={Object.values(save.players).filter((p) => p.club === club.clubName)}
                  onInspectPlayer={(pid) => {
                    setInspectedTableClub(null);
                    setActiveDossierPlayerId(pid);
                  }}
                  onSearchProfile={(pos, maxAge) => {
                    setInspectedTableClub(null);
                    handleJumpToDiscoverProfile(pos, maxAge, club.clubName);
                  }}
                />
              </div>
            </div>
          </div>
        );
      })()}

      {/* In-Hub Scout Career Options Modal */}
      {showOptionsModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                  Scout Career Options
                </div>
                <h3 className="text-base font-bold">Preferences & Tutorials</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOptionsModal(false)}
                className="p-1.5 border border-[var(--border-color)] hover:border-[var(--accent-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Preferred Scouting Regions ({save.profile.preferredRegions.length}/3)
              </div>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Fixtures in preferred regions have lower travel expenses and faster confidence gains.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {ALL_REGIONS.map((r) => {
                  const active = save.profile.preferredRegions.includes(r);
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleTogglePreferredRegion(r)}
                      className={`px-3 py-2 text-xs font-semibold border text-left ${
                        active
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]"
                          : "border-[var(--border-color)] bg-[var(--bg-secondary)]"
                      }`}
                    >
                      {REGION_META[r].short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-color)] space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Walkthrough & Progression Guides
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowOptionsModal(false);
                    openTour("scout_career");
                  }}
                  className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                >
                  Replay Full Scout Career Tour
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSave(dismissScoutOnboarding(save, false));
                    setSection("OVERVIEW");
                    setShowOptionsModal(false);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)]"
                >
                  Show First-Day Roadmap
                </button>
                <button
                  type="button"
                  onClick={() => {
                    [
                      "scout_tab_matches",
                      "scout_tab_discover",
                      "scout_tab_dossiers",
                      "scout_tab_assignments",
                      "scout_tab_recruitment",
                      "scout_tab_department",
                    ].forEach((id) => resetTour(id as any));
                    setShowOptionsModal(false);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)]"
                >
                  Reset Contextual Tab Guides
                </button>
                {narrationState.supported && (
                  <button
                    type="button"
                    onClick={() =>
                      updateNarrationPrefs({ enabled: !narrationPrefs.enabled })
                    }
                    className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                      narrationPrefs.enabled
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]"
                        : "border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
                    }`}
                  >
                    Voice Narration: {narrationPrefs.enabled ? "On" : "Muted"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const next = !soundOn;
                    setSoundOn(next);
                    setSoundEnabled(next);
                    if (next) playSound("click");
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                    soundOn
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]"
                      : "border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
                  }`}
                >
                  Sound Effects: {soundOn ? "On" : "Muted"}
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-color)] space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Save Slots & Career Archives
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleTriggerManualSave(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  {saveFeedback || "Save Progress"}
                </button>
                {onSaveNewSlot && (
                  <button
                    type="button"
                    onClick={() => void handleTriggerManualSave(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save As New Slot
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setShowOptionsModal(false);
                    onUpdateSave(save);
                    (onOpenLoadScreen || onExitToMenu)();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  Open Saves Manager
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    try {
                      const json = JSON.stringify(save);
                      const blob = new Blob([json], { type: "application/json" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      const safeName = (save.profile.name || "scout")
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "_");
                      a.href = url;
                      a.download = `football_legacy_scout_${safeName}_${save.seasonLabel.replace(/[^a-z0-9]+/gi, "-")}.json`;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                      setSaveFeedback("Exported");
                      if (saveFeedbackTimerRef.current) clearTimeout(saveFeedbackTimerRef.current);
                      saveFeedbackTimerRef.current = setTimeout(() => setSaveFeedback(null), 2200);
                    } catch {
                      setSaveFeedback("Export Failed");
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  Export Backup JSON
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  setShowOptionsModal(false);
                  onUpdateSave(save);
                  onExitToMenu();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Scout Career Menu
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  setShowOptionsModal(false);
                  onUpdateSave(save);
                  (onExitToMainMenu || onExitToMenu)();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Theme Switcher Modal */}
      <ThemeSwitcherModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
      />

      {/* Spotlight Tutorials */}
      <SpotlightTourOverlay
        tourId="scout_career"
        tourTitle="Scout Career Walkthrough"
        steps={mainTourSteps}
        intro={TOUR_INTROS.scout_career}
      />

      {activeTabTour && (
        <SpotlightTourOverlay
          tourId={activeTabTour.id}
          tourTitle={activeTabTour.title}
          steps={activeTabTour.steps}
        />
      )}

      {showHowToPlayModal && (
        <ModeHowToPlayModal
          mode="SCOUT"
          onClose={() => setShowHowToPlayModal(false)}
          onStartSpotlightTour={() => openTour("scout_career")}
          onJumpToSection={(sec) => {
            if (sec === "MATCHES") setMatchesSubTab("CALENDAR");
            handleSelectSection(sec as ScoutHubSection);
          }}
        />
      )}

      {/* Club Onboarding & First Day Leadership Welcome Meeting */}
      {save.clubOnboarding && !save.clubOnboarding.completed && (
        <ScoutClubOnboardingModal
          save={save}
          onAskStaffQuestion={(staffId, topic) => {
            const res = askOnboardingStaffQuestion(save, staffId, topic);
            onUpdateSave(res.updatedSave);
          }}
          onComplete={() => {
            onUpdateSave({
              ...save,
              clubOnboarding: { ...save.clubOnboarding!, completed: true },
            });
          }}
          onJumpToAssignment={() => {
            onUpdateSave({
              ...save,
              clubOnboarding: { ...save.clubOnboarding!, completed: true },
            });
            handleSelectSection("ASSIGNMENTS");
          }}
          onJumpToStaff={() => {
            onUpdateSave({
              ...save,
              clubOnboarding: { ...save.clubOnboarding!, completed: true },
            });
            handleSelectSection("STAFF");
          }}
        />
      )}

      {/* Automatic Day-30 First-Month Scout Performance Review Modal */}
      {(() => {
        const pendingReview = save.pendingPerformanceReviewId
          ? (save.performanceReviews || []).find((r) => r.id === save.pendingPerformanceReviewId)
          : undefined;
        if (!pendingReview) return null;
        return (
          <ScoutFirstMonthReviewModal
            save={save}
            review={pendingReview}
            onAcknowledge={(reviewId) => {
              onUpdateSave(acknowledgeScoutPerformanceReview(save, reviewId));
            }}
          />
        );
      })()}

      {/* Job Offer Brief, Q&A, Interview & Term Negotiation Modal */}
      {activeOfferId && (
        <ScoutJobInterviewModal
          save={save}
          offerId={activeOfferId}
          onUpdateSave={onUpdateSave}
          onClose={() => setActiveOfferId(null)}
          onJoinedClub={() => {
            setActiveOfferId(null);
            handleSelectSection("OVERVIEW");
          }}
        />
      )}

      {seasonReviewData && (
        <ScoutSeasonReviewModal
          save={save}
          record={seasonReviewData.record}
          previousSeasonLabel={seasonReviewData.previousSeasonLabel}
          onClose={() => {
            playSound("click");
            setSeasonReviewData(null);
          }}
        />
      )}

      <SimulationLoadingOverlay
        visible={Boolean(simOverlay)}
        mode="scout"
        accent="emerald"
        title={simOverlay?.title || "Simulating…"}
        subtitle={simOverlay?.subtitle}
        steps={simOverlay?.steps || []}
      />
    </div>
  );
};
