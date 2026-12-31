import { getCurrency } from "../utils/currency";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  Volume2,
  Square,
  BookOpen,
  Menu,
} from "lucide-react";

import { OvrAttributesGuide } from "./OvrAttributesGuide";
import { InflationGuide } from "./InflationGuide";
import {
  isNarrationSupported,
  extractReadableSegmentsFromElement,
  speakNarrationSegments,
  stopNarration,
  subscribeNarrationState,
  getNarrationState,
  primeNarrationOnGesture,
} from "../utils/tutorialNarration";
import { playSound } from "../utils/audio";

interface Props {
  onBack: () => void;
}

type GuideTab =
  | "overalls"
  | "gamemodes"
  | "archetypes"
  | "aging"
  | "training"
  | "form_medical"
  | "stages"
  | "playbooks"
  | "contracts_transfers"
  | "agent_mode"
  | "decisions_cups"
  | "inbox"
  | "lifestyle"
  | "inflation"
  | "themes"
  | "credits";

type ChapterGroup = "Foundations" | "On the Pitch" | "World & Business" | "Life & Archive";

interface GuideChapter {
  id: GuideTab;
  num: string;
  label: string;
  group: ChapterGroup;
  kicker: string;
  title: string;
  subtitle: string;
  takeaways: string[];
  keywords: string;
}

const CHAPTERS: GuideChapter[] = [
  {
    id: "overalls",
    num: "01",
    label: "Overalls & Attributes",
    group: "Foundations",
    kicker: "Engine Physics",
    title: "Overalls & Attribute Mechanics",
    subtitle: "How position-weighted formulas, ceilings, and diminishing returns shape every player rating.",
    takeaways: [
      "OVR is a position-weighted tactical formula, never a flat average of stats.",
      "Finishing and Positioning drive Strikers; Vision and Passing govern Midfielders.",
      "Diminishing returns engage at 88+ ratings to preserve realistic balance.",
      "Potential tiers (Generational, GOAT) define peak career growth horizons.",
    ],
    keywords: "ovr rating attributes simulator position formula ceiling potential",
  },
  {
    id: "gamemodes",
    num: "02",
    label: "Seven Game Modes",
    group: "Foundations",
    kicker: "Ways to Play",
    title: "Seven Complete Game Modes",
    subtitle: "From player careers and agency empires to global scouting, time travel, drafts, and trivia.",
    takeaways: [
      "Career Journey spans a full RPG career with inbox drama, training, and legacy milestones.",
      "Agent & Scout Careers put you in boardrooms and academy pipelines across six continents.",
      "Time Traveler hosts 93 curated paradox timelines across 1950–2026 era rules.",
      "Legend Draft, What-If Sandbox, and Quiz Arena offer quick replayable challenges.",
    ],
    keywords: "modes career agent scout time traveler draft sandbox quiz trivia museum",
  },
  {
    id: "archetypes",
    num: "03",
    label: "Archetypes & Builds",
    group: "Foundations",
    kicker: "Biometrics",
    title: "Archetypes & Physical Builds",
    subtitle: "How height, weight, body frame, and starting role dictate strengths across the pitch.",
    takeaways: [
      "Taller frames boost heading and strength while trading away tight acceleration.",
      "Lean builds add +5 Agility; Stocky builds add +8 Physicality and injury resistance.",
      "Six signature archetypes establish distinct ceilings and starting identities.",
      "Matching your physical frame to your role maximizes match-engine efficiency.",
    ],
    keywords: "poacher target man playmaker maestro box to box anchor destroyer winger lean stocky",
  },
  {
    id: "aging",
    num: "04",
    label: "Aging & Longevity",
    group: "Foundations",
    kicker: "Career Cycles",
    title: "Aging Curves & Longevity",
    subtitle: "Smooth decline trajectories, position-specific primes, and Vintage late-career seasons.",
    takeaways: [
      "Physical decline unfolds smoothly after 30 rather than dropping off a cliff.",
      "Mental skills (Vision, Composure, Set Pieces) can keep climbing into your late 30s.",
      "High Consistency and Longevity unlock zero-decline Vintage seasons.",
      "Goalkeepers, center-backs, and deep playmakers sustain elite primes longest.",
    ],
    keywords: "age decline vintage prime longevity veteran consistency goalkeeper",
  },
  {
    id: "training",
    num: "05",
    label: "Training & Evolution",
    group: "On the Pitch",
    kicker: "Development",
    title: "Training & Skill Evolution",
    subtitle: "Weekly preparation drills, Weak-Foot ambidexterity, trait transformation, and position retraining.",
    takeaways: [
      "Preparation Points (PP) and Action Points (AP) refresh before each major match block.",
      "Train your weaker foot from 1★ to 5★ for up to a +25% finishing multiplier.",
      "Signature traits evolve organically as explosive wingers mature into playmakers.",
      "Position Retraining converts compatibility and familiarity into a new primary role.",
    ],
    keywords: "training pp ap weak foot drills trait trivela dead ball retraining familiarity",
  },
  {
    id: "form_medical",
    num: "06",
    label: "Form & Medical Rehab",
    group: "On the Pitch",
    kicker: "Form & Health",
    title: "Form Cycles & Medical Rehab",
    subtitle: "Temporary scoring streaks, anatomical injuries, scar-tissue recurrence, and recovery protocols.",
    takeaways: [
      "Form cycles create hot Purple Patches and brief slumps without altering base stats.",
      "High Consistency and Composure naturally dampen cold-streak frequency.",
      "Injuries track real anatomical regions with accurate missed-fixture timelines.",
      "Repeated tears raise recurrence risk; private physiotherapists cut recovery time.",
    ],
    keywords: "form streak purple patch slump injury rehab medical acl hamstring physio",
  },
  {
    id: "stages",
    num: "07",
    label: "The 5 Season Stages",
    group: "On the Pitch",
    kicker: "Campaign Calendar",
    title: "The Five Season Stages",
    subtitle: "Navigate every campaign from August pre-season momentum through June trophy lifts.",
    takeaways: [
      "Stage 1 (Aug–Oct): Cement Starting XI status and build early chemistry.",
      "Stage 2 (Nov–Dec): Manage fixture congestion and midweek continental ties.",
      "Stage 3 (Jan–Feb): Winter Transfer Window and Ballon d'Or gala ceremony.",
      "Stage 4–5 (Mar–Jun): Title crunch, knockouts, finals, and international tournaments.",
    ],
    keywords: "stages calendar august winter transfer window spring knockouts finale",
  },
  {
    id: "playbooks",
    num: "08",
    label: "Playbooks & Synergies",
    group: "On the Pitch",
    kicker: "Tactical Strategy",
    title: "Playbooks & Tactical Synergies",
    subtitle: "How system philosophies, compatriot links, and role deployment multiply on-pitch output.",
    takeaways: [
      "National Links deliver a +15% match rating boost alongside 3+ compatriots.",
      "Natural Position Fit unlocks a +15% performance multiplier in your primary role.",
      "Diminishing returns redistribute excess growth into secondary weaknesses.",
      "Era modifiers reward veteran durability and tournament clutch output.",
    ],
    keywords: "playbook synergy chemistry position fit national link era bonus",
  },
  {
    id: "contracts_transfers",
    num: "09",
    label: "Contracts & Transfer Radar",
    group: "World & Business",
    kicker: "Transfer Market",
    title: "Contracts & Transfer Radar",
    subtitle: "Boardroom deal structures, release clauses, continental motives, and tactical agent actions.",
    takeaways: [
      "Contracts cover base wages, squad status, bonuses, clean sheets, and buyouts.",
      "Transfer Radar displays region-aware club motives across every historical era.",
      "Discreet inquiries build interest cleanly; press leaks trade trust for leverage.",
      "Bidding wars pit multiple suitors against one another to raise wage ceilings.",
    ],
    keywords: "contract wage salary bonus release clause radar bidding war leak loyalty",
  },
  {
    id: "agent_mode",
    num: "10",
    label: "Agent Career Mode",
    group: "World & Business",
    kicker: "The Boardroom",
    title: "Agent Career Mode",
    subtitle: "Build a global talent agency, broker Deadline Day deals, pass FIFA licensing, and defend your roster.",
    takeaways: [
      "Allocate weekly Action Points across client meetings, club directors, and media hype.",
      "Deadline Day runs a live countdown where panic bids inflate fees and commissions.",
      "Bosman pre-contracts, development loans, and mentorship studios maximize client value.",
      "Advance across four licensing tiers from Local Boutique to FIFA Global Super-Agency.",
    ],
    keywords: "agent mode ffar fifa license deadline day fabrizio poaching endorsements bosman hq",
  },
  {
    id: "decisions_cups",
    num: "11",
    label: "Decisions & Cup Formats",
    group: "World & Business",
    kicker: "Knockout Glory",
    title: "Decisions & Cup Tournaments",
    subtitle: "Interactive moral ripple choices paired with era-accurate domestic, continental, and global brackets.",
    takeaways: [
      "Decisions ripple across Manager Trust, Fan Morale, Teammate Chemistry, and Legacy.",
      "Domestic cups and supercups adapt accurately by country and historical era.",
      "Continental brackets span Champions League, Libertadores, AFC, and CONCACAF.",
      "World Cup, Euros, Copa América, AFCON, and Asian Cup anchor international legacy.",
    ],
    keywords: "decisions ripple morale trust fa cup copa del rey champions league world cup brackets",
  },
  {
    id: "inbox",
    num: "12",
    label: "Mailbox & Story Events",
    group: "World & Business",
    kicker: "Narrative Correspondence",
    title: "Mailbox & Story Events",
    subtitle: "Official transfer bids, rival hijack drama, romantic homecomings, and press conference letters.",
    takeaways: [
      "Boardroom offers arrive in the inbox with clear wage, length, and clause terms.",
      "Crossing arch-rival divides trades higher pay for intense supporter hostility.",
      "Homecoming returns to former trophy clubs grant instant +25% fan chemistry.",
      "Every reply shifts trust, morale, and future transfer interest.",
    ],
    keywords: "mail inbox letters offer rival homecoming transfer decision",
  },
  {
    id: "lifestyle",
    num: "13",
    label: "Lifestyle & Staff",
    group: "Life & Archive",
    kicker: "Off-Pitch World",
    title: "Lifestyle Mode & Support Staff",
    subtitle: "Balance summer retreats, assets, business dividends, support specialists, and family dynasties.",
    takeaways: [
      "Upgrade homes, vehicles, and luxury collectibles with era-accurate pricing.",
      "Invest in academies, hotels, and ventures to offset weekly luxury upkeep costs.",
      "Physiotherapists, nutritionists, and trainers boost recovery and longevity.",
      "Relationships can produce 2nd-generation heirs who inherit your DNA.",
    ],
    keywords: "lifestyle vacation retreats homes cars business staff physio nightlife dynasty wedding",
  },
  {
    id: "inflation",
    num: "14",
    label: "Era Economics & Inflation",
    group: "Life & Archive",
    kicker: "Historical Economics",
    title: "Era Economics & Inflation",
    subtitle: "How dynamic fee and wage multipliers calibrate realistic markets from 1950 to 2026+.",
    takeaways: [
      "Dynamic feeMod and wageMod curves scale realistically across eight decades.",
      "A £1M transfer in 1979 was a world record; today it reflects lower-tier business.",
      "Asset prices, maintenance costs, and staff retainers adjust automatically by era.",
      "Time marquee renewals and business investments to compound dynastic wealth.",
    ],
    keywords: "inflation economy wages fees 1950 2026 multiplier currency wealth",
  },
  {
    id: "themes",
    num: "15",
    label: "Visual Themes (26)",
    group: "Life & Archive",
    kicker: "Interface Craft",
    title: "Visual Themes & Ambience",
    subtitle: "Twenty-six switchable light and dark palettes tuned for crisp long-session readability.",
    takeaways: [
      "Switch themes instantly from the top menu bar or Settings without losing progress.",
      "Archival light editions include Vintage Paper, Press Gazette, Sepia Ledger, and Alabaster.",
      "Dark editions span Midnight Scholar, Floodlight Navy, Golden Boot, and Carbon OLED.",
      "Every palette keeps WCAG-conscious contrast across tables, brackets, and manuals.",
    ],
    keywords: "themes palette vintage paper midnight scholar carbon oled floodlight dark light 26",
  },
  {
    id: "credits",
    num: "16",
    label: "Credits & Sources",
    group: "Life & Archive",
    kicker: "Attribution",
    title: "Credits & Data Sources",
    subtitle: "Creators, quality assurance, and the historical football references behind the archive.",
    takeaways: [
      "Architected and designed by Amine Mahdi; lead testing and QA by Kamel Mahdi.",
      "Award and competition models inspired by UEFA, FIFA, France Football, and RSSSF.",
      "Statistical and valuation curves informed by Opta, Sofascore, and Transfermarkt.",
      "Club crests and national flags powered by FotMob CDN and FlagCDN.",
    ],
    keywords: "credits amine kamel mahdi uefa fifa rsssf opta sofascore fotmob flagcdn",
  },
];

const CHAPTER_GROUPS: ChapterGroup[] = [
  "Foundations",
  "On the Pitch",
  "World & Business",
  "Life & Archive",
];

const ARCHETYPES = [
  {
    name: "Poacher",
    pos: "ST / CF",
    desc: "Lethal inside the 18-yard box with instinctive positioning, sharp bursts, and clinical first-touch finishing.",
    stats: { Finishing: 88, Acceleration: 85, Positioning: 90, Heading: 78, Strength: 72 },
    idealBuild: "175–182 cm · 70–76 kg (Lean / Average)",
  },
  {
    name: "Target Man",
    pos: "ST",
    desc: "Dominant aerial focal point who shields possession, wins long balls, and brings runners into dangerous pockets.",
    stats: { Strength: 92, Heading: 90, Jumping: 88, "Hold-Up Play": 86, Pace: 68 },
    idealBuild: "188–198 cm · 85–95 kg (Stocky)",
  },
  {
    name: "Playmaker / Maestro",
    pos: "CAM / CM",
    desc: "Tempo-setting creator specializing in line-breaking passes, long switches, and dead-ball precision.",
    stats: { Vision: 92, Passing: 90, Dribbling: 86, "Free Kicks": 88, Stamina: 80 },
    idealBuild: "172–182 cm · 68–74 kg (Lean / Average)",
  },
  {
    name: "Box-to-Box Engine",
    pos: "CM",
    desc: "Relentless two-way midfielder covering both penalty areas, breaking counters, and arriving late on the cutback.",
    stats: { Stamina: 95, Tackling: 82, Passing: 84, "Long Shots": 80, Aggression: 88 },
    idealBuild: "178–185 cm · 74–82 kg (Average)",
  },
  {
    name: "Anchor / Destroyer",
    pos: "CDM",
    desc: "Defensive screen protecting the back line through crisp interceptions, recovery tackles, and aerial command.",
    stats: { Interceptions: 90, Tackling: 88, Strength: 86, "Work Rate": 92, Pace: 74 },
    idealBuild: "182–192 cm · 80–88 kg (Average / Stocky)",
  },
  {
    name: "Inverted Winger",
    pos: "LW / RW",
    desc: "Explosive wide forward who isolates fullbacks, drives inside onto their favored foot, and bends shots far post.",
    stats: { Pace: 94, Agility: 92, Dribbling: 90, Curve: 86, Finishing: 82 },
    idealBuild: "170–178 cm · 65–72 kg (Lean)",
  },
];

const SEASON_STAGES = [
  {
    stage: "01",
    time: "Aug – Oct",
    name: "Early Campaign",
    focus: "Starting XI & Chemistry",
    desc: "Pre-season conditioning pays off. Cement your starting place, earn manager trust, and establish early match rhythm.",
    tip: "Invest early training blocks to push OVR before peak fixture density arrives.",
  },
  {
    stage: "02",
    time: "Nov – Dec",
    name: "Autumn Grind",
    focus: "Fatigue & Continental Ties",
    desc: "Midweek European and cup fixtures compress recovery windows, testing stamina reserves and injury resilience.",
    tip: "Rotate load carefully during congested weeks to prevent hamstring strains.",
  },
  {
    stage: "03",
    time: "Jan – Feb",
    name: "Winter Crunch",
    focus: "Transfers & Ballon d'Or",
    desc: "The winter transfer window opens alongside major individual award galas and contract leverage deadlines.",
    tip: "Strong autumn form invites approaches from elite continental contenders.",
  },
  {
    stage: "04",
    time: "Mar – Apr",
    name: "Spring Knockouts",
    focus: "Clutch Form & Rivalries",
    desc: "Title races sharpen and two-legged knockout ties carry doubled reputation stakes and intense press scrutiny.",
    tip: "Delivering in derbies and knockouts accelerates big-match trait progression.",
  },
  {
    stage: "05",
    time: "May – Jun",
    name: "Season Finale",
    focus: "Finals & Legacy Score",
    desc: "Domestic finals, World Cup and continental tournaments, trophy lifts, and end-of-season award ballots conclude the year.",
    tip: "Pairing a continental club crown with an international run anchors Ballon d'Or contention.",
  },
];

const GAME_MODES_LIST = [
  {
    num: "01",
    title: "Career Journey",
    kind: "Player RPG",
    desc: "Start as an academy prospect or rising prodigy. Customize your matchday portrait, train 35 tracked attributes, handle boardroom emails and interviews, and pursue GOAT immortality.",
    highlights: ["Inbox drama & contract choices", "Ballon d'Or & World Cup arcs"],
  },
  {
    num: "02",
    title: "Agent Career",
    kind: "Agency Sim",
    desc: "Run a global representation firm. Sign rising stars, manage trust ladders and media leaks, broker live Deadline Day transfers, and clear four FIFA FFAR licensing tiers.",
    highlights: ["Live Deadline Day war room", "Poaching warfare & endorsements"],
  },
  {
    num: "03",
    title: "Scout Career",
    kind: "Recruitment",
    desc: "Build regional academy hubs across six continents, evaluate 720+ raw teenage prospects through the live observation lens, and lead club recruitment departments.",
    highlights: ["Tactical pitch observation", "Regional academy network"],
  },
  {
    num: "04",
    title: "Time Traveler",
    kind: "1950–2026",
    desc: "Drop any of 723 legends and modern icons into any historical club with era-accurate points, cups, and supercups, or launch 93 curated sliding-doors paradox timelines.",
    highlights: ["93 curated paradox scenarios", "Era-authentic rules & formats"],
  },
  {
    num: "05",
    title: "Legend Draft",
    kind: "Builder",
    desc: "Draft signature attributes, traits, and historical peaks pick by pick across eras to forge a custom prodigy before launching straight into a simulated career.",
    highlights: ["Chemistry & synergy bonuses", "Historical card collection"],
  },
  {
    num: "06",
    title: "What-If Sandbox",
    kind: "Alternate History",
    desc: "Customize starting ages, destination clubs, and historical forks to compare alternate timelines directly against real football history.",
    highlights: ["Custom scenario controls", "Side-by-side real comparison"],
  },
  {
    num: "07",
    title: "Quiz Arena",
    kind: "Trivia",
    desc: "Test your football recall across Gauntlet, Millionaire, and era-specific challenges backed by a persistent 450-question memory engine and Detective Dossier clues.",
    highlights: ["450-question memory tracking", "Streak IQ bonus multipliers"],
  },
];

const INBOX_OUTCOMES: Record<"accept" | "reject" | "leverage", { title: string; detail: string }> = {
  accept: {
    title: "Transfer Request Submitted",
    detail: "Your agent notifies the board of your wish to leave. Manager Trust drops by 12, while Real Madrid advance formal contract paperwork before the window closes.",
  },
  reject: {
    title: "Loyalty Reaffirmed",
    detail: "You publicly pledge your future to the club. Manager Trust rises by 12 and Fan Morale climbs by 15, unlocking captaincy consideration over the next stage.",
  },
  leverage: {
    title: "Renewal Leverage Activated",
    detail: "Your representative tables the rival bid during internal talks. Expect a counter-offer boosting weekly wages by roughly 15–22% without forfeiting club status.",
  },
};

function SectionHeading({
  index,
  title,
  description,
}: {
  index?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-5">
      <div className="flex items-baseline gap-2.5">
        {index && (
          <span className="font-mono text-xs font-semibold tabular-nums text-[var(--theme-accent)]">
            {index}
          </span>
        )}
        <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {title}
        </h3>
      </div>
      {description && (
        <p className="mt-1.5 text-sm sm:text-[15px] leading-relaxed text-[var(--text-muted)] max-w-[68ch]">
          {description}
        </p>
      )}
    </div>
  );
}

export default function GuideScreen({ onBack }: Props) {
  const [activeTab, setActiveTab] = useState<GuideTab>("overalls");
  const [showCover, setShowCover] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [sampleReply, setSampleReply] = useState<"accept" | "reject" | "leverage" | null>(null);
  const [narrationState, setNarrationState] = useState(() => getNarrationState());

  const contentRef = useRef<HTMLDivElement>(null);
  const prevGuideTabRef = useRef(activeTab);
  const narrationSupported = isNarrationSupported();

  useEffect(() => {
    const unsub = subscribeNarrationState(setNarrationState);
    return () => {
      unsub();
      stopNarration();
    };
  }, []);

  useEffect(() => {
    stopNarration();
    if (prevGuideTabRef.current !== activeTab) {
      prevGuideTabRef.current = activeTab;
      playSound("paper");
    }
    setScrollProgress(0);
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  const currentIndex = CHAPTERS.findIndex((c) => c.id === activeTab);
  const currentChapter = CHAPTERS[currentIndex] || CHAPTERS[0];
  const prevTab = currentIndex > 0 ? CHAPTERS[currentIndex - 1] : null;
  const nextTab = currentIndex < CHAPTERS.length - 1 ? CHAPTERS[currentIndex + 1] : null;

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CHAPTERS;
    return CHAPTERS.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.kicker.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.keywords.includes(q) ||
        c.num.includes(q)
    );
  }, [searchQuery]);

  // Keyboard shortcuts: Esc closes cover or exits guide; arrows switch chapters when not typing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      if (e.key === "Escape") {
        if (mobileMenuOpen) setMobileMenuOpen(false);
        else if (showCover) setShowCover(false);
        else {
          stopNarration();
          onBack();
        }
        return;
      }
      if (isTyping || showCover) return;
      if (e.key === "ArrowLeft" && prevTab) setActiveTab(prevTab.id);
      if (e.key === "ArrowRight" && nextTab) setActiveTab(nextTab.id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen, showCover, prevTab, nextTab, onBack]);

  const handleClose = () => {
    stopNarration();
    onBack();
  };

  const handleTabChange = (tabId: GuideTab) => {
    setActiveTab(tabId);
    setShowCover(false);
    setMobileMenuOpen(false);
  };

  const isNarrating =
    narrationState.status === "speaking" || narrationState.status === "paused";

  const handleToggleNarrateChapter = () => {
    primeNarrationOnGesture();
    playSound("click");
    if (isNarrating) {
      stopNarration();
      return;
    }
    const segments = extractReadableSegmentsFromElement(contentRef.current);
    if (segments.length > 0) {
      speakNarrationSegments(segments, { force: true });
    }
  };

  const handleContentScroll = () => {
    const el = contentRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 8) {
      setScrollProgress(0);
      return;
    }
    setScrollProgress(Math.min(1, Math.max(0, el.scrollTop / maxScroll)));
  };

  const renderTocList = () => (
    <div className="flex flex-col h-full">
      {/* Instant chapter search */}
      <div className="p-4 border-b border-[var(--border-color)]">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chapters or topics"
            aria-label="Search guide chapters"
            className="w-full h-10 pl-9 pr-8 rounded-md bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--theme-accent)] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Quiet chapter progress */}
        <div className="mt-3 flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
          <span>{searchQuery ? `${filteredChapters.length} matching` : "Contents"}</span>
          <span>
            {currentChapter.num} / {String(CHAPTERS.length).padStart(2, "0")}
          </span>
        </div>
        <div className="mt-1.5 h-[2px] w-full bg-[var(--bg-tertiary)] overflow-hidden">
          <div
            className="h-full bg-[var(--theme-accent)] transition-transform duration-300 origin-left"
            style={{ transform: `scaleX(${(currentIndex + 1) / CHAPTERS.length})` }}
          />
        </div>
      </div>

      {/* Grouped Chapter Index */}
      <nav
        aria-label="Guide chapters"
        className="flex-1 overflow-y-auto custom-scrollbar overscroll-contain px-3 py-4 space-y-5"
      >
        {filteredChapters.length === 0 ? (
          <div className="px-2 py-8 text-center">
            <p className="text-sm text-[var(--text-muted)]">No chapters match “{searchQuery}”.</p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-2 text-xs font-semibold text-[var(--theme-accent)] hover:underline cursor-pointer"
            >
              Reset filter
            </button>
          </div>
        ) : (
          CHAPTER_GROUPS.map((group) => {
            const items = filteredChapters.filter((c) => c.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group}>
                <div className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  {group}
                </div>
                <ul className="space-y-0.5">
                  {items.map((chap) => {
                    const isActive = chap.id === activeTab && !showCover;
                    return (
                      <li key={chap.id}>
                        <button
                          type="button"
                          onClick={() => handleTabChange(chap.id)}
                          aria-current={isActive ? "page" : undefined}
                          className={`w-full min-h-[40px] flex items-center gap-3 px-2.5 py-2 rounded-md text-left text-[13px] transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-semibold"
                              : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <span
                            className={`font-mono text-[11px] tabular-nums shrink-0 ${
                              isActive
                                ? "text-[var(--theme-accent)] font-bold"
                                : "text-[var(--text-muted)]"
                            }`}
                          >
                            {chap.num}
                          </span>
                          <span className="truncate">{chap.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })
        )}
      </nav>

      {/* Bottom Monograph Cover Control */}
      <div className="p-3 border-t border-[var(--border-color)] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            stopNarration();
            setShowCover(true);
            setMobileMenuOpen(false);
          }}
          className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] border border-[var(--border-color)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>View Title Plate</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 w-screen h-[100dvh] max-h-[100dvh] overflow-hidden flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] paper-bg">
      {/* Clean single-row top bar: 3 balanced zones */}
      <header className="shrink-0 h-16 px-4 sm:px-6 border-b border-[var(--border-color)] bg-[var(--bg-primary)] flex items-center justify-between gap-6 z-40">
        {/* Zone 1: Back + single-line title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[40px] inline-flex items-center gap-2 px-3 py-2 rounded-md border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open chapter list"
            className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>

          <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0">
            Field Manual
          </span>
        </div>

        {/* Zone 2: Quiet current-chapter reference (desktop) */}
        <div className="hidden md:flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono tabular-nums truncate">
          <span>Chapter {currentChapter.num}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[var(--text-secondary)] truncate">{currentChapter.label}</span>
        </div>

        {/* Zone 3: Narration & sequential paging controls */}
        <div className="flex items-center gap-2 shrink-0">
          {narrationSupported && !showCover && (
            <button
              type="button"
              onClick={handleToggleNarrateChapter}
              aria-label={isNarrating ? "Stop reading chapter" : "Read chapter aloud"}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isNarrating
                  ? "border-[var(--theme-accent)] bg-[var(--bg-tertiary)] text-[var(--theme-accent)]"
                  : "border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              }`}
            >
              {isNarrating ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span className="hidden sm:inline">Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Listen</span>
                </>
              )}
            </button>
          )}

          <div className="flex items-center border border-[var(--border-color)] rounded-md overflow-hidden shrink-0">
            <button
              type="button"
              onClick={() => prevTab && handleTabChange(prevTab.id)}
              disabled={!prevTab}
              aria-label={prevTab ? `Previous chapter: ${prevTab.label}` : "No previous chapter"}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="w-px h-5 bg-[var(--border-color)]" />
            <button
              type="button"
              onClick={() => nextTab && handleTabChange(nextTab.id)}
              disabled={!nextTab}
              aria-label={nextTab ? `Next chapter: ${nextTab.label}` : "No next chapter"}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Column Editorial Workspace */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {/* Desktop Chapter Index Sidebar */}
        <aside className="hidden lg:flex w-72 xl:w-80 shrink-0 border-r border-[var(--border-color)] bg-[var(--bg-primary)] flex-col overflow-hidden">
          {renderTocList()}
        </aside>

        {/* Mobile Chapter Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 z-50 bg-black/50 lg:hidden"
              />
              <motion.aside
                initial={{ x: -320 }}
                animate={{ x: 0 }}
                exit={{ x: -320 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="fixed inset-y-0 left-0 z-50 w-[min(320px,88vw)] bg-[var(--bg-primary)] border-r border-[var(--border-color)] flex flex-col lg:hidden shadow-2xl"
              >
                <div className="h-14 px-4 border-b border-[var(--border-color)] flex items-center justify-between">
                  <span className="font-display font-bold text-base text-[var(--text-primary)]">
                    Chapters
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close chapter list"
                    className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 min-h-0">{renderTocList()}</div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Reading Canvas */}
        <main className="flex-1 min-w-0 min-h-0 flex flex-col relative overflow-hidden">
          {/* Thin Reading Depth Rule */}
          {!showCover && (
            <div className="shrink-0 h-[2px] w-full bg-transparent">
              <div
                className="h-full bg-[var(--theme-accent)] origin-left transition-transform duration-100"
                style={{ transform: `scaleX(${scrollProgress})` }}
              />
            </div>
          )}

          <div
            ref={contentRef}
            onScroll={handleContentScroll}
            className="flex-1 min-h-0 overflow-y-auto custom-scrollbar overscroll-contain px-5 sm:px-10 lg:px-14 xl:px-20 py-8 sm:py-12"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <AnimatePresence mode="wait">
              {showCover ? (
                /* Minimalist Archival Monograph Title Plate */
                <motion.section
                  key="title-plate"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="max-w-2xl mx-auto min-h-[70vh] flex flex-col justify-between py-10 sm:py-14 border-y border-[var(--border-color)]"
                >
                  <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    <span>Football Legacy</span>
                    <span>1950–2026</span>
                  </div>

                  <div className="my-16">
                    <p className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--theme-accent)] mb-4">
                      Archival Reference · Complete Edition
                    </p>
                    <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.05] text-balance">
                      The Field Manual
                    </h1>
                    <p className="mt-5 font-serif italic text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed max-w-xl">
                      Sixteen chapters covering rating physics, seven game modes, era economics, domestic and continental brackets, and off-pitch life.
                    </p>
                    <div className="mt-10 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setShowCover(false)}
                        className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[var(--theme-accent)] text-white font-semibold text-sm hover:opacity-92 transition-opacity cursor-pointer whitespace-nowrap"
                      >
                        <span>Continue Reading</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTabChange("overalls")}
                        className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[var(--border-color)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Start at Chapter 01</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[var(--text-muted)] pt-6 border-t border-[var(--border-color)]">
                    <span>16 Chapters · 7 Modes · 62 Leagues · 26 Themes</span>
                    <span>Compiled by Amine Mahdi · QA by Kamel Mahdi</span>
                  </div>
                </motion.section>
              ) : (
                <motion.article
                  key={activeTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-4xl mx-auto"
                >
                  {/* Editorial Chapter Masthead */}
                  <header className="pb-7 border-b border-[var(--border-color)]">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[var(--text-muted)]">
                      <span className="text-[var(--theme-accent)] font-semibold tabular-nums">
                        Chapter {currentChapter.num}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{currentChapter.group}</span>
                      <span aria-hidden="true">·</span>
                      <span>{currentChapter.kicker}</span>
                    </div>

                    <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.08] text-balance">
                      {currentChapter.title}
                    </h1>

                    <p className="mt-3 font-serif italic text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                      {currentChapter.subtitle}
                    </p>
                  </header>

                  {/* Key Takeaways — Airy Two-Column Hairline Ledger (Zero Box Clutter) */}
                  <section className="py-6 border-b border-[var(--border-color)]">
                    <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--text-muted)] mb-4">
                      Key Takeaways
                    </div>
                    <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {currentChapter.takeaways.map((point, idx) => (
                        <li key={idx} className="flex items-baseline gap-3">
                          <span className="font-mono text-[11px] tabular-nums text-[var(--theme-accent)] shrink-0">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ol>
                  </section>

                  {/* Chapter Body Content */}
                  <div className="pt-8 space-y-10">
                    {/* 01: OVERALLS & ATTRIBUTES */}
                    {activeTab === "overalls" && <OvrAttributesGuide />}

                    {/* 02: SEVEN GAME MODES */}
                    {activeTab === "gamemodes" && (
                      <>
                        <div className="divide-y divide-[var(--border-color)] border-t border-b border-[var(--border-color)]">
                          {GAME_MODES_LIST.map((mode) => (
                            <div
                              key={mode.num}
                              className="py-5 grid grid-cols-1 sm:grid-cols-[56px_1fr] gap-2 sm:gap-5 items-start"
                            >
                              <div className="font-mono text-sm font-semibold tabular-nums text-[var(--theme-accent)] pt-0.5">
                                {mode.num}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                                    {mode.title}
                                  </h3>
                                  <span className="text-xs font-mono text-[var(--text-muted)]">
                                    {mode.kind}
                                  </span>
                                </div>
                                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] max-w-[66ch]">
                                  {mode.desc}
                                </p>
                                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                                  <span>{mode.highlights[0]}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{mode.highlights[1]}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <section>
                          <SectionHeading
                            index="A"
                            title="Core Engine & Simulation Realism"
                            description="Four foundational systems maintain multi-season continuity across careers spanning decades."
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 pt-2">
                            <div className="border-t border-[var(--border-color)] pt-4">
                              <h4 className="font-semibold text-[15px] text-[var(--text-primary)]">
                                Dynamic Club Rise & Fall
                              </h4>
                              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                                In long-horizon careers (2025–2050+), club strengths evolve on 4-year cycles. Takeovers awaken sleeping giants, golden academy waves lift lower-tier sides, and complacent elites can enter rebuild eras.
                              </p>
                            </div>
                            <div className="border-t border-[var(--border-color)] pt-4">
                              <h4 className="font-semibold text-[15px] text-[var(--text-primary)]">
                                Tactical Synergy & Breakout Seasons
                              </h4>
                              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                                High-pressing managers boost pace and vision profiles (+8% output), while possession setups elevate elite passers (+7%). Rising stars aged 18–24 and prime icons can trigger organic breakout campaigns (+12%).
                              </p>
                            </div>
                            <div className="border-t border-[var(--border-color)] pt-4">
                              <h4 className="font-semibold text-[15px] text-[var(--text-primary)]">
                                Position-Fair Ballon d'Or Voting
                              </h4>
                              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                                Goalkeepers (7.05), defenders (7.10), and midfielders (7.25) are judged on calibrated rating baselines, clean-sheet milestones (18+ / 22+), and a +25% trophy-backbone factor during major title runs.
                              </p>
                            </div>
                            <div className="border-t border-[var(--border-color)] pt-4">
                              <h4 className="font-semibold text-[15px] text-[var(--text-primary)]">
                                Journey Command & Quiz Memory
                              </h4>
                              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                                Journey Mode provides quick leadership actions (Captain's Rally, January Leverage, Fast-Sim Season). Quiz Arena tracks 450 seen questions persistently, includes a 6-slot clue pot, and pays streak IQ bonuses.
                              </p>
                            </div>
                          </div>
                        </section>
                      </>
                    )}

                    {/* 03: ARCHETYPES & PHYSICAL BUILDS */}
                    {activeTab === "archetypes" && (
                      <>
                        <section>
                          <SectionHeading
                            index="01"
                            title="Physical Build Trade-Offs"
                            description="Height, weight, and frame type scale raw physical performance and long-term stamina burn."
                          />
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                              {
                                label: "Lean Build",
                                desc: "+5 Agility & Acceleration, higher sprint ceiling, lighter leverage in shoulder-to-shoulder duels.",
                              },
                              {
                                label: "Average Build",
                                desc: "Balanced efficiency across pace, agility, stamina, and aerial work. Suits versatile all-round roles.",
                              },
                              {
                                label: "Stocky Build",
                                desc: "+8 Physicality, hold-up protection, and injury shielding, with a modest trade-off in tight turning speed.",
                              },
                            ].map((b) => (
                              <div key={b.label} className="border-t border-[var(--border-color)] pt-4">
                                <h4 className="font-semibold text-sm text-[var(--text-primary)]">
                                  {b.label}
                                </h4>
                                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                                  {b.desc}
                                </p>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section>
                          <SectionHeading index="02" title="Six Archetype Profiles" />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
                            {ARCHETYPES.map((arch) => (
                              <div
                                key={arch.name}
                                className="rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] p-5 flex flex-col justify-between"
                              >
                                <div>
                                  <div className="flex items-baseline justify-between gap-2">
                                    <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
                                      {arch.name}
                                    </h4>
                                    <span className="font-mono text-xs tabular-nums text-[var(--theme-accent)]">
                                      {arch.pos}
                                    </span>
                                  </div>
                                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                                    {arch.desc}
                                  </p>
                                  <div className="mt-4 space-y-2.5">
                                    {Object.entries(arch.stats).map(([statName, val]) => (
                                      <div key={statName}>
                                        <div className="flex justify-between text-xs mb-1">
                                          <span className="text-[var(--text-secondary)]">
                                            {statName}
                                          </span>
                                          <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                                            {val}
                                          </span>
                                        </div>
                                        <div className="w-full h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                                          <div
                                            className="h-full bg-[var(--theme-accent)] rounded-full"
                                            style={{ width: `${val}%` }}
                                          />
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <div className="mt-4 pt-3 border-t border-[var(--border-color)] text-xs text-[var(--text-muted)] font-mono">
                                  Ideal build · {arch.idealBuild}
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>
                      </>
                    )}

                    {/* 04: AGING & LONGEVITY */}
                    {activeTab === "aging" && (
                      <div className="divide-y divide-[var(--border-color)] border-t border-b border-[var(--border-color)]">
                        {[
                          {
                            num: "01",
                            title: "Fine Wine & Vintage Seasons",
                            body: "Veterans holding Consistency ≥ 65 and Longevity ≥ 65 can trigger Vintage seasons during their mid-to-late 30s. Physical decline halts completely for that year while tactical awareness, composure, and passing edge higher.",
                          },
                          {
                            num: "02",
                            title: "Position-Specific Prime Windows",
                            body: "Goalkeepers maintain top reflexes well into their late 30s. Center-backs and deep-lying playmakers lean on positional intelligence to absorb modest pace drops, staying world-class longer than pure sprint wingers.",
                          },
                          {
                            num: "03",
                            title: "Smooth, Realistic Attribute Curves",
                            body: "When age begins to affect output, high-explosiveness metrics (Pace, Acceleration) taper gradually along stochastic curves instead of collapsing at 30. Meanwhile Vision, Free Kicks, and Defensive Awareness frequently remain intact or continue climbing.",
                          },
                        ].map((row) => (
                          <div
                            key={row.num}
                            className="py-6 grid grid-cols-1 sm:grid-cols-[48px_1fr] gap-2 sm:gap-5"
                          >
                            <span className="font-mono text-xs tabular-nums text-[var(--theme-accent)] pt-1">
                              {row.num}
                            </span>
                            <div>
                              <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                                {row.title}
                              </h3>
                              <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-[66ch]">
                                {row.body}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 05: TRAINING & EVOLUTION */}
                    {activeTab === "training" && (
                      <>
                        <section>
                          <SectionHeading
                            index="01"
                            title="Core Training Sessions"
                            description="Preparation Points (PP) and Action Points (AP) refresh before major season blocks."
                          />
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                              {
                                title: "Physical & Conditioning",
                                body: "High-intensity gym work targeting Stamina, Strength, Pace, and fatigue resilience.",
                                metric: "+2 Physical stats / session",
                              },
                              {
                                title: "Tactical & Technical",
                                body: "Passing patterns, finishing routines, and set-piece precision boosting Vision and Curve.",
                                metric: "+2 Technical stats / session",
                              },
                              {
                                title: "Media & Fan Engagement",
                                body: "Press appearances, sponsorships, and supporter sessions raising Clout and manager trust.",
                                metric: "+150 Clout & morale",
                              },
                            ].map((item) => (
                              <div key={item.title} className="border-t border-[var(--border-color)] pt-4 flex flex-col justify-between">
                                <div>
                                  <h4 className="font-semibold text-[15px] text-[var(--text-primary)]">
                                    {item.title}
                                  </h4>
                                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                                    {item.body}
                                  </p>
                                </div>
                                <div className="mt-3 font-mono text-xs tabular-nums text-[var(--theme-accent)]">
                                  {item.metric}
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="pt-6 border-t border-[var(--border-color)]">
                          <SectionHeading
                            index="02"
                            title="Weak-Foot Training Lab"
                            description="Each drill adds +25% mastery toward the next star tier, permanently upgrading off-foot finishing across match simulations."
                          />
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm border-collapse">
                              <thead>
                                <tr className="border-b border-[var(--border-color)] text-left text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                                  <th className="py-2.5 pr-4">Tier</th>
                                  <th className="py-2.5 pr-4">Classification</th>
                                  <th className="py-2.5 pr-4">On-Pitch Behavior</th>
                                  <th className="py-2.5 text-right">Effect</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border-color)]">
                                {[
                                  ["1★", "Weak", "Heavy drop-off on off-foot strikes and tight passes", "-35% conversion"],
                                  ["2★–3★", "Proficient", "Reliable standard professional competency", "+5% to +12%"],
                                  ["4★", "High Threat", "Dangerous volleys and curlers with either boot", "+18% bonus"],
                                  ["5★", "Ambidextrous", "Complete two-footed mastery on every shot angle", "+25% conversion"],
                                ].map(([tier, label, desc, eff]) => (
                                  <tr key={tier}>
                                    <td className="py-3 pr-4 font-mono tabular-nums font-semibold text-[var(--text-primary)] whitespace-nowrap">
                                      {tier}
                                    </td>
                                    <td className="py-3 pr-4 font-medium text-[var(--text-primary)] whitespace-nowrap">
                                      {label}
                                    </td>
                                    <td className="py-3 pr-4 text-[var(--text-muted)]">{desc}</td>
                                    <td className="py-3 font-mono tabular-nums text-right text-[var(--theme-accent)] whitespace-nowrap">
                                      {eff}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </section>

                        <section className="pt-6 border-t border-[var(--border-color)]">
                          <SectionHeading index="03" title="Playstyle Trait Evolution & Position Retraining" />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
                            <div>
                              <h4 className="font-semibold text-[15px] text-[var(--text-primary)] mb-3">
                                Milestone Trait Unlocks
                              </h4>
                              <dl className="space-y-3 text-sm divide-y divide-[var(--border-color)]">
                                <div className="pt-3 first:pt-0">
                                  <dt className="font-semibold text-[var(--text-primary)] flex justify-between gap-2">
                                    <span>Trivela Artist</span>
                                    <span className="font-mono text-xs text-[var(--theme-accent)] tabular-nums">
                                      +12% long-range
                                    </span>
                                  </dt>
                                  <dd className="mt-1 text-[var(--text-muted)]">
                                    84+ Curve and 82+ Finishing unlock outer-foot curlers from extreme angles.
                                  </dd>
                                </div>
                                <div className="pt-3">
                                  <dt className="font-semibold text-[var(--text-primary)] flex justify-between gap-2">
                                    <span>Dead Ball Maestro</span>
                                    <span className="font-mono text-xs text-[var(--theme-accent)] tabular-nums">
                                      +20% set-pieces
                                    </span>
                                  </dt>
                                  <dd className="mt-1 text-[var(--text-muted)]">
                                    85+ Free Kicks boost direct free kicks and shootout composure.
                                  </dd>
                                </div>
                                <div className="pt-3">
                                  <dt className="font-semibold text-[var(--text-primary)] flex justify-between gap-2">
                                    <span>Veteran Tactical Evolution</span>
                                    <span className="font-mono text-xs text-[var(--theme-accent)] tabular-nums">
                                      Age 30+
                                    </span>
                                  </dt>
                                  <dd className="mt-1 text-[var(--text-muted)]">
                                    Sprint traits gradually convert into high-IQ identities such as Deep Metronome.
                                  </dd>
                                </div>
                              </dl>
                            </div>

                            <div>
                              <h4 className="font-semibold text-[15px] text-[var(--text-primary)] mb-3">
                                Tactical Position Retraining
                              </h4>
                              <ol className="space-y-3 text-sm divide-y divide-[var(--border-color)]">
                                {[
                                  ["01. Compatibility Score", "Each candidate role displays a natural 0–100% fit rating derived from your current attributes."],
                                  ["02. Familiarity Progress", "Allocate PP to role drills until tactical familiarity reaches the 100% threshold."],
                                  ["03. Permanent Switch", "Adopt the new primary role to update OVR weightings and synergy multipliers."],
                                ].map(([step, text]) => (
                                  <li key={step} className="pt-3 first:pt-0">
                                    <span className="font-semibold text-[var(--text-primary)] block">
                                      {step}
                                    </span>
                                    <span className="mt-1 block text-[var(--text-muted)]">{text}</span>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </div>
                        </section>
                      </>
                    )}

                    {/* 06: FORM CYCLES & MEDICAL REHAB */}
                    {activeTab === "form_medical" && (
                      <>
                        <section>
                          <SectionHeading
                            index="01"
                            title="Dynamic Form Cycles"
                            description="Temporary 4–12 match momentum swings adjust conversion and match ratings without touching permanent attributes."
                          />
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm border-collapse">
                              <thead>
                                <tr className="border-b border-[var(--border-color)] text-left text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                                  <th className="py-2.5 pr-4">Cycle</th>
                                  <th className="py-2.5 pr-4">State</th>
                                  <th className="py-2.5 pr-4">Description</th>
                                  <th className="py-2.5 text-right">Modifier</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border-color)]">
                                {[
                                  ["Apex Purple Patch", "Peak Hot", "Unstoppable scoring momentum where every touch clicks.", "+25% conv · +0.60"],
                                  ["Golden Touch", "Positive", "Sharp decision-making and composure in the final third.", "+15% conv · +0.35"],
                                  ["Mid-Season Slump", "Cold", "Temporary confidence dip with narrow misses off the woodwork.", "-15% conv · -0.40"],
                                  ["Cold Draught", "Severe Cold", "Extended goal drought best broken through rest or mentoring.", "-25% conv · -0.60"],
                                ].map(([cycle, state, desc, mod]) => (
                                  <tr key={cycle}>
                                    <td className="py-3 pr-4 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                                      {cycle}
                                    </td>
                                    <td className="py-3 pr-4 text-xs font-mono text-[var(--text-muted)] whitespace-nowrap">
                                      {state}
                                    </td>
                                    <td className="py-3 pr-4 text-[var(--text-muted)]">{desc}</td>
                                    <td className="py-3 text-right font-mono tabular-nums text-[var(--theme-accent)] whitespace-nowrap">
                                      {mod}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </section>

                        <section className="pt-6 border-t border-[var(--border-color)]">
                          <SectionHeading index="02" title="Medical Center & Rehabilitation" />
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                              {
                                title: "Anatomical Regions",
                                body: "Injuries distinguish Hamstrings, Knee ACL/MCL, Ankle Sprains, Groin, Achilles, and fractures with accurate sideline lengths.",
                              },
                              {
                                title: "Residual Vulnerability",
                                body: "Repeated strains in the same muscle group build scar tissue, elevating long-term recurrence risk when overworked.",
                              },
                              {
                                title: "Physio & Rehab Protocols",
                                body: "Private Physiotherapists hired through Lifestyle Mode combine with Medical Hub rehab to shorten recovery by up to 35%.",
                              },
                            ].map((card) => (
                              <div key={card.title} className="border-t border-[var(--border-color)] pt-4">
                                <h4 className="font-semibold text-[15px] text-[var(--text-primary)]">
                                  {card.title}
                                </h4>
                                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                                  {card.body}
                                </p>
                              </div>
                            ))}
                          </div>
                        </section>
                      </>
                    )}

                    {/* 07: SEASON STAGES */}
                    {activeTab === "stages" && (
                      <div className="divide-y divide-[var(--border-color)] border-t border-b border-[var(--border-color)]">
                        {SEASON_STAGES.map((stg) => (
                          <div
                            key={stg.stage}
                            className="py-6 grid grid-cols-1 md:grid-cols-[120px_1fr_240px] gap-3 md:gap-6 items-start"
                          >
                            <div className="font-mono">
                              <div className="text-sm font-bold tabular-nums text-[var(--theme-accent)]">
                                Stage {stg.stage}
                              </div>
                              <div className="text-xs text-[var(--text-muted)] mt-0.5">
                                {stg.time}
                              </div>
                            </div>
                            <div>
                              <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                                {stg.name}
                              </h3>
                              <div className="text-xs font-mono text-[var(--text-muted)] mt-0.5">
                                Focus · {stg.focus}
                              </div>
                              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                                {stg.desc}
                              </p>
                            </div>
                            <div className="md:border-l md:border-[var(--border-color)] md:pl-5 text-xs leading-relaxed text-[var(--text-muted)]">
                              <span className="block font-mono uppercase tracking-wider text-[10px] text-[var(--text-primary)] mb-1">
                                Strategy Note
                              </span>
                              {stg.tip}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 08: PLAYBOOKS & SYNERGIES */}
                    {activeTab === "playbooks" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                        {[
                          {
                            title: "Chemistry & National Links",
                            desc: "Elevates team output when fielded alongside compatriots or familiar league teammates.",
                            effect: "+15% match rating with 3+ compatriots",
                          },
                          {
                            title: "Diminishing Returns Engine",
                            desc: "Automatically redirects excess development points once core attributes hit 88+, keeping profiles balanced.",
                            effect: "Prevents single-stat saturation",
                          },
                          {
                            title: "Era Longevity Bonuses",
                            desc: "Supports veteran careers past age 30 and strengthens composure across major knockout rounds.",
                            effect: "+20% career longevity & pace retention",
                          },
                          {
                            title: "Natural Position Fit",
                            desc: "Rewards tactical discipline when deployed inside your primary learned role and formation.",
                            effect: "+15% prime-position multiplier",
                          },
                        ].map((pb) => (
                          <div key={pb.title} className="border-t border-[var(--border-color)] pt-5">
                            <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                              {pb.title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                              {pb.desc}
                            </p>
                            <div className="mt-3 font-mono text-xs text-[var(--theme-accent)]">
                              Effect · {pb.effect}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 09: CONTRACTS & TRANSFER RADAR */}
                    {activeTab === "contracts_transfers" && (
                      <>
                        <section>
                          <SectionHeading
                            index="01"
                            title="Anatomy of an Official Contract"
                            description="Modeled on UEFA, FIFA, and domestic league standard agreements scaled by era inflation."
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-5">
                            {[
                              ["Base Wage", "Yearly, monthly, and weekly pay scaled by era inflation, club budget, OVR, and prestige."],
                              ["Squad Role", "Guaranteed playtime expectation: Crucial Starter (90%+), Key Player, Rotation, or Prospect."],
                              ["Signing Bonus", "Upfront lump sum credited upon execution to fund early assets or ventures."],
                              ["Goal & Assist Bonuses", "Recurring performance payouts awarded per decisive attacking contribution."],
                              ["Clean Sheet Bonus", "Defensive clause rewarding goalkeepers and defenders for shutout totals."],
                              ["Release Buyout Clause", "Fixed fee letting suitors bypass club vetoes once deposited in full."],
                            ].map(([t, d]) => (
                              <div key={t} className="border-t border-[var(--border-color)] pt-3.5">
                                <h4 className="font-semibold text-sm text-[var(--text-primary)]">{t}</h4>
                                <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">{d}</p>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="pt-6 border-t border-[var(--border-color)]">
                          <SectionHeading
                            index="02"
                            title="Regional Transfer Motives"
                            description="Sporting directors target players differently depending on league ambition and era."
                          />
                          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
                            {[
                              ["Arabian Marquee Icon", "Saudi Pro League clubs offering premium tax-free packages and flagship star status."],
                              ["Designated Franchise Star", "MLS sides pursuing a marketable DP leader to drive attendance and cup pushes."],
                              ["Copa Libertadores Contender", "Historic South American giants recruiting talismans for continental dominance."],
                              ["Continental Title Aspirant", "European tier-1 elites expecting immediate Champions League contention."],
                            ].map(([m, d]) => (
                              <div key={m} className="border-t border-[var(--border-color)] pt-3.5">
                                <dt className="font-semibold text-sm text-[var(--text-primary)]">{m}</dt>
                                <dd className="mt-1 text-sm text-[var(--text-muted)] leading-relaxed">{d}</dd>
                              </div>
                            ))}
                          </dl>
                        </section>

                        <section className="pt-6 border-t border-[var(--border-color)]">
                          <SectionHeading index="03" title="Tactical Agent Actions" />
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm border-collapse">
                              <thead>
                                <tr className="border-b border-[var(--border-color)] text-left text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                                  <th className="py-2.5 pr-4">Action</th>
                                  <th className="py-2.5 pr-4">Cost</th>
                                  <th className="py-2.5">Outcome</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border-color)]">
                                {[
                                  ["Agent Inquiry", "€25k", "Discreet backchannel talks. +15% interest, +5% wage estimate, zero manager friction."],
                                  ["Press Leak", "€75k", "Tabloid buzz accelerates bids (+25% interest) at the cost of -8 manager trust."],
                                  ["Pledge Loyalty", "Free", "Publicly dismiss rumors for +12 manager trust, +15 fan morale, and +5 morale."],
                                  ["Suitor Bidding War", "€50k", "Pit 2+ interested clubs against each other to boost wage offers by roughly +15%."],
                                ].map(([act, cost, out]) => (
                                  <tr key={act}>
                                    <td className="py-3 pr-4 font-semibold text-[var(--text-primary)] whitespace-nowrap">{act}</td>
                                    <td className="py-3 pr-4 font-mono tabular-nums text-[var(--theme-accent)] whitespace-nowrap">{cost}</td>
                                    <td className="py-3 text-[var(--text-muted)]">{out}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </section>
                      </>
                    )}

                    {/* 10: AGENT CAREER MODE */}
                    {activeTab === "agent_mode" && (
                      <>
                        <section>
                          <SectionHeading
                            index="01"
                            title="Core Operations & Transfer Window Phases"
                            description="Earn revenue from transfer commissions and contract cuts while keeping clients satisfied across three distinct market windows."
                          />
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                              ["Pre & Opening", "Clubs budget targets. Pitch clients to sporting directors and initiate early talks."],
                              ["Mid Window", "Peak trading. Compare live offers side by side inside the Transfer Window Hub."],
                              ["Deadline Week / Day", "Panic buys surge. T-12h live countdown pushes fees and commissions sharply higher."],
                            ].map(([phase, text]) => (
                              <div key={phase} className="border-t border-[var(--border-color)] pt-4">
                                <h4 className="font-semibold text-sm text-[var(--text-primary)]">{phase}</h4>
                                <p className="mt-1.5 text-sm text-[var(--text-muted)] leading-relaxed">{text}</p>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="pt-6 border-t border-[var(--border-color)]">
                          <SectionHeading
                            index="02"
                            title="Weekly Action Points (3–6 AP)"
                            description="Pool size expands as you upgrade your Agency HQ and global offices."
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4 text-sm">
                            {[
                              ["Meet Client · 1 AP", "Private check-in granting +8 Trust and +5 Happiness to deter rival poaching."],
                              ["Contact Sporting Director · 1 AP", "Backchannel rapport (+10 Relationship) unlocking faster bids and higher wages."],
                              ["Media Leak & Hype · 1 AP", "Speculation brief inflating valuation (+8%) and prompting rival counter-bids."],
                              ["Agency Networking · 1 AP", "Expand scouts, legal counsel, and intermediaries for stronger global deal flow."],
                            ].map(([t, d]) => (
                              <div key={t} className="border-t border-[var(--border-color)] pt-3">
                                <span className="font-semibold text-[var(--text-primary)] block">{t}</span>
                                <span className="mt-1 block text-[var(--text-muted)]">{d}</span>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="pt-6 border-t border-[var(--border-color)]">
                          <SectionHeading
                            index="03"
                            title="Advanced Tools, Rival Warfare & Endorsements"
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 text-sm">
                            {[
                              ["Bosman, Loans & Mentorship", "Sign €0-fee expiring pre-contracts (+45% wage leverage), arrange U-23 development loans, and pair 28+ veterans with U-22 prodigies."],
                              ["Live Press Briefings", "Choose from four stances: Shield Client, Boardroom Feud, Call Out Rival, or Ballon d'Or PR Blitz."],
                              ["Commercial Retainers", "Broker boot contracts and luxury timepieces paying 10–25% agency cuts on upfront bonuses and annual retainers."],
                              ["Rival Poaching Defense", "Compete against Gestifute, Stellar Group, and the Raiola Legacy via midnight meetings and retention summits."],
                            ].map(([t, d]) => (
                              <div key={t} className="border-t border-[var(--border-color)] pt-3.5">
                                <h4 className="font-semibold text-[var(--text-primary)]">{t}</h4>
                                <p className="mt-1 text-[var(--text-muted)] leading-relaxed">{d}</p>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="pt-6 border-t border-[var(--border-color)]">
                          <SectionHeading
                            index="04"
                            title="FIFA Agent Regulations (FFAR) & Licensing Tiers"
                            description="Clear the open-book 3-question case exam whenever you meet reputation and treasury thresholds."
                          />
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm border-collapse">
                              <thead>
                                <tr className="border-b border-[var(--border-color)] text-left text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                                  <th className="py-2.5 pr-4">Tier</th>
                                  <th className="py-2.5 pr-4">License</th>
                                  <th className="py-2.5 pr-4">Requirement</th>
                                  <th className="py-2.5">Limits & Access</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border-color)]">
                                {[
                                  ["Tier 4", "Local Boutique", "Starting", "5 clients · 10% cap · lower tiers"],
                                  ["Tier 3", "National FA", "25+ Rep", "12 clients · domestic top flights"],
                                  ["Tier 2", "UEFA Continental", "50+ Rep · €400k", "25 clients · 12% cap · European giants"],
                                  ["Tier 1", "FIFA Global Super-Agency", "75+ Rep · €1M", "Unlimited roster · 15% cap · global access"],
                                ].map(([tier, lic, req, lim]) => (
                                  <tr key={tier}>
                                    <td className="py-3 pr-4 font-mono tabular-nums text-[var(--theme-accent)] whitespace-nowrap">{tier}</td>
                                    <td className="py-3 pr-4 font-semibold text-[var(--text-primary)] whitespace-nowrap">{lic}</td>
                                    <td className="py-3 pr-4 font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">{req}</td>
                                    <td className="py-3 text-[var(--text-secondary)]">{lim}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4 text-sm">
                            {[
                              ["Article 19 · U-18 Protection", "Minors cannot transfer abroad before 18; pre-contracts keep them developing locally until their 18th birthday."],
                              ["Fiduciary Loyalty", "You represent the player exclusively. Accepting secret kickbacks from buying clubs to depress wages is prohibited."],
                              ["Release Clauses", "Once a buying club deposits the full buyout fee, the selling club cannot block player contract discussions."],
                              ["Article 18ter · TPO Ban", "Third-party equity ownership of players is banned; revenue comes solely from advisory commissions."],
                            ].map(([law, exp]) => (
                              <div key={law} className="pt-3 border-t border-[var(--border-color)]">
                                <span className="font-semibold text-[var(--text-primary)] block">{law}</span>
                                <span className="mt-1 block text-[var(--text-muted)]">{exp}</span>
                              </div>
                            ))}
                          </div>
                        </section>
                      </>
                    )}

                    {/* 11: DECISIONS & CUP FORMATS */}
                    {activeTab === "decisions_cups" && (
                      <>
                        <section>
                          <SectionHeading
                            index="01"
                            title="The Ripple Engine"
                            description="Interactive dilemmas echo across four interconnected reputation pillars."
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                            {[
                              ["Manager Trust", "Governs starting XI spots, captaincy, and set-piece duties."],
                              ["Fan Morale", "Shapes stadium atmosphere, merch royalties, and award votes."],
                              ["Teammate Chemistry", "Lifts passing synergy, assist flow, and defensive tracking."],
                              ["Legacy Standing", "Positions your career against all-time GOAT records."],
                            ].map(([k, v]) => (
                              <div key={k} className="border-t border-[var(--border-color)] pt-3.5">
                                <h4 className="font-semibold text-sm text-[var(--text-primary)]">{k}</h4>
                                <p className="mt-1 text-sm text-[var(--text-muted)] leading-relaxed">{v}</p>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="pt-6 border-t border-[var(--border-color)]">
                          <SectionHeading
                            index="02"
                            title="Era-Accurate Knockout Competitions"
                            description="Brackets mirror authentic historical seeding, single-leg or two-leg formats, extra time, and shootouts."
                          />
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
                            <div>
                              <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--theme-accent)] mb-3">
                                Domestic & Supercups
                              </h4>
                              <ul className="space-y-2 text-[var(--text-secondary)]">
                                <li>England · FA Cup & EFL Cup</li>
                                <li>Spain · Copa del Rey & Supercopa</li>
                                <li>Germany · DFB-Pokal & Supercup</li>
                                <li>Italy · Coppa Italia & Supercoppa</li>
                                <li>France · Coupe de France & Trophée</li>
                                <li>Global · US Open, King Cup, Copa do Brasil</li>
                              </ul>
                            </div>
                            <div>
                              <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--theme-accent)] mb-3">
                                Continental Clubs
                              </h4>
                              <ul className="space-y-2 text-[var(--text-secondary)]">
                                <li>UEFA Champions & Europa League</li>
                                <li>Copa Libertadores & Sudamericana</li>
                                <li>AFC Champions League Elite</li>
                                <li>CONCACAF Champions Cup</li>
                                <li>FIFA Club World Cup & Intercontinental</li>
                              </ul>
                            </div>
                            <div>
                              <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--theme-accent)] mb-3">
                                International
                              </h4>
                              <ul className="space-y-2 text-[var(--text-secondary)]">
                                <li>FIFA World Cup (quadrennial)</li>
                                <li>UEFA European Championship</li>
                                <li>Copa América</li>
                                <li>AFC Asian Cup & AFCON</li>
                                <li>CONCACAF Gold Cup</li>
                              </ul>
                            </div>
                          </div>
                        </section>
                      </>
                    )}

                    {/* 12: MAILBOX & STORY EVENTS */}
                    {activeTab === "inbox" && (
                      <>
                        <section className="rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] p-6 sm:p-8">
                          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[var(--border-color)]">
                            <div>
                              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--theme-accent)] block">
                                Sample Correspondence · Stage 03
                              </span>
                              <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mt-1">
                                Official Transfer Bid — Real Madrid Board
                              </h3>
                            </div>
                            <span className="font-mono text-xs text-[var(--text-muted)]">
                              Winter Transfer Window
                            </span>
                          </div>

                          <p className="mt-5 font-serif italic text-base sm:text-lg leading-relaxed text-[var(--text-secondary)] max-w-2xl">
                            “We have tracked your performances closely and are prepared to submit a{" "}
                            <span className="not-italic font-sans font-semibold text-[var(--text-primary)]">
                              {getCurrency()}95,000,000
                            </span>{" "}
                            bid to bring you to the Santiago Bernabéu on a 5-year agreement at 250,000 weekly.”
                          </p>

                          <div className="mt-6 flex flex-wrap gap-2.5">
                            <button
                              type="button"
                              onClick={() => setSampleReply("accept")}
                              className={`min-h-[40px] px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                sampleReply === "accept"
                                  ? "bg-[var(--theme-accent)] text-white"
                                  : "bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--theme-accent)]"
                              }`}
                            >
                              Request Transfer
                            </button>
                            <button
                              type="button"
                              onClick={() => setSampleReply("reject")}
                              className={`min-h-[40px] px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                sampleReply === "reject"
                                  ? "bg-[var(--theme-accent)] text-white"
                                  : "bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--theme-accent)]"
                              }`}
                            >
                              Stay Loyal
                            </button>
                            <button
                              type="button"
                              onClick={() => setSampleReply("leverage")}
                              className={`min-h-[40px] px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                sampleReply === "leverage"
                                  ? "bg-[var(--theme-accent)] text-white"
                                  : "bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--theme-accent)]"
                              }`}
                            >
                              Leverage for Raise
                            </button>
                          </div>

                          {sampleReply && (
                            <div className="mt-5 pt-4 border-t border-[var(--border-color)] text-sm">
                              <span className="font-semibold text-[var(--text-primary)]">
                                {INBOX_OUTCOMES[sampleReply].title}:{" "}
                              </span>
                              <span className="text-[var(--text-muted)]">
                                {INBOX_OUTCOMES[sampleReply].detail}
                              </span>
                            </div>
                          )}
                        </section>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
                          <div className="border-t border-[var(--border-color)] pt-4">
                            <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
                              Arch-Rival Hijack Bids
                            </h4>
                            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                              Crossing fierce rivalries (Barcelona and Real Madrid, Arsenal and Tottenham, Boca and River) awards premium wages and instant headlines while triggering severe backlash from former supporters.
                            </p>
                          </div>
                          <div className="border-t border-[var(--border-color)] pt-4">
                            <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
                              Romantic Homecomings
                            </h4>
                            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                              Clubs where you lifted silverware track your later career for reunion moves, granting +25% welcoming fan chemistry and custom unveiling press moments.
                            </p>
                          </div>
                        </div>
                      </>
                    )}

                    {/* 13: LIFESTYLE & STAFF */}
                    {activeTab === "lifestyle" && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7">
                          {[
                            ["Homes & Upgrades", "Progress from starter flats to coastal villas and estates outfitted with private gyms, spas, trophy rooms, and cinemas.", "Prestige & cosmetic upgrades"],
                            ["Vehicles & Transport", "Collect era-authentic daily drivers, supercars, hypercars, private jets, and yachts matching your career timeline.", "Sponsor appeal & fan growth"],
                            ["Businesses & Dividends", "Invest earnings into academies, gyms, hospitality, tech, and real estate to generate annual passive cashflow.", "Annual passive income"],
                            ["Personal Staff", "Hire physiotherapists to speed injury healing, nutritionists to cushion fatigue, and trainers to prolong peak form.", "Recovery & longevity"],
                            ["Summer Retreats & Events", "Take off-season recovery trips across eight global destinations for Injury Shield perks, or risk fatigue at VIP galas.", "Clout, morale & Injury Shield"],
                            ["Watches & Collectibles", "Acquire classic timepieces, golf and motorsport hobbies, match balls, and trophy-room memorabilia.", "Personal prestige"],
                            ["Relationships & Dynasty", "Date, marry, and raise children who inherit genetic potential, preferred foot, and position into youth academies.", "2nd-generation heir"],
                          ].map(([t, d, eff]) => (
                            <div key={t} className="border-t border-[var(--border-color)] pt-4">
                              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                                {t}
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                                {d}
                              </p>
                              <div className="mt-2 font-mono text-xs text-[var(--theme-accent)]">
                                {eff}
                              </div>
                            </div>
                          ))}
                        </div>

                        <section className="pt-6 border-t border-[var(--border-color)] grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4 text-sm">
                          <div>
                            <h4 className="font-semibold text-[var(--text-primary)]">How to Access</h4>
                            <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
                              Enable Lifestyle Mode during player creation, then open the Lifestyle tab inside Pre-Season and Mid-Season Hubs to spend 8 Action Points per phase.
                            </p>
                          </div>
                          <div>
                            <h4 className="font-semibold text-[var(--text-primary)]">Managing Upkeep</h4>
                            <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
                              High-end estates and yachts carry recurring weekly upkeep. Balance luxury acquisitions with cash-flowing business dividends to avoid forced sales.
                            </p>
                          </div>
                        </section>
                      </>
                    )}

                    {/* 14: ERA ECONOMICS & INFLATION */}
                    {activeTab === "inflation" && <InflationGuide />}

                    {/* 15: VISUAL THEMES (26) */}
                    {activeTab === "themes" && (
                      <section>
                        <SectionHeading
                          title="Twenty-Six Archival & Atmospheric Themes"
                          description="Switch freely anytime from the main interface header or Settings. Every theme updates typography, contrast, and surfaces automatically."
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 text-sm">
                          {[
                            {
                              group: "Archival & Light Paper",
                              items: [
                                "Vintage Paper — warm ivory scout dossier ledger",
                                "Press Gazette — 1930s newsprint broadsheet",
                                "Sepia Ledger — muted antique manuscript stock",
                                "Alabaster & Chalk White — bright gallery clarity",
                                "Linen Morning, Nordic Mist & Sunlit Matchday",
                                "Nordic Frost, Academy Sage, Pitch Turf & Stadium Sky",
                              ],
                            },
                            {
                              group: "Scholarly & Dark Stadium",
                              items: [
                                "Midnight Scholar — leather and burnished brass",
                                "Floodlight Navy — crisp European night broadcast",
                                "Carbon OLED — high-contrast deep obsidian",
                                "Golden Boot & Champions Gold — gala finish",
                                "Emerald Pitch & Midnight Forest — floodlit turf",
                                "Crimson Arena, Pavilion Claret, Blueprint, Synthwave & Cyberpunk",
                              ],
                            },
                          ].map((col) => (
                            <div key={col.group} className="border-t border-[var(--border-color)] pt-4">
                              <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--theme-accent)] mb-3">
                                {col.group}
                              </h4>
                              <ul className="space-y-2 text-[var(--text-secondary)]">
                                {col.items.map((item) => (
                                  <li key={item}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* 16: CREDITS & SOURCES */}
                    {activeTab === "credits" && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="border-t border-[var(--border-color)] pt-4">
                            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--theme-accent)]">
                              Creator & Lead Architect
                            </span>
                            <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-1">
                              Amine Mahdi
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                              Game architecture, probabilistic simulation engine, career progression math, positional synergies, dynamic theming, and editorial interface design.
                            </p>
                          </div>
                          <div className="border-t border-[var(--border-color)] pt-4">
                            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--theme-accent)]">
                              Lead Tester & QA
                            </span>
                            <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-1">
                              Kamel Mahdi
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                              Gameplay balancing, simulation rigor testing, edge-case verification, trophy-path validation, and difficulty calibration.
                            </p>
                          </div>
                        </div>

                        <section className="pt-6 border-t border-[var(--border-color)]">
                          <SectionHeading index="02" title="Football Data & Attribution Sources" />
                          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 text-sm">
                            {[
                              ["Crests & National Flags", "FotMob API/CDN for club and competition shields; FlagCDN for 200+ vector country flags; Sports Heraldry Commons for vintage marks."],
                              ["Awards & Honors", "France Football (Ballon d'Or), FIFA (The Best, Puskás, Golden Ball), ESM/UEFA (Golden Shoe), and Tuttosport (Golden Boy)."],
                              ["Competitions & Formats", "UEFA, FIFA, CONMEBOL, and domestic federation archives spanning 1950–2026 league and cup structures."],
                              ["Records & Analytics", "RSSSF, IFFHS, and Guinness archives for historical records; Opta/StatsPerform, Sofascore, Transfermarkt, and FIFPRO models."],
                            ].map(([title, body]) => (
                              <div key={title} className="border-t border-[var(--border-color)] pt-3.5">
                                <dt className="font-semibold text-[var(--text-primary)]">{title}</dt>
                                <dd className="mt-1 text-[var(--text-muted)] leading-relaxed">{body}</dd>
                              </div>
                            ))}
                          </dl>
                        </section>
                      </>
                    )}
                  </div>

                  {/* Quiet Editorial Chapter Pagination */}
                  <footer className="mt-14 pt-6 border-t border-[var(--border-color)] space-y-8">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      {prevTab ? (
                        <button
                          type="button"
                          onClick={() => handleTabChange(prevTab.id)}
                          className="group min-h-[44px] inline-flex items-center gap-3 text-left cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--theme-accent)] group-hover:-translate-x-0.5 transition-all" />
                          <div>
                            <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                              Previous · {prevTab.num}
                            </span>
                            <span className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--theme-accent)] transition-colors">
                              {prevTab.label}
                            </span>
                          </div>
                        </button>
                      ) : (
                        <div />
                      )}

                      {nextTab && (
                        <button
                          type="button"
                          onClick={() => handleTabChange(nextTab.id)}
                          className="group min-h-[44px] inline-flex items-center gap-3 text-right ml-auto cursor-pointer"
                        >
                          <div>
                            <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                              Next · {nextTab.num}
                            </span>
                            <span className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--theme-accent)] transition-colors">
                              {nextTab.label}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--theme-accent)] group-hover:translate-x-0.5 transition-all" />
                        </button>
                      )}
                    </div>

                    <p className="text-xs font-serif italic text-[var(--text-muted)] leading-relaxed pt-4 border-t border-[var(--border-color)]">
                      Archive note — Hidden synergy milestones such as “Joga Bonito,” “BBC Trio,” and “Clutch General” unlock organically as you reach rare career combinations across seasons.
                    </p>
                  </footer>
                </motion.article>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
