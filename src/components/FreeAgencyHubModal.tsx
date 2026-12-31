import { getGameStorage } from "../utils/storage";
import React, { useState } from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  Briefcase,
  ChevronRight,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  X,
} from "lucide-react";
import { JourneyState, CustomPlayer, ContractNegotiationOffer } from "../types";
import { ClubLogo } from "./ClubLogo";
import {
  formatSalaryYearly,
  formatSalaryMonthly,
  formatSalaryWeekly,
  formatBonus,
} from "../utils/contractFormatter";
import { getEraAdjustedClubs } from "../engine/SimulationEngine";
import {
  calculateRealisticBenchmarkWage,
  isClubOfferRealistic,
} from "../utils/transferEconomics";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  onSelectOffer: (offer: ContractNegotiationOffer) => void;
  onReSignCurrentClub: (years: number, wage: number) => void;
  onClose?: () => void;
  playSound?: (sound: string) => void;
  showToast?: (msg: string, type?: "success" | "warning" | "info" | "error") => void;
}

export const FreeAgencyHubModal: React.FC<Props> = ({
  player,
  state,
  onSelectOffer,
  onReSignCurrentClub,
  onClose,
  playSound,
  showToast,
}) => {
  const currentClub = state.club;
  const currentWage = state.currentWage || 20;
  const isActuallyFreeAgent = (state.contractYearsLeft || 0) <= 0;
  const activeAgentName = state.currentAgent?.name || "Your Agent";

  // Allows widening the club pool if all initial offers were rejected/collapsed so the player is never soft-locked
  const [searchExpansionRound, setSearchExpansionRound] = useState<number>(0);
  const [extensionYears, setExtensionYears] = useState<number>(3);

  const getSeededRandom = (seed: string) => {
    let h = 0xdeadbeef;
    for (let i = 0; i < seed.length; i++) {
      h = Math.imul(h ^ seed.charCodeAt(i), 2654435761);
    }
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // Generate 4 era-appropriate Free Agent Offers matching era economics
  const generatedFreeAgentOffers: ContractNegotiationOffer[] = React.useMemo(() => {
    const ovr = state.ovr || 72;
    const rep = state.reputation || 50;
    const dynPot =
      player.hiddenAttributes?.dynamicPotential || state.dynamicPotential || 75;
    const currentYear = state.year || 2024;
    const isHardMode = getGameStorage().getItem("hard_mode") === "true";
    const age = state.age || 25;
    const rejectedSet = new Set(state.rejectedOffers || []);

    // Use era-adjusted clubs so historical careers (1970s–2010s) never receive anachronistic clubs
    const eraClubs = getEraAdjustedClubs(currentYear);

    // Determine target tier hierarchy
    let primaryTier = 3;
    if (ovr >= 86 || rep >= 88 || (currentClub.tier === 1 && ovr >= 82)) {
      primaryTier = 1;
    } else if (ovr >= 80 || rep >= 78 || (currentClub.tier <= 2 && ovr >= 78)) {
      primaryTier = 2;
    } else if (ovr >= 73 || rep >= 68) {
      primaryTier = 3;
    } else if (ovr >= 66 || rep >= 58) {
      primaryTier = 4;
    } else {
      primaryTier = 5;
    }

    const filterAvailable = (c: (typeof eraClubs)[number]) =>
      c.name !== currentClub.name && !rejectedSet.has(c.name);

    // Strict era & realism pass first; widen cleanly on expansion rounds so the player is never trapped
    let candidatePool = eraClubs.filter(
      (c) =>
        filterAvailable(c) &&
        (searchExpansionRound === 0
          ? isClubOfferRealistic(c, ovr, age, rep, dynPot, currentYear)
          : Math.abs((c.tier || 3) - primaryTier) <= Math.min(4, 1 + searchExpansionRound))
    );

    if (candidatePool.length < 4) {
      const broadened = eraClubs.filter(
        (c) =>
          filterAvailable(c) &&
          Math.abs((c.tier || 3) - primaryTier) <= 2 + searchExpansionRound
      );
      candidatePool = broadened.length > 0 ? broadened : eraClubs.filter(filterAvailable);
    }

    // Ultimate anti-soft-lock safeguard: if literally every club was rejected, allow re-approaching tier-matched clubs
    if (candidatePool.length === 0) {
      candidatePool = eraClubs.filter((c) => c.name !== currentClub.name);
    }

    const scoredClubs = candidatePool.map((c) => {
      let score = 50;
      const tierDiff = Math.abs((c.tier || 3) - primaryTier);
      score -= tierDiff * (searchExpansionRound > 0 ? 18 : 30);

      if (ovr >= 84 && age <= 31 && searchExpansionRound === 0) {
        if (c.tier === 1) score += 60;
        else if (c.tier === 2) score += 20;
        else score -= 100;
      }

      score +=
        getSeededRandom(`${currentYear}_r${searchExpansionRound}_${c.name}`) * 28;
      return { club: c, score };
    });

    scoredClubs.sort((a, b) => b.score - a.score);

    // Diversify leagues across the 4 offers where possible
    const selectedClubs: typeof candidatePool = [];
    const seenLeagues = new Set<string>();
    for (const item of scoredClubs) {
      if (selectedClubs.length >= 4) break;
      if (!seenLeagues.has(item.club.league)) {
        selectedClubs.push(item.club);
        seenLeagues.add(item.club.league);
      }
    }
    for (const item of scoredClubs) {
      if (selectedClubs.length >= 4) break;
      if (!selectedClubs.some((s) => s.name === item.club.name)) {
        selectedClubs.push(item.club);
      }
    }

    return selectedClubs.map((c, index) => {
      const wageCalc = calculateRealisticBenchmarkWage(
        c.tier || 3,
        ovr,
        c.league,
        currentYear,
        isHardMode
      );

      const stanceMult =
        0.92 +
        index * 0.05 +
        getSeededRandom(`${currentYear}_stance_r${searchExpansionRound}_${c.name}`) * 0.1;
      const agentMult = state.currentAgent?.salaryMultiplier || 1.0;
      const wageBoost = Math.max(1, Math.round(wageCalc.eraWage * stanceMult * agentMult));

      // Signing bonus represents 6 to 9 weeks of wages on a Bosman / free transfer
      const signingWeeks = 6 + (index % 4);
      const signingBonus = Math.round(wageBoost * signingWeeks);

      let suggestedRole: "Crucial Starter" | "Key Player" | "Rotation" | "Prospect" | "Backup" =
        "Rotation";
      if (c.tier === 1) {
        suggestedRole =
          ovr >= 85 ? "Crucial Starter" : ovr >= 79 ? "Key Player" : "Rotation";
      } else if (c.tier === 2) {
        suggestedRole =
          ovr >= 80 ? "Crucial Starter" : ovr >= 75 ? "Key Player" : "Rotation";
      } else {
        suggestedRole =
          ovr >= 74 ? "Crucial Starter" : ovr >= 70 ? "Key Player" : "Rotation";
      }

      const yearsOffer = age >= 33 ? 2 : age >= 30 ? 3 : 4;

      let context = `Free Agent Acquisition: Zero transfer fee allows ${c.name} to propose a ${formatBonus(signingBonus)} signing bonus.`;
      if (c.tier === 1 && ovr >= 84) {
        context = `${c.name} submitted a marquee Bosman proposal to secure your prime years for their title and continental campaign.`;
      } else if (c.tier === 2) {
        context = `${c.name} offers a clear starting role with a competitive wage package.`;
      }

      return {
        id: `free_agent_${c.id}_${currentYear}_r${searchExpansionRound}_${index}`,
        club: c,
        manager: {
          name: c.manager?.name || `${c.name} Manager`,
          style: c.manager?.style || "Attacking",
          weight: (c.manager as any)?.weight || 50,
        },
        fee: 0,
        proposedWage: wageBoost,
        suggestedYears: yearsOffer,
        suggestedRole,
        signingBonus,
        goalBonus: Math.max(1, Math.round(wageBoost * 0.15)),
        assistBonus: Math.max(1, Math.round(wageBoost * 0.1)),
        cleanSheetBonus: Math.max(1, Math.round(wageBoost * 0.12)),
        trophyBonus: Math.max(2, Math.round(wageBoost * 0.8)),
        releaseClause: ovr > 82 ? Math.round(ovr * 1.8) : null,
        situationContext: context,
      };
    });
  }, [
    state.ovr,
    state.year,
    state.reputation,
    state.age,
    state.rejectedOffers,
    state.dynamicPotential,
    state.currentAgent?.salaryMultiplier,
    player.hiddenAttributes?.dynamicPotential,
    currentClub.name,
    currentClub.tier,
    searchExpansionRound,
  ]);

  // Calculate Club Trust & Player Morale
  const managerTrust = state.managerRel ?? 50;
  const fanTrust = state.fansRel ?? 50;
  const clubTrust = Math.round(managerTrust * 0.6 + fanTrust * 0.4);
  const playerMorale = state.morale ?? 50;

  // Board refuses extension if trust < 30
  const isBoardRefusingExtension = clubTrust < 30;
  const trustWageMultiplier = clubTrust >= 70 ? 1.3 : clubTrust >= 45 ? 1.18 : 1.05;
  const reSignProposedWage = Math.max(1, Math.round(currentWage * trustWageMultiplier));

  const isLockedToClub = Boolean(player.lockClub || player.stayAtStartingClub);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/75 backdrop-blur-md overflow-y-auto font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-4xl paper-bg border border-[var(--border-color)] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] my-auto pb-safe"
      >
        {/* Header */}
        <div className="paper-darker p-5 sm:p-6 border-b border-[var(--border-color)] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="p-2.5 bg-amber-500/12 border border-amber-500/30 rounded-xl text-amber-700 dark:text-amber-400 shrink-0 mt-0.5">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                <span className="font-bold text-amber-700 dark:text-amber-400">
                  {isActuallyFreeAgent ? "Bosman Free Agency" : "Contract & Market Hub"}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{state.year} Season</span>
                <span aria-hidden="true">·</span>
                <span>Rep: {activeAgentName}</span>
              </div>
              <h3 className="text-lg sm:text-2xl font-black text-[var(--text-primary)] font-display tracking-tight mt-0.5">
                {isActuallyFreeAgent
                  ? "Contract Expired — Choose Your Next Deal"
                  : `Contract Status: ${state.contractYearsLeft} Year${(state.contractYearsLeft || 0) === 1 ? "" : "s"} Remaining`}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
                {isActuallyFreeAgent
                  ? `You are currently a Free Agent. Renew with ${currentClub.name} or negotiate a zero-fee transfer below.`
                  : `Review an early renewal with ${currentClub.name} or browse zero-fee Bosman suitors if your deal is nearing expiry.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ClubLogo clubName={currentClub.name} year={state.year} className="w-10 h-10 hidden sm:block" />
            {!isActuallyFreeAgent && onClose && (
              <button
                type="button"
                onClick={() => {
                  if (playSound) playSound("click");
                  onClose();
                }}
                aria-label="Close Contract Hub"
                className="min-w-[40px] min-h-[40px] rounded-xl paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] flex items-center justify-center text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
          {/* Section 1: Re-Sign Extension with Current Club */}
          <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <ClubLogo clubName={currentClub.name} year={state.year} className="w-10 h-10 shrink-0" />
                <div className="min-w-0">
                  <h4 className="text-base font-bold text-[var(--text-primary)]">
                    Option A · Renew with {currentClub.name}
                  </h4>
                  <p className="text-xs text-[var(--text-muted)]">
                    {isBoardRefusingExtension
                      ? `Board refused renewal due to low combined trust (${clubTrust}%).`
                      : `Club board is ready to extend your stay based on your standing.`}
                  </p>
                </div>
              </div>

              {!isBoardRefusingExtension && (
                <div className="flex items-center gap-2 shrink-0">
                  <label htmlFor="fa-ext-years" className="text-xs text-[var(--text-muted)]">
                    Length:
                  </label>
                  <select
                    id="fa-ext-years"
                    value={extensionYears}
                    onChange={(e) => setExtensionYears(Number(e.target.value))}
                    className="min-h-[40px] paper-bg border border-[var(--border-color)] text-[var(--text-primary)] text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer"
                  >
                    <option value={1}>1 Year</option>
                    <option value={2}>2 Years</option>
                    <option value={3}>3 Years</option>
                    <option value={4}>4 Years</option>
                    <option value={5}>5 Years</option>
                  </select>
                </div>
              )}
            </div>

            {/* Trust & Morale Summary Row (clean unboxed text) */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono tabular-nums">
              <div className="flex items-center gap-2">
                <span className="text-[var(--text-muted)]">Club Trust:</span>
                <span
                  className={`font-bold ${
                    clubTrust >= 70
                      ? "text-emerald-600 dark:text-emerald-400"
                      : clubTrust >= 45
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {clubTrust}% ({clubTrust >= 70 ? "High" : clubTrust >= 45 ? "Moderate" : "Refused"})
                </span>
              </div>
              <span aria-hidden="true" className="text-[var(--text-muted)] hidden sm:inline">·</span>
              <div className="flex items-center gap-2">
                <span className="text-[var(--text-muted)]">Player Morale:</span>
                <span
                  className={`font-bold ${
                    playerMorale >= 70
                      ? "text-emerald-600 dark:text-emerald-400"
                      : playerMorale >= 45
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {playerMorale}% ({playerMorale >= 70 ? "Ecstatic" : playerMorale >= 45 ? "Content" : "Unhappy"})
                </span>
              </div>
            </div>

            {isBoardRefusingExtension ? (
              <p className="text-rose-600 dark:text-rose-400 text-xs leading-relaxed">
                Manager trust ({managerTrust}%) is too low for a renewal. Review external offers below to continue your career.
              </p>
            ) : clubTrust >= 70 ? (
              <p className="text-emerald-700 dark:text-emerald-400 text-xs leading-relaxed">
                Manager {state.manager?.name || "the board"} views you as a key pillar and authorized a +30% wage bump.
              </p>
            ) : playerMorale < 35 ? (
              <p className="text-amber-700 dark:text-amber-400 text-xs leading-relaxed">
                Your morale is low ({playerMorale}%). {activeAgentName} recommends weighing fresh Free Agency options below.
              </p>
            ) : null}

            {!isBoardRefusingExtension && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs font-mono tabular-nums border-t border-[var(--border-color)]">
                <div className="pt-2.5">
                  <span className="text-[var(--text-muted)] text-[11px] block">Proposed Salary</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold text-sm block mt-0.5">
                    {formatSalaryYearly(reSignProposedWage)}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)] block">
                    {formatSalaryMonthly(reSignProposedWage)} · {formatSalaryWeekly(reSignProposedWage)}
                  </span>
                </div>
                <div className="pt-2.5">
                  <span className="text-[var(--text-muted)] text-[11px] block">Duration</span>
                  <span className="text-[var(--text-primary)] font-bold text-sm block mt-0.5">
                    {extensionYears} Year{extensionYears === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="pt-2.5">
                  <span className="text-[var(--text-muted)] text-[11px] block">Club Loyalty</span>
                  <span className="text-[var(--text-primary)] font-bold text-sm block mt-0.5">
                    Preserved (+10 Morale)
                  </span>
                </div>
              </div>
            )}

            {isBoardRefusingExtension ? (
              <div className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center justify-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Extension Refused by Board (Low Manager Trust)</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (playSound) playSound("cash");
                  onReSignCurrentClub(extensionYears, reSignProposedWage);
                }}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <UserCheck className="w-4 h-4 shrink-0" />
                <span>Sign {extensionYears}-Year Renewal with {currentClub.name}</span>
              </button>
            )}
          </div>

          {/* Section 2: Free Agent Club Market Offers */}
          {!isLockedToClub && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Option B · Zero-Fee Transfer Offers ({state.year} Market)</span>
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    if (playSound) playSound("click");
                    setSearchExpansionRound((r) => r + 1);
                    if (showToast) {
                      showToast(
                        `${activeAgentName} widened the global shortlist for fresh zero-fee offers.`,
                        "info"
                      );
                    }
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] hover:border-amber-500 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Expand Market Search</span>
                </button>
              </div>

              {generatedFreeAgentOffers.length === 0 ? (
                <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-6 text-center space-y-3">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    No remaining offers in your current shortlist.
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Expand the market search so {activeAgentName} can contact additional clubs worldwide.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (playSound) playSound("click");
                      setSearchExpansionRound((r) => r + 1);
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Find New Free-Agent Clubs</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {generatedFreeAgentOffers.map((offer) => (
                    <div
                      key={offer.id}
                      className="bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-amber-500/60 rounded-xl p-4 space-y-3.5 transition-colors flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <ClubLogo
                            clubName={offer.club.name}
                            year={state.year}
                            className="w-9 h-9 shrink-0"
                          />
                          <div className="min-w-0">
                            <h5 className="text-sm font-bold text-[var(--text-primary)] truncate">
                              {offer.club.name}
                            </h5>
                            <p className="text-xs text-[var(--text-muted)] truncate">
                              {offer.club.league} · {offer.manager.name}
                            </p>
                          </div>
                        </div>

                        <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-bold shrink-0">
                          Free Fee
                        </span>
                      </div>

                      <div className="pt-2.5 border-t border-[var(--border-color)] text-xs font-mono tabular-nums space-y-1.5">
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-[var(--text-muted)]">Salary</span>
                          <div className="text-right">
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold block">
                              {formatSalaryYearly(offer.proposedWage)}
                            </span>
                            <span className="text-[11px] text-[var(--text-muted)] block font-normal">
                              {formatSalaryWeekly(offer.proposedWage)} · {offer.suggestedYears}Y
                            </span>
                          </div>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">Signing Bonus</span>
                          <span className="text-amber-700 dark:text-amber-400 font-bold">
                            {formatBonus(offer.signingBonus)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">Role</span>
                          <span className="text-[var(--text-primary)] font-semibold">
                            {offer.suggestedRole}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (playSound) playSound("tick");
                          onSelectOffer(offer);
                        }}
                        className="w-full min-h-[42px] py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Negotiate Contract Terms</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
