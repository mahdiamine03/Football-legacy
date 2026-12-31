import { getCurrency } from "../utils/currency";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { JourneyState, CustomPlayer } from "../types";
import {
  Mic,
  Tv,
  Newspaper,
  Video,
  Sparkles,
  CheckCircle2,
  Award,
  Coins,
  Heart,
  Users,
  Star,
  ArrowRight,
  X,
  Radio,
  Flame,
  Globe,
  Zap,
  Clock
} from "lucide-react";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  setState: React.Dispatch<React.SetStateAction<JourneyState>>;
  completedActions?: string[];
  setCompletedActions?: React.Dispatch<React.SetStateAction<string[]>>;
  showToast?: (msg: string, type: "success" | "warning" | "info") => void;
  playSound?: (sound: string) => void;
}

interface InterviewQuestion {
  question: string;
  options: {
    text: string;
    effectText: string;
    apply: (s: JourneyState) => Partial<JourneyState>;
  }[];
}

interface PendingInterviewOffer {
  id: string;
  tierName: string;
  title: string;
  outlet: string;
  eraName: string;
  desc: string;
  fee: number;
  cloutReq: number;
  icon: React.ReactNode;
  badgeColor: string;
  questions: InterviewQuestion[];
}

export const InterviewsTab: React.FC<Props> = ({
  player,
  state,
  setState,
  completedActions = [],
  setCompletedActions,
  showToast,
  playSound,
}) => {
  const [activeOffer, setActiveOffer] = useState<PendingInterviewOffer | null>(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);

  const rep = state.reputation || 0;
  const aura = state.aura || 10;
  const ovr = player.ovr || 60;
  const year = state.year || 2026;

  // Calculate Clout & Hype Score
  const cloutScore = Math.round(rep * 0.4 + aura * 0.3 + ovr * 0.3);

  const getHypeTitle = (clout: number) => {
    if (clout >= 85) return "Global Legend & Immortal GOAT";
    if (clout >= 70) return "World Class Superstar";
    if (clout >= 50) return "National Fan Favorite";
    if (clout >= 30) return "Rising First Team Star";
    return "Promising Young Prospect";
  };

  const baseSeed = year + (state.isMidSeason ? 0.7 : 0.2);
  const rng = (offset: number) => {
    const x = Math.sin(baseSeed + offset) * 10000;
    return x - Math.floor(x);
  };

  // Determine Era Specific Details
  const getEraData = (yr: number) => {
    if (yr < 1990) {
      return {
        eraName: "Classic Era (Pre-1990)",
        localOutlet: "Daily Express & Local Radio Sports",
        nationalOutlet: "Shoot! Magazine & Football Weekly",
        tvOutlet: "BBC Grandstand with Jimmy Hill",
        docOutlet: "World Cup Cinema Film Retrospective",
      };
    } else if (yr < 2005) {
      return {
        eraName: "Broadcast & Print Era (1990-2004)",
        localOutlet: "Regional Gazette & Club Radio",
        nationalOutlet: "FourFourTwo & GQ Sport Feature",
        tvOutlet: "BBC Match of the Day Live Studio",
        docOutlet: "Eurosport Football Giants Special",
      };
    } else if (yr < 2018) {
      return {
        eraName: "Digital Broadcast Era (2005-2017)",
        localOutlet: "Club Official TV & Radio Podcast",
        nationalOutlet: "Sky Sports Sunday Night Football",
        tvOutlet: "UEFA Champions League Magazine Show",
        docOutlet: "EA Sports FIFA Cover Star Profile",
      };
    } else {
      return {
        eraName: "Next-Gen Streaming Era (2018+)",
        localOutlet: "The Overlap Football Podcast",
        nationalOutlet: "Bleacher Report & 433 Digital Spotlight",
        tvOutlet: "Sky Sports & CBS Golazo Show",
        docOutlet: "Amazon Prime / Netflix Career Docuseries",
      };
    }
  };

  const eraData = getEraData(year);
  const pendingOffers: PendingInterviewOffer[] = [];

  // Offer 1: Local / Regional Interview (Clout > 10)
  const localId = `interview_podcast_${year}_${state.isMidSeason}`;
  if (cloutScore >= 10 && rng(1) > 0.1 && !completedActions.includes(localId)) {
    pendingOffers.push({
      id: localId,
      tierName: "Regional Media Offer",
      title: `${eraData.localOutlet} Sitdown`,
      outlet: eraData.localOutlet,
      eraName: eraData.eraName,
      desc: `Your performance level (OVR ${ovr}) and local standing have earned an official interview offer to discuss team tactics, manager trust, and upcoming fixtures.`,
      fee: 25000,
      cloutReq: 10,
      icon: year < 1990 ? <Radio className="w-5 h-5 text-indigo-500" /> : <Mic className="w-5 h-5 text-indigo-500" />,
      badgeColor: "border-indigo-500/30 text-indigo-600 bg-indigo-500/10",
      questions: [
        {
          question: "How do you rate your current team's tactical style and overall ambition this season?",
          options: [
            {
              text: "We play high-intensity football and aim to win every single trophy available.",
              effectText: "+5 Manager Trust, +5 Fans Relation, +25,000 Fee",
              apply: (s) => ({
                managerRel: Math.min(100, s.managerRel + 5),
                fansRel: Math.min(100, s.fansRel + 5),
                money: (s.money || 0) + 25000,
              }),
            },
            {
              text: "I focus on my own physical preparation and execute the manager's tactical instructions.",
              effectText: "+8 Teammates Chemistry, +25,000 Fee",
              apply: (s) => ({
                teammatesRel: Math.min(100, s.teammatesRel + 8),
                money: (s.money || 0) + 25000,
              }),
            },
            {
              text: "We have potential, but we desperately need more quality signings to compete with elite clubs.",
              effectText: "+8 Reputation, -5 Manager Trust, +25,000 Fee",
              apply: (s) => ({
                reputation: Math.min(100, s.reputation + 8),
                managerRel: Math.max(0, s.managerRel - 5),
                money: (s.money || 0) + 25000,
              }),
            },
          ],
        },
      ],
    });
  }

  // Offer 2: National Press Feature Offer (Clout > 35)
  const nationalId = `interview_magazine_${year}_${state.isMidSeason}`;
  if (cloutScore >= 35 && rng(2) > 0.25 && !completedActions.includes(nationalId)) {
    pendingOffers.push({
      id: nationalId,
      tierName: "National Cover Feature Offer",
      title: `${eraData.nationalOutlet} Cover Story`,
      outlet: eraData.nationalOutlet,
      eraName: eraData.eraName,
      desc: `Your growing national clout (${cloutScore}) attracted a headline feature offer involving an exclusive photo shoot and press interview examining your rise to prominence.`,
      fee: 75000,
      cloutReq: 35,
      icon: <Newspaper className="w-5 h-5 text-amber-500" />,
      badgeColor: "border-amber-500/30 text-amber-600 bg-amber-500/10",
      questions: [
        {
          question: "Pundits describe you as a generational icon. How do you deal with constant media spotlight?",
          options: [
            {
              text: "Pressure makes diamonds. I thrive when millions of eyes are watching.",
              effectText: "+10 Aura, +5 Reputation, +75,000 Fee",
              apply: (s) => ({
                aura: Math.min(100, (s.aura || 0) + 10),
                reputation: Math.min(100, s.reputation + 5),
                money: (s.money || 0) + 75000,
              }),
            },
            {
              text: "I stay humble and grounded thanks to my family, friends, and teammates.",
              effectText: "+10 Teammates Chemistry, +5 Morale, +75,000 Fee",
              apply: (s) => ({
                teammatesRel: Math.min(100, s.teammatesRel + 10),
                morale: Math.min(100, (s.morale || 50) + 5),
                money: (s.money || 0) + 75000,
              }),
            },
          ],
        },
      ],
    });
  }

  // Offer 3: Prime TV Network Offer (Clout > 60)
  const tvId = `interview_tv_${year}_${state.isMidSeason}`;
  if (cloutScore >= 60 && rng(3) > 0.35 && !completedActions.includes(tvId)) {
    pendingOffers.push({
      id: tvId,
      tierName: "Prime TV Network Offer",
      title: `${eraData.tvOutlet} Live Feature`,
      outlet: eraData.tvOutlet,
      eraName: eraData.eraName,
      desc: `A major broadcasting network offered you a prime-time television panel sitdown to analyze title race pressure, big-game clutch moments, and your individual numbers.`,
      fee: 150000,
      cloutReq: 60,
      icon: <Tv className="w-5 h-5 text-sky-500" />,
      badgeColor: "border-sky-500/30 text-sky-600 bg-sky-500/10",
      questions: [
        {
          question: "Critics argue your defensive tracking off the ball could improve. What is your response to them?",
          options: [
            {
              text: "My primary job is to deliver goals and decisive moments. The match statistics speak for themselves.",
              effectText: "+12 Aura, +5 Morale, +150,000 Fee",
              apply: (s) => ({
                aura: Math.min(100, (s.aura || 0) + 12),
                morale: Math.min(100, (s.morale || 50) + 5),
                money: (s.money || 0) + 150000,
              }),
            },
            {
              text: "I work hard every day for the team, and I'm constantly grinding to elevate every area of my game.",
              effectText: "+10 Manager Trust, +10 Teammates Chemistry, +150,000 Fee",
              apply: (s) => ({
                managerRel: Math.min(100, s.managerRel + 10),
                teammatesRel: Math.min(100, s.teammatesRel + 10),
                money: (s.money || 0) + 150000,
              }),
            },
          ],
        },
      ],
    });
  }

  // Offer 4: Global Docuseries Offer (Clout > 80 or Ballon d'Or)
  const docId = `interview_documentary_${year}_${state.isMidSeason}`;
  if ((state.wonBallonDor || cloutScore >= 80) && rng(4) > 0.4 && !completedActions.includes(docId)) {
    pendingOffers.push({
      id: docId,
      tierName: "Global Docuseries Offer",
      title: `${eraData.docOutlet} Production`,
      outlet: eraData.docOutlet,
      eraName: eraData.eraName,
      desc: `Your legendary status (${cloutScore} Clout) triggered a multi-million dollar offer for a global film crew to document your career trajectory and football legacy.`,
      fee: 500000,
      cloutReq: 80,
      icon: <Video className="w-5 h-5 text-purple-500" />,
      badgeColor: "border-purple-500/30 text-purple-600 bg-purple-500/10",
      questions: [
        {
          question: "When future generations look back at your football legacy, what do you want them to remember most?",
          options: [
            {
              text: "That I played with pure passion, respected the badge, and gave everything for the supporters.",
              effectText: "+20 Fans Relation, +10 Morale, +500,000 Fee",
              apply: (s) => ({
                fansRel: Math.min(100, s.fansRel + 20),
                morale: Math.min(100, (s.morale || 50) + 10),
                money: (s.money || 0) + 500000,
              }),
            },
            {
              text: "That I dominated the era and established myself as an unquestioned, immortal GOAT candidate.",
              effectText: "+20 Aura, +15 Reputation, +500,000 Fee",
              apply: (s) => ({
                aura: Math.min(100, (s.aura || 0) + 20),
                reputation: Math.min(100, s.reputation + 15),
                money: (s.money || 0) + 500000,
              }),
            },
          ],
        },
      ],
    });
  }

  const handleDeclineOffer = (offerId: string, title: string) => {
    if (setCompletedActions) {
      setCompletedActions((prev) => [...prev, offerId]);
    }
    if (showToast) showToast(`Declined interview offer from ${title}.`, "info");
  };

  const handleAnswerQuestion = (optionIndex: number) => {
    if (!activeOffer) return;
    const q = activeOffer.questions[currentQIndex];
    const option = q.options[optionIndex];

    const updates = option.apply(state);
    const updatedState = { ...state, ...updates };

    if (setCompletedActions) {
      setCompletedActions((prev) => [...prev, activeOffer.id]);
    }

    setState(updatedState);

    if (playSound) playSound("success");
    if (showToast) {
      showToast(`Interview Completed! Received ${getCurrency()}${activeOffer.fee.toLocaleString()} stipend`, "success");
    }

    setActiveOffer(null);
    setCurrentQIndex(0);
  };

  return (
    <div className="space-y-4 animate-slideUp">
      {/* Player Clout & Era Header Banner */}
      <div className="paper-darker p-4 sm:p-5 rounded-xl border border-[var(--border-color)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1 text-[10px] font-mono font-bold uppercase tracking-wider">
            <span className="text-indigo-700 dark:text-indigo-400">{eraData.eraName}</span>
            <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
            <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">Clout Rating {cloutScore}/100</span>
          </div>
          <h4 className="font-black text-[var(--text-primary)] text-lg flex items-center gap-2 font-display uppercase tracking-wide">
            <Mic className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>Media &amp; Press Offers</span>
          </h4>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            Broadcast networks and press outlets send interview proposals matched to your era and profile. Accept offers to shape your reputation and earn stipends.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="paper-bg px-3.5 py-2 rounded-xl border border-[var(--border-color)] text-right">
            <div className="text-[10px] text-[var(--text-faint)] font-bold uppercase tracking-wider">Hype Tier</div>
            <div className="text-xs sm:text-sm font-black text-indigo-700 dark:text-indigo-400 font-display">
              {getHypeTitle(cloutScore)}
            </div>
          </div>
          <div className="paper-bg px-3.5 py-2 rounded-xl border border-[var(--border-color)] text-right">
            <div className="text-[10px] text-[var(--text-faint)] font-bold uppercase tracking-wider">Pending</div>
            <div className="text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
              {pendingOffers.length}
            </div>
          </div>
        </div>
      </div>

      {/* Active Question Modal */}
      {activeOffer &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl max-w-xl w-full shadow-2xl animate-scaleUp max-h-[90dvh] flex flex-col overflow-hidden pb-safe">
            <div className="px-5 py-4 border-b border-[var(--border-color)] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl paper-darker border border-[var(--border-color)] shrink-0">
                  {activeOffer.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                    <span>{activeOffer.tierName}</span>
                    <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                    <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                      +{getCurrency()}{activeOffer.fee.toLocaleString()} Fee
                    </span>
                  </div>
                  <h3 className="font-black text-base sm:text-lg text-[var(--text-primary)] font-display uppercase tracking-wide truncate mt-0.5">
                    {activeOffer.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveOffer(null)}
                aria-label="Close interview"
                className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto custom-scrollbar space-y-4">
              <div className="text-[11px] text-[var(--text-muted)] font-mono uppercase tracking-wider">
                {activeOffer.outlet} · {activeOffer.eraName}
              </div>
              <blockquote className="paper-darker p-4 rounded-xl border border-[var(--border-color)] font-serif text-base text-[var(--text-primary)] italic leading-relaxed">
                &ldquo;{activeOffer.questions[currentQIndex].question}&rdquo;
              </blockquote>

              <div className="space-y-2.5">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Select Your Statement
                </div>
                {activeOffer.questions[currentQIndex].options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAnswerQuestion(idx)}
                    className="w-full text-left p-3.5 rounded-xl border border-[var(--border-color)] paper-darker hover:border-indigo-500/70 hover:bg-indigo-500/5 transition-colors group cursor-pointer flex items-start gap-3"
                  >
                    <span className="text-[11px] font-mono font-black text-[var(--text-faint)] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 pt-0.5 tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[var(--text-primary)] group-hover:text-indigo-700 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                        {opt.text}
                      </p>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono font-bold mt-1.5 flex items-center gap-1 tabular-nums">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span>{opt.effectText}</span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--text-faint)] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-[var(--border-color)] flex items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] text-[var(--text-muted)]">
                Response is published immediately
              </span>
              <button
                type="button"
                onClick={() => {
                  handleDeclineOffer(activeOffer.id, activeOffer.title);
                  setActiveOffer(null);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold text-rose-700 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                Decline Offer
              </button>
            </div>
          </div>
        </div>,
          document.body,
        )}

      {/* Grid of Incoming Interview Offers */}
      {pendingOffers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3.5">
          {pendingOffers.map((item) => (
            <div
              key={item.id}
              className="paper-darker p-4 rounded-xl border border-[var(--border-color)] flex flex-col justify-between hover:border-indigo-500/45 transition-colors"
            >
              <div>
                <div className="flex items-start gap-3 mb-2.5">
                  <div className="p-2.5 rounded-xl paper-bg border border-[var(--border-color)] shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                      {item.tierName}
                    </div>
                    <h5 className="font-black text-base text-[var(--text-primary)] font-display tracking-wide uppercase mt-0.5 leading-tight">
                      {item.title}
                    </h5>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--text-muted)] font-medium mb-2.5">
                  <span>{item.outlet}</span>
                  <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                  <span className="text-indigo-700 dark:text-indigo-400 font-mono font-bold tabular-nums">
                    Clout Req {item.cloutReq}+
                  </span>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-3">
                  {item.desc}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2.5 border-t border-[var(--border-color)]/70 mb-3.5 text-[11px] font-mono font-bold tabular-nums">
                  <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 shrink-0" />
                    +{getCurrency()}{item.fee.toLocaleString()} Stipend
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                  <span className="text-indigo-700 dark:text-indigo-400 inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 shrink-0" />
                    +Rep &amp; Morale
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2.5 border-t border-[var(--border-color)]">
                <button
                  type="button"
                  onClick={() => setActiveOffer(item)}
                  className="flex-1 min-h-[38px] px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Accept Interview</span>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeclineOffer(item.id, item.title)}
                  className="min-h-[38px] px-3.5 py-2 rounded-lg paper-bg hover:bg-rose-500/10 text-rose-700 dark:text-rose-400 font-bold text-xs uppercase tracking-wider border border-[var(--border-color)] hover:border-rose-500/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center p-8 paper-darker border border-[var(--border-color)] rounded-xl">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto mb-2.5 opacity-80" />
          <h5 className="font-black text-base text-[var(--text-primary)] font-display uppercase tracking-wide mb-1">
            No Pending Media Offers
          </h5>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
            You have handled all incoming press proposals for this period. Raise your match rating and global clout to attract higher-tier broadcast invites.
          </p>
        </div>
      )}
    </div>
  );
};
