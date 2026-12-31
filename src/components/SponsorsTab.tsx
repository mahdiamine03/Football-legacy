import { getCurrency } from "../utils/currency";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { JourneyState, CustomPlayer } from "../types";
import { Building2, ArrowRight, Coins, ShieldCheck, Sparkles, CheckCircle2, Award, Star, Zap, X, Shield, FileText } from "lucide-react";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  setState: React.Dispatch<React.SetStateAction<JourneyState>>;
  completedActions?: string[];
  setCompletedActions?: React.Dispatch<React.SetStateAction<string[]>>;
  showToast?: (msg: string, type: "success" | "warning" | "info") => void;
  playSound?: (sound: string) => void;
}

interface PendingSponsorOffer {
  id: string;
  type: string;
  brand: string;
  category: string;
  eraName: string;
  desc: string;
  annualPayout: number;
  durationYears: number;
  cloutReq: number;
  badgeColor: string;
  effectText: string;
  apply: (s: JourneyState) => Partial<JourneyState>;
}

export const SponsorsTab: React.FC<Props> = ({
  player,
  state,
  setState,
  completedActions = [],
  setCompletedActions,
  showToast,
  playSound,
}) => {
  const rep = state.reputation || 0;
  const aura = state.aura || 10;
  const ovr = player.ovr || 60;
  const year = state.year || 2026;

  // Calculate Commercial Clout Rating
  const cloutScore = Math.round(rep * 0.4 + aura * 0.3 + ovr * 0.3);

  const getHypeTitle = (clout: number) => {
    if (clout >= 85) return "Global Endorsement Megastar";
    if (clout >= 70) return "International Brand Ambassador";
    if (clout >= 50) return "National Commercial Face";
    if (clout >= 30) return "Regional Commercial Prospect";
    return "Local Athlete Partner";
  };

  const baseSeed = year + (state.isMidSeason ? 0.5 : 0);
  const rng = (offset: number) => {
    const x = Math.sin(baseSeed + offset) * 10000;
    return x - Math.floor(x);
  };

  // Determine Era Specific Brands
  const getEraSponsorData = (yr: number) => {
    if (yr < 1990) {
      return {
        eraName: "Classic Era (Pre-1990)",
        localBrand: "Metropolitan Motors & Local Motors",
        nationalBrand: "Admiral Sportswear & National Brewery",
        globalBrand: "Puma King Leather Boot Deal",
        legendBrand: "Rolex Oyster Classic Heritage",
      };
    } else if (yr < 2005) {
      return {
        eraName: "Broadcast Era (1990-2004)",
        localBrand: "City Auto Group & Regional Bank",
        nationalBrand: "Vodafone / O2 Mobile Network",
        globalBrand: "Nike Total 90 / Umbro Speciali",
        legendBrand: "Tag Heuer Luxury Chronograph",
      };
    } else if (yr < 2018) {
      return {
        eraName: "Digital Era (2005-2017)",
        localBrand: "Pro Direct Sport & Regional Motors",
        nationalBrand: "Gatorade Hydration & Sony Electronics",
        globalBrand: "Adidas Predator / Nike Mercurial",
        legendBrand: "Hublot Geneva Ambassador",
      };
    } else {
      return {
        eraName: "Next-Gen Era (2018+)",
        localBrand: "Metropolitan Premium Auto",
        nationalBrand: "Apex / PRIME Hydration Partner",
        globalBrand: "Nike Superfly / Adidas Speedportal",
        legendBrand: "Audemars Piguet & Global Crypto",
      };
    }
  };

  const eraData = getEraSponsorData(year);
  const pendingSponsors: PendingSponsorOffer[] = [];

  // 1. Local/Regional Sponsor (Clout > 15)
  const localId = `sponsor_local_${year}_${state.isMidSeason}`;
  if (cloutScore >= 15 && rng(1) > 0.2 && !completedActions.includes(localId)) {
    pendingSponsors.push({
      id: localId,
      type: "Regional Partner Offer",
      brand: eraData.localBrand,
      category: "Automotive & Retail Dealership",
      eraName: eraData.eraName,
      desc: `A regional commercial group has submitted an official sponsorship offer for local billboard campaigns and promotional events based on your clout rating (${cloutScore}).`,
      annualPayout: 45000,
      durationYears: 1,
      cloutReq: 15,
      badgeColor: "border-blue-500/30 text-blue-600 bg-blue-500/10",
      effectText: "+45,000 Upfront Bonus, +3 Morale",
      apply: (s) => ({
        money: (s.money || 0) + 45000,
        morale: Math.min(100, (s.morale || 50) + 3),
      }),
    });
  }

  // 2. National Brand Partner Offer (Clout > 40)
  const nationalId = `sponsor_national_${year}_${state.isMidSeason}`;
  if (cloutScore >= 40 && rng(2) > 0.35 && !completedActions.includes(nationalId)) {
    pendingSponsors.push({
      id: nationalId,
      type: "National Endorsement Offer",
      brand: eraData.nationalBrand,
      category: "Sports Nutrition & Telecom",
      eraName: eraData.eraName,
      desc: `Your national popularity and match performance generated a formal contract offer for television commercials and social media endorsement rights.`,
      annualPayout: 250000,
      durationYears: 2,
      cloutReq: 40,
      badgeColor: "border-emerald-500/30 text-emerald-600 bg-emerald-500/10",
      effectText: "+250,000 Upfront Cash, +5 Reputation, +5 Aura",
      apply: (s) => ({
        money: (s.money || 0) + 250000,
        reputation: Math.min(100, s.reputation + 5),
        aura: Math.min(100, (s.aura || 0) + 5),
      }),
    });
  }

  // 3. Global Apparel Giant Boot Contract (Clout > 65)
  const globalId = `sponsor_global_${year}_${state.isMidSeason}`;
  if (cloutScore >= 65 && rng(3) > 0.3 && !completedActions.includes(globalId)) {
    pendingSponsors.push({
      id: globalId,
      type: "Global Boot & Apparel Offer",
      brand: eraData.globalBrand,
      category: "Global Athletic Equipment Giant",
      eraName: eraData.eraName,
      desc: `A tier 1 global sportswear giant sent an official endorsement proposal including custom boots, international billboards, and major financial bonuses.`,
      annualPayout: 1800000,
      durationYears: 3,
      cloutReq: 65,
      badgeColor: "border-amber-500/30 text-amber-600 bg-amber-500/10",
      effectText: "+1,800,000 Upfront Cash, +10 Aura, +10 Reputation",
      apply: (s) => ({
        money: (s.money || 0) + 1800000,
        reputation: Math.min(100, s.reputation + 10),
        aura: Math.min(100, (s.aura || 0) + 10),
      }),
    });
  }

  // 4. Lifetime Megadeal Offer (Clout > 85 or Ballon d'Or)
  const eliteId = `sponsor_elite_${year}_${state.isMidSeason}`;
  if ((state.wonBallonDor || cloutScore >= 85) && rng(4) > 0.4 && !completedActions.includes(eliteId)) {
    pendingSponsors.push({
      id: eliteId,
      type: "Legendary Megadeal Offer",
      brand: eraData.legendBrand,
      category: "Ultra-Luxury Global Ambassador",
      eraName: eraData.eraName,
      desc: `An exclusive multi-million euro ambassador proposal arrived from a top luxury manufacturer to feature your name across worldwide flagship stores.`,
      annualPayout: 5000000,
      durationYears: 5,
      cloutReq: 85,
      badgeColor: "border-purple-500/30 text-purple-600 bg-purple-500/10",
      effectText: "+5,000,000 Upfront Cash, +20 Aura, +15 Reputation",
      apply: (s) => ({
        money: (s.money || 0) + 5000000,
        reputation: Math.min(100, s.reputation + 15),
        aura: Math.min(100, (s.aura || 0) + 20),
      }),
    });
  }

  const activeSponsor = state.activeSponsor;

  const [pendingConfirm, setPendingConfirm] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const executeSignSponsor = (item: PendingSponsorOffer) => {
    const updates = item.apply(state);
    const updatedState = { 
      ...state, 
      ...updates,
      activeSponsor: {
        brand: item.brand,
        yearsLeft: item.durationYears,
        totalYears: item.durationYears,
        annualPayout: item.annualPayout,
        category: item.category,
      }
    };

    if (setCompletedActions) {
      setCompletedActions((prev) => [...prev, item.id]);
    }

    setState(updatedState);

    if (playSound) playSound("cash");
    if (showToast) {
      showToast(`Signed ${item.durationYears}-year exclusive deal with ${item.brand}! Logo applied to your avatar.`, "success");
    }
  };

  const handleSignSponsor = (item: PendingSponsorOffer) => {
    if (activeSponsor && activeSponsor.yearsLeft > 0) {
      setPendingConfirm({
        title: "Switch Exclusive Sponsor?",
        message: `You already have an active exclusive contract with ${activeSponsor.brand} (${activeSponsor.yearsLeft} yrs remaining). Accepting ${item.brand} will cancel your existing deal.`,
        confirmLabel: `Switch to ${item.brand}`,
        onConfirm: () => executeSignSponsor(item),
      });
      return;
    }

    executeSignSponsor(item);
  };

  const handleDeclineSponsor = (item: PendingSponsorOffer) => {
    if (setCompletedActions) {
      setCompletedActions((prev) => [...prev, item.id]);
    }
    if (showToast) {
      showToast(`Declined sponsorship offer from ${item.brand}.`, "info");
    }
  };

  return (
    <div className="space-y-4 animate-slideUp">
      {pendingConfirm &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md paper-bg border border-[var(--border-color)] rounded-2xl p-5 shadow-2xl space-y-4">
              <h4 className="text-base font-black text-[var(--text-primary)] uppercase tracking-wide">
                {pendingConfirm.title}
              </h4>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {pendingConfirm.message}
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingConfirm(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl paper-darker border border-[var(--border-color)] text-[var(--text-secondary)] font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const fn = pendingConfirm.onConfirm;
                    setPendingConfirm(null);
                    fn();
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
                >
                  {pendingConfirm.confirmLabel}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Active Exclusive Sponsor Banner */}
      {activeSponsor && activeSponsor.yearsLeft > 0 && (
        <div className="paper-bg p-4 rounded-xl border border-amber-500/45 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-mono font-bold uppercase tracking-wider">
                  <span className="text-amber-700 dark:text-amber-400">Active Primary Sponsor</span>
                  <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                  <span className="text-[var(--text-muted)]">{activeSponsor.category}</span>
                </div>
                <h3 className="text-lg font-black text-[var(--text-primary)] font-display uppercase tracking-wide mt-0.5 truncate">
                  {activeSponsor.brand}
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Exclusive contract active — official sponsor badge displayed on your matchday jersey.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[var(--border-color)]">
              <div className="text-left sm:text-right">
                <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">Remaining</div>
                <div className="text-sm font-black text-amber-700 dark:text-amber-400 font-mono tabular-nums">
                  {activeSponsor.yearsLeft} / {activeSponsor.totalYears} Yrs
                </div>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">Annual Payout</div>
                <div className="text-sm font-black text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
                  {getCurrency()}{activeSponsor.annualPayout.toLocaleString()}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPendingConfirm({
                    title: "Terminate Sponsor Deal?",
                    message: `Are you sure you want to terminate your active sponsorship contract with ${activeSponsor.brand}?`,
                    confirmLabel: "Terminate Deal",
                    onConfirm: () => {
                      setState((s) => ({ ...s, activeSponsor: undefined }));
                      if (showToast) showToast(`Sponsor contract with ${activeSponsor.brand} terminated.`, "info");
                    },
                  });
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-lg paper-darker hover:bg-rose-500/10 text-rose-700 dark:text-rose-400 font-bold text-xs border border-[var(--border-color)] hover:border-rose-500/40 transition-colors cursor-pointer whitespace-nowrap"
              >
                Terminate Deal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Commercial Summary */}
      <div className="paper-darker p-4 sm:p-5 rounded-xl border border-[var(--border-color)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1 text-[10px] font-mono font-bold uppercase tracking-wider">
            <span className="text-emerald-700 dark:text-emerald-400">{eraData.eraName}</span>
            <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
            <span className="text-amber-700 dark:text-amber-400 tabular-nums">Commercial Clout {cloutScore}/100</span>
          </div>
          <h4 className="font-black text-[var(--text-primary)] text-lg flex items-center gap-2 font-display uppercase tracking-wide">
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Endorsement &amp; Brand Offers</span>
          </h4>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            Commercial deals scale with your era, reputation, and on-pitch standing. You may hold one exclusive primary sponsor at a time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="paper-bg px-3.5 py-2 rounded-xl border border-[var(--border-color)] text-right">
            <div className="text-[10px] text-[var(--text-faint)] font-bold uppercase tracking-wider">Commercial Tier</div>
            <div className="text-xs sm:text-sm font-black text-amber-700 dark:text-amber-400 font-display">
              {getHypeTitle(cloutScore)}
            </div>
          </div>
          <div className="paper-bg px-3.5 py-2 rounded-xl border border-[var(--border-color)] text-right">
            <div className="text-[10px] text-[var(--text-faint)] font-bold uppercase tracking-wider">Bank Balance</div>
            <div className="text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
              {getCurrency()}{(state.money || 0).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Pending Sponsor Offers */}
      {pendingSponsors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3.5">
          {pendingSponsors.map((item) => (
            <div
              key={item.id}
              className="paper-darker p-4 rounded-xl border border-[var(--border-color)] flex flex-col justify-between hover:border-emerald-500/45 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                      {item.type}
                    </div>
                    <h5 className="font-black text-base text-[var(--text-primary)] font-display tracking-wide uppercase mt-0.5">
                      {item.brand}
                    </h5>
                  </div>
                  <div className="text-right font-mono shrink-0 tabular-nums">
                    <div className="font-black text-emerald-700 dark:text-emerald-400 text-sm">
                      +{getCurrency()}{item.annualPayout.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] font-semibold">
                      {item.durationYears} {item.durationYears === 1 ? "Year" : "Years"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--text-muted)] font-medium mb-2.5">
                  <span>{item.category}</span>
                  <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                  <span className="text-amber-700 dark:text-amber-400 font-mono font-bold tabular-nums">
                    Clout Req {item.cloutReq}+
                  </span>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-3">
                  {item.desc}
                </p>

                <div className="pt-2.5 border-t border-[var(--border-color)]/70 text-[11px] text-emerald-700 dark:text-emerald-400 font-mono font-bold mb-3.5 flex items-center gap-1.5 tabular-nums">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.effectText}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2.5 border-t border-[var(--border-color)]">
                <button
                  type="button"
                  onClick={() => handleSignSponsor(item)}
                  className="flex-1 min-h-[38px] px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Sign Contract</span>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeclineSponsor(item)}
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
          <ShieldCheck className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto mb-2.5 opacity-80" />
          <h5 className="font-black text-base text-[var(--text-primary)] font-display uppercase tracking-wide mb-1">
            No Incoming Sponsorship Offers
          </h5>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
            You have no unhandled sponsorship proposals right now. Deliver strong performances to raise your reputation and commercial clout for tier-1 brand offers.
          </p>
        </div>
      )}
    </div>
  );
};
