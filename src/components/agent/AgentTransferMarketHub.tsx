import React, { useState } from "react";
import {
  AgentCareerSave,
  AgentClient,
  AgentClubProfile,
  FreeAgentClientRecord,
  HistoricalTransferLogRecord,
  TransferOfferItem,
  TransferRumorItem,
  TransferWindowStatus,
} from "../../types/agentCareer";
import {
  Building2,
  DollarSign,
  TrendingUp,
  Award,
  Zap,
  AlertTriangle,
  Clock,
  Send,
  CheckCircle2,
  XCircle,
  FileText,
  Search,
  Filter,
  Flame,
  ArrowRightLeft,
  Sparkles,
  ShieldAlert,
  UserPlus,
  BarChart3,
  Globe2,
  ChevronRight,
  Shield,
  HelpCircle,
} from "lucide-react";
import ClubLogo from "../ClubLogo";
import {
  calculateDynamicMarketValue,
  getAgentClubRelationshipLevel,
} from "../../engine/TransferMarketEngine";

import { AgentTransferWindowDashboard } from "./AgentTransferWindowDashboard";
import { AgentOfferComparisonView } from "./AgentOfferComparisonView";
import { AgentMediaLeaksAndDominoesView } from "./AgentMediaLeaksAndDominoesView";
import { HorizontalTabStrip } from "./HorizontalTabStrip";
import { MediaLeakEvent, MultiClubSwapDeal } from "../../types/agentCareer";

interface Props {
  saveState: AgentCareerSave;
  onPitchClientToClub: (client: AgentClient, club: AgentClubProfile) => void;
  onInitiateBoardroomNegotiation: (client: AgentClient, club: AgentClubProfile) => void;
  onAcceptOffer: (offer: TransferOfferItem) => void;
  onRejectOffer: (offerId: string) => void;
  onAdvanceDeadlineDayHour: () => void;
  onFuelRumor: (rumorId: string) => void;
  onHostExecutiveMeeting: (club: AgentClubProfile) => void;
  onArrangeFreeAgentTrial: (freeAgent: FreeAgentClientRecord, club: AgentClubProfile) => void;
  onExecuteMediaLeak?: (leak: MediaLeakEvent) => void;
  onAcceptSwapDeal?: (deal: MultiClubSwapDeal) => void;
  onPitchDominoStage?: (chainId: string, stageNumber: number, clientId: string) => void;
  onOpenDeadlineDayFrenzy?: () => void;
}

export const AgentTransferMarketHub: React.FC<Props> = ({
  saveState,
  onPitchClientToClub,
  onInitiateBoardroomNegotiation,
  onAcceptOffer,
  onRejectOffer,
  onAdvanceDeadlineDayHour,
  onFuelRumor,
  onHostExecutiveMeeting,
  onArrangeFreeAgentTrial,
  onExecuteMediaLeak,
  onAcceptSwapDeal,
  onPitchDominoStage,
  onOpenDeadlineDayFrenzy,
}) => {
  const [activeTab, setActiveTab] = useState<
    "WINDOW_HUB" | "OFFERS" | "CLUBS" | "RUMORS" | "MEDIA_LEAKS" | "LOANS_FREE" | "HISTORY"
  >("WINDOW_HUB");

  const [clubSearch, setClubSearch] = useState("");
  const [personalityFilter, setPersonalityFilter] = useState<string>("ALL");
  const activeClients = (saveState.clients || []).filter((c) => c.status === "ACTIVE");
  const [selectedClientForPitchId, setSelectedClientForPitchId] = useState<string>(
    activeClients[0]?.id || ""
  );
  const selectedClientForPitch =
    activeClients.find((c) => c.id === selectedClientForPitchId) || activeClients[0] || null;
  const setSelectedClientForPitch = (client: AgentClient | null) => {
    setSelectedClientForPitchId(client?.id || "");
  };

  const [selectedOfferForComparison, setSelectedOfferForComparison] =
    useState<TransferOfferItem | null>(null);

  const [feedback, setFeedback] = useState<string | null>(null);

  const windowStatus: TransferWindowStatus = saveState.transferWindowStatus || "OPEN_SUMMER";
  const deadlineHours = saveState.deadlineDayHoursRemaining ?? 10;
  const clubProfiles = saveState.clubProfiles || [];
  const rumors = saveState.transferRumors || [];
  const activeOffers = saveState.transferOffers || [];
  const freeAgents = saveState.freeAgents || [];
  const transferHistory = saveState.historicalTransfers || [];

  const filteredClubs = clubProfiles.filter((c) => {
    const matchesSearch =
      c.clubName.toLowerCase().includes(clubSearch.toLowerCase()) ||
      c.league.toLowerCase().includes(clubSearch.toLowerCase());
    const matchesPers =
      personalityFilter === "ALL" || c.negotiationPersonality === personalityFilter;
    return matchesSearch && matchesPers;
  });

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  };

  const getPersonalityBadgeColor = (pers?: string) => {
    switch (pers) {
      case "Elite Buyer":
        return "bg-amber-500/20 text-amber-300 border-amber-500/40";
      case "Wonderkid Club":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/40";
      case "Smart Market Club":
        return "bg-sky-500/20 text-sky-300 border-sky-500/40";
      case "Loyal Club":
        return "bg-indigo-500/20 text-indigo-300 border-indigo-500/40";
      case "Financial Club":
        return "bg-rose-500/20 text-rose-300 border-rose-500/40";
      default:
        return "paper-bg text-[var(--text-secondary)] border-[var(--border-color)]";
    }
  };

  const getRelationshipBadge = (level?: string) => {
    switch (level) {
      case "Partner":
        return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40";
      case "Preferred":
        return "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/40";
      case "Trusted":
        return "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40";
      case "Known":
        return "paper-bg text-[var(--text-secondary)] border-[var(--border-color)]";
      case "Unfriendly":
        return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40";
      default:
        return "paper-bg text-[var(--text-muted)] border-[var(--border-color)]";
    }
  };

  return (
    <div id="agent-transfer-market-hub" className="space-y-6">
      {/* Toast Banner */}
      {feedback && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-500 text-slate-950 font-bold px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-300 animate-bounce">
          <CheckCircle2 className="w-5 h-5" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Main Header & Transfer Window Status Banner */}
      <div className="paper-darker rounded-2xl p-6 border border-[var(--border-color)] shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 flex items-center justify-center text-slate-950 font-black shadow-xl shadow-amber-500/20">
              <ArrowRightLeft className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase text-amber-400 tracking-widest font-mono">
                  FIFA Certified Market Engine
                </span>
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                  LIVE
                </span>
              </div>
              <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
                Global Transfer Market & Club Negotiation Hub
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-1 max-w-2xl">
                Influence player movements, negotiate blockbuster deals, leverage club transfer personalities, and build an agency transfer legacy.
              </p>
            </div>
          </div>

          {/* Transfer Window Control Box */}
          <div className="paper-bg border border-[var(--border-color)] p-4 rounded-2xl flex flex-col sm:flex-row items-center gap-4 shadow-lg">
            <div className="text-center sm:text-left">
              <span className="text-[10px] font-bold uppercase text-[var(--text-muted)] block tracking-wider">
                Transfer Window Status
              </span>
              <span className="text-sm font-black text-amber-500 flex items-center gap-1.5 mt-0.5">
                <Flame className={`w-4 h-4 text-orange-400 ${windowStatus === "DEADLINE_DAY" ? "animate-pulse" : ""}`} />
                {windowStatus === "DEADLINE_DAY"
                  ? "🔥 DEADLINE DAY DRAMA"
                  : windowStatus === "OPEN_SUMMER"
                  ? "☀️ Summer Window Open"
                  : windowStatus === "OPEN_WINTER"
                  ? "❄️ Winter Window Open"
                  : "🔒 Window Closed"}
              </span>
            </div>

            {windowStatus === "DEADLINE_DAY" ? (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                <div className="bg-rose-500/15 border border-rose-500/40 px-3 py-1.5 rounded-xl font-mono text-rose-600 dark:text-rose-400 text-xs font-black">
                  ⏳ {deadlineHours} Hours Left
                </div>
                {onOpenDeadlineDayFrenzy && (
                  <button
                    onClick={onOpenDeadlineDayFrenzy}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 text-slate-950 font-black text-xs hover:scale-105 transition-all flex items-center gap-1.5 shadow-lg shadow-rose-500/30 animate-pulse"
                  >
                    <Flame className="w-4 h-4 fill-slate-950" /> Enter Live Deadline Day
                  </button>
                )}
                <button
                  onClick={onAdvanceDeadlineDayHour}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 font-black text-xs hover:brightness-110 transition-all flex items-center gap-1.5 shadow-lg shadow-rose-500/20"
                >
                  <Zap className="w-4 h-4 fill-slate-950" /> Advance Hour
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div className="px-3 py-1.5 rounded-xl paper-darker border border-[var(--border-color)] text-xs text-[var(--text-secondary)] font-bold">
                  {activeOffers.length} Pending Bids Active
                </div>
                {onOpenDeadlineDayFrenzy && (
                  <button
                    onClick={onOpenDeadlineDayFrenzy}
                    className="min-h-[44px] px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-600 dark:text-rose-300 font-black text-xs transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    <Flame className="w-3.5 h-3.5 text-rose-500" /> Deadline Day Simulation
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Navigation Tabs */}
        <div className="mt-5 pt-5 border-t border-[var(--border-color)]">
          <HorizontalTabStrip
            items={[
              { id: "WINDOW_HUB", label: "Window Hub", icon: Clock },
              { id: "OFFERS", label: "Active Offers", count: activeOffers.length, icon: FileText, badgeTone: activeOffers.length > 0 ? "accent" : "default" },
              { id: "CLUBS", label: "Club Needs", count: clubProfiles.length, icon: Building2 },
              { id: "RUMORS", label: "Rumor Mill", count: rumors.length, icon: Globe2 },
              { id: "MEDIA_LEAKS", label: "Press Leaks & Dominoes", count: saveState.pressContacts?.length || 5, icon: Flame },
              { id: "LOANS_FREE", label: "Loans & Free Agents", count: freeAgents.length, icon: UserPlus },
              { id: "HISTORY", label: "Deal History", count: transferHistory.length, icon: Award },
            ]}
            activeId={activeTab}
            onChange={(id) => setActiveTab(id as any)}
            ariaLabel="Transfer market sections"
          />
        </div>
      </div>

      {activeTab === "WINDOW_HUB" && (
        <AgentTransferWindowDashboard
          saveState={saveState}
          onViewNegotiation={(negId) => {
            const hasOffers = (saveState.transferOffers || []).length > 0;
            if (hasOffers) {
              setActiveTab("OFFERS");
            } else {
              setActiveTab("CLUBS");
            }
          }}
        />
      )}

      {/* TAB: MEDIA LEAKS, PRESS CONTACTS & TRANSFER DOMINOES */}
      {activeTab === "MEDIA_LEAKS" && (
        <AgentMediaLeaksAndDominoesView
          saveState={saveState}
          onExecuteMediaLeak={onExecuteMediaLeak || (() => {})}
          onAcceptSwapDeal={onAcceptSwapDeal || (() => {})}
          onPitchDominoStage={onPitchDominoStage}
        />
      )}

      {/* TAB 1: ACTIVE OFFERS & SIDE-BY-SIDE CAREER CHOICE COMPARISON */}
      {activeTab === "OFFERS" && (
        <div className="space-y-6">
          {activeOffers.length === 0 ? (
            <div className="paper-darker rounded-2xl p-10 text-center border border-[var(--border-color)] space-y-4">
              <div className="w-16 h-16 rounded-full paper-bg border border-[var(--border-color)] flex items-center justify-center mx-auto text-[var(--text-muted)]">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">No Active Bids or Offers</h3>
              <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                Pitch your represented clients to clubs seeking players, build club relationships, or trigger transfer rumors to prompt formal bids!
              </p>
            </div>
          ) : (
            <AgentOfferComparisonView
              offers={activeOffers}
              onAccept={(offer) => {
                onAcceptOffer(offer);
                showToast(`Transfer agreement accepted with ${offer.toClub?.name || "the new club"}!`);
              }}
              onReject={(offerId) => {
                onRejectOffer(offerId);
                showToast(`Rejected transfer offer.`);
              }}
            />
          )}
        </div>
      )}

      {/* TAB 2: CLUB RECRUITMENT NEEDS & CLUB PERSONALITIES */}
      {activeTab === "CLUBS" && (
        <div className="space-y-6">
          {/* Controls & Client Selector for Pitching */}
          <div className="paper-darker rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <span className="text-xs font-bold text-[var(--text-muted)] whitespace-nowrap">
                Pitch Client:
              </span>
              <select
                value={selectedClientForPitch?.id || ""}
                onChange={(e) => {
                  const c = saveState.clients?.find((cl) => cl.id === e.target.value);
                  if (c) setSelectedClientForPitch(c);
                }}
                className="flex-1 md:flex-none min-h-[44px] bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-3 py-2 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-amber-400"
              >
                {saveState.clients?.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} ({client.position}, {client.ovr} OVR, €{(client.marketValue).toFixed(1)}M)
                  </option>
                ))}
              </select>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={clubSearch}
                  onChange={(e) => setClubSearch(e.target.value)}
                  placeholder="Search club or league..."
                  className="w-full min-h-[44px] pl-9 pr-4 py-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-400"
                />
              </div>

              <select
                value={personalityFilter}
                onChange={(e) => setPersonalityFilter(e.target.value)}
                className="min-h-[44px] bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-3 py-2 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-amber-400"
              >
                <option value="ALL">All Club Personalities</option>
                <option value="Elite Buyer">Elite Buyer</option>
                <option value="Wonderkid Club">Wonderkid Club</option>
                <option value="Smart Market Club">Smart Market Club</option>
                <option value="Loyal Club">Loyal Club</option>
                <option value="Financial Club">Financial Club</option>
              </select>
            </div>
          </div>

          {/* Club Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClubs.map((club) => {
              const relLevel =
                club.relationshipLevel || getAgentClubRelationshipLevel(club.relationship || 0);

              return (
                <div
                  key={club.id}
                  className="paper-darker rounded-2xl p-5 border border-[var(--border-color)] hover:border-amber-400/50 transition-all space-y-4 shadow-xl flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <ClubLogo clubName={club.clubName} className="w-10 h-10 shrink-0" />
                        <div className="min-w-0">
                          <h4 className="text-base font-black text-[var(--text-primary)] truncate">
                            {club.clubName}
                          </h4>
                          <span className="text-xs text-[var(--text-muted)] block truncate">{club.league}</span>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${getPersonalityBadgeColor(
                          club.negotiationPersonality
                        )}`}
                      >
                        {club.negotiationPersonality || "Standard Club"}
                      </span>
                    </div>

                    <div className="bg-[var(--bg-primary)] p-3 rounded-xl border border-[var(--border-color)] space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[var(--text-muted)]">Transfer Budget:</span>
                        <span className="text-emerald-500 font-bold font-mono">
                          €{club.transferBudget ? `${club.transferBudget}M` : "Flexible"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[var(--text-muted)]">Max Wage Cap:</span>
                        <span className="text-emerald-500 font-bold font-mono">
                          €{club.wageBudget ? `${club.wageBudget}k/wk` : "Standard"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[var(--text-muted)]">Squad Needs:</span>
                        <div className="flex items-center gap-1 flex-wrap justify-end">
                          {club.squadNeeds?.map((pos, i) => (
                            <span
                              key={i}
                              className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 font-mono text-[10px] font-bold"
                            >
                              {pos}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-1 border-t border-[var(--border-color)]">
                        <span className="text-[var(--text-muted)] block text-[10px]">Manager Philosophy:</span>
                        <p className="text-[11px] text-[var(--text-primary)] font-medium italic">
                          "{club.managerPreferences || club.preferredProfile}"
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-[var(--text-muted)] font-medium">Agency Relationship:</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${getRelationshipBadge(
                          relLevel
                        )}`}
                      >
                        {relLevel} ({club.relationship || 0})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-color)]">
                    {selectedClientForPitch && (
                      <button
                        onClick={() => {
                          onPitchClientToClub(selectedClientForPitch, club);
                          showToast(`Pitched ${selectedClientForPitch.name} to ${club.clubName}!`);
                        }}
                        className="flex-1 min-h-[44px] py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs hover:bg-amber-300 transition-all flex items-center justify-center gap-1 shadow-lg shadow-amber-400/20"
                      >
                        <Send className="w-3.5 h-3.5" /> Pitch Client
                      </button>
                    )}

                    <button
                      onClick={() => {
                        onHostExecutiveMeeting(club);
                        showToast(`Hosted Sporting Director dinner with ${club.clubName}! Relationship +15`);
                      }}
                      className="min-h-[44px] py-2 px-3 rounded-xl paper-bg text-[var(--text-primary)] border border-[var(--border-color)] font-bold text-xs hover:bg-[var(--bg-tertiary)] transition-all flex items-center gap-1"
                      title="Host Executive Meeting to improve relationship"
                    >
                      <Building2 className="w-3.5 h-3.5 text-sky-500" /> Dinner
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: MEDIA RUMOR MILL */}
      {activeTab === "RUMORS" && (
        <div className="space-y-6">
          <div className="paper-darker rounded-2xl p-5 sm:p-6 border border-[var(--border-color)] shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-[var(--text-primary)] flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-amber-500" /> World Football Transfer Rumor Mill
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Fuel rumors in the press to drive up client valuations and force club bidding wars!
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {rumors.map((rumor) => (
                <div
                  key={rumor.id}
                  className="bg-[var(--bg-primary)] p-4 rounded-xl border border-[var(--border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-amber-500/40 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center text-amber-500 font-black shrink-0">
                      <Flame className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-[var(--text-primary)]">{rumor.playerName}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded paper-darker text-[var(--text-muted)] font-mono border border-[var(--border-color)]">
                          {rumor.mediaSource}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                            rumor.reliability === "Tier 1 Verified"
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40"
                          }`}
                        >
                          {rumor.reliability}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        Linked with move from <strong className="text-[var(--text-primary)]">{rumor.fromClub}</strong> to{" "}
                        <strong className="text-amber-600 dark:text-amber-300">{rumor.toClub}</strong> (Stage:{" "}
                        <span className="text-sky-600 dark:text-sky-400 font-bold">{rumor.rumorStage}</span>)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                    <span className="text-emerald-500 font-bold font-mono text-sm">
                      €{(rumor.estimatedFee / 1000000).toFixed(1)}M Est.
                    </span>

                    <button
                      onClick={() => {
                        onFuelRumor(rumor.id);
                        showToast(`Fueled PR story for ${rumor.playerName}! Market buzz increased.`);
                      }}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs hover:brightness-110 transition-all flex items-center gap-1 shadow-md shadow-amber-500/20"
                    >
                      <Zap className="w-3.5 h-3.5 fill-slate-950" /> Fuel PR Buzz
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LOAN MARKET & FREE AGENCY HUB */}
      {activeTab === "LOANS_FREE" && (
        <div className="space-y-6">
          <div className="paper-darker rounded-2xl p-4 border border-[var(--border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-black text-[var(--text-primary)]">Target Destination Club</h4>
              <p className="text-xs text-[var(--text-muted)]">
                Select which club to approach for free agent comeback signings or youth loan placements.
              </p>
            </div>
            <select
              value={clubSearch}
              onChange={(e) => setClubSearch(e.target.value)}
              className="min-h-[44px] bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-emerald-400 w-full sm:w-auto"
            >
              {clubProfiles.map((cl) => (
                <option key={cl.id} value={cl.id}>
                  {cl.clubName} ({cl.league} • Needs: {cl.squadNeeds?.join(", ") || "Depth"})
                </option>
              ))}
            </select>
          </div>

          <div className="paper-darker rounded-2xl p-5 sm:p-6 border border-[var(--border-color)] shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-[var(--text-primary)] flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-emerald-500" /> Unsigned Free Agents Hub
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Sign unassigned veterans & free agents to your agency and place them directly at a club for an immediate signing bonus commission!
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-500">
                {freeAgents.length} Free Agents Available
              </span>
            </div>

            {freeAgents.length === 0 ? (
              <div className="p-8 text-center text-[var(--text-muted)] text-xs bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">
                All available free agents for this window have been placed at clubs. New free agents enter the pool next season.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {freeAgents.map((fa) => {
                  const targetClub =
                    clubProfiles.find((c) => c.id === clubSearch) ||
                    clubProfiles.find((c) => c.squadNeeds?.includes(fa.position)) ||
                    clubProfiles[0];

                  return (
                    <div
                      key={fa.id}
                      className="bg-[var(--bg-primary)] p-5 rounded-2xl border border-[var(--border-color)] space-y-4 hover:border-emerald-500/40 transition-all"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h4 className="text-base font-bold text-[var(--text-primary)]">{fa.playerName.replace(" #Free", "")}</h4>
                          <p className="text-xs text-[var(--text-muted)]">
                            {fa.position} • Age {fa.age} • Last Club: {fa.lastClub}
                          </p>
                        </div>

                        <span className="px-2.5 py-1 rounded-full paper-darker text-emerald-500 font-mono text-xs font-bold border border-[var(--border-color)] shrink-0">
                          {fa.ovr} OVR
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 paper-darker p-3 rounded-xl border border-[var(--border-color)] text-xs text-center font-mono">
                        <div>
                          <span className="text-[var(--text-muted)] text-[10px] block">Fitness</span>
                          <span className="text-emerald-500 font-bold">{fa.fitnessLevel}%</span>
                        </div>

                        <div>
                          <span className="text-[var(--text-muted)] text-[10px] block">Unassigned</span>
                          <span className="text-amber-500 font-bold">{fa.daysWithoutClub} Days</span>
                        </div>

                        <div>
                          <span className="text-[var(--text-muted)] text-[10px] block">Wage</span>
                          <span className="text-sky-500 font-bold">€{fa.demandedWage}k/wk</span>
                        </div>
                      </div>

                      {targetClub && (
                        <button
                          onClick={() => {
                            onArrangeFreeAgentTrial(fa, targetClub);
                            showToast(
                              `Signed ${fa.playerName.replace(" #Free", "")} & completed free transfer to ${targetClub.clubName}!`
                            );
                          }}
                          className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20"
                        >
                          <UserPlus className="w-4 h-4 shrink-0" />
                          <span>Sign & Place at {targetClub.clubName} (+€{Math.round(fa.demandedWage * 3)}k)</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="paper-darker rounded-2xl p-5 sm:p-6 border border-[var(--border-color)] shadow-xl space-y-4">
            <div>
              <h3 className="text-lg font-black text-[var(--text-primary)] flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-sky-500" /> Developmental Loan Placement (U23 Clients)
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Send your young represented prospects out on a 1-season loan to guarantee starter minutes and accelerate OVR growth.
              </p>
            </div>

            {saveState.clients.filter((c) => c.status === "ACTIVE" && c.age <= 23).length === 0 ? (
              <div className="p-6 text-center text-[var(--text-muted)] text-xs bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">
                You currently have no active clients aged 23 or under for developmental loans.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {saveState.clients
                  .filter((c) => c.status === "ACTIVE" && c.age <= 23)
                  .map((youngClient) => {
                    const currentClubName = youngClient.club?.name || "";
                    const loanTarget =
                      clubProfiles.find((c) => c.id === clubSearch && c.clubName !== currentClubName) ||
                      clubProfiles.find((c) => c.clubName !== currentClubName && c.tier >= 2) ||
                      clubProfiles.find((c) => c.clubName !== currentClubName);

                    return (
                      <div
                        key={youngClient.id}
                        className="bg-[var(--bg-primary)] p-4 rounded-2xl border border-[var(--border-color)] flex flex-col justify-between gap-3 hover:border-sky-500/40 transition-all"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-black text-[var(--text-primary)]">{youngClient.name}</h4>
                            <p className="text-xs text-[var(--text-muted)]">
                              {youngClient.position} • Age {youngClient.age} • {youngClient.club?.name || "Free Agent"}
                            </p>
                          </div>
                          <div className="text-right font-mono shrink-0">
                            <span className="text-xs font-black text-amber-500 block">{youngClient.ovr} OVR</span>
                            <span className="text-[10px] font-bold text-emerald-500 block">POT {youngClient.potential}</span>
                          </div>
                        </div>

                        {loanTarget && (
                          <button
                            onClick={() => {
                              onPitchClientToClub(youngClient, loanTarget);
                            }}
                            className="w-full min-h-[44px] py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500 text-sky-700 dark:text-sky-300 hover:text-slate-950 font-black text-xs border border-sky-500/30 transition-all flex items-center justify-center gap-1.5"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5" /> Negotiate Move / Loan with {loanTarget.clubName}
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: HISTORICAL TRANSFER DATABASE & LEGACY LEDGER */}
      {activeTab === "HISTORY" && (
        <div className="space-y-6">
          <div className="paper-darker rounded-2xl p-5 sm:p-6 border border-[var(--border-color)] shadow-xl space-y-4">
            <div>
              <h3 className="text-lg font-black text-[var(--text-primary)] flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" /> Agency Historical Transfer Database
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Every deal negotiated in your agency career, recorded permanently in football history.
              </p>
            </div>

            {transferHistory.length === 0 ? (
              <div className="p-8 text-center text-[var(--text-muted)] text-xs font-medium bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">
                No completed transfers in agency records yet. Finalize your first deal!
              </div>
            ) : (
              <div className="space-y-3">
                {transferHistory.map((log) => (
                  <div
                    key={log.id}
                    className="bg-[var(--bg-primary)] p-4 rounded-xl border border-[var(--border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center text-amber-500 font-black text-sm font-mono shrink-0">
                        {log.year}
                      </div>

                      <div>
                        <h4 className="text-sm font-black text-[var(--text-primary)]">{log.playerName}</h4>
                        <p className="text-xs text-[var(--text-muted)]">
                          {log.fromClub} &rarr; <strong className="text-amber-600 dark:text-amber-300">{log.toClub}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 text-right w-full sm:w-auto">
                      <div>
                        <span className="text-emerald-500 font-bold font-mono text-sm block">
                          €{(log.fee / 1000000).toFixed(1)}M Fee
                        </span>
                        <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-mono font-bold block">
                          €{(log.agentCommission / 1000).toFixed(0)}k Agency Cut
                        </span>
                      </div>

                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
                          log.transferRating === "Masterstroke"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40"
                            : "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40"
                        }`}
                      >
                        {log.transferRating}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
