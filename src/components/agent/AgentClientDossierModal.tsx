import React, { useState } from "react";
import { AgentCareerSave, AgentClient, ClientDevelopmentPlan } from "../../types/agentCareer";
import { Trophy, Award, TrendingUp, Shield, Heart, DollarSign, Briefcase, Zap, Star, AlertCircle, ArrowUpRight, Flame, MessageSquare, Target } from "lucide-react";
import ClubLogo from "../ClubLogo";
import { HorizontalTabStrip } from "./HorizontalTabStrip";
import { PlayerAttributeRadar, CareerArcChart } from "./PlayerDossierVisuals";
import { playSound } from "../../utils/audio";
import { checkInWithClient, computeClientLoyaltyAndRetention } from "../../engine/AgentPhase3Engine";

interface Props {
  client: AgentClient;
  currentYear: number;
  saveState?: AgentCareerSave;
  onUpdateSave?: (next: AgentCareerSave) => void;
  onClose: () => void;
  onUpdateDevelopmentPlan: (clientId: string, plan: ClientDevelopmentPlan) => void;
  onOpenContractNegotiation: (client: AgentClient) => void;
  onOpenTransferMarket: (client: AgentClient) => void;
  onOpenSponsorshipDeal: (client: AgentClient) => void;
  onChatWithClient: (client: AgentClient) => void;
  onRenewRepresentation?: (
    clientId: string,
    durationYears: number,
    commissionPercent: number,
    exclusive: boolean,
    servicesOffered: string[]
  ) => void;
  onTerminateRepresentation?: (clientId: string, reason: string) => void;
}

const DEVELOPMENT_PLANS: {
  id: ClientDevelopmentPlan;
  title: string;
  desc: string;
  focus: string;
  icon: string;
}[] = [
  {
    id: "BALANCED",
    title: "Balanced Progression",
    desc: "Steady, holistic development across all physical and technical departments.",
    focus: "+1 All Attributes",
    icon: "⚖️",
  },
  {
    id: "PHYSICAL",
    title: "Explosive Athleticism",
    desc: "Intensive gym and speed conditioning to build sprint speed and raw power.",
    focus: "+Pace, +Strength, +Stamina",
    icon: "⚡",
  },
  {
    id: "TECHNICAL",
    title: "Technical Ball Mastery",
    desc: "Sharpens first touch, dribbling agility, passing range, and clinical finishing.",
    focus: "+Dribbling, +Passing, +Finishing",
    icon: "🎯",
  },
  {
    id: "TACTICAL",
    title: "Tactical IQ & Playmaking",
    desc: "Elevates pitch vision, positioning instincts, composure under pressure, and decision making.",
    focus: "+Vision, +Positioning, +Composure",
    icon: "🧠",
  },
  {
    id: "FIRST_TEAM_PRIORITY",
    title: "First-Team Match Readiness",
    desc: "Prioritizes immediate match sharpness and tactical discipline for high average ratings.",
    focus: "+Rating Consistency, +Morale",
    icon: "🛡️",
  },
  {
    id: "LONGEVITY",
    title: "Longevity & Injury Prevention",
    desc: "Reduces physical fatigue, minimizes muscle tear recurrence, and extends late-career prime.",
    focus: "-Injury Risk, +Recovery Speed",
    icon: "🌿",
  },
];

export const AgentClientDossierModal: React.FC<Props> = ({
  client,
  currentYear,
  saveState,
  onUpdateSave,
  onClose,
  onUpdateDevelopmentPlan,
  onOpenContractNegotiation,
  onOpenTransferMarket,
  onOpenSponsorshipDeal,
  onChatWithClient,
  onRenewRepresentation,
  onTerminateRepresentation,
}) => {
  const [activeTab, setActiveTab] = useState<"OVERVIEW" | "PERSONALITY" | "TRUST" | "DEVELOPMENT" | "CONTRACT" | "HISTORY">("OVERVIEW");
  const [renewOpen, setRenewOpen] = useState(false);
  const [renewYears, setRenewYears] = useState(2);
  const [renewCommission, setRenewCommission] = useState(client.representationAgreement?.commissionPercent || client.agentCommissionCut || 7);
  const [renewExclusive, setRenewExclusive] = useState(client.representationAgreement?.exclusive ?? true);
  const [confirmTerminate, setConfirmTerminate] = useState(false);
  const [checkInFeedback, setCheckInFeedback] = useState<string | null>(null);

  const atts = client.attributes;

  // Radar group stats
  const paceScore = Math.round(((atts.pace || 70) + (atts.acceleration || 70)) / 2);
  const shootScore = Math.round(((atts.finishing || 70) + (atts.shotPower || 70) + (atts.longShots || 70)) / 3);
  const passScore = Math.round(((atts.passing || 70) + (atts.vision || 70) + (atts.longPassing || 70)) / 3);
  const dribScore = Math.round(((atts.dribbling || 70) + (atts.ballControl || 70) + (atts.agility || 70)) / 3);
  const defScore = Math.round(((atts.defensiveAwareness || 50) + (atts.tackling || 50) + (atts.interceptions || 50)) / 3);
  const phyScore = Math.round(((atts.strength || 65) + (atts.stamina || 70) + (atts.jumping || 65)) / 3);

  const isExpiringSoon = client.contract.yearsLeft <= 1;

  return (
    <div id="client-dossier-modal" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-4xl paper-darker border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl shadow-2xl text-[var(--text-primary)] overflow-hidden flex flex-col max-h-[92dvh] pb-safe">
        {/* Top Header */}
        <div className="p-4 sm:p-5 bg-[var(--bg-primary)] border-b border-[var(--border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-900 flex items-center justify-center text-xl sm:text-2xl font-black text-white shadow-lg border border-[var(--border-color)]">
                {client.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div className="absolute -bottom-1 -right-1 bg-amber-500 text-slate-950 font-black text-[10px] px-1.5 py-0.5 rounded-md shadow">
                {client.position}
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-2xl font-black text-[var(--text-primary)] tracking-tight truncate">{client.name}</h2>
                {client.isRealPlayer && (
                  <span className="text-[10px] bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-extrabold px-2.5 py-0.5 rounded-full border border-indigo-500/40 whitespace-nowrap">
                    REAL ICON
                  </span>
                )}
                {client.ovr >= 85 && (
                  <span className="text-[10px] bg-amber-500/15 text-amber-700 dark:text-amber-300 font-extrabold px-2.5 py-0.5 rounded-full border border-amber-500/40 flex items-center gap-1 whitespace-nowrap">
                    <Star className="w-3 h-3 fill-amber-500" /> SUPERSTAR
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] mt-2">
                <span className="flex items-center gap-1.5 text-[var(--text-primary)] font-bold paper-darker px-2.5 py-0.5 rounded-md border border-[var(--border-color)]">
                  <ClubLogo clubName={client.club?.name || "Free Agent"} className="w-4 h-4 shrink-0" /> {client.club?.name || "Free Agent"}
                </span>
                <span>•</span>
                <span className="font-medium text-[var(--text-secondary)]">{client.nationality}</span>
                <span>•</span>
                <span>Age: <strong className="text-[var(--text-primary)] font-extrabold">{client.age}</strong></span>
                <span>•</span>
                <span>Style: <strong className="text-amber-600 dark:text-amber-400 font-bold">{client.playingStyle}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
            <div className="flex items-center gap-2 paper-darker p-2 rounded-xl border border-[var(--border-color)] shadow-md">
              <div className="text-center px-2">
                <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase block">OVR</span>
                <span className="text-xl font-black text-amber-500">{client.ovr}</span>
              </div>
              <div className="w-[1px] h-6 bg-[var(--border-color)]" />
              <div className="text-center px-2">
                <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase block">POT</span>
                <span className="text-xl font-black text-emerald-500">{client.potential}</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] transition-colors"
              aria-label="Close modal"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Scrollable Tab Navigation */}
        <div className="bg-[var(--bg-primary)] px-3 sm:px-5 py-2.5 border-b border-[var(--border-color)] shrink-0">
          <HorizontalTabStrip
            items={[
              { id: "OVERVIEW", label: "Scouting Dossier", icon: Zap },
              { id: "PERSONALITY", label: "Personality & Traits", icon: Heart },
              { id: "TRUST", label: "Trust & Narrative", icon: Star },
              { id: "DEVELOPMENT", label: "Training & Arc", icon: TrendingUp },
              { id: "CONTRACT", label: "Contract & Revenue", icon: DollarSign },
              { id: "HISTORY", label: "Career & Silverware", icon: Trophy },
            ]}
            activeId={activeTab}
            onChange={(id) => setActiveTab(id as any)}
            ariaLabel="Client dossier sections"
          />
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === "OVERVIEW" && (
            <div className="space-y-6">
              {/* Trust, Happiness & Market Value Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)]/60">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[var(--text-muted)] font-semibold flex items-center gap-1.5">
                      <Heart className="w-4 h-4 text-rose-400" /> Trust with Agent
                    </span>
                    <span className="text-sm font-black text-rose-400">{client.trustWithAgent}%</span>
                  </div>
                  <div className="w-full paper-darker rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rose-500 to-amber-500 rounded-full"
                      style={{ width: `${client.trustWithAgent}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] mt-2 block">
                    Status: <strong className="text-[var(--text-primary)]">{client.relationshipStatus}</strong>
                  </span>
                </div>

                <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)]/60">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[var(--text-muted)] font-semibold flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-emerald-400" /> Market Value
                    </span>
                    <span className="text-sm font-black text-emerald-400">€{client.marketValue}M</span>
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-2">
                    Weekly Wage: <strong className="text-[var(--text-primary)]">€{client.salary}k/wk</strong>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Annual: <strong className="text-amber-300">€{((client.salary * 52) / 1000).toFixed(2)}M/yr</strong>
                  </div>
                </div>

                <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)]/60">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[var(--text-muted)] font-semibold flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4 text-indigo-400" /> Contract Length
                    </span>
                    <span className={`text-sm font-black ${isExpiringSoon ? "text-rose-400" : "text-indigo-300"}`}>
                      {client.contract.yearsLeft} {client.contract.yearsLeft === 1 ? "Year" : "Years"} Left
                    </span>
                  </div>
                  {isExpiringSoon ? (
                    <div className="text-xs text-rose-400 font-semibold flex items-center gap-1 mt-2">
                      <AlertCircle className="w-3.5 h-3.5" /> Contract expiring soon!
                    </div>
                  ) : (
                    <div className="text-xs text-[var(--text-muted)] mt-2">
                      Role: <strong className="text-[var(--text-primary)]">{client.contract.squadRole}</strong>
                    </div>
                  )}
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Release Clause: <strong className="text-[var(--text-primary)]">{client.contract.releaseClause ? `€${client.contract.releaseClause}M` : "None"}</strong>
                  </div>
                </div>
              </div>

              {/* Agent Promises Block */}
              {client.promises && client.promises.length > 0 && (
                <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 space-y-3">
                  <h3 className="text-xs font-bold text-amber-400 uppercase flex items-center gap-2">
                    <Target className="w-4 h-4" /> Active Promises & Goals
                  </h3>
                  <div className="space-y-2">
                    {client.promises.map(pr => (
                      <div key={pr.id} className="flex justify-between items-center text-sm p-3 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                        <span className="text-[var(--text-primary)] font-bold">{pr.type.replace(/_/g, " ")}</span>
                        <div className="flex gap-4 items-center">
                          <span className="text-[var(--text-muted)] text-xs">Due Year {pr.targetYear}</span>
                          <span className={`text-xs font-black px-2 py-0.5 rounded-md ${pr.status === "KEPT" ? "bg-emerald-500/20 text-emerald-400" : pr.status === "BROKEN" ? "bg-rose-500/20 text-rose-400" : "bg-amber-500/20 text-amber-400"}`}>{pr.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Visual Scouting Suite: 6-Axis Radar + Career Arc Projection */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <PlayerAttributeRadar
                  stats={{
                    pace: paceScore,
                    shooting: shootScore,
                    passing: passScore,
                    dribbling: dribScore,
                    defending: defScore,
                    physical: phyScore,
                  }}
                  scoutingLabel="Verified Client"
                />
                <CareerArcChart
                  age={client.age}
                  ovr={client.ovr}
                  potential={client.potential}
                  position={client.position}
                  growthHistory={client.growthHistory || []}
                />
              </div>

              {/* Career Trajectory Goals */}
              {client.careerGoals && client.careerGoals.length > 0 && (
                <div className="p-5 rounded-xl paper-darker border border-[var(--border-color)] space-y-4">
                  <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center justify-between">
                    <span>Career Trajectory Plan</span>
                    <span className="text-[var(--text-muted)] font-mono">Agent Directive</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {client.careerGoals.map((goal, idx) => (
                      <div key={idx} className="p-3 rounded-lg paper-bg border border-[var(--border-color)]">
                        <span className="text-[10px] font-bold text-amber-400 block mb-1">
                          {idx === 0 ? "SHORT TERM" : idx === 1 ? "MEDIUM TERM" : "LONG TERM"}
                        </span>
                        <span className="text-xs font-semibold text-[var(--text-primary)] leading-tight block">
                          {goal}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  id="btn-renegotiate-contract"
                  onClick={() => onOpenContractNegotiation(client)}
                  className="min-h-[44px] p-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
                >
                  <DollarSign className="w-4 h-4" /> Renegotiate Club Contract
                </button>
                <button
                  id="btn-career-meeting"
                  onClick={() => onChatWithClient(client)}
                  className="min-h-[44px] p-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <MessageSquare className="w-4 h-4" /> Career Planning Meeting
                </button>

                <button
                  id="btn-solicit-transfer"
                  onClick={() => onOpenTransferMarket(client)}
                  className="min-h-[44px] p-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-600/20 transition-all"
                >
                  <ArrowUpRight className="w-4 h-4" /> Solicit Transfer to Elite Clubs
                </button>

                <button
                  id="btn-sponsor-deal"
                  onClick={() => onOpenSponsorshipDeal(client)}
                  className="min-h-[44px] p-3.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <Trophy className="w-4 h-4" /> Broker Sponsorship Endorsement
                </button>
              </div>
            </div>
          )}

          {activeTab === "PERSONALITY" && (
            <div className="space-y-6">
              {/* Emotional State Header Card */}
              <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center text-xl font-bold">
                    🎭
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--text-muted)] uppercase">Current Emotional Mindset</span>
                      <span className="text-xs font-black px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                        {client.emotionalState || "Satisfied"}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[var(--text-primary)] mt-1">
                      {client.currentProblem || "Focused on performance and squad integration."}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onChatWithClient(client)}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[var(--bg-primary)] font-bold text-xs flex items-center gap-2 transition-all shadow-md"
                >
                  <MessageSquare className="w-4 h-4" /> Schedule 1-on-1 Meeting
                </button>
              </div>

              {/* 10 Personality Traits Matrix */}
              <div className="p-5 rounded-xl paper-darker border border-[var(--border-color)] space-y-4">
                <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center justify-between">
                  <span>Hidden Personality & Behavioral DNA</span>
                  <span className="text-amber-400 font-mono">Media: {client.personalityTraits?.mediaPersonality || "Professional"}</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: "Ambition", val: client.personalityTraits?.ambition || 65, desc: "Desire for elite clubs & trophies" },
                    { label: "Loyalty", val: client.personalityTraits?.loyalty || 60, desc: "Attachment to club & relationships" },
                    { label: "Money Motivation", val: client.personalityTraits?.moneyMotivation || 55, desc: "Priority on wages & commercial deals" },
                    { label: "Patience", val: client.personalityTraits?.patience || 60, desc: "Willingness to wait for opportunities" },
                    { label: "Risk Taking", val: client.personalityTraits?.riskTaking || 50, desc: "Openness to bold transfer leaps" },
                    { label: "Professionalism", val: client.personalityTraits?.professionalism || 70, desc: "Training discipline & squad ethics" },
                    { label: "Ego & Stature", val: client.personalityTraits?.ego || 50, desc: "Demand for star status & recognition" },
                    { label: "Family Importance", val: client.personalityTraits?.familyImportance || 65, desc: "Sensitivity to location & stability" },
                    { label: "Pressure Handling", val: client.personalityTraits?.pressureHandling || 65, desc: "Composure in high-stakes matches" },
                  ].map((trait) => (
                    <div key={trait.label} className="p-3 rounded-lg paper-bg border border-[var(--border-color)] space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-[var(--text-primary)]">{trait.label}</span>
                        <span className="font-black text-amber-400">{trait.val}/100</span>
                      </div>
                      <div className="w-full paper-darker rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 via-amber-500 to-emerald-400 rounded-full"
                          style={{ width: `${trait.val}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[var(--text-muted)] block">{trait.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Career Goals Breakdown */}
              <div className="p-5 rounded-xl paper-darker border border-[var(--border-color)] space-y-4">
                <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                  Personal Career Ambitions & Vision
                </h3>
                <div className="space-y-2">
                  {(client.careerGoalsList || [
                    { id: "g1", text: client.currentGoal || "Become a regular starter", category: "SHORT_TERM", status: "IN_PROGRESS" }
                  ]).map((goal) => (
                    <div key={goal.id} className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-black px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          {goal.category}
                        </span>
                        <span className="text-sm font-bold text-[var(--text-primary)]">{goal.text}</span>
                      </div>
                      <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                        {goal.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "TRUST" && (() => {
            const retention = computeClientLoyaltyAndRetention(
              client,
              saveState?.daysAdvanced || 0,
              saveState?.clientObligations || [],
            );
            const metrics = [
              { label: "Loyalty", score: retention.loyaltyScore ?? client.trustWithAgent },
              { label: "Satisfaction", score: retention.satisfactionScore ?? client.happiness },
              { label: "Prof. Confidence", score: retention.professionalConfidence ?? client.trustWithAgent },
              { label: "Career Ambition", score: retention.careerAmbitionScore ?? 70 },
              { label: "Wage Expectations", score: retention.financialExpectationScore ?? 65 },
              { label: "Communication", score: retention.communicationQuality ?? 80 },
            ];
            const handleCheckIn = (focus: "MINUTES_PLAN" | "CONTRACT_STRATEGY" | "CLUB_PATHWAY" | "PERSONAL_CHECKIN") => {
              if (!saveState || !onUpdateSave) return;
              const res = checkInWithClient(saveState, client.id, focus);
              onUpdateSave(res.updatedSave);
              setCheckInFeedback(res.message);
            };
            return (
            <div className="space-y-6">
              {/* Trust Level Overview Card */}
              <div className="p-5 rounded-xl paper-bg border border-[var(--border-color)] space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-[var(--text-muted)] uppercase block">
                      Relationship Rank · Priority: {(retention.clientExpectationFocus || "LUCRATIVE_CONTRACT").replace(/_/g, " ")}
                    </span>
                    <h3 className="text-xl font-black text-amber-400 flex items-center gap-2">
                      <Star className="w-5 h-5 fill-amber-400" />
                      {client.trustStage || retention.relationshipStatus}
                    </h3>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <span className="text-xs text-[var(--text-muted)] block">Trust / Loyalty Index</span>
                    <span className="text-2xl font-black text-emerald-400">
                      {client.trustWithAgent}/100 · {retention.loyaltyScore}/100
                    </span>
                  </div>
                </div>

                <div className="w-full paper-darker rounded-full h-3 overflow-hidden border border-[var(--border-color)]">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 rounded-full"
                    style={{ width: `${client.trustWithAgent}%` }}
                  />
                </div>

                {/* 7-Metric Cause-Driven Loyalty & Retention Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
                  {metrics.map((m) => (
                    <div key={m.label} className="p-2.5 border border-[var(--border-color)] paper-darker space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[var(--text-secondary)] font-semibold">{m.label}</span>
                        <span className="font-mono tabular-nums font-bold text-[var(--text-primary)]">{m.score}</span>
                      </div>
                      <div className="h-1 bg-[var(--bg-primary)] border border-[var(--border-color)] overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, Math.max(4, m.score))}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cause-Driven Loyalty Explanations */}
                {(retention.loyaltyDrivers || []).length > 0 && (
                  <div className="pt-2 border-t border-[var(--border-color)] space-y-1 text-xs">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-bold">
                      Active Relationship Drivers
                    </div>
                    <ul className="space-y-1 text-[var(--text-secondary)]">
                      {retention.loyaltyDrivers!.map((drv, i) => (
                        <li key={i}>· {drv}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Proactive Agency Check-In Actions */}
                {saveState && onUpdateSave && (
                  <div className="pt-2 border-t border-[var(--border-color)] space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-bold">
                      Proactive Client Check-In (Address Priority to Strengthen Bond)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { key: "MINUTES_PLAN", label: "Discuss Playing Time" },
                          { key: "CONTRACT_STRATEGY", label: "Review Wage Strategy" },
                          { key: "CLUB_PATHWAY", label: "Map Club Pathway" },
                          { key: "PERSONAL_CHECKIN", label: "Personal Check-In" },
                        ] as const
                      ).map((btn) => (
                        <button
                          key={btn.key}
                          type="button"
                          onClick={() => handleCheckIn(btn.key)}
                          className="px-3 py-1.5 text-xs font-semibold border border-[var(--border-color)] hover:border-[var(--theme-accent)] paper-darker text-[var(--text-primary)] cursor-pointer"
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                    {checkInFeedback && (
                      <div className="text-xs font-mono text-emerald-500">{checkInFeedback}</div>
                    )}
                  </div>
                )}
              </div>

              {/* Client Persistent Memory Log */}
              {(client.clientMemoryLog || []).length > 0 && (
                <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] space-y-2.5">
                  <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                    Client Representation Memory
                  </h3>
                  <div className="space-y-1.5 text-xs">
                    {client.clientMemoryLog!.slice(0, 6).map((mem) => (
                      <div key={mem.id} className="p-2.5 border border-[var(--border-color)] paper-bg flex items-center justify-between gap-2">
                        <span className="text-[var(--text-primary)]">{mem.summary}</span>
                        <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">{mem.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Trust History Timeline */}
              <div className="p-5 rounded-xl paper-darker border border-[var(--border-color)] space-y-4">
                <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                  Trust Shift & Decision Log
                </h3>

                <div className="space-y-3">
                  {(client.trustHistory || [
                    { id: "th1", date: "Recent Window", change: +10, reason: "Advised on contract negotiations", newTrust: client.trustWithAgent }
                  ]).map((log) => (
                    <div key={log.id} className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-black px-2 py-1 rounded-md ${log.change >= 0 ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-rose-500/20 text-rose-400 border border-rose-500/30"}`}>
                          {log.change >= 0 ? `+${log.change}` : log.change}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-[var(--text-primary)]">{log.reason}</p>
                          <span className="text-[10px] text-[var(--text-muted)]">{log.date}</span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[var(--text-muted)]">New Index: {log.newTrust}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Multi-Decade Loyalty Narrative */}
              <div className="p-5 rounded-xl paper-darker border border-[var(--border-color)] space-y-4">
                <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                  Long-Term Career Narrative
                </h3>

                <div className="relative border-l-2 border-indigo-500/30 pl-4 space-y-4 ml-2">
                  {(client.loyaltyStory || [
                    { year: currentYear, age: client.age, title: "Active Representation", storyText: `Represented ${client.name} through contract milestones at ${client.club?.name || "his club"}.` }
                  ]).map((chapter, idx) => (
                    <div key={idx} className="relative">
                      <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-500 border border-white" />
                      <div className="p-3 rounded-lg paper-bg border border-[var(--border-color)]">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-bold text-amber-400">{chapter.title}</span>
                          <span className="text-[10px] text-[var(--text-muted)]">Year {chapter.year} (Age {chapter.age})</span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">{chapter.storyText}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            );
          })()}

          {activeTab === "DEVELOPMENT" && (() => {
            const potGap = Math.max(0, client.potential - client.ovr);
            const isYouth = client.age <= 21;
            const isPrime = client.age > 21 && client.age <= 29;
            const history = client.growthHistory || [];

            let trajectoryTitle = "Standard Progression";
            let trajectoryBadgeColor = "bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)]";

            if (potGap > 10 && isYouth) {
              trajectoryTitle = "High Ceiling Wonderkid (Realization Depends on Minutes)";
              trajectoryBadgeColor = "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30";
            } else if (potGap > 4 && isYouth) {
              trajectoryTitle = "Promising Prospect (Unfulfilled Potential Risk)";
              trajectoryBadgeColor = "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30";
            } else if (potGap <= 0 && isYouth) {
              trajectoryTitle = "Potential Ceiling Reached Early";
              trajectoryBadgeColor = "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
            } else if (isPrime && potGap > 0) {
              trajectoryTitle = "Maturing Peak";
              trajectoryBadgeColor = "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
            } else if (client.age >= 30) {
              trajectoryTitle = "Veteran Physical Decline Phase";
              trajectoryBadgeColor = "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30";
            }

            return (
              <div className="space-y-5">
                <div className="p-4 sm:p-5 rounded-2xl paper-bg border border-[var(--border-color)] space-y-3.5 shadow-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-extrabold text-amber-500 uppercase tracking-wider flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-amber-500" /> Career Development & Potential Ceiling
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        In real football, players don't automatically reach their potential. First-team minutes, match ratings, discipline, and injury history dictate whether a prospect fulfills or loses potential.
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border shrink-0 ${trajectoryBadgeColor}`}>
                      {trajectoryTitle}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]">
                      <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase block">Current Ability</span>
                      <span className="text-xl font-black text-amber-500">{client.ovr} OVR</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]">
                      <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase block">Potential Ceiling</span>
                      <span className="text-xl font-black text-emerald-500">{client.potential} POT</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]">
                      <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase block">Growth Remaining</span>
                      <span className="text-xl font-black text-sky-500">+{potGap} OVR</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]">
                      <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase block">Professionalism</span>
                      <span className="text-xl font-black text-indigo-500 dark:text-indigo-300">
                        {client.personalityTraits?.professionalism ?? 70}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Training Plan Selection */}
                <div className="p-4 sm:p-5 rounded-2xl paper-bg border border-[var(--border-color)] space-y-3">
                  <div>
                    <h3 className="text-xs font-extrabold text-[var(--text-primary)] uppercase tracking-wider">
                      Active Training Regimen
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Targeted training directs annual attribute growth multipliers towards specific positional skillsets.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {DEVELOPMENT_PLANS.map((plan) => {
                      const isSelected = client.developmentPlan === plan.id;
                      return (
                        <div
                          key={plan.id}
                          onClick={() => onUpdateDevelopmentPlan(client.id, plan.id)}
                          className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? "bg-[var(--bg-primary)] border-amber-500 shadow-md shadow-amber-500/10 ring-1 ring-amber-500/50"
                              : "paper-darker border-[var(--border-color)] hover:border-amber-500/40"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-extrabold text-[var(--text-primary)] text-xs flex items-center gap-2">
                                <span>{plan.icon}</span> {plan.title}
                              </span>
                              {isSelected && (
                                <span className="text-[10px] bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded-full">
                                  ACTIVE
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--text-muted)] mb-2">{plan.desc}</p>
                          </div>
                          <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 pt-2 border-t border-[var(--border-color)]">
                            Target Impact: {plan.focus}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Season-by-Season Development History */}
                <div className="p-4 sm:p-5 rounded-2xl paper-bg border border-[var(--border-color)] space-y-3">
                  <h3 className="text-xs font-extrabold text-indigo-600 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-indigo-500" /> Season Growth & Trajectory History
                  </h3>

                  {history.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] italic py-2">
                      Pre-season. Growth history will log at the end of each competitive season based on match time and performance.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {history.map((item, idx) => {
                        const isPos = item.ovrDelta > 0;
                        const isNeg = item.ovrDelta < 0;
                        return (
                          <div key={idx} className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-between text-xs">
                            <div className="flex items-center gap-3">
                              <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                                isPos
                                  ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                                  : isNeg
                                  ? "bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30"
                                  : "paper-darker text-[var(--text-secondary)] border border-[var(--border-color)]"
                              }`}>
                                {isPos ? `+${item.ovrDelta}` : item.ovrDelta}
                              </span>
                              <div>
                                <span className="font-extrabold text-[var(--text-primary)] block">Season {item.year}</span>
                                <span className="text-[var(--text-muted)] text-[11px]">{item.summary}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {activeTab === "CONTRACT" && (() => {
            const annualGrossK = Math.round(client.salary * 52);
            const annualGrossM = (annualGrossK / 1000).toFixed(2);
            const commissionRate = client.agentCommissionCut || 10;
            const annualWageCommissionK = Math.round((annualGrossK * commissionRate) / 100);
            const annualEndorsementCommissionK = (client.endorsements || []).reduce(
              (acc, end) => acc + Math.round((end.annualValue * (end.agencyCutPercent || 15)) / 100),
              0
            );
            const totalAnnualAgencyRevK = annualWageCommissionK + annualEndorsementCommissionK;
            const remainingTotalValueM = ((annualGrossK * Math.max(1, client.contract.yearsLeft)) / 1000).toFixed(2);
            const runwayPct = Math.min(100, Math.max(15, (client.contract.yearsLeft / 5) * 100));

            return (
            <div className="space-y-5">
              {/* Executive Contract & Agency Revenue Summary */}
              <div className="p-5 rounded-2xl paper-bg border border-[var(--border-color)] space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border-color)]">
                  <div>
                    <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                      Contract & Commission Breakdown · {client.club?.name || "Free Agent"}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Squad role: <strong className="text-[var(--text-primary)]">{client.contract.squadRole}</strong> · Expires in {currentYear + client.contract.yearsLeft}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      playSound("click");
                      onOpenContractNegotiation(client);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[var(--theme-accent)] text-[var(--bg-primary)] font-extrabold text-xs shadow-sm hover:opacity-90 transition-opacity shrink-0"
                  >
                    Renegotiate Terms
                  </button>
                </div>

                {/* Primary 4 Financial KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-color)] border border-[var(--border-color)] rounded-xl overflow-hidden paper-darker">
                  <div className="p-3.5">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block">Weekly Wage</span>
                    <span className="text-lg font-black font-mono tabular-nums text-[var(--text-primary)]">€{client.salary}k</span>
                    <span className="text-[11px] text-[var(--text-muted)] block">€{annualGrossM}M / yr</span>
                  </div>
                  <div className="p-3.5">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block">Contract Remaining</span>
                    <span className={`text-lg font-black font-mono tabular-nums ${isExpiringSoon ? "text-rose-500" : "text-[var(--text-primary)]"}`}>
                      {client.contract.yearsLeft} {client.contract.yearsLeft === 1 ? "Yr" : "Yrs"}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">€{remainingTotalValueM}M total value</span>
                  </div>
                  <div className="p-3.5">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block">Release Clause</span>
                    <span className="text-lg font-black font-mono tabular-nums text-[var(--text-primary)]">
                      {client.contract.releaseClause ? `€${client.contract.releaseClause}M` : "None"}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      {client.contract.releaseClause
                        ? `${(client.contract.releaseClause / Math.max(1, client.marketValue)).toFixed(1)}× market value`
                        : "Club controls fee"}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block">Annual Agency Cut</span>
                    <span className="text-lg font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      €{totalAnnualAgencyRevK.toLocaleString()}k
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      {commissionRate}% wage + sponsors
                    </span>
                  </div>
                </div>

                {/* Contract Runway Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">Contract Security Runway</span>
                    <span className={`font-mono font-bold tabular-nums ${isExpiringSoon ? "text-rose-500" : "text-[var(--text-muted)]"}`}>
                      {isExpiringSoon ? "Bosman Window Risk — Renew or Sell" : `${client.contract.yearsLeft} of 5 yr benchmark`}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--bg-tertiary)] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isExpiringSoon ? "bg-rose-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${runwayPct}%` }}
                    />
                  </div>
                </div>

                {/* Performance Bonus Schedule Table */}
                <div className="grid grid-cols-3 divide-x divide-[var(--border-color)] border-t border-[var(--border-color)] pt-3.5 text-center text-xs">
                  <div className="px-2">
                    <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">Goal Bonus</span>
                    <span className="text-sm font-mono font-extrabold tabular-nums text-[var(--text-primary)]">
                      €{client.contract.goalBonus || 0}k
                    </span>
                  </div>
                  <div className="px-2">
                    <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">Assist Bonus</span>
                    <span className="text-sm font-mono font-extrabold tabular-nums text-[var(--text-primary)]">
                      €{client.contract.assistBonus || 0}k
                    </span>
                  </div>
                  <div className="px-2">
                    <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">Clean Sheet Bonus</span>
                    <span className="text-sm font-mono font-extrabold tabular-nums text-[var(--text-primary)]">
                      €{client.contract.cleanSheetBonus || 0}k
                    </span>
                  </div>
                </div>
              </div>

              {/* Representation Agreement & Agent Mandate */}
              <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-emerald-500" />
                      Representation Agreement
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {client.representationAgreement?.agencyName || "Active Mandate"} · Signed{" "}
                      {client.representationAgreement?.signedDate || `${client.signedWithAgentYear}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {onRenewRepresentation && (
                      <button
                        type="button"
                        onClick={() => setRenewOpen((v) => !v)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-emerald-600 text-white text-xs font-bold hover:opacity-90"
                      >
                        {renewOpen ? "Cancel Renewal" : "Renew Agreement"}
                      </button>
                    )}
                    {onTerminateRepresentation && !confirmTerminate && (
                      <button
                        type="button"
                        onClick={() => setConfirmTerminate(true)}
                        className="px-3 py-1.5 rounded-lg paper-darker border border-rose-500/40 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-500/10"
                      >
                        Terminate
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs tabular-nums">
                  <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase text-[var(--text-muted)] block">Duration</span>
                    <strong className="text-[var(--text-primary)]">
                      {client.representationAgreement?.durationYears || 2} Years (until {client.representationAgreement?.expiryYear || currentYear + 2})
                    </strong>
                  </div>
                  <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase text-[var(--text-muted)] block">Exclusivity</span>
                    <strong className="text-[var(--text-primary)]">
                      {client.representationAgreement?.exclusive === false ? "Non-Exclusive" : "Exclusive"}
                    </strong>
                  </div>
                  <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase text-[var(--text-muted)] block">Commission</span>
                    <strong className="text-emerald-600 dark:text-emerald-400">
                      {client.representationAgreement?.commissionPercent || client.agentCommissionCut}%
                    </strong>
                  </div>
                  <div className="p-2.5 rounded-lg paper-darker border border-[var(--border-color)]">
                    <span className="text-[10px] uppercase text-[var(--text-muted)] block">Renewal Date</span>
                    <strong className="text-[var(--text-primary)]">
                      {client.representationAgreement?.renewalDate || `1 July ${currentYear + 2}`}
                    </strong>
                  </div>
                </div>

                <div className="text-xs text-[var(--text-secondary)] space-y-1">
                  <div>
                    <span className="font-semibold text-[var(--text-primary)]">Services Offered:</span>{" "}
                    {(client.representationAgreement?.servicesOffered || [
                      "Contract Negotiation",
                      "Transfer Representation",
                      "Career Advisory",
                    ]).join(", ")}
                  </div>
                  <div>
                    <span className="font-semibold text-[var(--text-primary)]">Termination Clause:</span>{" "}
                    {client.representationAgreement?.terminationCondition ||
                      "30-day mutual notice or breach of fiduciary duty"}
                  </div>
                </div>

                {renewOpen && onRenewRepresentation && (
                  <div className="p-3 rounded-lg paper-darker border border-emerald-500/30 space-y-2.5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                          New Duration
                        </label>
                        <select
                          value={renewYears}
                          onChange={(e) => setRenewYears(Number(e.target.value))}
                          className="w-full p-2 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-semibold"
                        >
                          {[1, 2, 3, 4].map((y) => (
                            <option key={y} value={y}>
                              {y} Year{y > 1 ? "s" : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                          Commission ({renewCommission}%)
                        </label>
                        <input
                          type="range"
                          min={3}
                          max={10}
                          value={renewCommission}
                          onChange={(e) => setRenewCommission(Number(e.target.value))}
                          className="w-full accent-emerald-500 mt-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                          Exclusivity
                        </label>
                        <select
                          value={renewExclusive ? "EXC" : "NON"}
                          onChange={(e) => setRenewExclusive(e.target.value === "EXC")}
                          className="w-full p-2 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-semibold"
                        >
                          <option value="EXC">Exclusive Mandate</option>
                          <option value="NON">Non-Exclusive Mandate</option>
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onRenewRepresentation(
                          client.id,
                          renewYears,
                          renewCommission,
                          renewExclusive,
                          client.representationAgreement?.servicesOffered || [
                            "Contract Negotiation",
                            "Transfer Representation",
                            "Career Advisory",
                          ]
                        );
                        setRenewOpen(false);
                      }}
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                    >
                      Propose Representation Renewal
                    </button>
                  </div>
                )}

                {confirmTerminate && onTerminateRepresentation && (
                  <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-rose-600 dark:text-rose-300 font-semibold">
                      End representation with {client.name}? They will leave your active client roster.
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onTerminateRepresentation(client.id, "Mutual termination of representation agreement.");
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold"
                      >
                        Confirm Termination
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTerminate(false)}
                        className="px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-secondary)] font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Commercial Endorsements ({client.endorsements.length})
                  </h3>
                  <button
                    onClick={() => onOpenSponsorshipDeal(client)}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300"
                  >
                    + Broker New Deal
                  </button>
                </div>

                {client.endorsements.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] italic py-2">
                    No active commercial sponsorships signed yet. Broker a boot or luxury apparel deal to generate annual agency commission.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {client.endorsements.map((end) => (
                      <div key={end.id} className="p-3 rounded-lg paper-darker border border-[var(--border-color)] flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-[var(--text-primary)] text-sm">{end.brand}</span>
                          <span className="text-[var(--text-muted)] block">{end.category} • {end.yearsLeft} years left</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-emerald-400 text-sm">€{end.annualValue}k/yr</span>
                          <span className="text-[10px] text-[var(--text-muted)] block">Agency Cut: {end.agencyCutPercent}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            );
          })()}

          {activeTab === "HISTORY" && (() => {
            const clientSeasons = Array.isArray(client.seasons) ? client.seasons : [];
            const totalApps = clientSeasons.reduce((acc, s) => acc + (s.appearances ?? s.matches ?? 0), 0);
            const totalGoals = clientSeasons.reduce((acc, s) => acc + (s.goals ?? 0), 0);
            const totalAssists = clientSeasons.reduce((acc, s) => acc + (s.assists ?? 0), 0);

            const sanitizedRatings = clientSeasons.map((s) => {
              let rawRating = s.averageRating;
              const apps = s.appearances ?? s.matches ?? 0;
              if (typeof rawRating !== "number" || isNaN(rawRating) || rawRating <= 0) {
                rawRating = 7.0;
              }
              if (rawRating > 10.0 && apps > 0) {
                rawRating = rawRating / apps;
              }
              if (rawRating > 9.95) rawRating = 9.95;
              if (rawRating < 5.0) rawRating = 5.0;
              return rawRating;
            });

            const avgCareerRating = sanitizedRatings.length > 0
              ? (sanitizedRatings.reduce((sum, r) => sum + r, 0) / sanitizedRatings.length).toFixed(2)
              : "7.20";

            return (
              <div className="space-y-5">
                {/* Career Summary Stats Banner */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between">
                    <span className="text-[11px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider">Career Apps</span>
                    <div className="text-xl sm:text-2xl font-black text-[var(--text-primary)] mt-1">
                      {totalApps} <span className="text-xs text-[var(--text-muted)] font-normal">Matches</span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between">
                    <span className="text-[11px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider">Goal Contributions</span>
                    <div className="text-xl sm:text-2xl font-black text-amber-500 mt-1">
                      {totalGoals} <span className="text-xs font-semibold">G</span> / {totalAssists} <span className="text-xs text-sky-500 font-semibold">A</span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between">
                    <span className="text-[11px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider">Career Avg Rating</span>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xl sm:text-2xl font-black text-emerald-500">{avgCareerRating}</span>
                      <span className="text-[10px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-extrabold uppercase">
                        {Number(avgCareerRating) >= 8.0 ? "Legendary" : Number(avgCareerRating) >= 7.4 ? "World Class" : "Elite"}
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between">
                    <span className="text-[11px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider">Trophies & Awards</span>
                    <div className="text-xl sm:text-2xl font-black text-amber-500 mt-1 flex items-center gap-1.5">
                      <Trophy className="w-5 h-5 text-amber-500 fill-amber-500/30" />
                      <span>{client.trophyCabinet.length + client.awardsWon.length}</span>
                    </div>
                  </div>
                </div>

                {/* Silverware & Honours */}
                <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-3">
                  <h3 className="text-xs font-extrabold text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-amber-500" /> Silverware & Honours ({client.trophyCabinet.length})
                  </h3>

                  {client.trophyCabinet.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] italic">No major club trophies won yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {client.trophyCabinet.map((t, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center gap-2.5 text-xs">
                          <span className="text-amber-500 text-base">🏆</span>
                          <div>
                            <span className="font-extrabold text-[var(--text-primary)] block">{t.trophy}</span>
                            <span className="text-[var(--text-muted)] text-[11px]">{t.club} • {t.year}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Season Performance Logs */}
                <div className="p-4 sm:p-5 rounded-xl paper-bg border border-[var(--border-color)] space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold text-indigo-600 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-indigo-500" /> Season-by-Season Career Summary
                    </h3>
                    <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                      {clientSeasons.length} Season{clientSeasons.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  {clientSeasons.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] italic py-2">Pre-season. No competitive season logs recorded yet.</p>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="text-[var(--text-muted)] paper-darker border-b border-[var(--border-color)] font-bold uppercase text-[10px] tracking-wider">
                            <th className="py-2.5 px-3.5 text-left">Season</th>
                            <th className="py-2.5 px-3.5 text-left">Club</th>
                            <th className="py-2.5 px-3.5 text-center">Apps</th>
                            <th className="py-2.5 px-3.5 text-center">Goals</th>
                            <th className="py-2.5 px-3.5 text-center">Assists</th>
                            <th className="py-2.5 px-3.5 text-right">Avg Rating</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-color)] font-mono">
                          {clientSeasons.map((s, idx) => {
                            const apps = s.appearances ?? s.matches ?? 0;
                            const formattedRating = (sanitizedRatings[idx] ?? 7.0).toFixed(2);
                            const ratingNum = Number(formattedRating);

                            let badgeColor = "paper-darker text-[var(--text-secondary)] border-[var(--border-color)]";
                            if (ratingNum >= 8.0) {
                              badgeColor = "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 font-black";
                            } else if (ratingNum >= 7.3) {
                              badgeColor = "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 font-black";
                            } else if (ratingNum >= 6.8) {
                              badgeColor = "bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/40 font-bold";
                            }

                            return (
                              <tr key={idx} className="hover:bg-[var(--bg-tertiary)] transition-colors">
                                <td className="py-2.5 px-3.5 text-[var(--text-primary)] font-black whitespace-nowrap">{s.year}</td>
                                <td className="py-2.5 px-3.5 text-[var(--text-secondary)] font-bold whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <ClubLogo clubName={s.club} year={s.year} className="w-4 h-4 shrink-0" />
                                    <span>{s.club}</span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-3.5 text-center text-[var(--text-secondary)] font-semibold">{apps}</td>
                                <td className="py-2.5 px-3.5 text-center text-amber-500 font-bold">{s.goals || 0}</td>
                                <td className="py-2.5 px-3.5 text-center text-sky-500 font-bold">{s.assists || 0}</td>
                                <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                                  <span className={`px-2.5 py-1 rounded-md text-xs border inline-block shadow-sm ${badgeColor}`}>
                                    {formattedRating}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
