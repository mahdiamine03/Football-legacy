import { makeUniqueId } from "../../utils/uniqueId";
import React, { useState } from "react";
import {
  AgentCareerSave,
  AgentClient,
  AgentClubProfile,
  JournalistPressContact,
  MediaLeakEvent,
  MultiClubSwapDeal,
  TransferDominoChain,
} from "../../types/agentCareer";
import {
  Flame,
  Globe2,
  TrendingUp,
  Award,
  Zap,
  Radio,
  Send,
  CheckCircle2,
  AlertCircle,
  ArrowRightLeft,
  DollarSign,
  Building2,
  FileText,
  UserPlus,
  Search,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import ClubLogo from "../ClubLogo";
import { HorizontalTabStrip } from "./HorizontalTabStrip";

interface Props {
  saveState: AgentCareerSave;
  onExecuteMediaLeak: (leak: MediaLeakEvent) => void;
  onAcceptSwapDeal: (deal: MultiClubSwapDeal) => void;
  onPitchDominoStage?: (chainId: string, stageNumber: number, clientId: string) => void;
}

export const AgentMediaLeaksAndDominoesView: React.FC<Props> = ({
  saveState,
  onExecuteMediaLeak,
  onAcceptSwapDeal,
  onPitchDominoStage,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"PRESS_LEAKS" | "PRESS_CONFERENCE" | "DOMINO_CHAINS" | "SWAP_DEALS">("PRESS_LEAKS");
  const [pressStance, setPressStance] = useState<"SHIELD_CLIENT" | "BOARD_FEUD" | "CALL_OUT_RIVAL" | "PR_BLITZ">("SHIELD_CLIENT");

  // Leak Studio State
  const clients = saveState.clients || [];
  const pressContacts = saveState.pressContacts || [];
  const dominoChains = saveState.transferDominoes || [];
  const swapDeals = saveState.swapDeals || [];
  const activeLeaks = saveState.mediaLeaks || [];

  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id || "");
  const [selectedJournalistId, setSelectedJournalistId] = useState<string>(pressContacts[0]?.id || "");
  const [leakType, setLeakType] = useState<"LEAK_RUMOR" | "BOARD_PRESSURE" | "ENGINEER_BIDDING_WAR" | "DISSATISFACTION_STORM">("LEAK_RUMOR");
  const [targetClubName, setTargetClubName] = useState<string>("Real Madrid");
  const [dominoClientMap, setDominoClientMap] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedClient = clients.find((c) => c.id === selectedClientId) || clients[0];
  const selectedJournalist = pressContacts.find((p) => p.id === selectedJournalistId) || pressContacts[0];

  const calculateInflation = () => {
    switch (leakType) {
      case "ENGINEER_BIDDING_WAR":
        return 35;
      case "LEAK_RUMOR":
        return 18;
      case "BOARD_PRESSURE":
        return 12;
      case "DISSATISFACTION_STORM":
        return 5;
      default:
        return 10;
    }
  };

  const getHeadlinePreview = () => {
    if (!selectedClient) return "Exclusive transfer report";
    switch (leakType) {
      case "ENGINEER_BIDDING_WAR":
        return `🚨 EXCLUSIVE: ${targetClubName} & Premier League giants lock horns in blockbuster bidding war for ${selectedClient.name}!`;
      case "LEAK_RUMOR":
        return `💣 TRANSFER WIRE: ${targetClubName} preparing mega €${Math.round(selectedClient.marketValue * 1.35)}M opening bid for ${selectedClient.name}.`;
      case "BOARD_PRESSURE":
        return `⚠️ DEADLOCK: ${selectedClient.name}'s camp frustrated by ${selectedClient.club?.name || "club"} board unwillingness to negotiate terms.`;
      case "DISSATISFACTION_STORM":
        return `🔥 BREAKING: ${selectedClient.name} seeks urgent resolution as European giants circle amidst squad tension.`;
      default:
        return `Transfer buzz surrounding ${selectedClient.name}.`;
    }
  };

  const handlePublishLeak = () => {
    if (!selectedClient || !selectedJournalist) return;

    if (saveState.agent.funds < selectedJournalist.leakCost) {
      setFeedback(`Insufficient funds! You need €${selectedJournalist.leakCost.toLocaleString()} to retain ${selectedJournalist.name}.`);
      return;
    }

    const newLeak: MediaLeakEvent = {
      id: makeUniqueId("leak"),
      type: leakType,
      clientId: selectedClient.id,
      clientName: selectedClient.name,
      targetClubName,
      journalistName: selectedJournalist.name,
      outlet: selectedJournalist.outlet,
      headline: getHeadlinePreview(),
      date: saveState.dateString || "Today",
      impactSummary: `Increased ${selectedClient.name}'s market buzz and transfer fee valuation by +${calculateInflation()}%.`,
      feeInflationPercent: calculateInflation(),
      boardPressureEffect: leakType === "BOARD_PRESSURE" ? "High Board Capitulation" : "Moderate Leverage",
      outcomeStatus: "SUCCESS",
    };

    onExecuteMediaLeak(newLeak);
    setFeedback(`Media leak published worldwide by ${selectedJournalist.name}! Buzz is surging.`);
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div id="agent-media-leaks-view" className="space-y-6">
      {/* Toast Feedback */}
      {feedback && (
        <div className="fixed top-6 right-6 z-50 bg-amber-500 text-slate-950 font-bold px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-amber-300 animate-bounce">
          <Radio className="w-5 h-5 animate-pulse" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="p-4 sm:p-6 rounded-3xl paper-darker border border-[var(--border-color)] shadow-xl relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-48 h-48 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-slate-950 text-2xl font-black shadow-xl shadow-rose-500/20 shrink-0">
              <Radio className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] sm:text-xs font-black uppercase text-rose-600 dark:text-rose-400 tracking-wider font-mono">
                  Transfer Window Dominoes & Media Engine
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[10px] font-bold border border-rose-500/30 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-orange-500" /> Press Leaks & Bidding Wars
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] tracking-tight mt-0.5">
                Press Contacts & Transfer Domino Chains
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-1 max-w-2xl">
                Use verified press contacts (Fabrizio Rossi, David Holborn) to leak transfer rumors, hold live press conferences, ignite board feuds, and execute player-plus-cash swap deals.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-[var(--bg-primary)] border border-[var(--border-color)] p-3.5 sm:p-4 rounded-2xl w-full lg:w-auto">
            <div>
              <span className="text-[10px] font-bold uppercase text-[var(--text-muted)] block tracking-wider">
                Agency Treasury Funds
              </span>
              <span className="text-lg font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                €{saveState.agent.funds.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Sub-Tab Navigation */}
        <div className="mt-5 pt-5 border-t border-[var(--border-color)]">
          <HorizontalTabStrip
            items={[
              { id: "PRESS_LEAKS", label: "Media Leaks Studio", icon: Radio, count: pressContacts.length },
              { id: "PRESS_CONFERENCE", label: "Press Conference & Feuds", icon: Flame, count: 4 },
              { id: "DOMINO_CHAINS", label: "Domino Cascades", icon: Zap, count: dominoChains.length },
              { id: "SWAP_DEALS", label: "Multi-Club Swaps", icon: ArrowRightLeft, count: swapDeals.length },
            ]}
            activeId={activeSubTab}
            onChange={(id) => setActiveSubTab(id as any)}
            ariaLabel="Media and domino studio sections"
          />
        </div>
      </div>

      {/* SUB-TAB 1: MEDIA LEAKS & BIDDING WARS STUDIO */}
      {activeSubTab === "PRESS_LEAKS" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Col: Press Contacts Directory */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-rose-400" /> Press Contacts & Journalists
              </h3>

              <div className="space-y-3">
                {pressContacts.map((press) => {
                  const isSelected = selectedJournalistId === press.id;
                  return (
                    <div
                      key={press.id}
                      onClick={() => setSelectedJournalistId(press.id)}
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                        isSelected
                          ? "paper-bg border-rose-500 ring-2 ring-rose-500/20 shadow-lg"
                          : "paper-darker border-[var(--border-color)] hover:border-amber-500/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base font-black text-[var(--text-primary)] truncate">{press.name}</span>
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 shrink-0">
                            {press.tierLabel}
                          </span>
                        </div>
                        <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                          €{press.leakCost.toLocaleString()}
                        </span>
                      </div>

                      <span className="text-xs text-[var(--text-muted)] font-medium block">
                        📰 {press.outlet}
                      </span>

                      <p className="text-[11px] text-[var(--text-secondary)] mt-2 leading-relaxed italic">
                        "{press.description}"
                      </p>

                      <div className="mt-3 flex items-center justify-between text-[10px] font-mono border-t border-[var(--border-color)] pt-2">
                        <span className="text-indigo-600 dark:text-indigo-300">Reliability: {press.reliability}%</span>
                        <span className="text-amber-600 dark:text-amber-400 font-bold">Specialty: {press.specialty}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Middle & Right Col: Interactive Leak Studio */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500 dark:text-amber-400" /> Strategic Media Leak Studio
              </h3>

              <div className="p-4 sm:p-6 rounded-3xl paper-darker border border-[var(--border-color)] space-y-5">
                {/* 1. Pick Client */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--text-primary)] block">
                    1. Select Agency Client to Generate Market Buzz
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {clients.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedClientId(c.id)}
                        className={`p-3 min-h-[44px] rounded-xl border text-left transition-all ${
                          selectedClientId === c.id
                            ? "bg-rose-500 text-white font-black border-rose-400 shadow-md"
                            : "paper-bg text-[var(--text-muted)] hover:text-[var(--text-primary)] border-[var(--border-color)]"
                        }`}
                      >
                        <div className="text-xs font-bold truncate">{c.name}</div>
                        <div className="text-[10px] opacity-80 font-mono">
                          €{c.marketValue}M • {c.position}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Choose Strategy */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--text-primary)] block">
                    2. Select Media Leak Objective
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: "ENGINEER_BIDDING_WAR",
                        title: "⚔️ Engineer Multi-Club Bidding War",
                        desc: "Leak competing offers from European heavyweights to inflate bids by +35% and trigger formal offers.",
                      },
                      {
                        id: "LEAK_RUMOR",
                        title: "🔥 Plant High-Profile Transfer Rumor",
                        desc: "Link client with continental giants to test market waters and stimulate urgent inquiries.",
                      },
                      {
                        id: "BOARD_PRESSURE",
                        title: "⚡ Put Extreme Pressure on Selling Board",
                        desc: "Publicly leak contract deadlock to force current club to lower asking price or capitulate to wage demands.",
                      },
                      {
                        id: "DISSATISFACTION_STORM",
                        title: "🌪️ Dissatisfaction Storm & Loan Push",
                        desc: "Brief press that player feels tactically mismanaged to break deadlocks and force immediate loan deals.",
                      },
                    ].map((strat) => (
                      <button
                        key={strat.id}
                        onClick={() => setLeakType(strat.id as any)}
                        className={`p-3.5 rounded-2xl text-left border-2 transition-all ${
                          leakType === strat.id
                            ? "paper-bg border-amber-500 ring-2 ring-amber-500/20 shadow-md"
                            : "paper-darker border-[var(--border-color)] hover:border-amber-500/40"
                        }`}
                      >
                        <div className="text-xs font-bold text-[var(--text-primary)] mb-1">{strat.title}</div>
                        <div className="text-[11px] text-[var(--text-muted)] leading-relaxed">{strat.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Target Linking Club */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--text-primary)] block">
                    3. Target Suitor Club to Link
                  </label>
                  <select
                    value={targetClubName}
                    onChange={(e) => setTargetClubName(e.target.value)}
                    className="w-full min-h-[44px] p-3 rounded-xl paper-bg text-xs font-bold text-[var(--text-primary)] border border-[var(--border-color)]"
                  >
                    <option value="Real Madrid">Real Madrid (La Liga Superclub)</option>
                    <option value="Manchester City">Manchester City (Premier League Powerhouse)</option>
                    <option value="Paris Saint-Germain">Paris Saint-Germain (Ligue 1 Giants)</option>
                    <option value="Bayern Munich">Bayern Munich (Bundesliga Heavyweights)</option>
                    <option value="Arsenal">Arsenal (Premier League Contenders)</option>
                    <option value="Barcelona">FC Barcelona (Catalan Powerhouse)</option>
                    <option value="Chelsea">Chelsea (Aggressive Market Spender)</option>
                  </select>
                </div>

                {/* 4. Live Headline & Impact Wire Preview */}
                <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase text-[var(--text-muted)]">
                    <span>Live Global Wire Preview ({selectedJournalist?.name})</span>
                    <span className="text-amber-600 dark:text-amber-400 font-bold">Estimated Fee Surge: +{calculateInflation()}%</span>
                  </div>
                  <p className="text-sm font-black text-amber-700 dark:text-amber-300 italic">
                    "{getHeadlinePreview()}"
                  </p>
                </div>

                {/* Action Publish Button */}
                <div className="pt-3 border-t border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs font-mono">
                    <span className="text-[var(--text-muted)] block">Journalist Fee:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      €{(selectedJournalist?.leakCost ?? 0).toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={handlePublishLeak}
                    className="min-h-[44px] px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 text-slate-950 font-black text-xs hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-xl shadow-rose-500/20"
                  >
                    <Send className="w-4 h-4" /> Broadcast Leak to World Press Wire
                  </button>
                </div>
              </div>

              {/* Active Leaks History */}
              {activeLeaks.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                    Recent Media Leaks Broadcasted
                  </h4>
                  <div className="space-y-2">
                    {activeLeaks.map((l) => (
                      <div key={l.id} className="p-3 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-between gap-3 text-xs">
                        <div>
                          <span className="font-bold text-amber-700 dark:text-amber-300 block">{l.headline}</span>
                          <span className="text-[10px] text-[var(--text-muted)]">
                            Via {l.journalistName} ({l.outlet}) • {l.impactSummary}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[10px] font-bold shrink-0">
                          +{l.feeInflationPercent}% Value
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: TRANSFER DOMINO CASCADES */}
      {activeSubTab === "DOMINO_CHAINS" && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-2">
            <h3 className="text-base font-black text-[var(--text-primary)] flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500 dark:text-amber-400" /> Transfer Window Domino Reaction Chains
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Mega transfers create billion-euro ripple effects across European football. Pitch your clients directly into active domino vacancies to trigger immediate club bids and unlock the next stage!
            </p>
          </div>

          <div className="space-y-5">
            {dominoChains.map((chain) => (
              <div
                key={chain.id}
                className="p-4 sm:p-6 rounded-3xl paper-darker border-2 border-amber-500/40 space-y-5 relative overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono font-black uppercase bg-amber-500 text-slate-950 px-2 py-0.5 rounded">
                        Active Domino Chain
                      </span>
                      <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                        Potential Agency Commission: €{chain.potentialAgencyCommission.toLocaleString()}k
                      </span>
                    </div>
                    <h4 className="text-lg font-black text-[var(--text-primary)]">{chain.title}</h4>
                  </div>

                  {/* Catalyst Block */}
                  <div className="p-3 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs">
                    <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block">
                      Catalyst Transfer Trigger:
                    </span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      {chain.catalystTransfer.playerName} ({chain.catalystTransfer.fromClub} ➔ {chain.catalystTransfer.toClub})
                    </span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-black block">
                      €{chain.catalystTransfer.fee}M Fee
                    </span>
                  </div>
                </div>

                {/* Stages Flow */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {chain.dominoStages.map((stage) => {
                    const stageKey = `${chain.id}_${stage.stage}`;
                    const chosenClientId = dominoClientMap[stageKey] || clients[0]?.id || "";
                    const isCompleted = stage.status === "RESOLVED";

                    return (
                      <div
                        key={stage.stage}
                        className={`p-4 rounded-2xl border-2 flex flex-col justify-between space-y-3 ${
                          isCompleted
                            ? "paper-bg border-emerald-500/60"
                            : stage.status === "TRIGGERED"
                            ? "paper-bg border-amber-500 ring-2 ring-amber-500/20"
                            : "paper-darker border-[var(--border-color)] opacity-90"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase text-amber-400 font-mono">
                              Stage {stage.stage} • {stage.status}
                            </span>
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                              €{stage.budgetAvailable}M Budget
                            </span>
                          </div>

                          <h5 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                            <Building2 className="w-4 h-4 text-indigo-400" /> {stage.club}
                          </h5>

                          <span className="text-xs text-amber-300 font-semibold block">
                            Seeking: {stage.roleNeeded}
                          </span>

                          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                            {stage.opportunityDescription}
                          </p>

                          {stage.recommendedClient && (
                            <div className="pt-2 border-t border-[var(--border-color)] text-xs font-bold text-emerald-400">
                              🎯 Prime Agency Target: {stage.recommendedClient}
                            </div>
                          )}
                        </div>

                        {/* Interactive Domino Pitch Controls */}
                        {clients.length > 0 && (
                          <div className="pt-3 border-t border-[var(--border-color)] space-y-2">
                            {isCompleted ? (
                              <div className="px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4" /> Domino Bid Triggered
                              </div>
                            ) : (
                              <>
                                <select
                                  value={chosenClientId}
                                  onChange={(e) =>
                                    setDominoClientMap((prev) => ({
                                      ...prev,
                                      [stageKey]: e.target.value,
                                    }))
                                  }
                                  className="w-full p-2 rounded-lg paper-bg border border-[var(--border-color)] text-[11px] font-bold text-[var(--text-primary)]"
                                >
                                  {clients.map((cl) => (
                                    <option key={cl.id} value={cl.id}>
                                      {cl.name} ({cl.position} • {cl.ovr} OVR • €{cl.marketValue}M)
                                    </option>
                                  ))}
                                </select>
                                <button
                                  onClick={() => {
                                    if (onPitchDominoStage && chosenClientId) {
                                      onPitchDominoStage(chain.id, stage.stage, chosenClientId);
                                      const pitchedClient = clients.find((c) => c.id === chosenClientId);
                                      setFeedback(
                                        `Domino reaction triggered! ${stage.club} submitted a formal bid for ${pitchedClient?.name || "your client"}!`
                                      );
                                      setTimeout(() => setFeedback(null), 4000);
                                    }
                                  }}
                                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-all"
                                >
                                  <Zap className="w-3.5 h-3.5" />
                                  Pitch Client to {stage.club}
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: INTERACTIVE AGENT PRESS CONFERENCE & BOARD FEUDS */}
      {activeSubTab === "PRESS_CONFERENCE" && (
        <div className="space-y-6">
          <div className="p-4 sm:p-6 rounded-3xl paper-darker border border-amber-500/30 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 font-mono block">
                  Live Broadcast Podium • Super-Agent Media Theatre
                </span>
                <h3 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2 mt-0.5">
                  <Flame className="w-5 h-5 text-amber-500 dark:text-amber-400" /> Interactive Agent Press Conference & Board Feuds
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Call an official press briefing to shield a client from media criticism, wage public war on a stubborn club board, or ignite a Ballon d'Or / International PR campaign.
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-right shrink-0">
                <span className="text-[9px] uppercase font-bold text-amber-700 dark:text-amber-300 block">PR Production Cost</span>
                <span className="text-sm font-black font-mono tabular-nums text-amber-600 dark:text-amber-400">€12,000</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Select Client */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                  1. Featured Agency Client
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full min-h-[44px] px-4 py-3 rounded-xl paper-bg border border-[var(--border-color)] text-sm font-bold text-[var(--text-primary)] outline-none focus:border-amber-500"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.position} • {c.ovr} OVR — {c.club?.name || "Free Agent"})
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Stance */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                  2. Public Podium Stance
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: "SHIELD_CLIENT", label: "🛡️ Shield Client", desc: "+15 Trust & Happiness" },
                    { id: "BOARD_FEUD", label: "⚔️ Boardroom Feud", desc: "+22% Transfer Leverage" },
                    { id: "CALL_OUT_RIVAL", label: "🎙️ Call Out Rival", desc: "Blocks Rival Poaching" },
                    { id: "PR_BLITZ", label: "🏆 Ballon d'Or Blitz", desc: "+25% Valuation & Buzz" },
                  ].map((st) => (
                    <button
                      key={st.id}
                      onClick={() => setPressStance(st.id as any)}
                      className={`p-2.5 min-h-[44px] rounded-xl border text-left transition-all ${
                        pressStance === st.id
                          ? "bg-amber-500/20 border-amber-500 text-[var(--text-primary)]"
                          : "paper-bg border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <div className="text-xs font-black">{st.label}</div>
                      <div className="text-[10px] opacity-80 font-mono">{st.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Quote Preview & Broadcast Button */}
            {selectedClient && (
              <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase text-rose-600 dark:text-rose-400 tracking-wider font-mono">
                    Live Teleprompter Quote Preview
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)] italic">
                    {pressStance === "SHIELD_CLIENT" &&
                      `"Critics targeting ${selectedClient.name} have short memories. He has carried ${selectedClient.club?.name || "his club"} all season and has our agency's 100% backing."`}
                    {pressStance === "BOARD_FEUD" &&
                      `"The ${selectedClient.club?.name || "club"} board knows ${selectedClient.name}'s true market worth. Either they match his ambition at the negotiating table, or Europe's elite will."`}
                    {pressStance === "CALL_OUT_RIVAL" &&
                      `"Rival agencies whispering in ${selectedClient.name}'s ear are wasting their breath. Our partnership is ironclad."`}
                    {pressStance === "PR_BLITZ" &&
                      `"There isn't a more decisive player in his position right now than ${selectedClient.name}. His numbers merit international and Ballon d'Or recognition."`}
                  </p>
                </div>

                <button
                  onClick={() => {
                    if (saveState.agent.funds < 12000) {
                      setFeedback("Insufficient funds (€12,000 required to stage a global press conference).");
                      return;
                    }
                    const inflationMap = {
                      SHIELD_CLIENT: 8,
                      BOARD_FEUD: 22,
                      CALL_OUT_RIVAL: 10,
                      PR_BLITZ: 25,
                    };
                    const newPressEvent: MediaLeakEvent = {
                      id: makeUniqueId("press_conf"),
                      type: pressStance === "BOARD_FEUD" ? "BOARD_PRESSURE" : "ENGINEER_BIDDING_WAR",
                      clientId: selectedClient.id,
                      clientName: selectedClient.name,
                      targetClubName: selectedClient.club?.name || "Free Agent",
                      journalistName: saveState.agent.name,
                      outlet: "Global Press Briefing",
                      headline: `🎙️ SUPER-AGENT BRIEFING: ${saveState.agent.name} makes headlines defending ${selectedClient.name} (${pressStance.replace("_", " ")})`,
                      date: saveState.dateString || "Today",
                      impactSummary: `Press conference boosted ${selectedClient.name}'s market leverage by +${inflationMap[pressStance]}% and strengthened client loyalty.`,
                      feeInflationPercent: inflationMap[pressStance],
                      boardPressureEffect: pressStance === "BOARD_FEUD" ? "Extreme Boardroom Pressure" : "High Media Momentum",
                      outcomeStatus: "SUCCESS",
                    };
                    onExecuteMediaLeak(newPressEvent);
                    setFeedback(`Live Press Conference broadcast worldwide for ${selectedClient.name}!`);
                    setTimeout(() => setFeedback(null), 4000);
                  }}
                  className="px-5 py-3 min-h-[44px] rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all shrink-0 flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
                >
                  <Radio className="w-4 h-4" /> Broadcast Live Briefing
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: MULTI-CLUB SWAP DEALS */}
      {activeSubTab === "SWAP_DEALS" && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-2">
            <h3 className="text-base font-black text-[var(--text-primary)] flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-amber-500 dark:text-amber-400" /> Multi-Club Swap Deals & Player-Plus-Cash
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Overcome financial fair play constraints and broken transfer negotiations by orchestrating player-plus-cash swaps and triangular exchanges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {swapDeals.map((deal) => (
              <div
                key={deal.id}
                className="p-4 sm:p-6 rounded-3xl paper-darker border-2 border-indigo-500/40 space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/40">
                      Player-Plus-Cash Exchange
                    </span>
                    <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      Agency Fee: €{deal.agentCommission.toLocaleString()}k
                    </span>
                  </div>

                  <h4 className="text-lg font-black text-[var(--text-primary)]">{deal.title}</h4>

                  <div className="p-3.5 rounded-2xl bg-[var(--bg-primary)]/70 border border-[var(--border-color)] my-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold gap-2">
                      <span className="text-amber-700 dark:text-amber-300 truncate">Outgoing: {deal.offeredClientName}</span>
                      <span className="text-[var(--text-muted)] shrink-0">{deal.primaryClub}</span>
                    </div>
                    <div className="flex items-center justify-between font-bold gap-2">
                      <span className="text-emerald-600 dark:text-emerald-400 truncate">Incoming: {deal.incomingPlayerName}</span>
                      <span className="text-[var(--text-muted)] shrink-0">{deal.secondaryClub}</span>
                    </div>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed italic">
                    "{deal.narrative}"
                  </p>
                </div>

                <div className="pt-4 border-t border-[var(--border-color)] flex items-center justify-between gap-3">
                  <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                    Cash Adjustment: +€{deal.cashAdjustment}M
                  </span>

                  <button
                    onClick={() => {
                      onAcceptSwapDeal(deal);
                      setFeedback(
                        `Swap deal ratified between ${deal.primaryClub} and ${deal.secondaryClub}! ${deal.offeredClientName} moves to ${deal.secondaryClub}.`
                      );
                      setTimeout(() => setFeedback(null), 4000);
                    }}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-xs hover:brightness-110 transition-all flex items-center gap-1.5 shadow-lg shadow-indigo-500/20"
                  >
                    <ArrowRightLeft className="w-4 h-4" /> Broker Swap Deal
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
