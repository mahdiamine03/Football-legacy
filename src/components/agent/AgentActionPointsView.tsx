import React, { useState } from "react";
import { AgentActionType, AgentCareerSave, AgentClient, AgentClubProfile } from "../../types/agentCareer";
import {
  Zap,
  Eye,
  Users,
  Building2,
  FileText,
  Ticket,
  Coffee,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  TrendingUp,
  Sparkles,
  Radio,
  Flame,
} from "lucide-react";
import ClubLogo from "../ClubLogo";

interface Props {
  saveState: AgentCareerSave;
  onExecuteAction: (actionType: AgentActionType, targetClientId?: string, targetClubId?: string) => void;
}

export const AgentActionPointsView: React.FC<Props> = ({
  saveState,
  onExecuteAction,
}) => {
  const currentAP = saveState.actionPoints ?? 3;
  const maxAP = saveState.maxActionPoints ?? 3;
  const [lastActionResult, setLastActionResult] = useState<string | null>(null);

  // Selected client or club for focused actions
  const [selectedClientId, setSelectedClientId] = useState<string>(
    saveState.clients.length > 0 ? saveState.clients[0].id : ""
  );
  const [selectedClubId, setSelectedClubId] = useState<string>(
    saveState.clubProfiles && saveState.clubProfiles.length > 0 ? saveState.clubProfiles[0].id : ""
  );

  const activeClients = saveState.clients.filter((c) => c.status === "ACTIVE");
  const clubs = saveState.clubProfiles || [];

  const actions: {
    type: AgentActionType;
    title: string;
    category: string;
    cost: number;
    description: string;
    icon: React.ReactNode;
    color: string;
    needsClient?: boolean;
    needsClub?: boolean;
    outcomeHighlight: string;
  }[] = [
    {
      type: "MEET_CLIENT",
      title: "1-on-1 Client Consultation",
      category: "Client Relationship",
      cost: 1,
      description: "Hold a private strategy session with a client to discuss career ambitions, resolve locker-room anxiety, and reinforce agent loyalty.",
      icon: <Users className="w-5 h-5 text-emerald-400" />,
      color: "hover:border-emerald-500/50 hover:bg-emerald-500/5",
      needsClient: true,
      outcomeHighlight: "+8 Trust • +5 Morale",
    },
    {
      type: "CONTACT_CLUB",
      title: "Contact Sporting Director",
      category: "Club Networking",
      cost: 1,
      description: "Dial the recruitment chief of an elite club to pitch availability, discover tactical positional holes, and cultivate long-term boardroom trust.",
      icon: <Building2 className="w-5 h-5 text-indigo-400" />,
      color: "hover:border-indigo-500/50 hover:bg-indigo-500/5",
      needsClub: true,
      outcomeHighlight: "+10 Club Rapport • Unlock Bids",
    },
    {
      type: "SCOUT_PLAYERS",
      title: "Deploy Scouting Network",
      category: "Talent Scouting",
      cost: 1,
      description: "Dispatch agency scouts to discover new unrepresented wonderkids, hidden gems, and lower league prospects across South America and Europe.",
      icon: <Eye className="w-5 h-5 text-sky-400" />,
      color: "hover:border-sky-500/50 hover:bg-sky-500/5",
      outcomeHighlight: "+Scouted Prospects • Discovery Boost",
    },
    {
      type: "ATTEND_MATCH",
      title: "VIP Executive Box Attendance",
      category: "Match Visit",
      cost: 1,
      description: "Travel to watch your client perform live from the stadium executive lounge (+Trust, +Director Connections, +Scout Briefings).",
      icon: <Ticket className="w-5 h-5 text-rose-400" />,
      color: "hover:border-rose-500/50 hover:bg-rose-500/5",
      outcomeHighlight: "+12 Trust • Executive Networking",
    },
    {
      type: "NEGOTIATE_CONTRACT",
      title: "Open Contract Talks",
      category: "Contract / Transfer",
      cost: 1,
      description: "Initiate boardroom renewal negotiations for improved weekly wages, goal bonuses, or buyout release clauses before deadline passes.",
      icon: <FileText className="w-5 h-5 text-amber-400" />,
      color: "hover:border-amber-500/50 hover:bg-amber-500/5",
      needsClient: true,
      outcomeHighlight: "Boardroom Talks • Wage Growth",
    },
    {
      type: "BUILD_RELATIONSHIP",
      title: "Host Executive Industry Gala",
      category: "Public Relations",
      cost: 1,
      description: "Host a networking dinner for European sporting directors, journalists, and brand sponsors (+Agency Reputation & widespread club trust).",
      icon: <ShieldCheck className="w-5 h-5 text-purple-400" />,
      color: "hover:border-purple-500/50 hover:bg-purple-500/5",
      outcomeHighlight: "+3 Agency Rep • +4 All Clubs Rel",
    },
    {
      type: "REST",
      title: "Strategic Market Analysis & Rest",
      category: "Agency Strategy",
      cost: 1,
      description: "Analyze market trends, review competitor agency rosters, and prepare tactical leverage for upcoming transfer window rounds.",
      icon: <Coffee className="w-5 h-5 text-amber-300" />,
      color: "hover:border-amber-400/50 hover:bg-amber-400/5",
      outcomeHighlight: "+Industry Clarity • Agency Focus",
    },
    {
      type: "MEDIA_LEAK",
      title: "Press Leak & Transfer Domino",
      category: "Media Warfare",
      cost: 1,
      description: "Feed an exclusive brief or contract dispute to verified transfer journalists to drive up suitor interest and force board concessions.",
      icon: <Radio className="w-5 h-5 text-rose-400" />,
      color: "hover:border-rose-500/50 hover:bg-rose-500/5",
      needsClient: true,
      outcomeHighlight: "+Transfer Buzz • Board Pressure",
    },
  ];

  const handleActionClick = (act: typeof actions[0]) => {
    if (currentAP < act.cost) return;

    const chosenClient = activeClients.find((c) => c.id === selectedClientId) || activeClients[0];
    const chosenClub = clubs.find((c) => c.id === selectedClubId) || clubs[0];

    onExecuteAction(act.type, chosenClient?.id, chosenClub?.id);

    let detail = "";
    if (act.type === "MEET_CLIENT" && chosenClient) {
      detail = `with ${chosenClient.name} (+8 Trust, +5 Morale)`;
    } else if (act.type === "CONTACT_CLUB" && chosenClub) {
      detail = `with ${chosenClub.clubName} (+10 Rapport)`;
    } else if (act.type === "MEDIA_LEAK" && chosenClient) {
      detail = `on ${chosenClient.name} (+Market Buzz, Transfer Window)`;
    } else {
      detail = `(${act.outcomeHighlight})`;
    }

    setLastActionResult(`Action Completed: ${act.title} ${detail}! -${act.cost} AP.`);
    setTimeout(() => setLastActionResult(null), 4500);
  };

  return (
    <div id="agent-action-points-view" className="space-y-6">
      {/* AP Header */}
      <div className="paper-darker rounded-2xl p-6 border border-[var(--border-color)] shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
            <Zap className="w-7 h-7 fill-current" />
          </div>
          <div>
            <span className="text-xs uppercase font-bold text-[var(--text-muted)] tracking-wider">Weekly Agent Activity Budget</span>
            <div className="flex items-center gap-3 mt-1">
              <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight font-mono">
                {currentAP} / {maxAP} <span className="text-sm font-semibold text-amber-600 dark:text-amber-400">AP Available</span>
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Action Points represent your weekly bandwidth. Spend them purposefully on meetings, scouting trips, and boardroom summits.
            </p>
          </div>
        </div>

        {/* Visual AP Meter */}
        <div className="flex items-center gap-2">
          {Array.from({ length: maxAP }).map((_, idx) => (
            <div
              key={idx}
              className={`w-10 h-12 rounded-xl flex flex-col items-center justify-center transition-all ${
                idx < currentAP
                  ? "bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30 font-black text-sm"
                  : "paper-bg text-[var(--text-muted)] border border-[var(--border-color)] font-bold text-xs"
              }`}
            >
              <Zap className="w-4 h-4 fill-current" />
              <span className="text-[9px] font-mono">AP</span>
            </div>
          ))}
        </div>
      </div>

      {/* Target Focus Selectors Bar */}
      <div className="paper-darker p-4 rounded-2xl border border-[var(--border-color)] grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-emerald-500" />
            Target Client for Direct Meetings & Renewal Talks:
          </label>
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-amber-500"
          >
            {activeClients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.position}, {c.club?.name || "Free Agent"}) — Trust: {c.trustWithAgent}% | Morale: {c.happiness}%
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-indigo-500" />
            Target Club for Executive Networking:
          </label>
          <select
            value={selectedClubId}
            onChange={(e) => setSelectedClubId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-amber-500"
          >
            {clubs.map((cl) => (
              <option key={cl.id} value={cl.id}>
                {cl.clubName} ({cl.league}) — Rel: {cl.relationship}/100 | Budget: €{cl.transferBudget}M
              </option>
            ))}
          </select>
        </div>
      </div>

      {lastActionResult && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {lastActionResult}
        </div>
      )}

      {/* Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((act) => {
          const canAfford = currentAP >= act.cost;
          return (
            <div
              key={act.type}
              className={`paper-dark rounded-2xl p-5 border border-[var(--border-color)] transition-all flex flex-col justify-between space-y-4 shadow-sm ${
                canAfford ? act.color : "opacity-50 cursor-not-allowed"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400/90">{act.category}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono">
                      {act.outcomeHighlight}
                    </span>
                    <span className="text-xs font-black px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-400/30 font-mono">
                      {act.cost} AP
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl paper-bg border border-[var(--border-color)] shadow-sm">{act.icon}</div>
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">{act.title}</h4>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{act.description}</p>
              </div>

              <button
                id={`btn-act-${act.type.toLowerCase()}`}
                onClick={() => handleActionClick(act)}
                disabled={!canAfford}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  canAfford
                    ? "bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-500/20 active:scale-95"
                    : "paper-bg text-[var(--text-muted)] border border-[var(--border-color)] cursor-not-allowed"
                }`}
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                {canAfford ? `Perform Action (-${act.cost} AP)` : "Insufficient AP"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

