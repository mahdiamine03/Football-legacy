import React, { useState, useRef, useEffect } from "react";
import {
  X,
  BookOpen,
  Trophy,
  DollarSign,
  Zap,
  HelpCircle,
  Shield,
  Phone,
  Eye,
  Tv,
  Flame,
  Award,
  Layers,
  Sparkles,
  Search,
  CheckCircle2,
  TrendingUp,
  Clock,
  Compass,
  Volume2,
  Square,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  isNarrationSupported,
  extractReadableSegmentsFromElement,
  speakNarrationSegments,
  stopNarration,
  subscribeNarrationState,
  getNarrationState,
  primeNarrationOnGesture,
} from "../../utils/tutorialNarration";
import { playSound } from "../../utils/audio";

interface Props {
  onClose: () => void;
  defaultTab?: "OVERVIEW" | "MILLIONAIRE" | "CHALLENGES" | "MINIGAMES" | "LIFELINES";
}

export function QuizHowToPlayModal({ onClose, defaultTab = "OVERVIEW" }: Props) {
  const [activeTab, setActiveTab] = useState<
    "OVERVIEW" | "MILLIONAIRE" | "CHALLENGES" | "MINIGAMES" | "LIFELINES"
  >(defaultTab);
  const [narrationState, setNarrationState] = useState(() => getNarrationState());
  const contentBodyRef = useRef<HTMLDivElement | null>(null);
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
  }, [activeTab]);

  const isNarrating =
    narrationState.status === "speaking" || narrationState.status === "paused";

  const handleToggleNarrateTab = () => {
    primeNarrationOnGesture();
    playSound("click");
    if (isNarrating) {
      stopNarration();
      return;
    }
    const segments = extractReadableSegmentsFromElement(contentBodyRef.current);
    if (segments.length > 0) {
      speakNarrationSegments(segments, { force: true });
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          className="w-full max-w-4xl paper-bg border-2 border-amber-500/40 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]"
        >
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-[var(--border-color)] flex items-center justify-between gap-4 bg-gradient-to-r from-amber-500/10 via-[var(--bg-secondary)] to-indigo-500/10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-xl font-black font-display text-[var(--text-primary)]">
                  FOOTBALL LEGACY QUIZ • HOW TO PLAY
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Rules, scoring system, lifeline mechanics, and challenge strategies
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {narrationSupported && (
                <button
                  type="button"
                  onClick={handleToggleNarrateTab}
                  className={`min-h-[40px] px-3 py-2 rounded-2xl border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                    isNarrating
                      ? "bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-400"
                      : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-amber-500/40"
                  }`}
                  title={isNarrating ? "Stop reading guide" : "Read this section aloud"}
                >
                  {isNarrating ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span className="hidden sm:inline">Listen</span>
                    </>
                  )}
                </button>
              )}

              <button
                onClick={() => {
                  stopNarration();
                  onClose();
                }}
                aria-label="Close How to Play"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl paper-darker border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 px-4 sm:px-6 py-2.5 border-b border-[var(--border-color)] overflow-x-auto shrink-0 bg-[var(--bg-secondary)] scrollbar-none">
            <button
              onClick={() => setActiveTab("OVERVIEW")}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all shrink-0 whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === "OVERVIEW"
                  ? "bg-amber-500 text-slate-950 shadow-md"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Overview & IQ</span>
            </button>

            <button
              onClick={() => setActiveTab("MILLIONAIRE")}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all shrink-0 whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === "MILLIONAIRE"
                  ? "bg-amber-500 text-slate-950 shadow-md"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Millionaire Ladder</span>
            </button>

            <button
              onClick={() => setActiveTab("CHALLENGES")}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all shrink-0 whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === "CHALLENGES"
                  ? "bg-amber-500 text-slate-950 shadow-md"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Gauntlet Runs</span>
            </button>

            <button
              onClick={() => setActiveTab("MINIGAMES")}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all shrink-0 whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === "MINIGAMES"
                  ? "bg-amber-500 text-slate-950 shadow-md"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>10 Mini-Games</span>
            </button>

            <button
              onClick={() => setActiveTab("LIFELINES")}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all shrink-0 whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === "LIFELINES"
                  ? "bg-amber-500 text-slate-950 shadow-md"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Lifelines & Tips</span>
            </button>
          </div>

          {/* Tab Content */}
          <div
            ref={contentBodyRef}
            className="p-4 sm:p-7 overflow-y-auto space-y-6 text-sm text-[var(--text-secondary)] leading-relaxed flex-1"
          >
            {/* TAB 1: OVERVIEW & IQ */}
            {activeTab === "OVERVIEW" && (
              <div className="space-y-6">
                <div className="p-5 rounded-3xl paper-bg border border-amber-500/30 space-y-2">
                  <h4 className="text-base font-black font-display text-[var(--text-primary)] flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    The Football IQ & Legacy Progression
                  </h4>
                  <p className="text-xs sm:text-sm">
                    Every correct answer across Gauntlet, Challenge Runs, Daily Cup, and Millionaire grants{" "}
                    <strong className="text-amber-700 dark:text-amber-400">Football IQ XP</strong>. As your IQ grows, you advance across 8 unified knowledge ranks and unlock Legendary Player Cards and Museum Relics.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl paper-darker border border-[var(--border-color)] space-y-2">
                    <span className="text-xs font-bold font-mono text-amber-700 dark:text-amber-400 uppercase flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4" /> 8-Tier IQ Rank Hierarchy
                    </span>
                    <ul className="text-xs space-y-1 text-[var(--text-muted)]">
                      <li>• <strong>Casual Viewer</strong> (0 – 499 IQ)</li>
                      <li>• <strong>Football Fan</strong> (500 – 1,499 IQ)</li>
                      <li>• <strong>Dedicated Fan</strong> (1,500 – 3,499 IQ)</li>
                      <li>• <strong>Football Expert</strong> (3,500 – 7,499 IQ)</li>
                      <li>• <strong>Analyst</strong> (7,500 – 14,999 IQ)</li>
                      <li>• <strong>Historian</strong> (15,000 – 27,999 IQ)</li>
                      <li>• <strong>Football Encyclopedia</strong> (28,000 – 49,999 IQ)</li>
                      <li>• <strong>Football Legend</strong> (50,000+ IQ)</li>
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl paper-darker border border-[var(--border-color)] space-y-2">
                    <span className="text-xs font-bold font-mono text-indigo-700 dark:text-indigo-400 uppercase flex items-center gap-1.5">
                      <Award className="w-4 h-4" /> Unlocks & Collection
                    </span>
                    <ul className="text-xs space-y-1 text-[var(--text-muted)]">
                      <li>• <strong>Legendary Player Cards</strong>: Collect Pelé, Maradona, Zidane, Cruyff, Maldini, and modern greats.</li>
                      <li>• <strong>Museum Relics</strong>: Golden boots, vintage matchballs, Ballon d'Or trophies, and tactical boards.</li>
                      <li>• <strong>Historical Badges</strong>: Awarded for perfect runs, million-euro bankings, and daily streaks.</li>
                      <li>• <strong>Post-Question Dossiers</strong>: Comprehensive historical lore and tactical breakdowns after every question.</li>
                    </ul>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                  <Flame className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <strong className="text-orange-700 dark:text-orange-400 font-bold block">Streak Combo Multipliers:</strong>
                    <span>
                      In Challenge Runs, consecutive correct answers stack combo multipliers up to <strong className="text-amber-700 dark:text-amber-300">2.5x</strong>. Maintain your focus to skyrocket your run points!
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: MILLIONAIRE LADDER */}
            {activeTab === "MILLIONAIRE" && (
              <div className="space-y-6">
                <div className="p-5 rounded-3xl paper-bg border border-amber-500/30 space-y-2">
                  <h4 className="text-base font-black font-display text-[var(--text-primary)] flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    How Football Millionaire Works
                  </h4>
                  <p className="text-xs sm:text-sm">
                    Climb the classic 20-tier question ladder from €100 up to the grand €1,000,000 jackpot. Difficulty follows a dedicated, fixed progressive curve across 4 distinct stages of 5 questions each — from accessible early openers to immortal football archives.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-2xl paper-darker border border-amber-500/30 space-y-1 text-center">
                    <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold">Checkpoint 1</span>
                    <div className="text-base sm:text-lg font-black font-mono text-emerald-700 dark:text-emerald-400">€1,000</div>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      Level 5 (€1,000) locks in your 1st safety net.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl paper-darker border border-amber-500/30 space-y-1 text-center">
                    <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold">Checkpoint 2</span>
                    <div className="text-base sm:text-lg font-black font-mono text-emerald-700 dark:text-emerald-400">€32,000</div>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      Level 10 (€32,000) locks in continental safety.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl paper-darker border border-amber-500/30 space-y-1 text-center">
                    <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold">Checkpoint 3</span>
                    <div className="text-base sm:text-lg font-black font-mono text-emerald-700 dark:text-emerald-400">€300,000</div>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      Level 15 (€300,000) locks in grandmaster safety.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl paper-darker border border-amber-500/30 space-y-1 text-center">
                    <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold">Jackpot</span>
                    <div className="text-base sm:text-lg font-black font-mono text-amber-700 dark:text-amber-400">€1,000,000</div>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      Conquer Level 20 to become a Millionaire!
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl paper-darker border border-[var(--border-color)] space-y-2">
                  <h5 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)]">
                    Walk Away vs Risk It All
                  </h5>
                  <p className="text-xs text-[var(--text-muted)]">
                    Uncertain about a question? You can hit <strong>"Walk Away"</strong> at any moment to secure your current banked prize without risking dropping back to the last safety checkpoint. Preserving unused lifelines awards an extra IQ bonus!
                  </p>
                </div>
              </div>
            )}

            {/* TAB 3: CHALLENGE GAUNTLETS */}
            {activeTab === "CHALLENGES" && (
              <div className="space-y-6">
                <div className="p-5 rounded-3xl paper-bg border border-amber-500/30 space-y-2">
                  <h4 className="text-base font-black font-display text-[var(--text-primary)] flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-400" />
                    Expedition Gauntlet Runs
                  </h4>
                  <p className="text-xs sm:text-sm">
                    Unlike standalone questions, Challenge Runs are procedural multi-stage gauntlets where every stage tests a different football skill. Finish the run to receive an official Letter Grade (S+, S, A, B, C) and IQ evaluation!
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-black text-[var(--text-primary)]">
                      <span>👑</span> The Grand Football Gauntlet
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      10 progressive stages rotating through Detective Clues, Transfer routes, Stat Battles, Missing links, and Heritage lore.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-black text-[var(--text-primary)]">
                      <span>🕵️</span> Scout's Detective Run
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      8 progressive "Who Am I" mystery player dossiers. Reveal fewer clues to score maximum detective bonus.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-black text-[var(--text-primary)]">
                      <span>🗺️</span> The Journeyman Path Run
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      8 authentic transfer sequence paths and timeline milestone challenges across European leagues.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-black text-[var(--text-primary)]">
                      <span>📊</span> Stat Supreme Gauntlet
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      10 statistical duels and Higher/Lower streak battles matching verified competition records.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-black text-[var(--text-primary)]">
                      <span>💰</span> Mercato Mastermind Run
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      8 blockbuster transfer valuations and deadline-day fee negotiations.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-black text-[var(--text-primary)]">
                      <span>💀</span> Sudden Death Survival
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      3 strikes and you're out! Multipliers increase with every correct step.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: 10 MINI-GAMES */}
            {activeTab === "MINIGAMES" && (
              <div className="space-y-4">
                <h4 className="text-base font-black font-display text-[var(--text-primary)] flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  10 Specialized Quiz Categories
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <strong className="text-amber-400 font-bold block">1. Who Am I? (Detective Clues)</strong>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Reveal progressive clues: Nationality, Playing Position, Debut Club, European Trophies, and Iconic Nicknames. Solving with 1 clue awards up to 1,000 points!
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <strong className="text-amber-400 font-bold block">2. Career Path</strong>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Follow the exact club sequence timeline from academy to retirement and identify the football legend.
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <strong className="text-amber-400 font-bold block">3. The Missing Link</strong>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      A famous player's career has a masked mystery club. Select the missing team from 4 options.
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <strong className="text-amber-400 font-bold block">4. Head-to-Head Stat Comparison</strong>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Compare two legends in specific records: All-time Champions League goals, international caps, or Ballon d'Or podiums.
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <strong className="text-amber-400 font-bold block">5. Higher or Lower</strong>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Determine if a target player's record (e.g. World Cup goals) is Higher or Lower than a reference legend.
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <strong className="text-amber-400 font-bold block">6. Transfer Market Master</strong>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Guess real-world transfer fees, buying clubs, or inflation-adjusted record valuations.
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <strong className="text-amber-400 font-bold block">7. Era Time Machine</strong>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Decade-locked historical trivia: 1980s classic football, 1990s Serie A golden age, 2000s Galácticos, and 2010s tiki-taka.
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                    <strong className="text-amber-400 font-bold block">8. 60-Second Typing Sprint</strong>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Type as many qualifying names as possible before the clock expires (e.g., Champions League winning managers, Ballon d'Or winners).
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: LIFELINES & STRATEGY */}
            {activeTab === "LIFELINES" && (
              <div className="space-y-5">
                <h4 className="text-base font-black font-display text-[var(--text-primary)] flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-400" />
                  Millionaire Lifelines Guide
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl paper-darker border border-[var(--border-color)] flex items-start gap-3">
                    <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 font-bold text-sm">50:50</span>
                    <div className="text-xs space-y-1">
                      <strong className="text-[var(--text-primary)] font-bold block">50 / 50 Lifeline</strong>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Instantly eliminates two incorrect options, leaving the correct answer and one distractor.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl paper-darker border border-[var(--border-color)] flex items-start gap-3">
                    <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 font-bold text-sm">👑</span>
                    <div className="text-xs space-y-1">
                      <strong className="text-[var(--text-primary)] font-bold block">Ask The Legend</strong>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Consult Johan Cruyff, Pelé, or Sir Alex Ferguson. Their response gives tactical insights and probability estimates.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl paper-darker border border-[var(--border-color)] flex items-start gap-3">
                    <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400 font-bold text-sm">📺</span>
                    <div className="text-xs space-y-1">
                      <strong className="text-[var(--text-primary)] font-bold block">VAR Review</strong>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Sends the question to the video review booth to highlight the highest probability official outcome.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl paper-darker border border-[var(--border-color)] flex items-start gap-3">
                    <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 font-bold text-sm">📋</span>
                    <div className="text-xs space-y-1">
                      <strong className="text-[var(--text-primary)] font-bold block">Scout Report</strong>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Accesses your club scouting department's confidence breakdown across all 4 options.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl paper-darker border border-[var(--border-color)] flex items-start gap-3">
                    <span className="p-2 rounded-xl bg-purple-500/10 text-purple-400 font-bold text-sm">📞</span>
                    <div className="text-xs space-y-1">
                      <strong className="text-[var(--text-primary)] font-bold block">Agent Call</strong>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Ring a high-profile agent for insider gossip and strong hints on transfer and career trivia.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 sm:p-5 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between shrink-0">
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Pro-Tip: Play the Daily Cup every day to boost your Football IQ!
            </span>

            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black uppercase tracking-wider shadow-md transition-colors"
            >
              Got It, Let's Play!
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
