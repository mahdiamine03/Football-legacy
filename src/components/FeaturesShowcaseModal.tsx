import React, { useState } from "react";
import {
  X,
  Trophy,
  Briefcase,
  Brain,
  Shield,
  BookOpen,
  CheckCircle2,
  Globe,
  ChevronRight,
} from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenFullGuide?: () => void;
}

type ShowcaseCategory = "ENGINE" | "JOURNEY" | "QUIZ" | "AGENT";

interface FeatureItem {
  index: string;
  title: string;
  kicker: string;
  kickerColor: string;
  summary: string;
  mechanics: string[];
  highlightMetric: string;
}

export const FeaturesShowcaseModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onOpenFullGuide,
}) => {
  const [activeCategory, setActiveCategory] = useState<ShowcaseCategory>("ENGINE");

  if (!isOpen) return null;

  const categories: {
    id: ShowcaseCategory;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
    activeClass: string;
  }[] = [
    {
      id: "ENGINE",
      label: "01. World & Match Engine",
      subtitle: "Multi-Decade Evolution & Fair Awards",
      icon: <Globe className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />,
      activeClass: "paper-bg border-emerald-600/60 shadow-sm",
    },
    {
      id: "JOURNEY",
      label: "02. Career Journey Mode",
      subtitle: "Leadership, Rivalries & Fast-Track",
      icon: <Shield className="w-4 h-4 text-amber-700 dark:text-amber-400" />,
      activeClass: "paper-bg border-amber-600/60 shadow-sm",
    },
    {
      id: "QUIZ",
      label: "03. Football Legacy Quiz",
      subtitle: "Anti-Duplication, Dossiers & Streaks",
      icon: <Brain className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />,
      activeClass: "paper-bg border-indigo-600/60 shadow-sm",
    },
    {
      id: "AGENT",
      label: "04. Super-Agent Empire",
      subtitle: "Bosman, Loans, Mentors & Press Wars",
      icon: <Briefcase className="w-4 h-4 text-rose-700 dark:text-rose-400" />,
      activeClass: "paper-bg border-rose-600/60 shadow-sm",
    },
  ];

  const featuresByCategory: Record<ShowcaseCategory, FeatureItem[]> = {
    ENGINE: [
      {
        index: "01",
        title: "Dynamic Multi-Decade Club Rise & Fall",
        kicker: "4-Year Era Cycles",
        kickerColor: "text-emerald-800 dark:text-emerald-400",
        summary:
          "The football landscape evolves organically in 2025–2050+ saves so no two long-term careers ever feel static.",
        mechanics: [
          "Sleeping-Giant Revivals & Financial Takeovers shift club reputation and tier hierarchy every 4 years",
          "Golden Academy Waves elevate emerging clubs into continental contenders",
          "Super-club complacency cycles can drop dominant giants into rebuild eras",
        ],
        highlightMetric: "2025–2050+ Dynamic World",
      },
      {
        index: "02",
        title: "Tactical Matchup Synergy & Breakout ('Purple Patch') Seasons",
        kicker: "Layered Match Engine",
        kickerColor: "text-sky-800 dark:text-sky-400",
        summary:
          "Manager tactical styles interact directly with your player's attributes, while young prospects can ignite sudden breakout campaigns.",
        mechanics: [
          "High-Pressing & Attacking managers grant +8% output synergy to high-Pace/Vision profiles",
          "Possession systems boost elite passers (+7% build-up and xA creation)",
          "Ages 18–24 prospects roll for 'Purple Patch' breakout seasons (+12% finishing/creation surge)",
        ],
        highlightMetric: "+8% to +12% Tactical & Form Surge",
      },
      {
        index: "03",
        title: "Positional Award Fairness (GK, DEF & MID)",
        kicker: "Ballon d'Or & FIFA The Best",
        kickerColor: "text-amber-800 dark:text-amber-400",
        summary:
          "World awards no longer require 40+ striker goals—elite goalkeepers, defensive anchors, and midfield maestros compete on equal footing.",
        mechanics: [
          "Calibrated match rating baselines for GK (7.05), DEF (7.10), and MID (7.25) vs FWD (7.45)",
          "Clean-sheet milestones (18+ / 22+ CS) and defensive actions directly convert into voter points",
          "Trophy-Backbone Multiplier (+25% points) when a GK, Defender, or CDM anchors a UCL or World Cup title",
        ],
        highlightMetric: "Balanced All-Position Voting",
      },
    ],
    JOURNEY: [
      {
        index: "01",
        title: "Locker-Room Leadership Council & Captain's Rally",
        kicker: "Leadership Command Bar",
        kickerColor: "text-amber-800 dark:text-amber-400",
        summary:
          "Command the dressing room from the Pre-Season and Mid-Season Hub with live Captain/Vice-Captain status and instant squad actions.",
        mechanics: [
          "One-tap 'Captain's Rally' boosts squad morale, manager trust, and dressing-room chemistry",
          "Interactive Leadership Council dilemma scenarios let you mediate squad bonus disputes or tactical mutinies",
          "Earn permanent Leadership & Composure attribute growth through captaincy decisions",
        ],
        highlightMetric: "Live Captaincy & Morale Control",
      },
      {
        index: "02",
        title: "January Transfer Window Leverage & Clause Stand-Offs",
        kicker: "Winter Window Negotiations",
        kickerColor: "text-rose-800 dark:text-rose-400",
        summary:
          "Use mid-season leverage to renegotiate wages, defend a low release clause, or force a blockbuster January move.",
        mechanics: [
          "Trigger 'Jan Window Leverage' directly from the Mid-Season Hub command bar",
          "Navigate high-stakes Release Clause Stand-Offs when Champions League suitors circle in January",
          "Sign loyalty wage bumps or force the board to lower your buyout valuation",
        ],
        highlightMetric: "Mid-Season Contract Leverage",
      },
      {
        index: "03",
        title: "Evolving Arch-Rivalries & One-Tap Fast-Sim Season",
        kicker: "Career Pacing & Rivalries",
        kickerColor: "text-indigo-800 dark:text-indigo-400",
        summary:
          "Build multi-season media rivalries with positional nemeses while advancing through long careers at your preferred pace.",
        mechanics: [
          "Arch-Rival Mind Games scenarios before derby clashes with double reputation & Legacy Score stakes",
          "One-tap 'Fast-Sim Full Season' button in the hub bar lets you breeze through 15–20 season careers smoothly",
          "Touch-optimized mobile action bar with instant status feedback",
        ],
        highlightMetric: "Instant Full-Season Fast-Track",
      },
    ],
    QUIZ: [
      {
        index: "01",
        title: "450-Question Persistent Anti-Duplication Engine",
        kicker: "Historical Archive Memory",
        kickerColor: "text-indigo-800 dark:text-indigo-400",
        summary:
          "Every trivia prompt and career-path mystery is tracked across browser sessions so you never see the same question twice.",
        mechanics: [
          "Stores up to 450 recently seen question fingerprints in persistent local storage",
          "FIFO rolling rotation automatically refreshes only after exhausting the deep historical pool",
          "Covers iconic eras from 1950s World Cup legends to modern Champions League records",
        ],
        highlightMetric: "450-Prompt Persistent Memory",
      },
      {
        index: "02",
        title: "Detective Dossier Clue Pot & 6-Slot Progress Bar",
        kicker: "Who Am I? Investigation",
        kickerColor: "text-amber-800 dark:text-amber-400",
        summary:
          "Solve mystery player identities using a structured intelligence dossier with live point-pot tracking.",
        mechanics: [
          "Visual 6-slot clue progress meter shows exact points remaining in the Clue Pot (up to 300 PTS)",
          "2-column numbered Detective Dossier clue cards for rapid scanning on mobile and desktop",
          "Early deduction preserves maximum points before unlocking additional career hints",
        ],
        highlightMetric: "Up to 300 PTS Per Dossier",
      },
      {
        index: "03",
        title: "Hot-Streak Football IQ Bonuses & Unlockable Legend Cards",
        kicker: "Streak Multipliers",
        kickerColor: "text-emerald-800 dark:text-emerald-400",
        summary:
          "Chain consecutive correct answers to multiply your Football IQ rating and unlock rare historical player cards.",
        mechanics: [
          "Earn +6 IQ (3x Streak), +12 IQ (5x Blazing Streak), and +25 IQ (10x Unstoppable Streak) bonuses",
          "Unlock exclusive Hot-Streak Badges and Gold/Iconic Legend Cards for your collection",
          "Detailed post-run breakdown displays base accuracy IQ plus streak bonus IQ",
        ],
        highlightMetric: "+25 Bonus IQ at 10x Streak",
      },
    ],
    AGENT: [
      {
        index: "01",
        title: "Bosman Pre-Contracts & Development Loans (+Buy Options)",
        kicker: "Contracts & Transfer Clauses",
        kickerColor: "text-emerald-800 dark:text-emerald-400",
        summary:
          "Master modern contract leverage by brokering free-transfer pre-contracts or sending U-23 wonderkids on development loans.",
        mechanics: [
          "Bosman Pre-Contract button (for clients with ≤1 yr left) generates €0-fee offers with +45% wage hikes and massive signing bonuses",
          "Loan + Buy Option button places U-23 prospects at elite development clubs (Ajax, Benfica, Dortmund) for +OVR growth and €35k agency fee",
          "Future Buy Option clauses set a pre-agreed permanent transfer valuation",
        ],
        highlightMetric: "Zero-Fee Bosman & Loan Pipeline",
      },
      {
        index: "02",
        title: "Veteran-to-Wonderkid Mentorship Studio",
        kicker: "Client Progression",
        kickerColor: "text-amber-800 dark:text-amber-400",
        summary:
          "Pair experienced locker-room leaders (age 28+) with young agency prospects (age ≤22) to accelerate their growth.",
        mechanics: [
          "Mentored wonderkids gain bonus seasonal OVR & potential progression during off-season training",
          "Automatically boosts protege Composure, Discipline, and Media Resilience traits",
          "Strengthens agency trust and loyalty for both the veteran mentor and young protege",
        ],
        highlightMetric: "+OVR & Mental Trait Mentorship",
      },
      {
        index: "03",
        title: "Interactive Agent Press Conferences & Public Board Feuds",
        kicker: "Broadcast Media Theatre",
        kickerColor: "text-rose-800 dark:text-rose-400",
        summary:
          "Step up to the live broadcast podium to defend criticized clients, feud with stubborn club boards, or launch Ballon d'Or PR campaigns.",
        mechanics: [
          "4 live podium stances: Shield Client (+15 Trust), Boardroom Feud (+22% Transfer Leverage), Call Out Rival, and Ballon d'Or PR Blitz (+25% Buzz)",
          "Dynamic teleprompter quote preview tailored to your selected client and club",
          "Generates immediate global headlines and market value inflation",
        ],
        highlightMetric: "4 Live Broadcast Stances",
      },
      {
        index: "04",
        title: "Agency Staff Directives & International Tournament Windfalls",
        kicker: "HQ Operations & Summer Cups",
        kickerColor: "text-sky-800 dark:text-sky-400",
        summary:
          "Assign specialized operational directives to your hired staff and earn lucrative bonuses when clients shine at summer international tournaments.",
        mechanics: [
          "Assign hired staff to Contract Clause Shark, Wonderkid Growth Coordinator, Boardroom PR Enforcer, or Rival Poaching Shield",
          "Clients with 74+ OVR earn summer World Cup & Continental Championship call-ups (+Caps, +Goals, +Market Value)",
          "Tournament winners add major international silverware to their dossier and pay direct agency trophy commissions",
        ],
        highlightMetric: "Staff Perks & World Cup Bonuses",
      },
    ],
  };

  const activeFeatures = featuresByCategory[activeCategory];

  return (
    <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-6 overflow-y-auto custom-scrollbar">
      <div className="paper-bg rounded-t-3xl sm:rounded-2xl border border-[var(--border-color)] shadow-2xl max-w-5xl w-full flex flex-col max-h-[92dvh] overflow-hidden sm:my-auto pb-safe">
        {/* Top Header */}
        <div className="p-4 sm:p-6 border-b border-[var(--border-color)] paper-darker flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 flex-wrap">
                <span>Official Gameplay Almanac</span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--text-secondary)]">4 Game Modes</span>
              </div>
              <h2 className="text-base sm:text-2xl font-black text-[var(--text-primary)] tracking-tight mt-0.5 truncate">
                Gameplay Systems & Simulation Compendium
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Almanac"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl paper-bg hover:opacity-80 border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0 cursor-pointer"
            title="Close Almanac"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Selector Tabs */}
        <div className="px-4 sm:px-6 pt-3 pb-3 border-b border-[var(--border-color)] paper-darker flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0 overflow-x-auto scrollbar-none">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`min-h-[48px] shrink-0 w-56 sm:w-auto p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                  isSelected
                    ? cat.activeClass
                    : "paper-bg border-[var(--border-color)] opacity-75 hover:opacity-100"
                }`}
              >
                <div className="p-2 rounded-lg paper-darker border border-[var(--border-color)] shrink-0 mt-0.5">
                  {cat.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-[var(--text-primary)] truncate">
                    {cat.label}
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)] truncate mt-0.5">
                    {cat.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Feature Cards Body */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-4 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeFeatures.map((feat, idx) => (
              <div
                key={feat.title}
                className={`p-5 rounded-xl paper-darker border border-[var(--border-color)] flex flex-col justify-between gap-4 ${
                  activeFeatures.length === 3 && idx === 2 ? "md:col-span-2" : ""
                }`}
              >
                <div className="space-y-3">
                  {/* Unboxed Editorial Metadata Header */}
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-color)] text-[11px] font-mono font-bold uppercase tracking-wider flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--text-muted)] tabular-nums">{feat.index}.</span>
                      <span className={feat.kickerColor}>{feat.kicker}</span>
                    </div>
                    <span className="text-[var(--text-secondary)] tabular-nums">
                      {feat.highlightMetric}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
                    {feat.title}
                  </h3>

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {feat.summary}
                  </p>

                  <div className="p-3.5 rounded-lg paper-bg border border-[var(--border-color)] space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-secondary)] block font-mono">
                      How It Works In-Game
                    </span>
                    <ul className="space-y-1.5">
                      {feat.mechanics.map((m, i) => (
                        <li
                          key={i}
                          className="text-xs text-[var(--text-primary)] flex items-start gap-2 leading-relaxed"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Bar */}
        <div className="p-4 sm:p-5 border-t border-[var(--border-color)] paper-darker flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <span>
              Want complete formulas, positional weight tables, and chapter-by-chapter strategy?
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {onOpenFullGuide && (
              <button
                onClick={() => {
                  onClose();
                  onOpenFullGuide();
                }}
                className="px-4 py-2.5 min-h-[40px] rounded-lg paper-bg hover:opacity-85 text-[var(--text-primary)] border border-[var(--border-color)] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                <span>Open Full Game Guide</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-5 py-2.5 min-h-[40px] rounded-lg bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-90 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Continue to Game</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
