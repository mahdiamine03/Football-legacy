import React, { useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  Sliders,
  X,
  XCircle,
} from "lucide-react";
import type { JobOfferPayload, ScoutCareerSave } from "../../types/scoutCareer";
import { SCOUT_RANK_META } from "../../engine/ScoutCareerEngine";
import {
  acceptScoutJobOfferAndOnboard,
  askScoutOfferQuestion,
  conductScoutOfferInterview,
  negotiateScoutOfferTerms,
} from "../../engine/ScoutReworkEngine";
import { ClubLogo } from "../ClubLogo";

interface Props {
  save: ScoutCareerSave;
  offerId: string;
  onUpdateSave: (next: ScoutCareerSave) => void;
  onClose: () => void;
  onJoinedClub?: () => void;
}

export const ScoutJobInterviewModal: React.FC<Props> = ({
  save,
  offerId,
  onUpdateSave,
  onClose,
  onJoinedClub,
}) => {
  const offer: JobOfferPayload | undefined = (save.jobOffers || []).find((o) => o.id === offerId);
  const [activeMode, setActiveMode] = useState<"OVERVIEW" | "INTERVIEW" | "NEGOTIATE">("OVERVIEW");
  const [qaReply, setQaReply] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Interview answers
  const [methodology, setMethodology] = useState<"LIVE_AND_DATA" | "STATS_ONLY" | "HIGHLIGHTS">("LIVE_AND_DATA");
  const [riskStance, setRiskStance] = useState<"HONEST_WARNINGS" | "ALWAYS_POSITIVE">("HONEST_WARNINGS");
  const [priority, setPriority] = useState<"CLUB_FIT" | "BIG_NAMES">("CLUB_FIT");

  // Negotiation draft
  const [desiredSalary, setDesiredSalary] = useState<number>(offer?.monthlySalary ?? 2500);
  const [desiredYears, setDesiredYears] = useState<number>(offer?.contractYears ?? 2);
  const [desiredTravel, setDesiredTravel] = useState<number>(offer?.travelBudget ?? 1200);

  if (!offer) return null;

  const handleAsk = (topic: "AMBITIONS" | "STRUCTURE" | "BUDGET" | "EXPECTATIONS") => {
    const res = askScoutOfferQuestion(save, offer.id, topic);
    onUpdateSave(res.updatedSave);
    setQaReply(res.answer);
  };

  const handleInterview = () => {
    const res = conductScoutOfferInterview(save, offer.id, { methodology, riskStance, priority });
    onUpdateSave(res.updatedSave);
    setStatusMsg(res.feedback);
    if (res.passed) setActiveMode("OVERVIEW");
  };

  const handleNegotiate = () => {
    const res = negotiateScoutOfferTerms(save, offer.id, desiredSalary, desiredYears, desiredTravel);
    onUpdateSave(res.updatedSave);
    setStatusMsg(res.message);
    setActiveMode("OVERVIEW");
  };

  const handleAccept = () => {
    const res = acceptScoutJobOfferAndOnboard(save, offer.id);
    if (res.success) {
      onUpdateSave(res.updatedSave);
      onClose();
      if (onJoinedClub) onJoinedClub();
    } else {
      setStatusMsg(res.message);
    }
  };

  const handleDecline = () => {
    onUpdateSave({
      ...save,
      jobOffers: save.jobOffers.map((o) => (o.id === offer.id ? { ...o, status: "DECLINED" } : o)),
    });
    onClose();
  };

  const canAcceptNow = offer.status === "PENDING" && (!offer.requiresInterview || Boolean(offer.interviewPassed));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <ClubLogo clubName={offer.clubName} year={save.currentDate.year} className="w-12 h-12 object-contain shrink-0" />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-[var(--accent-primary)] font-bold">
                Club Recruitment Opportunity · {offer.league} (Div {offer.divisionLevel ?? offer.clubTier})
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] truncate">
                {offer.clubName} — {SCOUT_RANK_META[offer.offeredRole].label}
              </h3>
              <div className="text-xs text-[var(--text-secondary)] font-mono">
                €{offer.monthlySalary.toLocaleString()}/mo · {offer.contractYears}y · Travel €
                {offer.travelBudget.toLocaleString()}/mo · Rep {offer.clubReputation ?? "—"}
              </div>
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

        {/* Sub-nav */}
        <div className="px-6 py-2.5 border-b border-[var(--border-color)] flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveMode("OVERVIEW")}
            className={`px-3 py-1.5 border cursor-pointer ${
              activeMode === "OVERVIEW"
                ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                : "border-[var(--border-color)] text-[var(--text-secondary)]"
            }`}
          >
            Role & Club Brief
          </button>
          {offer.requiresInterview && !offer.interviewCompleted && (
            <button
              type="button"
              onClick={() => setActiveMode("INTERVIEW")}
              className={`px-3 py-1.5 border inline-flex items-center gap-1.5 cursor-pointer ${
                activeMode === "INTERVIEW"
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                  : "border-amber-500/50 text-amber-600 dark:text-amber-400 font-semibold"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Complete Interview (Required)
            </button>
          )}
          {canAcceptNow && !offer.negotiated && (
            <button
              type="button"
              onClick={() => setActiveMode("NEGOTIATE")}
              className={`px-3 py-1.5 border inline-flex items-center gap-1.5 cursor-pointer ${
                activeMode === "NEGOTIATE"
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                  : "border-[var(--border-color)] text-[var(--text-secondary)]"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Negotiate Terms
            </button>
          )}
        </div>

        <div className="p-6 space-y-5">
          {statusMsg && (
            <div className="p-3.5 border border-[var(--accent-primary)]/45 bg-[var(--accent-primary)]/10 text-xs text-[var(--text-primary)]">
              {statusMsg}
            </div>
          )}

          {activeMode === "OVERVIEW" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 border border-[var(--border-color)] space-y-2">
                  <div className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Club Situation & Ambitions
                  </div>
                  <p className="text-[var(--text-secondary)]">{offer.squadSituation || offer.pitch}</p>
                  <p className="text-[var(--text-primary)]">
                    <strong>Ambition:</strong> {offer.clubAmbitions || "Sustainable domestic progress"}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    <strong>Finances:</strong> {offer.financialPosition || "Standard club structure"}
                  </p>
                </div>

                <div className="p-4 border border-[var(--border-color)] space-y-2">
                  <div className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Scouting Structure & Reporting
                  </div>
                  <p className="text-[var(--text-primary)]">{offer.reportingHierarchy || "Reports to Head of Recruitment"}</p>
                  <p className="text-[var(--text-secondary)]">{offer.scoutingStructure || "Club scouting unit"}</p>
                  <p className="text-[var(--text-secondary)]">
                    <strong>Expectations:</strong> {offer.recruitmentExpectations}
                  </p>
                </div>
              </div>

              {offer.responsibilities && offer.responsibilities.length > 0 && (
                <div className="p-4 border border-[var(--border-color)] space-y-2 text-xs">
                  <div className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Core Role Responsibilities
                  </div>
                  <ul className="space-y-1 text-[var(--text-secondary)]">
                    {offer.responsibilities.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Ask Club Questions */}
              <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/30 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
                  <HelpCircle className="w-4 h-4 text-[var(--accent-primary)]" />
                  Ask Questions About the Role
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["AMBITIONS", "Club Ambitions & Squad Plan"],
                      ["STRUCTURE", "Scouting Dept & Hierarchy"],
                      ["BUDGET", "Transfer & Travel Budget"],
                      ["EXPECTATIONS", "How Will I Be Evaluated?"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleAsk(key)}
                      className="px-3 py-1.5 text-xs border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {qaReply && (
                  <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs text-[var(--text-primary)] leading-relaxed">
                    {qaReply}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeMode === "INTERVIEW" && (
            <div className="space-y-4 text-xs">
              <div className="font-bold text-sm text-[var(--text-primary)]">
                {offer.clubName} Recruitment Panel Interview
              </div>

              <div className="p-4 border border-[var(--border-color)] space-y-2">
                <div className="font-bold">1. How do you evaluate a lower-division or emerging player before recommending them?</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      ["LIVE_AND_DATA", "Live Match Observation + Tactical Data"],
                      ["STATS_ONLY", "Pure Season Stats Screening"],
                      ["HIGHLIGHTS", "Quick Highlight Clips & Reputation"],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMethodology(val)}
                      className={`p-2.5 text-left border cursor-pointer ${
                        methodology === val
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 font-bold"
                          : "border-[var(--border-color)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 border border-[var(--border-color)] space-y-2">
                <div className="font-bold">2. If a popular transfer target looks overpriced or tactically unsuitable, what do you file?</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRiskStance("HONEST_WARNINGS")}
                    className={`p-2.5 text-left border cursor-pointer ${
                      riskStance === "HONEST_WARNINGS"
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 font-bold"
                        : "border-[var(--border-color)] text-[var(--text-secondary)]"
                    }`}
                  >
                    File an honest &ldquo;Do Not Recommend&rdquo; with specific tactical & financial risks
                  </button>
                  <button
                    type="button"
                    onClick={() => setRiskStance("ALWAYS_POSITIVE")}
                    className={`p-2.5 text-left border cursor-pointer ${
                      riskStance === "ALWAYS_POSITIVE"
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 font-bold"
                        : "border-[var(--border-color)] text-[var(--text-secondary)]"
                    }`}
                  >
                    Back the target anyway to keep board enthusiasm high
                  </button>
                </div>
              </div>

              <div className="p-4 border border-[var(--border-color)] space-y-2">
                <div className="font-bold">3. What guides your transfer shortlist priority?</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPriority("CLUB_FIT")}
                    className={`p-2.5 text-left border cursor-pointer ${
                      priority === "CLUB_FIT"
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 font-bold"
                        : "border-[var(--border-color)] text-[var(--text-secondary)]"
                    }`}
                  >
                    Manager&apos;s formation, role suitability, budget & resale balance
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriority("BIG_NAMES")}
                    className={`p-2.5 text-left border cursor-pointer ${
                      priority === "BIG_NAMES"
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 font-bold"
                        : "border-[var(--border-color)] text-[var(--text-secondary)]"
                    }`}
                  >
                    Highest overall rating regardless of tactical shape or wages
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleInterview}
                className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
              >
                Submit Interview Responses
              </button>
            </div>
          )}

          {activeMode === "NEGOTIATE" && (
            <div className="space-y-4 text-xs">
              <div className="font-bold text-sm">Negotiate Employment Terms with {offer.clubName}</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="space-y-1">
                  <span className="text-[var(--text-secondary)]">Monthly Salary (€)</span>
                  <input
                    type="number"
                    step={100}
                    min={1000}
                    value={desiredSalary}
                    onChange={(e) => setDesiredSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[var(--text-secondary)]">Contract Duration (Years)</span>
                  <select
                    value={desiredYears}
                    onChange={(e) => setDesiredYears(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 font-mono"
                  >
                    {[1, 2, 3, 4].map((y) => (
                      <option key={y} value={y}>
                        {y} Year{y > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[var(--text-secondary)]">Monthly Travel Budget (€)</span>
                  <input
                    type="number"
                    step={100}
                    min={500}
                    value={desiredTravel}
                    onChange={(e) => setDesiredTravel(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 font-mono"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={handleNegotiate}
                className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
              >
                Submit Counter-Proposal
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleDecline}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider border border-rose-500/50 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            Reject Offer
          </button>

          <div className="flex items-center gap-2">
            {offer.requiresInterview && !offer.interviewPassed ? (
              <button
                type="button"
                onClick={() => setActiveMode("INTERVIEW")}
                className="px-5 py-2 text-xs font-bold uppercase tracking-wider bg-amber-600 text-white hover:bg-amber-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Briefcase className="w-4 h-4" />
                Attend Interview First
              </button>
            ) : (
              <button
                type="button"
                disabled={!canAcceptNow}
                onClick={handleAccept}
                className="px-5 py-2 text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Accept & Join {offer.clubName}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
