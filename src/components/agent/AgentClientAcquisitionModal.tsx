import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Handshake,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import type { AgentCareerSave, ClientAcquisitionMeeting } from "../../types/agentCareer";
import {
  acceptAcquisitionCounterOffer,
  advanceClientAcquisitionStep,
  submitClientAcquisitionTerms,
} from "../../engine/AgentReworkEngine";

interface Props {
  save: AgentCareerSave;
  meetingId: string;
  onUpdateSave: (next: AgentCareerSave) => void;
  onClose: () => void;
  onToast?: (msg: string, type?: "success" | "error" | "info") => void;
}

const SERVICE_OPTIONS = [
  "Contract Negotiation",
  "Transfer Representation",
  "Career Advisory",
  "Legal & Clause Protection",
  "Commercial & Sponsorships",
  "Media & Relocation Support",
];

const PITCH_ANGLES: Array<{
  id: NonNullable<ClientAcquisitionMeeting["pitchAngle"]>;
  title: string;
  desc: string;
}> = [
  {
    id: "CAREER_PATHWAY",
    title: "Structured Career Pathway",
    desc: "Emphasize first-team minutes, development planning, and smart stepping-stone moves.",
  },
  {
    id: "TRANSFER_PIPELINE",
    title: "Active Transfer Placement",
    desc: "Promise proactive outreach to sporting directors to unlock an immediate move.",
  },
  {
    id: "FINANCIAL_MAXIMIZATION",
    title: "Contract & Wage Optimization",
    desc: "Focus on maximizing salary, signing fees, and expiring-contract leverage.",
  },
  {
    id: "PERSONAL_ATTENTION",
    title: "High-Touch Boutique Care",
    desc: "Highlight direct access to the agency founder instead of being lost in a giant roster.",
  },
];

const STAGE_STEPS = [
  { id: "PROFILE_STUDY", label: "1. Profile & Status" },
  { id: "CONTACT_SENT", label: "2. Contact" },
  { id: "MEETING_ARRANGED", label: "3. Meeting" },
  { id: "AMBITIONS_DISCUSSED", label: "4. Ambitions" },
  { id: "AGENCY_PITCHED", label: "5. Terms & Decision" },
];

export const AgentClientAcquisitionModal: React.FC<Props> = ({
  save,
  meetingId,
  onUpdateSave,
  onClose,
  onToast,
}) => {
  const meeting = (save.activeAcquisitionMeetings || []).find((m) => m.id === meetingId);
  const [pitchAngle, setPitchAngle] = useState<NonNullable<ClientAcquisitionMeeting["pitchAngle"]>>(
    meeting?.pitchAngle || "CAREER_PATHWAY",
  );
  const [commission, setCommission] = useState<number>(meeting?.proposedCommission ?? 7);
  const [years, setYears] = useState<number>(meeting?.proposedYears ?? 2);
  const [exclusive, setExclusive] = useState<boolean>(meeting?.proposedExclusive ?? true);
  const [services, setServices] = useState<string[]>(
    meeting?.proposedServices || ["Contract Negotiation", "Transfer Representation"],
  );
  const [incentive, setIncentive] = useState<number>(meeting?.signingIncentive ?? 0);

  if (!meeting) return null;

  const p = meeting.player;

  const toggleService = (s: string) => {
    setServices((prev) => (prev.includes(s) ? (prev.length > 1 ? prev.filter((x) => x !== s) : prev) : [...prev, s]));
  };

  const runStep = (
    type: "CONTACT" | "ARRANGE_MEETING" | "DISCUSS_AMBITIONS" | "PITCH_AGENCY",
    angle?: ClientAcquisitionMeeting["pitchAngle"],
  ) => {
    const res = advanceClientAcquisitionStep(save, meeting.id, { type, pitchAngle: angle });
    onUpdateSave(res.updatedSave);
    if (onToast) onToast(res.message, res.meeting?.stage === "REJECTED" ? "error" : "info");
  };

  const handleSubmitTerms = () => {
    const res = submitClientAcquisitionTerms(save, meeting.id, {
      commissionPercent: commission,
      durationYears: years,
      exclusive,
      services,
      signingIncentive: incentive,
    });
    onUpdateSave(res.updatedSave);
    if (onToast) onToast(res.message, res.accepted ? "success" : res.meeting?.stage === "COUNTERED" ? "info" : "error");
  };

  const handleAcceptCounter = () => {
    const res = acceptAcquisitionCounterOffer(save, meeting.id);
    onUpdateSave(res.updatedSave);
    if (onToast) onToast(res.message, res.accepted ? "success" : "error");
  };

  const activeStepIndex =
    meeting.stage === "PROFILE_STUDY"
      ? 0
      : meeting.stage === "CONTACT_SENT"
        ? 1
        : meeting.stage === "MEETING_ARRANGED"
          ? 2
          : meeting.stage === "AMBITIONS_DISCUSSED"
            ? 3
            : 4;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-[var(--accent-primary)] font-bold">
              Client Acquisition Process
            </div>
            <h3 className="text-lg font-bold text-[var(--text-primary)] truncate">
              {p.name} · {p.position} · {p.age}y · {p.clubName}
            </h3>
            <div className="text-xs text-[var(--text-secondary)]">
              {p.league} (Div {p.divisionLevel}) · {p.ovr} OVR / {p.pot} POT · Value €{p.marketValueM}M ·{" "}
              {p.contractYearsLeft}y left
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 border border-[var(--border-color)] hover:border-[var(--accent-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stepper */}
        <div className="px-6 py-3 border-b border-[var(--border-color)] grid grid-cols-5 gap-2 text-[11px] font-mono">
          {STAGE_STEPS.map((st, idx) => (
            <div
              key={st.id}
              className={`px-2 py-1.5 border text-center truncate ${
                idx === activeStepIndex
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                  : idx < activeStepIndex
                    ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                    : "border-[var(--border-color)] text-[var(--text-secondary)]"
              }`}
            >
              {st.label}
            </div>
          ))}
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Action Column */}
          <div className="lg:col-span-2 space-y-5">
            {meeting.stage === "PROFILE_STUDY" && (
              <div className="space-y-4">
                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Representation & Club Situation
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[var(--text-secondary)]">Current Representation:</span>
                      <div className="font-semibold text-[var(--text-primary)]">
                        {p.representationStatus.replace(/_/g, " ")}
                        {p.currentAgencyName ? ` (${p.currentAgencyName})` : ""}
                      </div>
                    </div>
                    <div>
                      <span className="text-[var(--text-secondary)]">Club Status:</span>
                      <div className="font-semibold text-[var(--text-primary)]">
                        {p.clubSituation.replace(/_/g, " ")}
                      </div>
                    </div>
                    <div>
                      <span className="text-[var(--text-secondary)]">Current Wage:</span>
                      <div className="font-mono font-semibold text-[var(--text-primary)]">
                        €{p.weeklyWageK}k/wk · {p.contractYearsLeft}y left
                      </div>
                    </div>
                    <div>
                      <span className="text-[var(--text-secondary)]">Competing Agencies:</span>
                      <div className="font-semibold text-[var(--text-primary)]">
                        {meeting.competingAgencies.length > 0 ? meeting.competingAgencies.join(", ") : "None active"}
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[var(--border-color)] text-xs text-[var(--text-secondary)]">
                    Assessment: <strong className="text-[var(--text-primary)]">{p.realisticInterestSummary}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => runStep("CONTACT")}
                  className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  Contact Player / Entourage
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {meeting.stage === "CONTACT_SENT" && (
              <div className="space-y-4">
                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Outreach Received Positively
                  </div>
                  <p className="text-sm text-[var(--text-primary)]">
                    {p.name}&apos;s camp acknowledged your introduction and agreed to sit down for a formal
                    representation meeting.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => runStep("ARRANGE_MEETING")}
                  className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4" />
                  Arrange In-Person Meeting
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {meeting.stage === "MEETING_ARRANGED" && (
              <div className="space-y-4">
                <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Player Ambitions & Representation Requirements
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase text-[var(--text-secondary)]">Ambitions</div>
                    {meeting.playerAmbitions.map((a, i) => (
                      <div key={i} className="text-xs text-[var(--text-primary)]">
                        • {a}
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1.5 pt-2 border-t border-[var(--border-color)]">
                    <div className="text-[11px] font-semibold uppercase text-[var(--text-secondary)]">
                      Expectations from Agency
                    </div>
                    {meeting.playerRequirements.map((r, i) => (
                      <div key={i} className="text-xs text-[var(--text-secondary)]">
                        • {r}
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => runStep("DISCUSS_AMBITIONS")}
                  className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-2 cursor-pointer"
                >
                  Confirm Ambitions & Prepare Agency Pitch
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {meeting.stage === "AMBITIONS_DISCUSSED" && (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Present {save.agent.agencyName} — Select Primary Pitch Angle
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PITCH_ANGLES.map((angle) => (
                    <button
                      key={angle.id}
                      type="button"
                      onClick={() => setPitchAngle(angle.id)}
                      className={`p-3.5 text-left border transition-colors cursor-pointer ${
                        pitchAngle === angle.id
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                          : "border-[var(--border-color)] hover:border-[var(--accent-primary)]/50"
                      }`}
                    >
                      <div className="text-xs font-bold text-[var(--text-primary)]">{angle.title}</div>
                      <div className="text-[11px] text-[var(--text-secondary)] mt-1">{angle.desc}</div>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => runStep("PITCH_AGENCY", pitchAngle)}
                  className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-2 cursor-pointer"
                >
                  Deliver Pitch & Move to Representation Terms
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {meeting.stage === "AGENCY_PITCHED" && (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Negotiate Representation Terms
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1 text-xs">
                    <span className="text-[var(--text-secondary)] font-semibold">
                      Agency Commission: <strong className="font-mono text-[var(--text-primary)]">{commission}%</strong>
                    </span>
                    <input
                      type="range"
                      min={4}
                      max={14}
                      value={commission}
                      onChange={(e) => setCommission(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="text-[var(--text-secondary)] font-semibold">
                      Contract Duration: <strong className="font-mono text-[var(--text-primary)]">{years} Years</strong>
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={4}
                      value={years}
                      onChange={(e) => setYears(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1 text-xs">
                    <span className="text-[var(--text-secondary)] font-semibold">
                      Relocation / Onboarding Support (€{incentive.toLocaleString()})
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={Math.min(40000, Math.max(0, Math.floor(save.agent.funds * 0.5)))}
                      step={500}
                      value={incentive}
                      onChange={(e) => setIncentive(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                  <div className="flex items-center gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setExclusive(true)}
                      className={`flex-1 py-1.5 text-xs font-semibold border cursor-pointer ${
                        exclusive
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]"
                          : "border-[var(--border-color)] text-[var(--text-secondary)]"
                      }`}
                    >
                      Exclusive Mandate
                    </button>
                    <button
                      type="button"
                      onClick={() => setExclusive(false)}
                      className={`flex-1 py-1.5 text-xs font-semibold border cursor-pointer ${
                        !exclusive
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]"
                          : "border-[var(--border-color)] text-[var(--text-secondary)]"
                      }`}
                    >
                      Non-Exclusive
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">Services Included</div>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_OPTIONS.map((svc) => {
                      const active = services.includes(svc);
                      return (
                        <button
                          key={svc}
                          type="button"
                          onClick={() => toggleService(svc)}
                          className={`px-2.5 py-1 text-xs border cursor-pointer ${
                            active
                              ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-semibold"
                              : "border-[var(--border-color)] text-[var(--text-secondary)]"
                          }`}
                        >
                          {svc}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSubmitTerms}
                  className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Handshake className="w-4 h-4" />
                  Submit Formal Representation Offer
                </button>
              </div>
            )}

            {(meeting.stage === "ACCEPTED" ||
              meeting.stage === "COUNTERED" ||
              meeting.stage === "REJECTED" ||
              meeting.stage === "IGNORED") && (
              <div className="space-y-4">
                <div
                  className={`p-4 border space-y-2 ${
                    meeting.stage === "ACCEPTED"
                      ? "border-emerald-500/50 bg-emerald-500/10"
                      : meeting.stage === "COUNTERED" || meeting.stage === "IGNORED"
                        ? "border-amber-500/50 bg-amber-500/10"
                        : "border-rose-500/50 bg-rose-500/10"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                    {meeting.stage === "ACCEPTED" ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : meeting.stage === "COUNTERED" || meeting.stage === "IGNORED" ? (
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500" />
                    )}
                    <span>
                      {meeting.stage === "ACCEPTED"
                        ? "Representation Signed!"
                        : meeting.stage === "COUNTERED"
                          ? "Player Submitted Counteroffer"
                          : meeting.stage === "IGNORED"
                            ? "Approach Ignored by Player's Camp"
                            : "Proposal Declined"}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-primary)] leading-relaxed">{meeting.outcomeMessage}</p>
                </div>

                {meeting.decisionFactors && meeting.decisionFactors.length > 0 && (
                  <div className="border border-[var(--border-color)] divide-y divide-[var(--border-color)]">
                    <div className="px-3 py-2 bg-[var(--bg-secondary)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Decision Evaluation Breakdown (Score {meeting.decisionScore}/100)
                    </div>
                    {meeting.decisionFactors.map((f, i) => (
                      <div key={i} className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-semibold text-[var(--text-primary)]">{f.label}</div>
                          <div className="text-[11px] text-[var(--text-secondary)]">{f.detail}</div>
                        </div>
                        <span
                          className={`font-mono font-bold ${
                            f.impact >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {f.impact >= 0 ? `+${f.impact}` : f.impact}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-3">
                  {meeting.stage === "COUNTERED" && meeting.counterOffer && (
                    <button
                      type="button"
                      onClick={handleAcceptCounter}
                      className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" />
                      Accept Counter ({meeting.counterOffer.commission}% · {meeting.counterOffer.years}y)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    Close Window
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Meeting Log */}
          <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)]" />
              Meeting Dossier Log
            </div>
            <div className="space-y-2 text-xs">
              {meeting.notesLog.map((note, idx) => (
                <div
                  key={idx}
                  className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] leading-relaxed"
                >
                  {note}
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-[var(--border-color)] text-[11px] font-mono text-[var(--text-secondary)]">
              Agency Liquid Capital: €{save.agent.funds.toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
