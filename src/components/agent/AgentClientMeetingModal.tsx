import React, { useState } from "react";
import { AgentClient } from "../../types/agentCareer";
import { MessageSquare, X, Target, Briefcase, DollarSign, LogOut, Heart, AlertCircle, Shield, CheckCircle2, TrendingUp, Award, Sparkles } from "lucide-react";
import ClubLogo from "../ClubLogo";
import { HorizontalTabStrip } from "./HorizontalTabStrip";

interface Props {
  client: AgentClient;
  onClose: () => void;
  onMakePromise: (clientId: string, type: string, targetYear: number) => void;
  onUpdateClient?: (updatedClient: AgentClient) => void;
}

type AdviceOption = {
  id: string;
  label: string;
  desc: string;
  category: "STAY" | "TRANSFER" | "LOAN" | "CONTRACT" | "FREE_AGENT" | "TRAINING" | "MEDIA" | "RETIREMENT";
  targetPromise?: { type: string; label: string };
};

export const AgentClientMeetingModal: React.FC<Props> = ({
  client,
  onClose,
  onMakePromise,
  onUpdateClient,
}) => {
  const [meetingCategory, setMeetingCategory] = useState<"CAREER" | "CONTRACT" | "TRANSFER" | "CRISIS" | "RETIREMENT">("CAREER");
  const [selectedAdvice, setSelectedAdvice] = useState<AdviceOption | null>(null);
  const [dialogueHistory, setDialogueHistory] = useState<{ speaker: "CLIENT" | "AGENT"; text: string; trustChange?: number }[]>([]);
  const [activePromise, setActivePromise] = useState<{ type: string; label: string } | null>(null);
  const [currentClientState, setCurrentClientState] = useState<AgentClient>(client);

  const traits = client.personalityTraits || {
    ambition: 65,
    loyalty: 60,
    moneyMotivation: 55,
    patience: 60,
    riskTaking: 50,
    professionalism: 70,
    ego: 50,
    familyImportance: 65,
    pressureHandling: 65,
    mediaPersonality: "Professional",
  };

  const categoryOptions: Record<"CAREER" | "CONTRACT" | "TRANSFER" | "CRISIS" | "RETIREMENT", AdviceOption[]> = {
    CAREER: [
      {
        id: "c1",
        label: "Push for Squad Leadership & First-Team Captaincy",
        desc: "Take charge of the dressing room and solidify your status as the club's franchise leader.",
        category: "STAY",
        targetPromise: { type: "LEADERSHIP_ROLE", label: "Promise Squad Leadership Role" },
      },
      {
        id: "c2",
        label: "Prioritize 90-Minute First Team Starting Guarantee",
        desc: "Demand guaranteed starter minutes from the manager to accelerate your peak development curve.",
        category: "TRAINING",
        targetPromise: { type: "STARTER_MINUTES", label: "Promise Guaranteed Starter Minutes" },
      },
      {
        id: "c3",
        label: "Target Champions League Stardom & Ballon d'Or Radar",
        desc: "Elevate your match conditioning to perform in high-stakes European knockout clashes.",
        category: "TRANSFER",
        targetPromise: { type: "UCL_EXPOSURE", label: "Promise Elite European Showcase" },
      },
      {
        id: "c4",
        label: "Intensive Technical & Tactical Specialization",
        desc: "Work with elite private trainers to refine finishing, pitch vision, and weak-foot versatility.",
        category: "TRAINING",
      },
    ],
    CONTRACT: [
      {
        id: "k1",
        label: "Demand Top Squad Wage Parity in Next Renewal",
        desc: "Force the board to elevate your weekly salary to match the club's highest earners.",
        category: "CONTRACT",
        targetPromise: { type: "TOP_WAGE_RENEWAL", label: "Promise Top-Tier Wage Renewal" },
      },
      {
        id: "k2",
        label: "Negotiate Release / Buyout Clause Protection",
        desc: "Insert a reasonable release clause to ensure an escape route if an elite European bid arrives.",
        category: "CONTRACT",
      },
      {
        id: "k3",
        label: "Structure Lucrative Goal & Trophy Bonus Triggers",
        desc: "Add massive milestone bonuses for goals, clean sheets, and domestic cup triumphs.",
        category: "CONTRACT",
      },
      {
        id: "k4",
        label: "Run Down Contract & Target Free Agency Leverage",
        desc: "Refuse mid-season extension offers to gain maximum signing bonuses and suitor bidding wars.",
        category: "FREE_AGENT",
        targetPromise: { type: "FREE_AGENT_LEVERAGE", label: "Promise Free Agency Maximization" },
      },
    ],
    TRANSFER: [
      {
        id: "t1",
        label: "Pursue Immediate Move to European Giant",
        desc: "Submit a formal transfer request and target a marquee move to an elite Champions League contender.",
        category: "TRANSFER",
        targetPromise: { type: "TRANSFER_ELITE", label: "Promise Elite European Transfer" },
      },
      {
        id: "t2",
        label: "Target Stepping-Stone Club for Guaranteed Minutes",
        desc: "Choose a progressive European club with a track record of developing world-class talent.",
        category: "TRANSFER",
      },
      {
        id: "t3",
        label: "Take 1-Season Loan Spell for Development",
        desc: "Accept a temporary loan move to secure 30+ starts and sharpen your match sharpness.",
        category: "LOAN",
        targetPromise: { type: "LOAN_MINUTES", label: "Promise Regular Loan Playing Time" },
      },
      {
        id: "t4",
        label: "Reject All Suitors & Reaffirm Total Club Loyalty",
        desc: "Commit your prime years to current supporters and build a generational legacy.",
        category: "STAY",
        targetPromise: { type: "CLUB_LOYALTY", label: "Promise 3-Year Loyalty Commitment" },
      },
    ],
    CRISIS: [
      {
        id: "cr1",
        label: "Address Tactical Role Privately with Manager",
        desc: "Request a direct tactical summit with the coaching staff to clarify instructions and positioning.",
        category: "TRAINING",
      },
      {
        id: "cr2",
        label: "Issue Professional Media Reassurance",
        desc: "Release a measured public statement reaffirming squad unity and quieting tabloid rumors.",
        category: "MEDIA",
      },
      {
        id: "cr3",
        label: "Demand Immediate January Transfer Listing",
        desc: "Take an aggressive stance against the club board to force a winter window exit.",
        category: "TRANSFER",
        targetPromise: { type: "JANUARY_EXIT", label: "Promise Winter Window Exit" },
      },
      {
        id: "cr4",
        label: "Appoint Agency Performance & Mental Conditioning Coach",
        desc: "Deploy agency resources to restore mental resilience, sharpness, and confidence under pressure.",
        category: "TRAINING",
      },
    ],
    RETIREMENT: [
      {
        id: "r1",
        label: "Secure Lucrative 2-Year Final Contract in Emerging League",
        desc: "Target high-paying offers in MLS or Saudi Pro League for a final financial windfall.",
        category: "RETIREMENT",
        targetPromise: { type: "EMERGING_LEAGUE_FINALE", label: "Promise Lucrative Final Contract" },
      },
      {
        id: "r2",
        label: "Begin UEFA Coaching Badges & Agency Mentorship",
        desc: "Prepare for life after football with coaching licenses and agency front-office mentorship.",
        category: "RETIREMENT",
      },
      {
        id: "r3",
        label: "Retire as One-Club Legend & Enter Club Ambassadorship",
        desc: "Finish your career at your current club and transition to an official sporting ambassador.",
        category: "STAY",
      },
      {
        id: "r4",
        label: "Transition into Veteran Player-Coach Role",
        desc: "Mentor emerging youth prospects while providing veteran depth in crucial fixtures.",
        category: "TRAINING",
      },
    ],
  };

  const handleGiveAdvice = (option: AdviceOption) => {
    setSelectedAdvice(option);

    let text = "";
    let trustChange = 0;
    let happinessChange = 0;
    let newEmotionalState = currentClientState.emotionalState || "Satisfied";
    let promiseOption = option.targetPromise || null;

    if (option.category === "STAY") {
      if (traits.loyalty >= 65 || traits.familyImportance >= 65) {
        trustChange = +12;
        happinessChange = +10;
        newEmotionalState = "Happy";
        text = `"I agree completely, Boss. ${client.club?.name || "This club"} is where I feel valued and supported. Let's focus on winning trophies right here."`;
      } else if (traits.ambition >= 78) {
        trustChange = -8;
        happinessChange = -6;
        newEmotionalState = "Concerned";
        text = `"Staying here long-term? Boss, my prime window is limited. If we don't move to a Champions League contender soon, my career will stall."`;
      } else {
        trustChange = +6;
        happinessChange = +4;
        text = `"If you believe this gives me the best sporting stability, I will trust your counsel and give 100% in training."`;
      }
    } else if (option.category === "TRANSFER") {
      if (traits.ambition >= 72 || traits.ego >= 65) {
        trustChange = +15;
        happinessChange = +12;
        newEmotionalState = "Ecstatic";
        text = `"That's exactly what I needed to hear! I belong on the biggest European stages. Let's get the wheels turning with top suitors right away!"`;
      } else if (traits.loyalty >= 75) {
        trustChange = -10;
        happinessChange = -8;
        newEmotionalState = "Anxious";
        text = `"Pushing for a transfer? The supporters and staff here have treated me like family. I don't want to burn bridges unless the club forces our hand."`;
      } else {
        trustChange = +8;
        happinessChange = +6;
        text = `"If a top club presents a project matching our sporting ambitions, I am fully prepared to take the next step."`;
      }
    } else if (option.category === "CONTRACT") {
      if (traits.moneyMotivation >= 68) {
        trustChange = +14;
        happinessChange = +12;
        newEmotionalState = "Motivated";
        text = `"Now we are talking! Make sure the board recognizes my true market valuation with top-tier wage parity."`;
      } else {
        trustChange = +8;
        happinessChange = +8;
        text = `"A renewed long-term deal gives me and my family security. Let's get our agency legal team on it."`;
      }
    } else if (option.category === "LOAN") {
      if (client.age <= 21 && traits.patience >= 48) {
        trustChange = +12;
        happinessChange = +8;
        newEmotionalState = "Determined";
        text = `"A loan move is smart. What I need right now is 90 minutes every weekend to sharpen my game and prove I belong."`;
      } else {
        trustChange = -12;
        happinessChange = -10;
        newEmotionalState = "Frustrated";
        text = `"A loan spell? With all respect Boss, I am past the stage of proving myself on loan. I should be starting in the first team here!"`;
      }
    } else if (option.category === "FREE_AGENT") {
      if (traits.moneyMotivation >= 72 || traits.riskTaking >= 65) {
        trustChange = +15;
        happinessChange = +10;
        newEmotionalState = "Focused";
        text = `"Entering free agency puts all the leverage in our hands for huge signing bonuses. Masterclass strategy, Boss!"`;
      } else {
        trustChange = -8;
        happinessChange = -8;
        newEmotionalState = "Anxious";
        text = `"Running down my contract without security makes me uneasy. What happens if I suffer a major ligament injury?"`;
      }
    } else if (option.category === "TRAINING") {
      trustChange = +10;
      happinessChange = +8;
      newEmotionalState = "Focused";
      text = `"I appreciate your direct sporting focus. Working on my weak points and staying disciplined on the pitch is the right path."`;
    } else if (option.category === "MEDIA") {
      trustChange = +8;
      happinessChange = +6;
      newEmotionalState = "Relieved";
      text = `"Handling the media narrative professionally will take the outside pressure off the dressing room. Thank you for protecting my image."`;
    } else if (option.category === "RETIREMENT") {
      trustChange = +12;
      happinessChange = +10;
      newEmotionalState = "Content";
      text = `"Planning the final chapter of my playing career gives me clarity. I am glad we have a roadmap for my post-career legacy."`;
    }

    const updatedClient: AgentClient = {
      ...currentClientState,
      trustWithAgent: Math.min(100, Math.max(10, currentClientState.trustWithAgent + trustChange)),
      happiness: Math.min(100, Math.max(10, currentClientState.happiness + happinessChange)),
      emotionalState: newEmotionalState as any,
      relationshipStatus:
        currentClientState.trustWithAgent + trustChange >= 85
          ? "Loyal"
          : currentClientState.trustWithAgent + trustChange >= 65
          ? "Content"
          : "Questioning",
    };

    setCurrentClientState(updatedClient);
    if (onUpdateClient) {
      onUpdateClient(updatedClient);
    }

    setDialogueHistory([
      { speaker: "AGENT", text: `Recommendation: "${option.label} — ${option.desc}"` },
      { speaker: "CLIENT", text, trustChange },
    ]);

    if (promiseOption) {
      setActivePromise(promiseOption);
    }
  };

  const handleConfirmPromise = () => {
    if (activePromise) {
      onMakePromise(client.id, activePromise.type, 2);
      onClose();
    }
  };

  const currentOptions = categoryOptions[meetingCategory] || categoryOptions.CAREER;

  return (
    <div id="client-meeting-modal" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-6">
      <div className="relative w-full max-w-3xl paper-darker border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden pb-safe">
        {/* Header */}
        <div className="p-4 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ClubLogo clubName={currentClientState.club?.name || "Free Agent"} className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)] truncate">Client Summit: {currentClientState.name}</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 shrink-0">
                  {currentClientState.trustStage || "Trusted Advisor"}
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Age {currentClientState.age} • OVR {currentClientState.ovr} • {currentClientState.position} • {currentClientState.personality} • Trust: <strong className="text-emerald-600 dark:text-emerald-400">{currentClientState.trustWithAgent}%</strong> • Mindset: <strong className="text-indigo-600 dark:text-indigo-300">{currentClientState.emotionalState || "Satisfied"}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Meeting Type Selector */}
        <div className="p-3 paper-darker border-b border-[var(--border-color)] shrink-0">
          <HorizontalTabStrip
            items={[
              { id: "CAREER", label: "Career Strategy", icon: Target },
              { id: "CONTRACT", label: "Contract & Wages", icon: DollarSign },
              { id: "TRANSFER", label: "Transfer Market", icon: Briefcase },
              { id: "CRISIS", label: "Crisis & Morale", icon: AlertCircle },
              { id: "RETIREMENT", label: "Retirement & Legacy", icon: LogOut },
            ]}
            activeId={meetingCategory}
            onChange={(id) => {
              setMeetingCategory(id as any);
              setSelectedAdvice(null);
              setDialogueHistory([]);
              setActivePromise(null);
            }}
            ariaLabel="Client meeting topics"
          />
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {/* Client Statement */}
          <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-black text-white text-base shrink-0">
              {currentClientState.name[0]}
            </div>
            <div>
              <span className="text-xs font-bold text-amber-400 block mb-1">{currentClientState.name} says:</span>
              <p className="text-sm font-semibold text-[var(--text-primary)] italic leading-relaxed">
                {meetingCategory === "CAREER" && `"Boss, I want to review where my sporting career is heading. How are we maximizing my development and silverware chances?"`}
                {meetingCategory === "CONTRACT" && `"My current wages are €${currentClientState.salary}k/wk with ${currentClientState.contract.yearsLeft} years left. We need to align on our next contract strategy with the board."`}
                {meetingCategory === "TRANSFER" && `"If major European suitors come knocking this transfer window, what is our agency stance? I want to make sure we're on the same page."`}
                {meetingCategory === "CRISIS" && `"I've been feeling frustrated with my recent squad situation and media noise. I need your guidance to handle this properly."`}
                {meetingCategory === "RETIREMENT" && `"I'm looking ahead to the twilight of my playing days. Let's make sure we have a smart plan for my final contracts and life after football."`}
              </p>
            </div>
          </div>

          {/* Advice Selection Grid */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              Select Agent Career Recommendation ({meetingCategory})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleGiveAdvice(opt)}
                  className={`p-3.5 rounded-xl text-left border-2 transition-all ${
                    selectedAdvice?.id === opt.id
                      ? "paper-bg border-amber-500 ring-1 ring-amber-500/50 shadow-md"
                      : "paper-darker border-[var(--border-color)] hover:border-[var(--border-color)] hover:paper-bg"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-[var(--text-primary)]">{opt.label}</span>
                    <span className="text-[10px] font-black text-amber-400 uppercase">{opt.category}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-normal">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Meeting Dialogue & Reaction */}
          {dialogueHistory.length > 0 && (
            <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] space-y-3">
              <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-400" /> Dialogue & Player Reaction
              </h3>

              {dialogueHistory.map((d, idx) => (
                <div key={idx} className={`p-3 rounded-lg text-xs leading-relaxed ${d.speaker === "AGENT" ? "bg-indigo-500/10 border border-indigo-500/30 text-[var(--text-primary)]" : "paper-bg border border-[var(--border-color)] text-[var(--text-primary)]"}`}>
                  <div className="flex justify-between items-center mb-1 gap-2">
                    <span className="font-bold text-amber-600 dark:text-amber-400">{d.speaker === "AGENT" ? "Agent Recommendation" : currentClientState.name}</span>
                    {d.trustChange !== undefined && (
                      <span className={`font-black px-2 py-0.5 rounded-md ${d.trustChange >= 0 ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400" : "bg-rose-500/20 text-rose-700 dark:text-rose-400"}`}>
                        {d.trustChange >= 0 ? `+${d.trustChange} Trust` : `${d.trustChange} Trust`}
                      </span>
                    )}
                  </div>
                  <p className="italic">{d.text}</p>
                </div>
              ))}

              {activePromise && (
                <div className="pt-3 border-t border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                    <Shield className="w-4 h-4" /> Seal Promise with Client
                  </span>
                  <button
                    onClick={handleConfirmPromise}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" /> {activePromise.label}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
