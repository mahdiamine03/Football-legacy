import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  FileSignature,
  Handshake,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import type { AgentCareerSave, MajorTransferStage, TwoStageTransferDeal } from "../../types/agentCareer";
import {
  negotiateClubToClubRound,
  negotiatePlayerContractRound,
} from "../../engine/AgentReworkEngine";
import {
  advanceMajorTransferStage,
  enrichDealWithMajorStages,
} from "../../engine/AgentPhase3Engine";
import { ClubLogo } from "../ClubLogo";

interface Props {
  save: AgentCareerSave;
  dealId: string;
  onUpdateSave: (next: AgentCareerSave) => void;
  onClose: () => void;
  onToast?: (msg: string, type?: "success" | "error" | "info") => void;
}

export const AgentTwoStageTransferModal: React.FC<Props> = ({
  save,
  dealId,
  onUpdateSave,
  onClose,
  onToast,
}) => {
  const deal = (save.twoStageDeals || []).find((d) => d.id === dealId);

  const [feeM, setFeeM] = useState<number>(deal?.clubTerms.transferFeeM ?? 1);
  const [loanFeeM, setLoanFeeM] = useState<number>(deal?.clubTerms.loanFeeM ?? 0.2);
  const [buyOptM, setBuyOptM] = useState<number>(deal?.clubTerms.buyOptionM ?? 2);
  const [wageSplit, setWageSplit] = useState<number>(deal?.clubTerms.wageContributionPct ?? 75);
  const [sellOn, setSellOn] = useState<number>(deal?.clubTerms.sellOnClausePct ?? 10);
  const [addOnsM, setAddOnsM] = useState<number>(deal?.clubTerms.performanceAddOnsM ?? 0.2);

  const [weeklyWageK, setWeeklyWageK] = useState<number>(deal?.playerTerms.weeklyWageK ?? 8);
  const [years, setYears] = useState<number>(deal?.playerTerms.contractYears ?? 3);
  const [signingBonusK, setSigningBonusK] = useState<number>(deal?.playerTerms.signingBonusK ?? 25);
  const [goalBonusK, setGoalBonusK] = useState<number>(deal?.playerTerms.goalAppearanceBonusK ?? 2);
  const [releaseClauseM, setReleaseClauseM] = useState<number>(deal?.playerTerms.releaseClauseM ?? 10);
  const [rolePromise, setRolePromise] = useState<TwoStageTransferDeal["playerTerms"]["squadRolePromise"]>(
    deal?.playerTerms.squadRolePromise || "First-Team Starter",
  );
  const [commissionPct, setCommissionPct] = useState<number>(deal?.playerTerms.agentCommissionPct ?? 7);

  if (!deal) return null;

  const enrichedDeal = enrichDealWithMajorStages(save, deal);
  const currentMajorStage: MajorTransferStage = enrichedDeal.majorStage || "CLUB_TO_CLUB";
  const directorMemory = (save.clubDirectorMemory || {})[deal.toClubName] || [];

  const MAJOR_STAGE_STEPS: Array<{ key: MajorTransferStage; label: string }> = [
    { key: "PLAYER_INTEREST", label: "1. Player Interest" },
    { key: "EVALUATE_DESTINATIONS", label: "2. Evaluate Fits" },
    { key: "CONTACT_CLUBS", label: "3. Contact Clubs" },
    { key: "CLUB_INTEREST", label: "4. Club Interest" },
    { key: "CLUB_TO_CLUB", label: "5. Club Talks" },
    { key: "CONTRACT_PROPOSALS", label: "6. Proposals" },
    { key: "AGENT_NEGOTIATION", label: "7. Terms" },
    { key: "PLAYER_EVALUATION", label: "8. Player Review" },
    { key: "FINAL_DECISION", label: "9. Final Call" },
    { key: "COMPLETED", label: "10. Completed" },
  ];

  const handleStageStep = (
    action: "EVALUATE_DESTINATIONS" | "CONTACT_CLUBS" | "CONFIRM_CLUB_INTEREST" | "EVALUATE_OFFERS",
    selectedClub?: string,
  ) => {
    const res = advanceMajorTransferStage(save, deal.id, action, selectedClub);
    onUpdateSave(res.updatedSave);
    if (onToast) onToast(res.message, "info");
  };

  const submitClubStage = () => {
    const res = negotiateClubToClubRound(save, deal.id, {
      transferFeeM: feeM,
      loanFeeM,
      buyOptionM: buyOptM,
      wageContributionPct: wageSplit,
      sellOnClausePct: sellOn,
      performanceAddOnsM: addOnsM,
    });
    onUpdateSave(res.updatedSave);
    if (onToast) {
      onToast(
        res.message,
        res.deal?.phase === "PLAYER_CONTRACT" ? "success" : res.deal?.phase === "COLLAPSED" ? "error" : "info",
      );
    }
  };

  const submitPlayerStage = () => {
    const res = negotiatePlayerContractRound(save, deal.id, {
      weeklyWageK,
      contractYears: years,
      signingBonusK,
      goalAppearanceBonusK: goalBonusK,
      releaseClauseM,
      squadRolePromise: rolePromise,
      agentCommissionPct: commissionPct,
    });
    onUpdateSave(res.updatedSave);
    if (onToast) {
      onToast(res.message, res.completed ? "success" : res.deal?.phase === "COLLAPSED" ? "error" : "info");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <ClubLogo clubName={deal.toClubName} year={save.currentYear} className="w-10 h-10 object-contain shrink-0" />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-[var(--accent-primary)] font-bold">
                {deal.dealType.replace(/_/g, " ")} Negotiation · Round {deal.round}/{deal.maxRounds}
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] truncate">
                {deal.clientName} ({deal.clientPosition}, {deal.clientOvr} OVR) → {deal.toClubName}
              </h3>
              <div className="text-xs text-[var(--text-secondary)]">
                From {deal.fromClubName} · {deal.toClubLeague} · Est. Budget €{deal.toClubBudgetM}M
                {deal.competingClubName ? ` · Competing interest: ${deal.competingClubName}` : ""}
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

        {/* 10-Stage Major Transfer Lifecycle Stepper */}
        <div className="px-6 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/25 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <span className="uppercase tracking-wider font-bold text-[var(--text-primary)]">
              10-Stage Transfer Pipeline · Stage: {currentMajorStage.replace(/_/g, " ")}
            </span>
            {enrichedDeal.playerInterestNote && (
              <span className="text-[var(--text-secondary)] truncate max-w-xl">
                {enrichedDeal.playerInterestNote}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[10px] font-mono">
            {MAJOR_STAGE_STEPS.map((st, idx) => {
              const activeIdx = MAJOR_STAGE_STEPS.findIndex((s) => s.key === currentMajorStage);
              const isCurrent = st.key === currentMajorStage;
              const isDone = currentMajorStage === "COMPLETED" ? true : activeIdx > idx;
              return (
                <div
                  key={st.key}
                  className={`px-2 py-1 border truncate ${
                    isCurrent
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                      : isDone
                        ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                        : "border-[var(--border-color)] text-[var(--text-muted)]"
                  }`}
                >
                  {st.label}
                </div>
              );
            })}
          </div>
          {deal.phase !== "COMPLETED" && deal.phase !== "COLLAPSED" && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleStageStep("EVALUATE_DESTINATIONS")}
                className="px-2.5 py-1 text-[11px] font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                Evaluate Destinations
              </button>
              <button
                type="button"
                onClick={() => handleStageStep("CONTACT_CLUBS", deal.toClubName)}
                className="px-2.5 py-1 text-[11px] font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                Contact Suitable Clubs
              </button>
              <button
                type="button"
                onClick={() => handleStageStep("CONFIRM_CLUB_INTEREST")}
                className="px-2.5 py-1 text-[11px] font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                Log Club Interest
              </button>
              <button
                type="button"
                onClick={() => handleStageStep("EVALUATE_OFFERS")}
                className="px-2.5 py-1 text-[11px] font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                Review Offers with Player
              </button>
            </div>
          )}
        </div>

        {/* Two-Stage Execution Bar */}
        <div className="px-6 py-3 border-b border-[var(--border-color)] grid grid-cols-2 gap-3 text-xs font-mono">
          <div
            className={`px-3 py-2 border flex items-center justify-between ${
              deal.phase === "CLUB_TO_CLUB"
                ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] font-bold"
                : deal.clubTerms.agreed
                  ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                  : "border-[var(--border-color)] text-[var(--text-secondary)]"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              Stage 1: Club-to-Club Agreement
            </span>
            <span>{deal.clubTerms.agreed ? "AGREED" : deal.phase === "CLUB_TO_CLUB" ? "ACTIVE" : "CLOSED"}</span>
          </div>
          <div
            className={`px-3 py-2 border flex items-center justify-between ${
              deal.phase === "PLAYER_CONTRACT"
                ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] font-bold"
                : deal.playerTerms.agreed
                  ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                  : "border-[var(--border-color)] text-[var(--text-secondary)]"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <FileSignature className="w-4 h-4" />
              Stage 2: Player Personal Contract
            </span>
            <span>{deal.playerTerms.agreed ? "SIGNED" : deal.phase === "PLAYER_CONTRACT" ? "ACTIVE" : "WAITING"}</span>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Club Evaluation Readout */}
            <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text-primary)]">Club Technical &amp; Financial Assessment</span>
                <span className="font-mono text-[var(--text-secondary)] tabular-nums">
                  Interest {deal.clubTerms.clubInterestLevel}% · Patience {deal.clubTerms.clubPatience}%
                </span>
              </div>
              <p className="text-[var(--text-secondary)]">{deal.clubTerms.clubNeedAssessment}</p>
              {directorMemory.length > 0 && (
                <div className="text-[11px] font-mono text-[var(--accent-primary)] pt-1 border-t border-[var(--border-color)]">
                  Director Memory ({deal.toClubName}): {directorMemory[0].summary}
                </div>
              )}
            </div>

            {/* Destination Candidates & Competing Offers */}
            {((enrichedDeal.destinationCandidates || []).length > 0 || (enrichedDeal.competingOffers || []).length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {(enrichedDeal.destinationCandidates || []).length > 0 && (
                  <div className="border border-[var(--border-color)] p-3 space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--text-secondary)]">
                      Destination Evaluations ({enrichedDeal.destinationCandidates!.length})
                    </div>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {enrichedDeal.destinationCandidates!.map((dest) => (
                        <div key={dest.clubName} className="flex items-center justify-between gap-2 text-[11px] border-b border-[var(--border-color)]/60 pb-1 last:border-b-0">
                          <div className="min-w-0">
                            <span className="font-bold text-[var(--text-primary)] truncate block">{dest.clubName}</span>
                            <span className="text-[10px] text-[var(--text-secondary)] font-mono">
                              {dest.playingTimeOutlook} · Fit {dest.fitScore}%
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-[var(--accent-primary)] shrink-0">
                            {dest.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {(enrichedDeal.competingOffers || []).length > 0 && (
                  <div className="border border-[var(--border-color)] p-3 space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--text-secondary)]">
                      Competing Offer Packages ({enrichedDeal.competingOffers!.length})
                    </div>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {enrichedDeal.competingOffers!.map((offer) => (
                        <div key={offer.id} className="flex items-center justify-between gap-2 text-[11px] border-b border-[var(--border-color)]/60 pb-1 last:border-b-0">
                          <div className="min-w-0">
                            <span className="font-bold text-[var(--text-primary)] truncate block">{offer.clubName}</span>
                            <span className="text-[10px] text-[var(--text-secondary)] font-mono tabular-nums">
                              €{offer.feeM}M · €{offer.weeklyWageK}k/wk · {offer.contractYears}y
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 shrink-0 tabular-nums">
                            {offer.projectScore}% fit
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {deal.phase === "CLUB_TO_CLUB" && (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Stage 1 — Negotiate Club-to-Club Terms
                </div>

                {deal.dealType === "PERMANENT" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <label className="space-y-1">
                      <span className="text-[var(--text-secondary)]">
                        Base Transfer Fee: <strong className="font-mono text-[var(--text-primary)]">€{feeM.toFixed(2)}M</strong>
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={feeM}
                        onChange={(e) => setFeeM(Math.max(0.1, Number(e.target.value)))}
                        className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[var(--text-secondary)]">
                        Performance Add-ons: <strong className="font-mono text-[var(--text-primary)]">€{addOnsM.toFixed(2)}M</strong>
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={addOnsM}
                        onChange={(e) => setAddOnsM(Math.max(0, Number(e.target.value)))}
                        className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono"
                      />
                    </label>
                    <label className="space-y-1 sm:col-span-2">
                      <span className="text-[var(--text-secondary)]">
                        Sell-On Clause: <strong className="font-mono text-[var(--text-primary)]">{sellOn}%</strong>
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={25}
                        value={sellOn}
                        onChange={(e) => setSellOn(Number(e.target.value))}
                        className="w-full"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <label className="space-y-1">
                      <span className="text-[var(--text-secondary)]">
                        Loan Fee (€M): <strong className="font-mono text-[var(--text-primary)]">€{loanFeeM.toFixed(2)}M</strong>
                      </span>
                      <input
                        type="number"
                        step="0.05"
                        min="0"
                        value={loanFeeM}
                        onChange={(e) => setLoanFeeM(Math.max(0, Number(e.target.value)))}
                        className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[var(--text-secondary)]">
                        Wage Contribution: <strong className="font-mono text-[var(--text-primary)]">{wageSplit}%</strong>
                      </span>
                      <input
                        type="range"
                        min={30}
                        max={100}
                        step={5}
                        value={wageSplit}
                        onChange={(e) => setWageSplit(Number(e.target.value))}
                        className="w-full"
                      />
                    </label>
                    {deal.dealType === "LOAN_TO_BUY" && (
                      <label className="space-y-1 sm:col-span-2">
                        <span className="text-[var(--text-secondary)]">
                          Option to Buy (€M): <strong className="font-mono text-[var(--text-primary)]">€{buyOptM.toFixed(2)}M</strong>
                        </span>
                        <input
                          type="number"
                          step="0.2"
                          min="0.2"
                          value={buyOptM}
                          onChange={(e) => setBuyOptM(Math.max(0.2, Number(e.target.value)))}
                          className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono"
                        />
                      </label>
                    )}
                  </div>
                )}

                {deal.clubTerms.clubCounterFeeM !== undefined && (
                  <div className="text-xs font-mono text-amber-600 dark:text-amber-400">
                    Club Counter Valuation: €{deal.clubTerms.clubCounterFeeM.toFixed(2)}M
                  </div>
                )}

                <button
                  type="button"
                  onClick={submitClubStage}
                  className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Handshake className="w-4 h-4" />
                  Submit Club-to-Club Proposal
                </button>
              </div>
            )}

            {deal.phase === "PLAYER_CONTRACT" && (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Stage 2 — Negotiate Player Personal Contract & Commission
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <label className="space-y-1">
                    <span className="text-[var(--text-secondary)]">
                      Weekly Wage (€k/wk) · Club ceiling ~€{deal.playerTerms.clubWageCeilingK}k
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={weeklyWageK}
                      onChange={(e) => setWeeklyWageK(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[var(--text-secondary)]">Contract Length (Years)</span>
                    <select
                      value={years}
                      onChange={(e) => setYears(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono"
                    >
                      {[1, 2, 3, 4, 5].map((y) => (
                        <option key={y} value={y}>
                          {y} {y === 1 ? "Year" : "Years"}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[var(--text-secondary)]">Signing Bonus (€k)</span>
                    <input
                      type="number"
                      min={0}
                      value={signingBonusK}
                      onChange={(e) => setSigningBonusK(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[var(--text-secondary)]">Goal / Appearance Bonus (€k)</span>
                    <input
                      type="number"
                      min={0}
                      value={goalBonusK}
                      onChange={(e) => setGoalBonusK(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[var(--text-secondary)]">Release Clause (€M)</span>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      value={releaseClauseM}
                      onChange={(e) => setReleaseClauseM(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[var(--text-secondary)]">Playing-Time Promise</span>
                    <select
                      value={rolePromise}
                      onChange={(e) =>
                        setRolePromise(e.target.value as TwoStageTransferDeal["playerTerms"]["squadRolePromise"])
                      }
                      className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)]"
                    >
                      <option value="Key Player">Key Player</option>
                      <option value="First-Team Starter">First-Team Starter</option>
                      <option value="Rotation">Rotation</option>
                      <option value="Prospect">Prospect</option>
                    </select>
                  </label>
                  <label className="space-y-1 sm:col-span-2">
                    <span className="text-[var(--text-secondary)]">
                      Agency Commission: <strong className="font-mono text-[var(--text-primary)]">{commissionPct}%</strong>
                    </span>
                    <input
                      type="range"
                      min={3}
                      max={12}
                      value={commissionPct}
                      onChange={(e) => setCommissionPct(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={submitPlayerStage}
                  className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-2 cursor-pointer"
                >
                  <FileSignature className="w-4 h-4" />
                  Submit Personal Contract Terms
                </button>
              </div>
            )}

            {deal.phase === "COMPLETED" && (
              <div className="p-4 border border-emerald-500/50 bg-emerald-500/10 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                  Deal Completed & Registered
                </div>
                <div className="text-xs text-[var(--text-primary)]">
                  {deal.clientName} signed with {deal.toClubName} (€{deal.playerTerms.weeklyWageK}k/wk ·{" "}
                  {deal.playerTerms.contractYears}y). Commission paid to agency:{" "}
                  <strong className="font-mono">€{deal.playerTerms.agentFeeAmount.toLocaleString()}</strong>.
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
                >
                  Return to Transfers Desk
                </button>
              </div>
            )}

            {deal.phase === "COLLAPSED" && (
              <div className="p-4 border border-rose-500/50 bg-rose-500/10 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-rose-600 dark:text-rose-400">
                  <XCircle className="w-5 h-5" />
                  Negotiations Collapsed
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  The parties could not reach terms. Review the negotiation transcript and approach another club or adjust demands.
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 px-4 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] cursor-pointer"
                >
                  Close Negotiation
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Negotiation Transcript */}
          <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              <ShieldAlert className="w-4 h-4 text-[var(--accent-primary)]" />
              Negotiation Transcript
            </div>
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 text-xs">
              {deal.history.map((h, i) => (
                <div key={i} className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-secondary)]">
                    <span>{h.actor.replace(/_/g, " ")}</span>
                    <span>R{h.round}</span>
                  </div>
                  <div className="text-[var(--text-primary)] leading-relaxed">{h.summary}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
