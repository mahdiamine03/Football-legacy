import React, { useState, useMemo, useEffect } from "react";
import { AgentCareerSave, AgentClient, ClientEndorsement } from "../../types/agentCareer";
import {
  Award,
  Sparkles,
  DollarSign,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Star,
  Users,
  ShieldCheck,
  ChevronRight,
  Flame,
  Zap,
  XCircle,
} from "lucide-react";
import ClubLogo from "../ClubLogo";

interface Props {
  saveState: AgentCareerSave;
  onSignEndorsement: (
    clientId: string,
    endorsement: ClientEndorsement,
    signingBonus: number,
    trustGain: number
  ) => void;
  onTerminateEndorsement?: (clientId: string, endorsementId: string) => void;
  onSponsorRejected?: (offerId: string, brand: string) => void;
}

interface SponsorOffer {
  id: string;
  brand: string;
  category: "Boots" | "Apparel" | "Luxury" | "Beverage" | "Tech";
  clientTargetId: string;
  clientTargetName: string;
  annualValue: number; // in thousands €/year
  agencyCutPercent: number; // e.g. 15%
  contractYears: number;
  signingBonus: number; // in thousands €
  brandTier: "ELITE" | "PREMIUM" | "GLOBAL";
  requirements: string;
  perkDescription: string;
  negotiationPatience: number; // 1-3 counter offers
}

export const AgentSponsorshipHub: React.FC<Props> = ({
  saveState,
  onSignEndorsement,
  onTerminateEndorsement,
  onSponsorRejected,
}) => {
  const activeClients = saveState.clients.filter((c) => c.status === "ACTIVE");

  // Selected client for focused view
  const [selectedClientId, setSelectedClientId] = useState<string>(
    activeClients.length > 0 ? activeClients[0].id : ""
  );

  // Active negotiation offer modal state
  const [activeNegotiatingOffer, setActiveNegotiatingOffer] = useState<SponsorOffer | null>(null);
  const [counterAnnualVal, setCounterAnnualVal] = useState<number>(0);
  const [counterCutPercent, setCounterCutPercent] = useState<number>(15);
  const [negotiationLog, setNegotiationLog] = useState<string[]>([]);
  const [patienceLeft, setPatienceLeft] = useState<number>(3);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmTerminateId, setConfirmTerminateId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeNegotiatingOffer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveNegotiatingOffer(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeNegotiatingOffer]);

  // Generate realistic sponsorship market opportunities based on clients
  const generateMarketOffers = (): SponsorOffer[] => {
    const brands: {
      brand: string;
      category: "Boots" | "Apparel" | "Luxury" | "Beverage" | "Tech";
      brandTier: "ELITE" | "PREMIUM" | "GLOBAL";
      minOvr: number;
      baseValue: number;
      perk: string;
    }[] = [
      { brand: "Nike Football", category: "Boots", brandTier: "GLOBAL", minOvr: 78, baseValue: 1200, perk: "Custom Signature Mercurial boot line & global billboards" },
      { brand: "Adidas Performance", category: "Boots", brandTier: "GLOBAL", minOvr: 76, baseValue: 950, perk: "Predator boot campaign & Champions League matchday feature" },
      { brand: "Puma Football", category: "Boots", brandTier: "PREMIUM", minOvr: 72, baseValue: 650, perk: "Future Z lead athlete & lifestyle apparel launch" },
      { brand: "Rolex Geneve", category: "Luxury", brandTier: "ELITE", minOvr: 84, baseValue: 1800, perk: "Official Watch Ambassador & Gala appearances" },
      { brand: "Hublot Horlogerie", category: "Luxury", brandTier: "ELITE", minOvr: 82, baseValue: 1400, perk: "Limited Edition Big Bang signature timepiece" },
      { brand: "Red Bull Athletes", category: "Beverage", brandTier: "GLOBAL", minOvr: 75, baseValue: 800, perk: "Extreme sports cross-promotions & energy campaign" },
      { brand: "EA SPORTS FC", category: "Tech", brandTier: "GLOBAL", minOvr: 83, baseValue: 1500, perk: "Regional game cover star & Ultimate Team headline ambassador" },
      { brand: "Prime Hydration", category: "Beverage", brandTier: "PREMIUM", minOvr: 73, baseValue: 500, perk: "Viral social media challenge & youth market dominance" },
      { brand: "Dior Homme", category: "Apparel", brandTier: "ELITE", minOvr: 80, baseValue: 1100, perk: "Paris Fashion Week VIP & bespoke tailored suits" },
      { brand: "Under Armour", category: "Apparel", brandTier: "PREMIUM", minOvr: 70, baseValue: 400, perk: "Next-gen training gear & underdog mentality promo" },
    ];

    const offers: SponsorOffer[] = [];
    const marketingLevel =
      saveState.agent.departmentUpgrades?.marketing || saveState.agent.upgrades?.marketing || 1;
    const commercialRep =
      saveState.agent.reputationBreakdown?.commercial ?? saveState.agent.reputation ?? 50;
    const agencyCommercialBoost =
      (1 + Math.max(0, marketingLevel - 1) * 0.08) * (1 + (commercialRep - 50) / 250);
    const rejectedCooldowns = saveState.rejectedSponsorCooldowns || {};

    activeClients.forEach((client) => {
      // Find matching brands that client doesn't already have in that category
      const existingBrands = new Set(client.endorsements.map((e) => e.brand));
      const existingCategories = new Set(client.endorsements.map((e) => e.category));

      brands.forEach((b) => {
        const offerId = `offer_${client.id}_${b.brand.replace(/\s+/g, "_")}`;
        if ((rejectedCooldowns[offerId] || 0) > 0) return;

        if (!existingBrands.has(b.brand) && !existingCategories.has(b.category)) {
          if (client.ovr >= b.minOvr - 2) {
            // Calculate value based on player rating, market value, marketing department & commercial reputation
            const multiplier =
              Math.max(0.6, (client.ovr - 65) / 20) *
              (client.marketValue > 40 ? 1.4 : 1.0) *
              Math.max(0.85, agencyCommercialBoost);
            const annual = Math.round(b.baseValue * multiplier);
            offers.push({
              id: offerId,
              brand: b.brand,
              category: b.category,
              clientTargetId: client.id,
              clientTargetName: client.name,
              annualValue: annual,
              agencyCutPercent: 15,
              contractYears: 3,
              signingBonus: Math.round(annual * 0.25),
              brandTier: b.brandTier,
              requirements: `Must remain regular starter with ${client.club?.name || "Free Agent"} and avoid PR disciplinary scandals.`,
              perkDescription: b.perk,
              negotiationPatience: 3,
            });
          }
        }
      });
    });

    return offers;
  };

  const availableOffers = useMemo(
    () => generateMarketOffers(),
    [
      saveState.clients,
      saveState.currentYear,
      saveState.agent.departmentUpgrades?.marketing,
      saveState.agent.reputation,
      saveState.rejectedSponsorCooldowns,
    ]
  );

  const selectedClient = activeClients.find((c) => c.id === selectedClientId) || activeClients[0];

  const clientEndorsements = selectedClient ? selectedClient.endorsements : [];
  const clientAvailableOffers = availableOffers.filter(
    (o) => o.clientTargetId === (selectedClient?.id ?? "")
  );

  // Calculate agency commercial revenue totals
  const totalAnnualEndorsementValue = activeClients.reduce((acc, c) => {
    return acc + c.endorsements.reduce((sum, e) => sum + e.annualValue, 0);
  }, 0);

  const totalAnnualAgencyCommission = activeClients.reduce((acc, c) => {
    return (
      acc +
      c.endorsements.reduce(
        (sum, e) => sum + Math.round(e.annualValue * (e.agencyCutPercent / 100)),
        0
      )
    );
  }, 0);

  const handleStartNegotiation = (offer: SponsorOffer) => {
    setActiveNegotiatingOffer(offer);
    setCounterAnnualVal(offer.annualValue);
    setCounterCutPercent(offer.agencyCutPercent);
    setPatienceLeft(3);
    setNegotiationLog([
      `Initial proposal received from ${offer.brand}: €${offer.annualValue}k/year over ${offer.contractYears} seasons with ${offer.agencyCutPercent}% agency commission.`,
    ]);
  };

  const handleSendCounter = () => {
    if (!activeNegotiatingOffer) return;

    const increasePercent = (counterAnnualVal - activeNegotiatingOffer.annualValue) / activeNegotiatingOffer.annualValue;
    const cutDemand = counterCutPercent;

    if (patienceLeft <= 1) {
      // Final turn: either seal a reasonable deal cleanly or walk away with cooldown
      const isAcceptableFinal = increasePercent <= 0.15 && cutDemand <= 20;

      if (isAcceptableFinal) {
        setNegotiationLog((prev) => [
          ...prev,
          `✅ ${activeNegotiatingOffer.brand} shakes hands on your final terms: €${counterAnnualVal}k/year and ${counterCutPercent}% agency cut!`,
        ]);
        setPatienceLeft(0);
        setTimeout(() => {
          finalizeSigning(counterAnnualVal, counterCutPercent);
        }, 900);
        return;
      }

      setNegotiationLog((prev) => [
        ...prev,
        `❌ ${activeNegotiatingOffer.brand} executives lost patience and withdrew their offer for 30 days.`,
      ]);
      setPatienceLeft(0);
      const rejectedId = activeNegotiatingOffer.id;
      const rejectedBrand = activeNegotiatingOffer.brand;
      if (onSponsorRejected) onSponsorRejected(rejectedId, rejectedBrand);
      setTimeout(() => {
        setActiveNegotiatingOffer(null);
        setFeedback(`${rejectedBrand} walked away from talks (30-day cooling-off period).`);
        setTimeout(() => setFeedback(null), 4000);
      }, 1200);
      return;
    }

    if (increasePercent <= 0.08 && cutDemand <= 18) {
      // Brand accepts counter!
      setNegotiationLog((prev) => [
        ...prev,
        `✅ ${activeNegotiatingOffer.brand} agrees to your revised terms: €${counterAnnualVal}k/year and ${counterCutPercent}% agency cut! Deal sealed!`,
      ]);
      setPatienceLeft(0);

      setTimeout(() => {
        finalizeSigning(counterAnnualVal, counterCutPercent);
      }, 900);
    } else {
      // Brand compromises
      const compromiseVal = Math.round(
        activeNegotiatingOffer.annualValue + (counterAnnualVal - activeNegotiatingOffer.annualValue) * 0.45
      );
      const compromiseCut = Math.min(counterCutPercent, 20);

      setCounterAnnualVal(compromiseVal);
      setCounterCutPercent(compromiseCut);
      setPatienceLeft((prev) => prev - 1);
      setNegotiationLog((prev) => [
        ...prev,
        `⚖️ ${activeNegotiatingOffer.brand} made a counter-offer: "We can stretch to €${compromiseVal}k/year with ${compromiseCut}% agency cut, but that's our limit."`,
      ]);
    }
  };

  const finalizeSigning = (annualVal: number, cutPercent: number) => {
    if (!activeNegotiatingOffer) return;

    const newEndorsement: ClientEndorsement = {
      id: `end_${Date.now()}_${activeNegotiatingOffer.brand.slice(0, 4)}`,
      brand: activeNegotiatingOffer.brand,
      category: activeNegotiatingOffer.category,
      annualValue: annualVal,
      agencyCutPercent: cutPercent,
      yearsLeft: activeNegotiatingOffer.contractYears,
    };

    const immediateBonus = Math.round(activeNegotiatingOffer.signingBonus * (cutPercent / 100));

    onSignEndorsement(
      activeNegotiatingOffer.clientTargetId,
      newEndorsement,
      immediateBonus,
      12 // Trust boost
    );

    setFeedback(
      `🎉 Lucrative Commercial Deal Signed! ${activeNegotiatingOffer.clientTargetName} signed with ${activeNegotiatingOffer.brand}! +€${immediateBonus}k signing commission earned!`
    );
    setActiveNegotiatingOffer(null);
    setTimeout(() => setFeedback(null), 5000);
  };

  return (
    <div id="agent-sponsorship-hub" className="space-y-6">
      {/* Header Banner */}
      <div className="paper-darker rounded-2xl p-6 border border-[var(--border-color)] shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-purple-600 to-indigo-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-purple-500/20">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 uppercase tracking-wider font-mono">
                Commercial & Brand Management
              </span>
            </div>
            <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight mt-1">
              Sponsorship & Endorsement Deals
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Broker high-paying boot deals, luxury watch ambassadorships, and international campaigns for your players while securing lucrative agency cuts.
            </p>
          </div>
        </div>

        {/* Global Commercial KPIs */}
        <div className="flex items-center gap-3">
          <div className="paper-bg px-4 py-3 rounded-xl border border-[var(--border-color)] text-right shadow-sm">
            <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Total Client Endorsements</span>
            <span className="text-base font-black text-amber-600 dark:text-amber-400 font-mono">
              €{(totalAnnualEndorsementValue / 1000).toFixed(2)}M / yr
            </span>
          </div>
          <div className="paper-bg px-4 py-3 rounded-xl border border-[var(--border-color)] text-right shadow-sm">
            <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Agency Annual Cut</span>
            <span className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono">
              €{(totalAnnualAgencyCommission / 1000).toFixed(2)}M / yr
            </span>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {feedback}
        </div>
      )}

      {/* Client Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {activeClients.map((client) => {
          const isSelected = client.id === selectedClientId;
          const endCount = client.endorsements.length;

          return (
            <button
              key={client.id}
              onClick={() => setSelectedClientId(client.id)}
              className={`px-4 py-3 rounded-xl border text-left shrink-0 transition-all flex items-center gap-3 ${
                isSelected
                  ? "bg-amber-500/10 border-amber-500 shadow-md"
                  : "paper-darker hover:paper-bg border-[var(--border-color)]"
              }`}
            >
              <ClubLogo clubName={client.club?.name || "Free Agent"} className="w-8 h-8" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[var(--text-primary)]">{client.name}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-700 dark:text-amber-300 font-mono">
                    {client.ovr} OVR
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)] mt-0.5">
                  <span>{client.club?.name || "Free Agent"}</span>
                  <span>•</span>
                  <span className="text-purple-600 dark:text-purple-400 font-bold">{endCount} Brand Deals</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {selectedClient && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Active Signed Deals for Selected Client */}
          <div className="lg:col-span-1 space-y-4">
            <div className="paper-darker rounded-2xl p-5 border border-[var(--border-color)] shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                <h3 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-amber-500" />
                  Active Endorsements ({clientEndorsements.length})
                </h3>
                <span className="text-xs font-bold text-[var(--text-muted)]">
                  {selectedClient.name}
                </span>
              </div>

              {clientEndorsements.length === 0 ? (
                <div className="p-6 text-center text-[var(--text-muted)] space-y-2">
                  <Award className="w-10 h-10 mx-auto opacity-30 text-amber-500" />
                  <p className="text-xs font-medium">No commercial deals currently signed.</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Review incoming brand inquiries on the right to broker their first boot or luxury sponsor!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {clientEndorsements.map((deal) => {
                    const agencyTake = Math.round(deal.annualValue * (deal.agencyCutPercent / 100));
                    return (
                      <div
                        key={deal.id}
                        className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-2 hover:border-amber-500/40 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-[var(--text-primary)] flex items-center gap-1.5">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                            {deal.brand}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                            {deal.category}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-[var(--border-color)]/60">
                          <div>
                            <span className="text-[var(--text-muted)] block text-[10px]">Client Retainer</span>
                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              €{deal.annualValue}k / yr
                            </span>
                          </div>
                          <div>
                            <span className="text-[var(--text-muted)] block text-[10px]">Agency Cut ({deal.agencyCutPercent}%)</span>
                            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                              €{agencyTake}k / yr
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] pt-1 gap-2">
                          <span className="font-mono tabular-nums">Contract: {deal.yearsLeft} season{deal.yearsLeft === 1 ? "" : "s"} left</span>
                          <div className="flex items-center gap-2">
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">Active</span>
                            {onTerminateEndorsement && (
                              confirmTerminateId === deal.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      onTerminateEndorsement(selectedClient.id, deal.id);
                                      setConfirmTerminateId(null);
                                      setFeedback(`Terminated ${deal.brand} endorsement for ${selectedClient.name}. Category slot is now open.`);
                                      setTimeout(() => setFeedback(null), 4000);
                                    }}
                                    className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px]"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    onClick={() => setConfirmTerminateId(null)}
                                    className="px-1.5 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-muted)] font-bold text-[10px]"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setConfirmTerminateId(deal.id)}
                                  className="px-2 py-0.5 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-400 border border-rose-500/30 font-bold text-[10px] inline-flex items-center gap-1 transition-colors"
                                  title="Terminate endorsement to free this brand category for a better offer"
                                >
                                  <XCircle className="w-3 h-3" />
                                  End Deal
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Client Marketability Snapshot */}
            <div className="paper-darker rounded-2xl p-5 border border-[var(--border-color)] shadow-sm space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Player Commercial Profile
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Market Value:</span>
                  <span className="font-bold text-[var(--text-primary)] font-mono">€{selectedClient.marketValue}M</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Media Profile:</span>
                  <span className="font-bold text-purple-600 dark:text-purple-400">
                    {selectedClient.personalityTraits?.mediaPersonality || "Charismatic"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Public Stature:</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    {selectedClient.ovr >= 85 ? "Global Icon" : selectedClient.ovr >= 80 ? "Continental Star" : "Rising Talent"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Inquiries & Opportunities from Brands */}
          <div className="lg:col-span-2 space-y-4">
            <div className="paper-darker rounded-2xl p-5 border border-[var(--border-color)] shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                <div>
                  <h3 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
                    <Flame className="w-4 h-4 text-rose-500" />
                    Incoming Brand Endorsement Offers ({clientAvailableOffers.length})
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Global sponsors bidding to represent {selectedClient.name}.
                  </p>
                </div>
              </div>

              {clientAvailableOffers.length === 0 ? (
                <div className="p-8 text-center text-[var(--text-muted)] space-y-2">
                  <p className="text-sm font-bold">No active pending offers for {selectedClient.name}.</p>
                  <p className="text-xs">
                    Client has already signed with top-tier category partners or needs higher OVR rating to attract new multinational brands.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {clientAvailableOffers.map((offer) => {
                    const estAgencyBonus = Math.round(offer.signingBonus * (offer.agencyCutPercent / 100));

                    return (
                      <div
                        key={offer.id}
                        className="paper-bg rounded-xl p-4 border border-[var(--border-color)] hover:border-amber-500/50 transition-all flex flex-col justify-between space-y-3 shadow-sm group"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-[var(--text-primary)] flex items-center gap-1.5">
                              {offer.brand}
                            </span>
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 uppercase font-mono">
                              {offer.brandTier}
                            </span>
                          </div>

                          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed line-clamp-2">
                            {offer.perkDescription}
                          </p>

                          <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg paper-darker border border-[var(--border-color)] text-xs">
                            <div>
                              <span className="text-[10px] text-[var(--text-muted)] block">Annual Deal</span>
                              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                €{offer.annualValue}k / yr
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-[var(--text-muted)] block">Term</span>
                              <span className="font-mono font-bold text-[var(--text-primary)]">
                                {offer.contractYears} Seasons
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                            <span>Agency Cut: <strong className="text-amber-600 dark:text-amber-400">{offer.agencyCutPercent}%</strong></span>
                            <span>Signing Bonus: <strong className="text-emerald-600 dark:text-emerald-400">+€{estAgencyBonus}k</strong></span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleStartNegotiation(offer)}
                          className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5 transition-all group-hover:scale-[1.02]"
                        >
                          <Briefcase className="w-3.5 h-3.5" />
                          Negotiate Sponsor Contract
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Negotiation Modal */}
      {activeNegotiatingOffer && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4 animate-fade-in">
          <div className="paper-darker rounded-t-3xl sm:rounded-2xl border border-[var(--border-color)] shadow-2xl max-w-xl w-full p-5 sm:p-6 space-y-5 animate-scale-up max-h-[90dvh] overflow-y-auto pb-safe">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 font-mono">
                  Sponsorship Negotiations
                </span>
                <h3 className="text-xl font-black text-[var(--text-primary)]">
                  {activeNegotiatingOffer.brand} Contract Summit
                </h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-[var(--text-muted)] block">Brand Patience</span>
                <div className="flex items-center gap-1 mt-0.5">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`w-3 h-3 rounded-full ${
                        idx < patienceLeft ? "bg-emerald-500" : "bg-slate-700"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Client Context */}
            <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">Represented Client:</span>
              <span className="font-bold text-[var(--text-primary)]">{activeNegotiatingOffer.clientTargetName}</span>
            </div>

            {/* Negotiation Log */}
            <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] space-y-2 max-h-40 overflow-y-auto custom-scrollbar text-xs">
              {negotiationLog.map((log, index) => (
                <p key={index} className="text-[var(--text-secondary)] leading-relaxed">
                  {log}
                </p>
              ))}
            </div>

            {/* Counter Sliders */}
            <div className="space-y-4 p-4 rounded-xl paper-bg border border-[var(--border-color)]">
              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-[var(--text-secondary)]">Annual Retainer Fee:</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-black">
                    €{counterAnnualVal}k / yr
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.round(activeNegotiatingOffer.annualValue * 0.8)}
                  max={Math.round(activeNegotiatingOffer.annualValue * 1.5)}
                  step={25}
                  value={counterAnnualVal}
                  onChange={(e) => setCounterAnnualVal(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-[var(--text-secondary)]">Agency Commission Cut:</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400 font-black">
                    {counterCutPercent}%
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={25}
                  step={1}
                  value={counterCutPercent}
                  onChange={(e) => setCounterCutPercent(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
                <span className="text-[10px] text-[var(--text-muted)] block mt-1">
                  Industry standard is 10%-15%. Demanding 20%+ may upset the brand or player.
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => finalizeSigning(activeNegotiatingOffer.annualValue, activeNegotiatingOffer.agencyCutPercent)}
                className="py-3 px-4 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold text-xs transition-all"
              >
                Accept Initial Offer (€{activeNegotiatingOffer.annualValue}k)
              </button>

              <button
                onClick={handleSendCounter}
                disabled={patienceLeft <= 0}
                className="py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
              >
                <DollarSign className="w-4 h-4" />
                Submit Counter Terms
              </button>
            </div>

            <button
              onClick={() => setActiveNegotiatingOffer(null)}
              className="w-full py-2 text-center text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              Cancel & Walk Away
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
