import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Trophy,
  Award,
  Sparkles,
  Heart,
  Code2,
  CheckCircle2,
  Database,
  Globe2,
  Layers,
  Cpu,
  Palette,
  Music,
  BarChart3,
  X,
  UserCheck,
  ShieldCheck,
  Zap,
  BookmarkCheck
} from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreditsModal({ isOpen, onClose }: Props) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto custom-scrollbar">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
          className="relative z-50 w-full max-w-3xl paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden sm:my-auto max-h-[92dvh] flex flex-col pb-safe"
        >
          {/* Header Banner */}
          <div className="relative p-5 sm:p-8 paper-darker border-b border-[var(--border-color)] overflow-hidden shrink-0">
            <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
              <Trophy className="w-36 h-36 text-amber-500" />
            </div>

            <div className="flex items-start justify-between gap-3 relative z-10">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shadow-sm shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                      Official Credits & Acknowledgements
                    </span>
                    <span className="text-[10px] font-bold text-[var(--text-muted)]">v2.0</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-display tracking-wide uppercase mt-1 truncate">
                    Football Legacy
                  </h2>
                </div>
              </div>

              <button
                onClick={onClose}
                aria-label="Close credits"
                className="min-w-[44px] min-h-[44px] rounded-xl paper-bg hover:paper-darker border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center transition cursor-pointer shrink-0"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Content Body */}
          <div className="p-6 sm:p-8 overflow-y-auto custom-scrollbar space-y-8 flex-1">
            
            {/* CORE PRODUCTION TEAM */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Lead Creators & Core Team
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Maker / Creator Card */}
                <div className="p-5 rounded-2xl paper-darker border-2 border-indigo-500/40 relative overflow-hidden shadow-sm group hover:border-indigo-500 transition-all">
                  <div className="absolute top-0 right-0 p-3 opacity-15 group-hover:opacity-25 transition-opacity">
                    <Code2 className="w-16 h-16 text-indigo-500" />
                  </div>
                  <div className="flex items-center gap-3 mb-3 relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-sm shadow-md">
                      AM
                    </div>
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-wider text-indigo-500">
                        Creator & Game Maker
                      </div>
                      <h4 className="text-base font-extrabold text-[var(--text-primary)]">
                        Amine Mahdi
                      </h4>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed relative z-10">
                    Game Design, Simulation Architecture, Probabilistic Match Engine, Positional Archetypes, Multi-Theme System & Frontend Engineering.
                  </p>
                </div>

                {/* Lead Tester Card */}
                <div className="p-5 rounded-2xl paper-darker border-2 border-emerald-500/40 relative overflow-hidden shadow-sm group hover:border-emerald-500 transition-all">
                  <div className="absolute top-0 right-0 p-3 opacity-15 group-hover:opacity-25 transition-opacity">
                    <ShieldCheck className="w-16 h-16 text-emerald-500" />
                  </div>
                  <div className="flex items-center gap-3 mb-3 relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-md">
                      KM
                    </div>
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-wider text-emerald-500">
                        Lead Game Tester & QA
                      </div>
                      <h4 className="text-base font-extrabold text-[var(--text-primary)]">
                        Kamel Mahdi
                      </h4>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed relative z-10">
                    Gameplay Balancing, Simulation Rigor & Edge-Case Testing, Match Engine Difficulty Calibration, Trophy Path Validation & Quality Assurance.
                  </p>
                </div>
              </div>
            </div>

            {/* ATTRIBUTIONS & OFFICIAL FOOTBALL SOURCES */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-2">
                  <Database className="w-4 h-4 text-blue-500" />
                  Official Football Sources, Data & Media Attributions
                </h3>
                <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  Verified Archives
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 1. Logos & Crests */}
                <div className="p-4 rounded-xl paper-darker border border-cyan-500/30 flex flex-col justify-between space-y-2.5">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Globe2 className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-500 border border-cyan-500/20 inline-block">
                        Club & Federation Badges
                      </span>
                      <h5 className="text-xs font-bold text-[var(--text-primary)] mt-1">
                        Logos, Emblems & National Flags
                      </h5>
                    </div>
                  </div>
                  <ul className="text-[11px] text-[var(--text-secondary)] space-y-1 pl-1 list-disc list-inside leading-relaxed">
                    <li><strong>FotMob API & CDN</strong>: Official club crests, tournament shields, and squad assets.</li>
                    <li><strong>FlagCDN</strong>: Vector-accurate international country flags for all 200+ FIFA associations.</li>
                    <li><strong>Sports Heraldry Commons</strong>: Historical retro badges and federation crest archives.</li>
                  </ul>
                </div>

                {/* 2. Awards & Accolades */}
                <div className="p-4 rounded-xl paper-darker border border-amber-500/30 flex flex-col justify-between space-y-2.5">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Trophy className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 inline-block">
                        Individual Accolades
                      </span>
                      <h5 className="text-xs font-bold text-[var(--text-primary)] mt-1">
                        Trophy Criteria & Award Voting Models
                      </h5>
                    </div>
                  </div>
                  <ul className="text-[11px] text-[var(--text-secondary)] space-y-1 pl-1 list-disc list-inside leading-relaxed">
                    <li><strong>France Football</strong>: Ballon d'Or point system, voting tiers, and gala prestige algorithms.</li>
                    <li><strong>FIFA Awards</strong>: The Best Men's Player, FIFA Puskás Award, and World Cup Golden Ball.</li>
                    <li><strong>European Sports Media (ESM)</strong>: European Golden Shoe league coefficient multipliers.</li>
                    <li><strong>UEFA & Tuttosport</strong>: UEFA Player of the Year, Golden Boy, and Positional Awards.</li>
                  </ul>
                </div>

                {/* 3. Competitions & Formats */}
                <div className="p-4 rounded-xl paper-darker border border-indigo-500/30 flex flex-col justify-between space-y-2.5">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 inline-block">
                        Tournaments & Leagues
                      </span>
                      <h5 className="text-xs font-bold text-[var(--text-primary)] mt-1">
                        Competition Formats & Stage Progression
                      </h5>
                    </div>
                  </div>
                  <ul className="text-[11px] text-[var(--text-secondary)] space-y-1 pl-1 list-disc list-inside leading-relaxed">
                    <li><strong>UEFA</strong>: Champions League (Swiss-system / groups & knockouts), Europa League, Super Cup & EURO.</li>
                    <li><strong>FIFA & CONMEBOL</strong>: FIFA World Cup, Club World Cup, Copa América & Copa Libertadores.</li>
                    <li><strong>Top Domestic Federations</strong>: Premier League, FA Cup, EFL Cup, La Liga, Copa del Rey, Serie A, Bundesliga & Ligue 1.</li>
                  </ul>
                </div>

                {/* 4. Official Records & Hall of Fame */}
                <div className="p-4 rounded-xl paper-darker border border-emerald-500/30 flex flex-col justify-between space-y-2.5">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 inline-block">
                        History & Milestones
                      </span>
                      <h5 className="text-xs font-bold text-[var(--text-primary)] mt-1">
                        World Records & Historical Leaderboards
                      </h5>
                    </div>
                  </div>
                  <ul className="text-[11px] text-[var(--text-secondary)] space-y-1 pl-1 list-disc list-inside leading-relaxed">
                    <li><strong>RSSSF (Rec.Sport.Soccer Statistics)</strong>: All-time career goals, international caps, and milestone archives.</li>
                    <li><strong>IFFHS (History & Statistics)</strong>: Century clubs, world top goalscorer annals, and continental rankings.</li>
                    <li><strong>Guinness World Records & League Books</strong>: Single-season goal records, calendar-year highs, and trophy hauls.</li>
                  </ul>
                </div>

                {/* 5. Player Attributes & Analytics */}
                <div className="p-4 rounded-xl paper-darker border border-blue-500/30 flex flex-col justify-between space-y-2.5 sm:col-span-2">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 mt-0.5">
                      <BookmarkCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 border border-blue-500/20 inline-block">
                        Analytics & Valuations
                      </span>
                      <h5 className="text-xs font-bold text-[var(--text-primary)] mt-1">
                        Performance Metrics & Market Economics
                      </h5>
                    </div>
                  </div>
                  <ul className="text-[11px] text-[var(--text-secondary)] space-y-1 pl-1 list-disc list-inside leading-relaxed">
                    <li><strong>Opta / StatsPerform & Sofascore</strong>: Expected metrics (xG, xA, key passes, shot conversion rates, tackle success, and match rating algorithms).</li>
                    <li><strong>Transfermarkt & FIFPRO</strong>: Market valuation elasticity, contract wage structures, aging curves, and player prestige indices.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* ENGINE ARCHITECTURE & TECHNOLOGIES */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-4 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-purple-500" />
                Engine Architecture & Frameworks
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] text-center">
                  <div className="text-indigo-500 font-extrabold text-xs">React 18 & TypeScript</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Component Engine</div>
                </div>

                <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] text-center">
                  <div className="text-indigo-500 font-extrabold text-xs">Motion</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Spring Physics & Transitions</div>
                </div>

                <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] text-center">
                  <div className="text-indigo-500 font-extrabold text-xs">Tailwind CSS</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Multi-Theme Skinning</div>
                </div>

                <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] text-center">
                  <div className="text-indigo-500 font-extrabold text-xs">Web Audio & Canvas</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Procedural Sound & Visuals</div>
                </div>

                <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] text-center">
                  <div className="text-indigo-500 font-extrabold text-xs">Recharts & D3</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Analytical Trajectories</div>
                </div>

                <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] text-center">
                  <div className="text-indigo-500 font-extrabold text-xs">Lucide Icons</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Vector Iconography</div>
                </div>
              </div>
            </div>

            {/* THANK YOU FOOTER */}
            <div className="p-5 rounded-2xl paper-darker border border-amber-500/30 text-center relative overflow-hidden">
              <div className="flex items-center justify-center gap-1.5 text-amber-600 font-black text-xs uppercase tracking-widest mb-1.5">
                <Heart className="w-4 h-4 fill-amber-500 text-amber-500 inline" /> Dedicated to the Beautiful Game
              </div>
              <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                Thank you for playing Football Legacy! Build your career, conquer continental stages, and cement your status among the all-time legends.
              </p>
            </div>

          </div>

          {/* Modal Footer Controls */}
          <div className="p-4 sm:p-5 paper-darker border-t border-[var(--border-color)] flex items-center justify-between shrink-0">
            <div className="text-[10px] font-bold text-[var(--text-faint)] uppercase tracking-wider">
              Crafted by Amine Mahdi • Tested by Kamel Mahdi
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-md cursor-pointer"
            >
              Close Credits
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
