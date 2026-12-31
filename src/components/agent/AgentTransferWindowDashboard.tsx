import React from "react";
import { AgentCareerSave } from "../../types/agentCareer";
import { Clock, TrendingUp, Users, Flame, ArrowRightLeft, Target, ShieldCheck } from "lucide-react";

interface Props {
  saveState: AgentCareerSave;
  onViewNegotiation: (negotiationId: string) => void;
}

export const AgentTransferWindowDashboard: React.FC<Props> = ({ saveState, onViewNegotiation }) => {
  const windowPhase = saveState.transferWindowPhase || "OPENING";
  const daysRemaining = saveState.transferWindowDaysRemaining ?? 30;
  const rawNegotiations = saveState.activeNegotiations || [];
  const transferOffers = saveState.transferOffers || [];
  const worldTransfers = saveState.worldTransferFeed || [];

  // Combine explicit activeNegotiations and pending transferOffers so the dashboard is always live
  const combinedNegotiations = [
    ...rawNegotiations.map((neg) => ({
      id: neg.id,
      clientName: neg.clientName,
      sellingClub: neg.sellingClub,
      buyingClub: neg.buyingClub,
      status: neg.status.replace(/_/g, " "),
      feeM: neg.proposedFee > 10000 ? neg.proposedFee / 1000000 : neg.proposedFee,
      salaryK: neg.proposedSalary >= 1000 ? neg.proposedSalary / 1000 : neg.proposedSalary,
    })),
    ...transferOffers.map((off) => ({
      id: off.id,
      clientName: off.clientName,
      sellingClub: off.fromClub,
      buyingClub: off.toClub?.name || "New Club",
      status: off.isLoan ? "LOAN OFFER" : "FORMAL BID",
      feeM: off.transferFee > 10000 ? off.transferFee / 1000000 : off.transferFee,
      salaryK: off.proposedWage >= 1000 ? off.proposedWage / 1000 : off.proposedWage,
    })),
  ];

  const getPhaseBadgeColor = () => {
    switch (windowPhase) {
      case "PRE_WINDOW": return "bg-slate-500/20 text-slate-400 border-slate-500/30";
      case "OPENING": return "bg-sky-500/20 text-sky-400 border-sky-500/30";
      case "MID_WINDOW": return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      case "DEADLINE_WEEK": return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "DEADLINE_DAY": return "bg-rose-500/20 text-rose-500 font-black border-rose-500/50 animate-pulse";
      case "POST_WINDOW": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      default: return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  };

  const formatPhaseLabel = () => {
    return windowPhase.replace(/_/g, " ");
  };

  return (
    <div className="space-y-6">
      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Phase & Time */}
        <div className="paper-darker p-5 rounded-2xl border border-[var(--border-color)] shadow-md relative overflow-hidden">
          <div className="absolute right-0 top-0 p-4 opacity-10">
            <Clock className="w-16 h-16" />
          </div>
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase block mb-1">Window Phase</span>
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs font-black uppercase px-2 py-1 rounded-md border ${getPhaseBadgeColor()}`}>
              {formatPhaseLabel()}
            </span>
          </div>
          <p className="text-xl font-black text-[var(--text-primary)]">
            {daysRemaining} Days Left
          </p>
        </div>

        {/* Active Negotiations */}
        <div className="paper-darker p-5 rounded-2xl border border-[var(--border-color)] shadow-md relative overflow-hidden">
          <div className="absolute right-0 top-0 p-4 opacity-10 text-amber-500">
            <ArrowRightLeft className="w-16 h-16" />
          </div>
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase block mb-2">Active Bids & Talks</span>
          <p className="text-3xl font-black text-amber-500">
            {combinedNegotiations.length}
          </p>
        </div>

        {/* Transfer Listed / Available */}
        <div className="paper-darker p-5 rounded-2xl border border-[var(--border-color)] shadow-md relative overflow-hidden">
          <div className="absolute right-0 top-0 p-4 opacity-10 text-sky-500">
            <Users className="w-16 h-16" />
          </div>
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase block mb-2">Clients Seeking Move</span>
          <p className="text-3xl font-black text-sky-500">
            {saveState.clients.filter(c => c.emotionalState === "Career Concerned" || c.emotionalState === "Unhappy" || c.emotionalState === "Angry" || c.happiness < 60).length}
          </p>
        </div>

        {/* Approaching Expiry */}
        <div className="paper-darker p-5 rounded-2xl border border-[var(--border-color)] shadow-md relative overflow-hidden">
          <div className="absolute right-0 top-0 p-4 opacity-10 text-rose-500">
            <ShieldCheck className="w-16 h-16" />
          </div>
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase block mb-2">Expiring Contracts</span>
          <p className="text-3xl font-black text-rose-500">
            {saveState.clients.filter(c => c.contract.yearsLeft <= 1).length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Negotiations List */}
        <div className="lg:col-span-2 paper-darker rounded-2xl border border-[var(--border-color)] shadow-lg overflow-hidden flex flex-col h-[500px]">
          <div className="p-4 border-b border-[var(--border-color)] paper-bg flex items-center justify-between">
            <h3 className="font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500" /> Active Bids & Negotiations ({combinedNegotiations.length})
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {combinedNegotiations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-[var(--text-muted)] space-y-3">
                <ArrowRightLeft className="w-12 h-12 opacity-20" />
                <p className="font-medium text-sm">No active negotiations on the table.</p>
                <button
                  onClick={() => onViewNegotiation("clubs")}
                  className="px-4 py-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold hover:bg-amber-500 hover:text-slate-950 transition-all"
                >
                  Pitch Clients to Clubs
                </button>
              </div>
            ) : (
              combinedNegotiations.map(neg => (
                <div key={neg.id} className="p-4 rounded-xl border border-[var(--border-color)] paper-bg hover:border-amber-500/50 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-bold text-[var(--text-primary)]">{neg.clientName}</h4>
                      <p className="text-xs text-[var(--text-muted)]">{neg.sellingClub} ➔ <strong className="text-amber-300">{neg.buyingClub}</strong></p>
                    </div>
                    <span className="text-[10px] uppercase font-bold px-2 py-1 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      {neg.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <span className="text-[9px] text-[var(--text-muted)] uppercase font-bold block">Proposed Fee</span>
                      <span className="text-sm font-black font-mono text-emerald-400">€{neg.feeM.toFixed(1)}M</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-[var(--text-muted)] uppercase font-bold block">Proposed Salary</span>
                      <span className="text-sm font-black font-mono text-amber-400">
                        €{neg.salaryK % 1 === 0 ? neg.salaryK : neg.salaryK.toFixed(1)}k/wk
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => onViewNegotiation(neg.id)}
                    className="w-full py-2 rounded-lg bg-amber-500/10 text-amber-500 font-bold text-xs hover:bg-amber-500 hover:text-slate-950 transition-colors"
                  >
                    Review & Respond to Offer
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* World Transfer Feed */}
        <div className="paper-darker rounded-2xl border border-[var(--border-color)] shadow-lg overflow-hidden flex flex-col h-[500px]">
          <div className="p-4 border-b border-[var(--border-color)] paper-bg flex items-center justify-between">
            <h3 className="font-bold text-[var(--text-primary)] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-sky-400" /> World Transfer Feed
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {worldTransfers.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-[var(--text-muted)] space-y-2">
                <Target className="w-12 h-12 opacity-20" />
                <p className="font-medium text-sm text-center">Transfer market is quiet.</p>
              </div>
            ) : (
              worldTransfers.map(wt => {
                const feeM = wt.fee > 10000 ? wt.fee / 1000000 : wt.fee;
                return (
                  <div key={wt.id} className="p-3 rounded-xl border border-[var(--border-color)] bg-slate-800/30">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-mono text-[var(--text-muted)]">{wt.date}</span>
                      <span className="text-xs font-black font-mono text-emerald-400">€{feeM.toFixed(1)}M</span>
                    </div>
                    <h4 className="font-bold text-sm text-[var(--text-primary)]">{wt.playerName}</h4>
                    <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1 mt-1">
                      {wt.fromClub} <ArrowRightLeft className="w-3 h-3" /> {wt.toClub}
                    </p>
                    {wt.impactsPositions && wt.impactsPositions.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-[var(--border-color)]">
                        <span className="text-[9px] text-sky-400 font-semibold block">Market Impact:</span>
                        <span className="text-[10px] text-[var(--text-secondary)]">{wt.fromClub} now needs a {wt.impactsPositions.join(", ")}</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentTransferWindowDashboard;
