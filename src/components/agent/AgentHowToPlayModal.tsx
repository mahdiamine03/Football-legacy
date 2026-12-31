import React, { useState, useRef, useEffect } from "react";
import {
  BookOpen,
  X,
  Briefcase,
  Users,
  ArrowRightLeft,
  Trophy,
  Compass,
  Radio,
  Building2,
  Scale,
  Award,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Shield,
  Star,
  Zap,
  Flame,
  ChevronRight,
  TrendingUp,
  GraduationCap,
  Volume2,
  Square,
} from "lucide-react";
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
  isOpen?: boolean;
  onClose: () => void;
  onNavigateTab?: (tabId: string) => void;
}

type GuideSection =
  | "overview"
  | "clients"
  | "transfers"
  | "sponsors"
  | "poaching"
  | "scouting"
  | "media"
  | "licensing"
  | "tips";

export const AgentHowToPlayModal: React.FC<Props> = ({ isOpen, onClose, onNavigateTab }) => {
  const [activeSection, setActiveSection] = useState<GuideSection>("overview");
  const [narrationState, setNarrationState] = useState(() => getNarrationState());
  const sectionBodyRef = useRef<HTMLDivElement | null>(null);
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
  }, [activeSection, isOpen]);

  if (isOpen !== undefined && !isOpen) return null;

  const isNarrating = narrationState.status === "speaking" || narrationState.status === "paused";

  const handleToggleNarrateSection = () => {
    primeNarrationOnGesture();
    playSound("click");
    if (isNarrating) {
      stopNarration();
      return;
    }
    const segments = extractReadableSegmentsFromElement(sectionBodyRef.current);
    if (segments.length > 0) {
      speakNarrationSegments(segments, { force: true });
    }
  };

  const sections: { id: GuideSection; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: "overview", label: "Core Loop & Revenue", icon: <Briefcase className="w-4 h-4 text-emerald-400" /> },
    { id: "clients", label: "Clients, Trust & Morale", icon: <Users className="w-4 h-4 text-sky-400" /> },
    { id: "transfers", label: "Transfers & Deadline Day", icon: <ArrowRightLeft className="w-4 h-4 text-purple-400" />, badge: "LIVE" },
    { id: "sponsors", label: "Brand Sponsors & Boots", icon: <Award className="w-4 h-4 text-amber-400" /> },
    { id: "poaching", label: "Rival Warfare & Poaching", icon: <Trophy className="w-4 h-4 text-yellow-400" />, badge: "WAR" },
    { id: "scouting", label: "Wonderkid Academies", icon: <Compass className="w-4 h-4 text-teal-400" /> },
    { id: "media", label: "Media Leaks & Dominoes", icon: <Radio className="w-4 h-4 text-rose-400" /> },
    { id: "licensing", label: "Regulations, FIFA & HQ", icon: <Scale className="w-4 h-4 text-indigo-400" />, badge: "RULES" },
    { id: "tips", label: "10 Super-Agent Rules", icon: <Star className="w-4 h-4 text-amber-300" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-6 animate-fade-in overflow-y-auto custom-scrollbar">
      <div className="paper-darker rounded-t-3xl sm:rounded-2xl border-2 border-[var(--border-color)] shadow-2xl max-w-5xl w-full flex flex-col max-h-[92vh] overflow-hidden my-auto pb-safe">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-mono">
                  Official Rulebook
                </span>
                <span className="text-xs text-[var(--text-muted)] font-medium">Football Legacy Agent Mode</span>
              </div>
              <h2 className="text-base sm:text-xl font-black text-[var(--text-primary)] truncate">
                Super-Agent Playbook & Strategic Guide
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {narrationSupported && (
              <button
                type="button"
                onClick={handleToggleNarrateSection}
                className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  isNarrating
                    ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-400"
                    : "paper-bg border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-emerald-500/40"
                }`}
                title={isNarrating ? "Stop reading section" : "Read this playbook section aloud"}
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
              className="min-w-[44px] min-h-[44px] p-2 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex items-center justify-center shrink-0 cursor-pointer"
              title="Close Guide"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Layout */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          {/* Navigation Sidebar */}
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-[var(--border-color)] paper-bg p-3 space-y-0 md:space-y-1 overflow-x-auto md:overflow-y-auto shrink-0 flex md:flex-col gap-1.5 scrollbar-none">
            {sections.map((sec) => {
              const isSelected = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveSection(sec.id)}
                  className={`md:w-full text-left px-3 min-h-[44px] py-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-bold transition-all whitespace-nowrap md:whitespace-normal shrink-0 ${
                    isSelected
                      ? "bg-emerald-500 text-slate-950 shadow-md font-black"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-darker"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {sec.icon}
                    <span>{sec.label}</span>
                  </div>
                  {sec.badge && (
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.2 rounded uppercase ${
                        isSelected
                          ? "bg-slate-950/30 text-slate-950"
                          : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                      }`}
                    >
                      {sec.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Section Body */}
          <div
            ref={sectionBodyRef}
            className="flex-1 p-5 sm:p-7 overflow-y-auto custom-scrollbar space-y-6"
          >
            {/* 1. OVERVIEW & REVENUE */}
            {activeSection === "overview" && (
              <div className="space-y-5 animate-fade-in">
                <div className="border-b border-[var(--border-color)] pb-3">
                  <h3 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-emerald-400" />
                    1. The Super-Agent Empire: Core Loop & Financials
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Unlike Player Career where you control a single footballer, Agent Mode puts you in command of an entire sports management empire representing dozens of players across global football.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 paper-bg rounded-xl border border-emerald-500/30 space-y-1.5">
                    <div className="flex items-center gap-2 text-emerald-400 font-black text-xs">
                      <DollarSign className="w-4 h-4" /> Transfer Commissions
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      You earn a lump-sum commission (typically 5% to 15%) on every permanent transfer fee negotiated between clubs. Mega-deals netting €80M+ can inject €8M–€12M into your agency in one stroke.
                    </p>
                  </div>

                  <div className="p-3.5 paper-bg rounded-xl border border-sky-500/30 space-y-1.5">
                    <div className="flex items-center gap-2 text-sky-400 font-black text-xs">
                      <TrendingUp className="w-4 h-4" /> Weekly Wage Cuts
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      Every week, your clients pay you an agreed agent fee cut (10% standard) from their club salary. As your roster expands to elite stars on €200k/week, weekly passive revenue compounds exponentially.
                    </p>
                  </div>

                  <div className="p-3.5 paper-bg rounded-xl border border-amber-500/30 space-y-1.5">
                    <div className="flex items-center gap-2 text-amber-400 font-black text-xs">
                      <Award className="w-4 h-4" /> Commercial Endorsements
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      Negotiate multi-million euro boot contracts (Nike, Adidas) and luxury sponsorships. Your agency takes an annual commission cut (10%–25%) plus up-front signing bonuses.
                    </p>
                  </div>
                </div>

                <div className="p-4 paper-darker rounded-xl border border-[var(--border-color)] space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                    <Zap className="w-4 h-4" /> Weekly Action Points (AP) System
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    You have a pool of <strong>Action Points (AP)</strong> each week (3 to 6 depending on your agency upgrades). Use AP carefully to execute strategic operations:
                  </p>
                  <ul className="text-xs text-[var(--text-secondary)] space-y-1.5 list-disc list-inside">
                    <li><strong className="text-[var(--text-primary)]">Meet Client:</strong> Boost trust (+8) and personal happiness (+5) to prevent dissatisfaction.</li>
                    <li><strong className="text-[var(--text-primary)]">Contact Club:</strong> Deepen relationships with Sporting Directors (+10) to facilitate future transfers.</li>
                    <li><strong className="text-[var(--text-primary)]">Media Leak:</strong> Leak strategic rumors to journalists to inflate market value (+8%) and force club bidding wars.</li>
                    <li><strong className="text-[var(--text-primary)]">Build Agency Network:</strong> Invest time into continental scouts and boardroom networking.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 2. CLIENTS, TRUST & MORALE */}
            {activeSection === "clients" && (
              <div className="space-y-5 animate-fade-in">
                <div className="border-b border-[var(--border-color)] pb-3">
                  <h3 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                    <Users className="w-5 h-5 text-sky-400" />
                    2. Client Psychology, Morale & Emotional Crises
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Players are human beings with egos, families, and high expectations. Keeping them loyal to your agency is a full-time psychological battle.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="p-4 paper-bg rounded-xl border border-[var(--border-color)] space-y-2">
                    <h4 className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-2">
                      <Star className="w-4 h-4" /> The 3 Key Player Meters
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <div className="p-2.5 paper-darker rounded-lg border border-[var(--border-color)]">
                        <strong className="text-xs text-[var(--text-primary)] block">Trust with Agent (0–100%)</strong>
                        <p className="text-[11px] text-[var(--text-muted)] mt-1">
                          If trust drops below 50%, players will question your advice. Below 30%, rival super-agents will attempt to poach them.
                        </p>
                      </div>
                      <div className="p-2.5 paper-darker rounded-lg border border-[var(--border-color)]">
                        <strong className="text-xs text-[var(--text-primary)] block">Happiness (0–100%)</strong>
                        <p className="text-[11px] text-[var(--text-muted)] mt-1">
                          Influenced by team playtime, squad role status, wage fairness, and winning silverware.
                        </p>
                      </div>
                      <div className="p-2.5 paper-darker rounded-lg border border-[var(--border-color)]">
                        <strong className="text-xs text-[var(--text-primary)] block">Emotional State</strong>
                        <p className="text-[11px] text-[var(--text-muted)] mt-1">
                          Can shift dynamically between <em>Ecstatic</em>, <em>Satisfied</em>, <em>Unsettled</em>, <em>Frustrated</em>, or <em>Demanding Move</em>.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 paper-darker rounded-xl border border-rose-500/30 space-y-3">
                    <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> Client Crises & Emergency Interventions
                    </h4>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      Periodically, clients will suffer from acute career crises: benching by manager, media scandals, contract disputes, or burnout. Open the <strong>Crisis Manager</strong> from the dashboard to intervene:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 paper-bg rounded-lg border border-[var(--border-color)]">
                        <span className="font-bold text-amber-400 block">Private Luxury Dinner (€15k–€50k)</span>
                        <span className="text-[11px] text-[var(--text-muted)]">Calms player anger and restores immediate trust (+15).</span>
                      </div>
                      <div className="p-2.5 paper-bg rounded-lg border border-[var(--border-color)]">
                        <span className="font-bold text-sky-400 block">Media Statement Defense (€10k)</span>
                        <span className="text-[11px] text-[var(--text-muted)]">Defends player publicly in the press against manager criticism.</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 paper-bg rounded-xl border border-amber-500/30 space-y-2">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                      <GraduationCap className="w-4 h-4" /> Veteran-to-Wonderkid Mentorship & International Call-Ups
                    </h4>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      In the <strong>Contracts Hub</strong>, pair experienced veterans (age 28+) with young wonderkids (age &le;22) to grant seasonal <strong>+OVR, Potential, Composure, and Media Resilience</strong> boosts. Additionally, clients with 74+ OVR earn summer <strong>World Cup &amp; Continental Championship</strong> call-ups, boosting their market valuation and paying your agency direct international call-up and trophy bonuses!
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 3. TRANSFERS & DEADLINE DAY */}
            {activeSection === "transfers" && (
              <div className="space-y-5 animate-fade-in">
                <div className="border-b border-[var(--border-color)] pb-3">
                  <h3 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                    <ArrowRightLeft className="w-5 h-5 text-purple-400" />
                    3. Transfer Windows, Boardroom Negotiations & Live Deadline Day
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Master the high-stakes chess match of buying and selling players across European, South American, and Saudi leagues.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="p-4 paper-bg rounded-xl border border-purple-500/30 space-y-2">
                    <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider">
                      Interactive Boardroom Negotiations
                    </h4>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      When a club bids for your player, you can negotiate directly with their Sporting Director:
                    </p>
                    <ul className="text-xs text-[var(--text-secondary)] space-y-1 list-disc list-inside">
                      <li><strong>Transfer Fee:</strong> Counter-offer higher fees. If you push too far beyond market value, clubs will walk away.</li>
                      <li><strong>Player Wage:</strong> Secure higher weekly wages for your client, increasing their happiness and your ongoing percentage.</li>
                      <li><strong>Release Clause:</strong> Insert buyout clauses to give your client an escape route to elite Champions League giants.</li>
                      <li><strong>Agency Commission:</strong> Negotiate up to a 15% agency cut for closing the deal.</li>
                    </ul>
                  </div>

                  <div className="p-4 paper-darker rounded-xl border-2 border-rose-500/40 bg-rose-500/10 space-y-3">
                    <div className="flex items-center gap-2 text-rose-400 font-black text-xs uppercase tracking-wider">
                      <Clock className="w-4 h-4 animate-spin" /> Live T-Minus Deadline Day Frenzy
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      On August 31st and January 31st, enter the <strong>Deadline Day Frenzy War Room</strong>! A live countdown timer ticks down to the 23:00 CET deadline. Desperate clubs launch panic bids with inflated budgets.
                    </p>
                    <div className="p-3 paper-bg rounded-lg border border-rose-500/30 text-xs text-[var(--text-secondary)]">
                      ⚡ <em>Pro Tip:</em> Clubs with injured starters or trailing in the title race will overpay by 30% to 50% on deadline day. Use the ticking clock to squeeze maximum bonuses!
                    </div>
                  </div>

                  <div className="p-4 paper-bg rounded-xl border border-emerald-500/30 space-y-2">
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      Bosman Pre-Contracts &amp; Development Loans (+Buy Options)
                    </h4>
                    <ul className="text-xs text-[var(--text-secondary)] space-y-1.5 list-disc list-inside">
                      <li><strong>Bosman Pre-Contract (Contracts Hub):</strong> When a client has &le;1 year left on their deal, trigger a €0-fee Bosman offer from elite clubs with a +45% wage bump and massive signing bonus.</li>
                      <li><strong>Loan + Buy Option (Contracts Hub):</strong> Place U-23 prospects at elite development clubs (Ajax, Benfica, Dortmund) with a pre-agreed future buy option, earning an immediate €35,000 arrangement fee and accelerated seasonal OVR growth.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* 4. BRAND SPONSORS */}
            {activeSection === "sponsors" && (
              <div className="space-y-5 animate-fade-in">
                <div className="border-b border-[var(--border-color)] pb-3">
                  <h3 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-400" />
                    4. Commercial Endorsements, Boot Deals & Luxury Brands
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Superstars generate as much revenue off the pitch as they do on it. Build your clients into global fashion and commercial icons.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 paper-bg rounded-xl border border-[var(--border-color)] space-y-1.5">
                    <span className="text-xs font-bold text-amber-400 block">👟 Sportswear Titans</span>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Nike, Adidas, Puma, Under Armour. Exclusive boot contracts offering annual retainers and signing bonuses.
                    </p>
                  </div>
                  <div className="p-3.5 paper-bg rounded-xl border border-[var(--border-color)] space-y-1.5">
                    <span className="text-xs font-bold text-sky-400 block">⌚ Luxury Timepieces</span>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Rolex, Hublot, Tag Heuer. Only sign players with high prestige and 82+ OVR. Massive annual retainers.
                    </p>
                  </div>
                  <div className="p-3.5 paper-bg rounded-xl border border-[var(--border-color)] space-y-1.5">
                    <span className="text-xs font-bold text-emerald-400 block">⚡ Energy & Lifestyle</span>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Red Bull, Monster Energy, Gatorade. High appeal to young wonderkids, providing immediate cashflow.
                    </p>
                  </div>
                </div>

                <div className="p-4 paper-darker rounded-xl border border-[var(--border-color)] space-y-2">
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">How to Sign Deals:</h4>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Navigate to the <strong>Sponsors tab</strong>. Filter by client and browse available brand offers matching their reputation. Choose negotiation terms (Contract Duration and Agency Cut 10%–25%). Once signed, you receive an immediate signing bonus and recurring monthly cashflow.
                  </p>
                </div>
              </div>
            )}

            {/* 5. RIVAL WARFARE & POACHING */}
            {activeSection === "poaching" && (
              <div className="space-y-5 animate-fade-in">
                <div className="border-b border-[var(--border-color)] pb-3">
                  <h3 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    5. Rival Super-Agent Leaderboards & Poaching Warfare
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    You are not alone. Compete against legendary agents like Jorge Mendes (Gestifute), Jonathan Barnett (Stellar), and the Raiola Legacy.
                  </p>
                </div>

                <div className="p-4 paper-bg rounded-xl border border-yellow-500/30 space-y-3">
                  <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-wider flex items-center gap-2">
                    <Flame className="w-4 h-4" /> Covert Midnight Meetings
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    In the <strong>Rivals tab</strong>, inspect competitor agencies to view their client rosters. Look for unsettled, benched, or underpaid players marked with high poach vulnerability.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="p-2.5 paper-darker rounded-lg border border-[var(--border-color)]">
                      <strong className="text-sky-400 block mb-1">Champions League Pitch</strong>
                      <span className="text-[11px] text-[var(--text-muted)]">Promise to move them to an elite Champions League contender (+15% chance).</span>
                    </div>
                    <div className="p-2.5 paper-darker rounded-lg border border-[var(--border-color)]">
                      <strong className="text-emerald-400 block mb-1">Financial Jackpot</strong>
                      <span className="text-[11px] text-[var(--text-muted)]">Offer a €100k agency signing bonus and lower commission cut (+25% chance).</span>
                    </div>
                    <div className="p-2.5 paper-darker rounded-lg border border-[var(--border-color)]">
                      <strong className="text-amber-400 block mb-1">Brand Stardom</strong>
                      <span className="text-[11px] text-[var(--text-muted)]">Guarantee boot endorsements and commercial magazine features (+10% chance).</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 paper-darker rounded-xl border border-rose-500/30 space-y-2">
                  <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-2">
                    <Shield className="w-4 h-4" /> Defending Your Own Clients
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    If your clients become unhappy or enter the final year of their contract, rival agencies will actively try to steal them. Monitor the <strong>Poaching Defense Alarms</strong> on the leaderboard and host crisis dinners to secure their loyalty before they fire you!
                  </p>
                </div>
              </div>
            )}

            {/* 6. SCOUTING & WONDERKIDS */}
            {activeSection === "scouting" && (
              <div className="space-y-5 animate-fade-in">
                <div className="border-b border-[var(--border-color)] pb-3">
                  <h3 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                    <Compass className="w-5 h-5 text-teal-400" />
                    6. Global Scouting Networks & Wonderkid Academies
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    The secret to super-agent wealth is signing 16-year-old generational wonderkids before the rest of the world realizes their talent.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 paper-bg rounded-xl border border-[var(--border-color)] space-y-1.5">
                    <strong className="text-xs text-teal-400 block">🌍 Regional Academies</strong>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      Upgrade your academies in South America (Brazil, Argentina), West Africa (Nigeria, Ghana), and European academies. Each upgrade uncovers higher-potential prospects (up to 94 Potential).
                    </p>
                  </div>
                  <div className="p-3.5 paper-bg rounded-xl border border-[var(--border-color)] space-y-1.5">
                    <strong className="text-xs text-emerald-400 block">✍️ Pitching Representation Packages</strong>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      When signing raw prospects, balance your signing bonus, agent fee cut, and development promises. Family-oriented players value housing assistance; ambitious players demand European trials.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 7. MEDIA LEAKS */}
            {activeSection === "media" && (
              <div className="space-y-5 animate-fade-in">
                <div className="border-b border-[var(--border-color)] pb-3">
                  <h3 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                    <Radio className="w-5 h-5 text-rose-400" />
                    7. Media Manipulation, Press Leaks & Transfer Dominoes
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Control public narrative using top football journalists, Fabrizio Romano breaking tweets, and strategic media leaks.
                  </p>
                </div>

                <div className="p-4 paper-bg rounded-xl border border-rose-500/30 space-y-3">
                  <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider">
                    How Press Leaks Work:
                  </h4>
                  <ul className="text-xs text-[var(--text-secondary)] space-y-2 list-disc list-inside">
                    <li><strong>Fuel Transfer Rumors:</strong> Leak that Real Madrid or Chelsea are preparing a bid for your player. This prompts other clubs to make immediate official offers.</li>
                    <li><strong>Inflate Market Value:</strong> Successful media hype cycles temporarily boost client market value by 5% to 15%.</li>
                    <li><strong>Transfer Dominoes:</strong> One marquee sale triggers a chain reaction across clubs needing replacements. Position your clients into the domino chain!</li>
                  </ul>
                </div>

                <div className="p-4 paper-darker rounded-xl border border-amber-500/30 space-y-2">
                  <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                    <Flame className="w-4 h-4" /> Interactive Agent Press Conferences &amp; Board Feuds
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Open the <strong>Agent Press Conference &amp; Board Feuds</strong> sub-tab in the Media studio to call a live broadcast briefing (€12,000) with 4 strategic podium stances: <strong>Shield Client</strong> (+15 Trust), <strong>Boardroom Feud</strong> (+22% Transfer Leverage), <strong>Call Out Rival</strong> (Blocks Poaching), or <strong>Ballon d'Or PR Blitz</strong> (+25% Valuation &amp; Buzz).
                  </p>
                </div>
              </div>
            )}

            {/* 8. REGULATIONS, FIFA LICENSING & HQ */}
            {activeSection === "licensing" && (
              <div className="space-y-5 animate-fade-in">
                <div className="border-b border-[var(--border-color)] pb-3">
                  <h3 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                    <Scale className="w-5 h-5 text-indigo-400" />
                    8. FIFA Regulations (FFAR), Licensing & Plain-English Rules
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Understanding football law shouldn't require a law degree. Here is everything you need to know about the FIFA Football Agent Regulations (FFAR) in plain, practical terms.
                  </p>
                </div>

                {/* Why Regulations Exist */}
                <div className="p-4 paper-bg rounded-xl border border-indigo-500/30 space-y-2">
                  <h4 className="text-xs font-black text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                    <Shield className="w-4 h-4" /> Why Does Football Have Agent Rules?
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    In real football, FIFA introduced the FFAR (FIFA Football Agent Regulations) to stop rogue middlemen from exploiting young players, taking secret bribes, and gouging clubs. In the game, following these rules protects your agency's reputation, avoids fines, and unlocks higher commission tiers.
                  </p>
                </div>

                {/* The 4 License Tiers */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" /> The 4 Agency License Tiers Explained Simply
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 paper-darker rounded-xl border border-[var(--border-color)] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-amber-400 font-bold uppercase">Tier 4</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-muted)]">Starting Tier</span>
                      </div>
                      <strong className="text-xs text-[var(--text-primary)] block">Local Boutique License</strong>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        • <strong>Capacity:</strong> Up to 5 clients.<br />
                        • <strong>Commission Cap:</strong> 10% maximum cut.<br />
                        • <strong>Market Scope:</strong> Domestic lower leagues and local talent.
                      </p>
                    </div>

                    <div className="p-3.5 paper-darker rounded-xl border border-[var(--border-color)] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-sky-400 font-bold uppercase">Tier 3</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300">25+ Rep Required</span>
                      </div>
                      <strong className="text-xs text-[var(--text-primary)] block">National FA License</strong>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        • <strong>Capacity:</strong> Up to 12 clients.<br />
                        • <strong>Commission Cap:</strong> 10% maximum cut.<br />
                        • <strong>Market Scope:</strong> National top-flight first divisions (e.g. Premier League, La Liga mid-table).
                      </p>
                    </div>

                    <div className="p-3.5 paper-darker rounded-xl border border-[var(--border-color)] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">Tier 2</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">50+ Rep & €400k Funds</span>
                      </div>
                      <strong className="text-xs text-[var(--text-primary)] block">UEFA Continental License</strong>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        • <strong>Capacity:</strong> Up to 25 clients.<br />
                        • <strong>Commission Cap:</strong> 12% maximum cut.<br />
                        • <strong>Market Scope:</strong> European contenders, Champions League qualification contenders.
                      </p>
                    </div>

                    <div className="p-3.5 paper-darker rounded-xl border border-yellow-500/40 bg-yellow-500/10 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-yellow-400 font-bold uppercase">Tier 1</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-300">75+ Rep & €1M Funds</span>
                      </div>
                      <strong className="text-xs text-[var(--text-primary)] block">FIFA Global Super-Agency License</strong>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        • <strong>Capacity:</strong> Unlimited clients.<br />
                        • <strong>Commission Cap:</strong> 15% maximum cut (millions per deal).<br />
                        • <strong>Market Scope:</strong> Super-club boardrooms (Real Madrid, Man City, Bayern Munich, PSG).
                      </p>
                    </div>
                  </div>
                </div>

                {/* Plain-English Regulations Breakdown */}
                <div className="p-4 paper-bg rounded-xl border border-[var(--border-color)] space-y-3">
                  <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <BookOpen className="w-4 h-4" /> Plain-English Cheat Sheet: The 4 Big Rules
                  </h4>

                  <div className="space-y-3 text-xs">
                    {/* Rule 1 */}
                    <div className="p-3 paper-darker rounded-lg border border-[var(--border-color)] space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400 font-mono font-bold text-[10px]">Rule 1</span>
                        <strong className="text-[var(--text-primary)] text-xs">Under-18 Prodigies (Article 19: The Wonderkid Rule)</strong>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        <strong className="text-emerald-400">What it means:</strong> Teenagers under 18 CANNOT be transferred to a foreign country.
                        <br />
                        <strong className="text-sky-400">How to play it:</strong> When you discover a 16-year-old wonderkid in Brazil or Argentina, you agree on a <em>pre-contract</em>. He continues developing at his home club until his 18th birthday, then flies to Europe (exactly how Real Madrid signed Vinícius Jr and Endrick). If someone proposes an immediate illegal minor transfer, refuse it!
                      </p>
                    </div>

                    {/* Rule 2 */}
                    <div className="p-3 paper-darker rounded-lg border border-[var(--border-color)] space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 font-mono font-bold text-[10px]">Rule 2</span>
                        <strong className="text-[var(--text-primary)] text-xs">No Secret Bribes or Dual Representation</strong>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        <strong className="text-emerald-400">What it means:</strong> You work 100% for the player, NOT the buying club.
                        <br />
                        <strong className="text-sky-400">How to play it:</strong> If a club sporting director secretly whispers: <em>"We'll give your agency a €5M secret side-bonus if you force your player to accept lower wages"</em>, say NO! Secret payments violate fiduciary duty and sports ethics laws. Always negotiate the highest wage and best conditions for your client.
                      </p>
                    </div>

                    {/* Rule 3 */}
                    <div className="p-3 paper-darker rounded-lg border border-[var(--border-color)] space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-mono font-bold text-[10px]">Rule 3</span>
                        <strong className="text-[var(--text-primary)] text-xs">Buyout & Release Clauses</strong>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        <strong className="text-emerald-400">What it means:</strong> A buyout clause is a legally guaranteed exit price.
                        <br />
                        <strong className="text-sky-400">How to play it:</strong> When negotiating contract renewals, always push to insert a reasonable release clause (e.g. €60M). If a bigger club pays that exact amount, the current club CANNOT block the deal—they are legally required to let you talk to the buyer.
                      </p>
                    </div>

                    {/* Rule 4 */}
                    <div className="p-3 paper-darker rounded-lg border border-[var(--border-color)] space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 font-mono font-bold text-[10px]">Rule 4</span>
                        <strong className="text-[var(--text-primary)] text-xs">Third-Party Ownership (TPO) is Banned</strong>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        <strong className="text-emerald-400">What it means:</strong> Outside investors and agents cannot "own shares" of a player like stock.
                        <br />
                        <strong className="text-sky-400">How to play it:</strong> You earn commission fees for your negotiation work. You cannot buy a percentage of a footballer's economic rights.
                      </p>
                    </div>
                  </div>
                </div>

                {/* The Exam Tips */}
                <div className="p-4 paper-darker rounded-xl border border-indigo-500/30 space-y-2">
                  <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" /> Taking the FIFA Accreditation Exam
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    When you meet the reputation and financial milestones for the next license tier, click <strong>FIFA Licensing</strong> on the dashboard to take the 3-question case study exam. The exam is an open-book test based on the 4 rules above! You can retake it as many times as you like with zero penalty.
                  </p>
                </div>

                {/* Agency HQ & Staff */}
                <div className="p-4 paper-darker rounded-xl border border-[var(--border-color)] space-y-2">
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">Agency Staff & Regional Offices:</h4>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Hire <strong>Chief Scouts</strong> (increases wonderkid discovery), <strong>Senior Sports Lawyers</strong> (extracts higher wages and clauses), and <strong>PR Specialists</strong> (protects client morale). Open international offices in London, Madrid, São Paulo, and Riyadh to dominate global markets.
                  </p>
                </div>
              </div>
            )}

            {/* 9. 10 SUPER-AGENT RULES */}
            {activeSection === "tips" && (
              <div className="space-y-5 animate-fade-in">
                <div className="border-b border-[var(--border-color)] pb-3">
                  <h3 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-400" />
                    9. The 10 Golden Rules of Football Super-Agents
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Essential tips from the top echelon of international football representation.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {[
                    { num: "01", title: "Never let a contract drop under 1 year", desc: "Clubs will try to sign your client on a free transfer, denying you lucrative transfer commissions. Renew with 18 months left." },
                    { num: "02", title: "Always negotiate a release clause", desc: "Give your young talents a contractual escape hatch if their club gets relegated or misses European football." },
                    { num: "03", title: "Exploit Deadline Day panic", desc: "Big clubs missing key targets will overpay by 40%. Keep your unsettled clients ready for 23:00 CET madness." },
                    { num: "04", title: "Sign boot sponsors early", desc: "Brand retainers provide guaranteed monthly cashflow regardless of transfer window outcomes." },
                    { num: "05", title: "Spend AP every week", desc: "Never let weekly Action Points go to waste. Always meet a client or contact a club director." },
                    { num: "06", title: "Target benched superstars at rival agencies", desc: "Rival clients sitting on the bench have low loyalty. A covert midnight pitch can flip them to your agency." },
                    { num: "07", title: "Invest heavily in South American scouting", desc: "Brazilian and Argentine wonderkids yield 1000% return on investment when transferred to Europe." },
                    { num: "08", title: "Protect your reputation with club directors", desc: "Walking away from negotiations damages relationships. Compromise when necessary to keep trading lines open." },
                    { num: "09", title: "Resolve player emotional crises immediately", desc: "An unhappy player in a crisis drops in market value and will be poached by rivals within weeks." },
                    { num: "10", title: "Upgrade your legal department", desc: "A level 3 legal counsel increases all negotiated wages by 15%, boosting your weekly agency cut across every client." },
                  ].map((rule) => (
                    <div key={rule.num} className="p-3 paper-bg rounded-xl border border-[var(--border-color)] flex items-start gap-3">
                      <span className="text-xs font-black font-mono px-2 py-1 rounded bg-amber-500/20 text-amber-400 shrink-0">
                        {rule.num}
                      </span>
                      <div>
                        <strong className="text-xs text-[var(--text-primary)] block font-bold">{rule.title}</strong>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-relaxed">{rule.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-4 border-t border-[var(--border-color)] paper-bg flex items-center justify-between shrink-0">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Agent Handbook v2.0 • Fully interactive simulation</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 min-h-[44px] py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-colors shadow-md"
          >
            Ready to Play
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgentHowToPlayModal;
