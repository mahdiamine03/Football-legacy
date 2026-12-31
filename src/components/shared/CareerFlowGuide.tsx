import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Play,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";

export interface FlowStepItem {
  number: number;
  label: string;
  done?: boolean;
  active?: boolean;
  onClick?: () => void;
}

interface CareerFlowMentorBarProps {
  mode: "SCOUT" | "AGENT";
  steps: FlowStepItem[];
  nextActionHeadline: string;
  nextActionSubtext: string;
  nextActionLabel: string;
  onNextAction: () => void;
  onOpenHowToPlay: () => void;
  onStartSpotlightTour: () => void;
  dataTourId?: string;
}

export const CareerFlowMentorBar: React.FC<CareerFlowMentorBarProps> = ({
  mode,
  steps,
  nextActionHeadline,
  nextActionSubtext,
  nextActionLabel,
  onNextAction,
  onOpenHowToPlay,
  onStartSpotlightTour,
  dataTourId,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const isAgent = mode === "AGENT";
  const accentBtn = isAgent
    ? "bg-indigo-600 hover:bg-indigo-500 text-white"
    : "bg-emerald-600 hover:bg-emerald-500 text-white";
  const activeStepClass = isAgent
    ? "border-indigo-500/50 bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
    : "border-emerald-500/50 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300";

  if (collapsed) {
    return (
      <div
        data-tour={dataTourId}
        className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/85 px-4 py-1.5"
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-bold text-[var(--text-primary)] whitespace-nowrap">
              Next Step:
            </span>
            <span className="text-[var(--text-secondary)] truncate">
              {nextActionHeadline}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onNextAction}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-bold transition whitespace-nowrap ${accentBtn}`}
            >
              <span>{nextActionLabel}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={onOpenHowToPlay}
              className="inline-flex items-center gap-1 rounded border border-[var(--border-color)] bg-[var(--bg-primary)] px-2 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] whitespace-nowrap"
            >
              <BookOpen className="w-3 h-3" />
              <span>How to Play</span>
            </button>
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
            >
              <span>Expand Flow</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-tour={dataTourId}
      className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/95 px-4 py-2.5"
    >
      <div className="max-w-[1440px] mx-auto flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
        {/* 4-Step Game Loop Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-secondary)] mr-1 whitespace-nowrap">
            {isAgent ? "Agent Loop:" : "Scout Loop:"}
          </span>
          {steps.map((st, i) => (
            <React.Fragment key={st.number}>
              <button
                type="button"
                onClick={st.onClick}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition whitespace-nowrap ${
                  st.active
                    ? activeStepClass
                    : st.done
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {st.done ? (
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                ) : (
                  <span className="font-mono text-[10px] font-bold">{st.number}.</span>
                )}
                <span>{st.label}</span>
              </button>
              {i < steps.length - 1 && (
                <ArrowRight className="w-3 h-3 text-[var(--text-secondary)]/60 shrink-0 hidden sm:inline" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Live Recommended Action + Tutorial Triggers */}
        <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2.5">
          <div className="min-w-0 text-xs">
            <span className="font-bold text-[var(--text-primary)]">
              {nextActionHeadline}
            </span>
            <span className="hidden md:inline text-[var(--text-secondary)]">
              {" "}
              — {nextActionSubtext}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onNextAction}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold transition whitespace-nowrap cursor-pointer ${accentBtn}`}
            >
              <span>{nextActionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onOpenHowToPlay}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] whitespace-nowrap cursor-pointer"
              title="Open visual game-flow guide"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>How to Play</span>
            </button>

            <button
              type="button"
              onClick={onStartSpotlightTour}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] whitespace-nowrap cursor-pointer"
              title="Launch interactive spotlight walkthrough"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Tour</span>
            </button>

            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Minimize game flow bar"
              title="Minimize flow bar"
              className="rounded-md border border-[var(--border-color)] bg-[var(--bg-primary)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ModeHowToPlayModalProps {
  mode: "SCOUT" | "AGENT";
  onClose: () => void;
  onStartSpotlightTour: () => void;
  onJumpToSection?: (section: string) => void;
}

export const ModeHowToPlayModal: React.FC<ModeHowToPlayModalProps> = ({
  mode,
  onClose,
  onStartSpotlightTour,
  onJumpToSection,
}) => {
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const isAgent = mode === "AGENT";

  const chapters = isAgent
    ? [
        {
          id: "loop",
          title: "1. The Weekly Agent Loop",
          icon: Sparkles,
          summary:
            "Every cycle gives you Action Points (AP). Spend them to sign clients, watch matches, talk to clubs, or negotiate — then advance the calendar to refresh AP and simulate real matchdays.",
          cards: [
            {
              step: "Step 1 · Sign Clients",
              body: "Open Scouting / Prospects to spot lower-league gems, free agents, or academy talents. Pitch a representation agreement to add them to your roster.",
              cta: "Go to Scouting",
              target: "SCOUTING",
            },
            {
              step: "Step 2 · Attend Matches (VIP Box)",
              body: "Open Matches to watch your clients or scout lower-division clashes (Tiers 1–6). Attending boosts client trust and opens doors with Sporting Directors.",
              cta: "Go to Matches",
              target: "MATCHES",
            },
            {
              step: "Step 3 · Negotiate Deals",
              body: "Open Transfers & Market when clubs bid or when contracts hit 12 months left. Negotiate wages, release clauses, and your agency commission.",
              cta: "Go to Market",
              target: "MARKET",
            },
            {
              step: "Step 4 · Advance Calendar",
              body: "Click +1 Day or +1 Week in the top bar. Real round-robin league matchdays simulate automatically, offers arrive in your Inbox, and your AP refreshes.",
              cta: "Go to Dashboard",
              target: "DASHBOARD",
            },
          ],
        },
        {
          id: "pyramid",
          title: "2. Lower Divisions & Live Tables",
          icon: Trophy,
          summary:
            "Football Legacy simulates full double round-robin schedules across 35 real divisions from Top Flights down to Tier 5 National League and Tier 6 Regional Semi-Pro.",
          cards: [
            {
              step: "Real Matchday Calendars",
              body: "Every division plays an authentic round-by-round schedule (Matchday 1 through 38). When you advance the date, all scheduled fixtures across England, Spain, Germany, Italy, France, Portugal, Netherlands, Scotland, Brazil & Argentina simulate automatically.",
            },
            {
              step: "Browse Tiers 1–6 Live",
              body: "Inside Matches → League Tables & All Divisions, filter by Nation and Division Tier (including League Two, National League, National League North/South, Segunda Federación, Regionalliga, Serie D, and National 2).",
              cta: "Open Live Tables",
              target: "MATCHES",
            },
            {
              step: "Attend Any Upcoming Fixture",
              body: "Even if you start as a Beginner Agent with zero clients, you can attend any scheduled lower-division fixture directly from the Matchday Schedule to build club relationships and network with Directors.",
            },
            {
              step: "Synced Standings & Promotions",
              body: "Scores from your VIP Box matches lock directly into the official league standings — tracking promotion races, playoffs, continental spots, and relegation battles.",
            },
          ],
        },
        {
          id: "deals",
          title: "3. Clients, Trust & Commissions",
          icon: Users,
          summary:
            "Your income comes from representation fees, transfer commissions, and endorsements. Keep clients happy and match them to clubs that actually need their position.",
          cards: [
            {
              step: "Managing Client Trust",
              body: "Clients who feel ignored can leave for rival agents. Check the Clients tab regularly to hold check-ins, attend their matches, and negotiate renewals before contracts expire.",
              cta: "Open Clients",
              target: "CLIENTS",
            },
            {
              step: "Club Networking",
              body: "Use the Clubs & Network tab to see each club's squad needs, budget, and relationship score. Higher club trust unlocks bigger bids and lower resistance during contract talks.",
              cta: "Open Network",
              target: "CLUBS",
            },
            {
              step: "Transfer Windows",
              body: "Summer (July–August) and Winter (January) are peak commission seasons. Prepare shortlists beforehand so you are ready when Deadline Day hits.",
            },
            {
              step: "Growing an Agency",
              body: "Start solo or employed, save capital from early lower-league deals, then unlock your own Agency, hire scouts/lawyers, and open regional offices.",
            },
          ],
        },
        {
          id: "progress",
          title: "4. How to Progress Faster",
          icon: Calendar,
          summary:
            "Not sure why nothing is happening? Follow this simple checklist whenever you feel stuck.",
          cards: [
            {
              step: "Out of Action Points (0 AP)?",
              body: "Use the top-right Advance Time buttons (+1 Day, +1 Week, or Next Window) to move the world forward and instantly refill your AP.",
            },
            {
              step: "Started with 0 Clients?",
              body: "Head to Scouting → Prospects, filter for lower-division or young prospects who fit your reputation level, and send your first representation pitch.",
            },
            {
              step: "Waiting on Transfer Bids?",
              body: "Attend your client's matches so visiting scouts notice them, or pitch your client directly to clubs looking for their position in the Market tab.",
            },
            {
              step: "Need a Hands-On Walkthrough?",
              body: "Click 'Launch Interactive Tour' below to highlight each button on your screen step by step.",
            },
          ],
        },
      ]
    : [
        {
          id: "loop",
          title: "1. The Weekly Scout Loop",
          icon: Sparkles,
          summary:
            "You do not manage a team — you discover players, evaluate them live, build dossiers, recommend signings to clubs, and climb from grassroots scouting to Sporting Director.",
          cards: [
            {
              step: "Step 1 · Attend a Live Match",
              body: "Open Matches to browse real fixtures across Tiers 1–6 (from Premier League down to National League North/South, Serie D, Regionalliga & more). Watch matches live to uncover hidden player attributes.",
              cta: "Go to Matches",
              target: "MATCHES",
            },
            {
              step: "Step 2 · Build Player Knowledge",
              body: "Players start with wide estimated OVR/POT ranges (Stage 1). Watching them multiple times sharpens their report up to Stage 4 (Full Knowledge) and reveals hidden traits.",
              cta: "Go to Dossiers",
              target: "DOSSIERS",
            },
            {
              step: "Step 3 · Write Reports & Watchlist",
              body: "Open any scouted player's Dossier to author an official Scouting Report, tag them to your Watchlist/Shortlist, or recommend them to clubs.",
              cta: "Go to Watchlist",
              target: "WATCHLIST",
            },
            {
              step: "Step 4 · Advance Calendar",
              body: "Use +1d, Next Match, or +7d in the top bar. Full round-robin matchdays simulate across every division, players develop, and new jobs/assignments arrive in your Inbox.",
              cta: "Go to Overview",
              target: "OVERVIEW",
            },
          ],
        },
        {
          id: "pyramid",
          title: "2. Very Lower Divisions & Live Tables",
          icon: Trophy,
          summary:
            "Scout across 35 real divisions from Tier 1 down to Tier 6 Regional Semi-Pro — every single league runs an authentic round-robin calendar and live standings table.",
          cards: [
            {
              step: "Grassroots & Lower-League Gems",
              body: "Filter Matches by Tier 3, Tier 4 (League Two, Segunda Federación, Regionalliga, Serie D, National 2), Tier 5 (National League), or Tier 6 (National League North/South) to find bargain wonderkids before big clubs notice.",
              cta: "Browse Fixtures",
              target: "MATCHES",
            },
            {
              step: "Live Standings & Matchdays",
              body: "Inside Matches → League Tables & Round Schedules, switch between any country and division tier to inspect promotion/relegation races and jump directly into any upcoming fixture.",
            },
            {
              step: "Attended Results Lock In",
              body: "Every match you watch live feeds its exact scoreline and xG straight into the league standings, player season stats, and matchday history.",
            },
            {
              step: "Match Your Travel Budget",
              body: "Independent and lower-tier scouts have smaller budgets — scout nearby domestic lower divisions first to grow Reputation & Accuracy cheaply.",
            },
          ],
        },
        {
          id: "reports",
          title: "3. Reports, Assignments & Jobs",
          icon: Users,
          summary:
            "Your Scouting Accuracy and Report Quality determine which clubs trust your recommendations and offer you full-time employment.",
          cards: [
            {
              step: "Author Real Reports",
              body: "After watching a player, open their Dossier → Write Report to set your own verdict (Sign Immediately, Monitor, Pass) and projected role. Accurate calls boost your career rating.",
              cta: "Open Dossiers",
              target: "DOSSIERS",
            },
            {
              step: "Complete Assignments",
              body: "Check the Assignments tab for paid freelance commissions or employer recruitment briefs (e.g., 'Find an U21 Left-Back under €5M'). Submitting matching players earns pay and reputation.",
              cta: "Open Assignments",
              target: "ASSIGNMENTS",
            },
            {
              step: "Apply to Clubs & Climb",
              body: "Open Career / Recruitment to apply for club scouting positions, negotiate contracts, and eventually unlock your own Scouting Department with staff scouts.",
              cta: "Open Career",
              target: "CAREER",
            },
            {
              step: "Check Your Inbox",
              body: "Clubs reply with feedback on your recommendations, interview invites, transfer updates on players you discovered, and board reviews.",
              cta: "Open Inbox",
              target: "INBOX",
            },
          ],
        },
        {
          id: "progress",
          title: "4. What To Do When Stuck",
          icon: Calendar,
          summary:
            "Quick answers to the most common first-session questions in Scout Career.",
          cards: [
            {
              step: "Why can't I see exact OVR/POT?",
              body: "Fog of war is core to scouting! Watch the player in 1–3 matches or run a focused observation to narrow the range from Stage 1 up to exact numbers at Stage 4.",
            },
            {
              step: "No matches on today's date?",
              body: "Click 'Next Match' or '+7d' in the top-right calendar controls. The simulation automatically advances to the next fixture day and pauses on urgent messages.",
            },
            {
              step: "How do I get hired by a club?",
              body: "Attend 3–5 matches, author accurate reports, complete freelance commissions, and check Career → Open Positions to apply once your Reputation rises.",
            },
            {
              step: "Want a Guided Screen Tour?",
              body: "Click 'Launch Interactive Tour' below to walk through every panel on screen step by step.",
            },
          ],
        },
      ];

  const current = chapters[activeChapter] || chapters[0];
  const accentBtn = isAgent
    ? "bg-indigo-600 hover:bg-indigo-500 text-white"
    : "bg-emerald-600 hover:bg-emerald-500 text-white";
  const activeTabClass = isAgent
    ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
    : "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/65 backdrop-blur-xs p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-5 py-4">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
              {isAgent ? "Agent Career · Interactive Playbook" : "Scout Career · Interactive Playbook"}
            </div>
            <h2 className="text-lg font-extrabold tracking-tight mt-0.5">
              How to Play & Game Flow Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chapter Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/55 px-5 py-2.5">
          {chapters.map((ch, idx) => {
            const Icon = ch.icon;
            const active = idx === activeChapter;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChapter(idx)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  active
                    ? activeTabClass
                    : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{ch.title}</span>
              </button>
            );
          })}
        </div>

        {/* Chapter Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
            <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
              {current.title}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              {current.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {current.cards.map((card) => (
              <div
                key={card.step}
                className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-extrabold text-[var(--text-primary)]">
                    {card.step}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                    {card.body}
                  </p>
                </div>

                {card.cta && card.target && onJumpToSection && (
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToSection(card.target!);
                      onClose();
                    }}
                    className="self-start inline-flex items-center gap-1 rounded border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] cursor-pointer"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeChapter <= 0}
              onClick={() => setActiveChapter((c) => Math.max(0, c - 1))}
              className="rounded-md border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={activeChapter >= chapters.length - 1}
              onClick={() =>
                setActiveChapter((c) => Math.min(chapters.length - 1, c + 1))
              }
              className="rounded-md border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
            >
              Next Topic
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartSpotlightTour();
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-bold transition whitespace-nowrap cursor-pointer ${accentBtn}`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Launch Interactive Tour</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
