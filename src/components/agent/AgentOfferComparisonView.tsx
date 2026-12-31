import React from "react";
import { TransferOfferItem } from "../../types/agentCareer";
import { CheckCircle2, XCircle, TrendingUp, DollarSign, Building2, Flame, ArrowRightLeft, ShieldCheck } from "lucide-react";
import ClubLogo from "../ClubLogo";

interface Props {
  offers: TransferOfferItem[];
  onAccept: (offer: TransferOfferItem) => void;
  onReject: (offerId: string) => void;
}

export const AgentOfferComparisonView: React.FC<Props> = ({ offers, onAccept, onReject }) => {
  if (offers.length === 0) return null;
  
  const bestWage = Math.max(...offers.map(o => o.proposedWage));
  const bestFee = Math.max(...offers.map(o => o.transferFee));

  const formatWage = (wage: number) => {
    const val = wage >= 1000 ? wage / 1000 : wage;
    return `€${val % 1 === 0 ? val : val.toFixed(1)}k/wk`;
  };

  const formatBonus = (bonus: number) => {
    if (!bonus) return "€0k";
    const val = bonus >= 10000 ? Math.round(bonus / 1000) : Math.round(bonus);
    return `€${val.toLocaleString()}k`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          <h2 className="text-xl font-black text-[var(--text-primary)]">Side-by-Side Offer Comparison</h2>
        </div>
        <span className="text-xs font-mono text-[var(--text-muted)]">
          {offers.length} Formal {offers.length === 1 ? "Bid" : "Bids"} on Table
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {offers.map(offer => (
          <div key={offer.id} className="paper-darker rounded-2xl border border-[var(--border-color)] overflow-hidden flex flex-col shadow-xl hover:border-amber-500/40 transition-all">
            {/* Client Target Banner */}
            <div className="px-4 py-2.5 bg-[var(--bg-tertiary)] border-b border-[var(--border-color)] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                  Target Client
                </span>
                <div className="text-xs font-black text-[var(--text-primary)] truncate flex items-center gap-1.5">
                  <span className="truncate">{offer.clientName}</span>
                  <span className="text-[10px] font-normal text-[var(--text-muted)] shrink-0">({offer.fromClub})</span>
                </div>
              </div>
              <span
                className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border shrink-0 ${
                  offer.isLoan
                    ? "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40"
                }`}
              >
                {offer.isLoan ? "Loan Offer" : "Permanent Bid"}
              </span>
            </div>

            {/* Buying Club Header */}
            <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between paper-bg gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl paper-darker flex items-center justify-center shrink-0 border border-[var(--border-color)] p-1.5">
                  <ClubLogo clubName={offer.toClub?.name || "New Club"} className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-[var(--text-primary)] truncate">{offer.toClub?.name || "New Club"}</h3>
                  <p className="text-xs text-[var(--text-muted)] truncate">{offer.toClub?.league || "Professional League"}</p>
                </div>
              </div>
              {offer.offerExpiresDays && (
                <span className="text-[10px] font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-1 rounded border border-rose-500/20 shrink-0">
                  ⏳ {offer.offerExpiresDays}d left
                </span>
              )}
            </div>
            
            <div className="p-4 space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)]">
                  <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block mb-1">
                    {offer.isLoan ? "Loan Fee" : "Transfer Fee"}
                  </span>
                  <span className={`text-sm font-black font-mono ${offer.transferFee === bestFee ? 'text-emerald-400' : 'text-[var(--text-primary)]'}`}>
                    €{(offer.transferFee / 1000000).toFixed(1)}M
                  </span>
                </div>
                <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)]">
                  <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block mb-1">Weekly Wage</span>
                  <span className={`text-sm font-black font-mono ${offer.proposedWage === bestWage ? 'text-amber-400' : 'text-[var(--text-primary)]'}`}>
                    {formatWage(offer.proposedWage)}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)]">Squad Role</span>
                  <span className="font-bold text-[var(--text-primary)]">{offer.squadRole}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)]">Contract Length</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {offer.isLoan ? `${offer.loanDurationMonths || 12} Months Loan` : `${offer.contractYears} Years`}
                  </span>
                </div>
                {!offer.isLoan && (
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--text-muted)]">Signing Bonus</span>
                    <span className="font-bold font-mono text-emerald-400">{formatBonus(offer.signingBonus)}</span>
                  </div>
                )}
                {offer.isLoan && offer.wageSplitPercent && (
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--text-muted)]">Wage Coverage</span>
                    <span className="font-bold text-sky-400">{offer.wageSplitPercent}% Paid by Loan Club</span>
                  </div>
                )}
                {offer.releaseClause ? (
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--text-muted)]">Release Clause</span>
                    <span className="font-bold font-mono text-amber-400">
                      €{(offer.releaseClause > 10000 ? offer.releaseClause / 1000000 : offer.releaseClause).toFixed(1)}M
                    </span>
                  </div>
                ) : null}
              </div>

              {offer.careerImpact && (
                <div className="pt-3 border-t border-[var(--border-color)] space-y-2.5">
                  <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                    <div className="p-1.5 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] block">Financial</span>
                      <span className="font-black text-emerald-400">{offer.careerImpact.moneyRating}/100</span>
                    </div>
                    <div className="p-1.5 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] block">Growth</span>
                      <span className="font-black text-amber-400">{offer.careerImpact.developmentRating}/100</span>
                    </div>
                    <div className="p-1.5 rounded-lg paper-bg border border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] block">Minutes</span>
                      <span className="font-black text-sky-400">{offer.careerImpact.playingTimeRating}/100</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[11px] font-bold text-[var(--text-primary)] block">
                        {offer.careerImpact.verdictText || "Career Upside"}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] block">
                        {offer.careerImpact.longTermDevelopment}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-[var(--bg-secondary)] border-t border-[var(--border-color)] grid grid-cols-2 gap-3">
              <button
                onClick={() => onReject(offer.id)}
                className="w-full min-h-[44px] py-2.5 rounded-xl text-xs font-bold paper-bg text-[var(--text-primary)] border border-[var(--border-color)] hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-500/30 transition-all flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Reject
              </button>
              <button
                onClick={() => onAccept(offer)}
                className="w-full min-h-[44px] py-2.5 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 border border-emerald-400 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Accept Deal
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AgentOfferComparisonView;
