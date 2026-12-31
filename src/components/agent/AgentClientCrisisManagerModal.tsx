import React, { useState } from "react";
import {
  AgentClient,
  AgentProfileState,
  ClientEmotionalCrisis,
  ClientEmotionalCrisisOption,
} from "../../types/agentCareer";
import {
  HeartHandshake,
  ShieldAlert,
  Flame,
  AlertTriangle,
  Sparkles,
  Zap,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Briefcase,
  CheckCircle2,
  Users,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import ClubLogo from "../ClubLogo";

interface Props {
  crises: ClientEmotionalCrisis[];
  clients: AgentClient[];
  agent: AgentProfileState;
  onResolveCrisis: (crisisId: string, optionId: string) => void;
  onClose: () => void;
}

export const AgentClientCrisisManagerModal: React.FC<Props> = ({
  crises,
  clients,
  agent,
  onResolveCrisis,
  onClose,
}) => {
  const activeCrises = crises.filter((c) => !c.resolved);
  const [selectedCrisisId, setSelectedCrisisId] = useState<string>(activeCrises[0]?.id || "");
  const [resolutionFeedback, setResolutionFeedback] = useState<string | null>(null);
  const [resolutionError, setResolutionError] = useState<string | null>(null);

  const selectedCrisis = activeCrises.find((c) => c.id === selectedCrisisId) || activeCrises[0];
  const affectedClient = clients.find((c) => c.id === selectedCrisis?.clientId);

  const getOptionCostEuros = (cost: number) => (cost > 0 && cost < 500 ? cost * 1000 : cost);

  const handleSelectOption = (opt: ClientEmotionalCrisisOption) => {
    if (!selectedCrisis) return;
    setResolutionError(null);

    const costEuros = getOptionCostEuros(opt.cost);
    if (agent.funds < costEuros) {
      setResolutionError(`Insufficient funds! You need €${costEuros.toLocaleString()} to execute this crisis resolution.`);
      return;
    }

    try {
      const nextCrisis = activeCrises.find((c) => c.id !== selectedCrisis.id);
      onResolveCrisis(selectedCrisis.id, opt.id);
      if (nextCrisis) {
        setSelectedCrisisId(nextCrisis.id);
      }
      setResolutionFeedback(`Crisis resolved! "${opt.label}" executed. Client loyalty and morale updated.`);
      setTimeout(() => {
        setResolutionFeedback(null);
      }, 2500);
    } catch (err: any) {
      setResolutionError(err.message || "Failed to resolve crisis.");
    }
  };

  const getCategoryBadge = (cat: ClientEmotionalCrisis["type"]) => {
    switch (cat) {
      case "BURNOUT":
        return { label: "🧠 Burnout & Fatigue", color: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40" };
      case "CONTRACT_DISPUTE":
        return { label: "💰 Contract Dispute", color: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40" };
      case "BENCHING_PROTEST":
        return { label: "⚠️ Benching Protest", color: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40" };
      case "PRIVATE_LIFE_SCANDAL":
        return { label: "📸 Private Life Scandal", color: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/40" };
      case "HOMESICKNESS":
        return { label: "🌍 Homesickness", color: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/40" };
      case "ENTOURAGE_DISPUTE":
        return { label: "👥 Entourage Conflict", color: "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/40" };
      case "MANAGER_FEUD":
        return { label: "⚔️ Manager Feud", color: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/40" };
      default:
        return { label: "⚠️ Personal Crisis", color: "bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)]" };
    }
  };

  return (
    <div
      id="client-crisis-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4"
    >
      <div className="relative w-full max-w-4xl paper-darker border border-rose-500/40 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-slate-950 text-2xl font-black shadow-xl shadow-rose-500/20 shrink-0">
              <ShieldAlert className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] sm:text-xs font-black uppercase text-rose-600 dark:text-rose-400 tracking-wider font-mono">
                  Client Emotional Management & Crisis Suite
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[10px] font-bold border border-rose-500/30">
                  {activeCrises.length} Urgent {activeCrises.length === 1 ? "Crisis" : "Crises"}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-[var(--text-primary)] tracking-tight truncate mt-0.5">
                Burnout, Contract Disputes & Entourage Protection
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold text-xl shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {activeCrises.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <ShieldCheck className="w-16 h-16 text-emerald-400 mx-auto" />
              <h4 className="text-lg font-black text-[var(--text-primary)]">All Clients Emotionally Harmonious</h4>
              <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                No active burnout, contract disputes, or private life crises threatening client representation.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Active Crises List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-[var(--text-muted)] tracking-wider">
                  Active Client Crises ({activeCrises.length})
                </h4>

                <div className="space-y-2.5">
                  {activeCrises.map((c) => {
                    const isSelected = selectedCrisis?.id === c.id;
                    const catBadge = getCategoryBadge(c.type);
                    return (
                      <div
                        key={c.id}
                        onClick={() => setSelectedCrisisId(c.id)}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                          isSelected
                            ? "paper-bg border-rose-500 ring-2 ring-rose-500/20 shadow-md"
                            : "paper-darker border-[var(--border-color)] hover:border-amber-500/40"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase border ${catBadge.color}`}>
                            {c.type}
                          </span>
                          <span className="text-[10px] font-mono text-rose-600 dark:text-rose-400 font-bold">
                            ⚠️ {c.poachingRisk}% Poach Risk
                          </span>
                        </div>
                        <h5 className="text-sm font-bold text-[var(--text-primary)]">{c.clientName}</h5>
                        <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">{c.title}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Crisis Dossier & Action Solutions */}
              {selectedCrisis && (
                <div className="lg:col-span-2 space-y-5">
                  {/* Detailed Crisis Card */}
                  <div className="p-4 sm:p-6 rounded-3xl paper-darker border-2 border-rose-500/40 space-y-4">
                    <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3 gap-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-rose-600 dark:text-rose-400 font-bold">
                          Client in Distress
                        </span>
                        <h4 className="text-lg font-black text-[var(--text-primary)] flex flex-wrap items-center gap-2">
                          {selectedCrisis.clientName}
                          {affectedClient && (
                            <span className="text-xs text-[var(--text-muted)] font-normal">
                              ({affectedClient.club?.name || "Free Agent"} • {affectedClient.position})
                            </span>
                          )}
                        </h4>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-mono text-[var(--text-muted)] block">Severity</span>
                        <span className="text-xs font-black text-rose-700 dark:text-rose-400 uppercase bg-rose-500/15 px-2.5 py-0.5 rounded-full border border-rose-500/30">
                          {selectedCrisis.severity}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h5 className="text-base font-black text-amber-700 dark:text-amber-300">{selectedCrisis.title}</h5>
                      <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed italic bg-[var(--bg-primary)]/70 p-3.5 rounded-2xl border border-[var(--border-color)]">
                        "{selectedCrisis.description}"
                      </p>
                      {selectedCrisis.rootCause && (
                        <p className="text-[11px] text-amber-700 dark:text-amber-300/90 mt-1.5 font-mono">
                          Root Cause: {selectedCrisis.rootCause}
                        </p>
                      )}
                    </div>

                    {/* Threat Metric Grid */}
                    <div className="grid grid-cols-3 gap-3 text-center text-xs font-mono py-2 px-3 paper-bg rounded-2xl border border-[var(--border-color)]">
                      <div>
                        <span className="text-[10px] text-[var(--text-muted)] block">Morale Threat</span>
                        <span className="font-bold text-rose-600 dark:text-rose-400">-{selectedCrisis.moraleDrop}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--text-muted)] block">Trust Threat</span>
                        <span className="font-bold text-rose-600 dark:text-rose-400">-{selectedCrisis.trustThreat}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--text-muted)] block">Poach Hazard</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400">+{selectedCrisis.poachingRisk}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Resolution Strategy Options */}
                  <div className="space-y-3">
                    <h5 className="text-xs font-bold uppercase text-[var(--text-primary)] tracking-wider flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-amber-400" /> Choose Crisis Resolution Intervention
                    </h5>

                    <div className="space-y-3">
                      {selectedCrisis.options.map((opt) => {
                        const costEuros = getOptionCostEuros(opt.cost);
                        const canAfford = agent.funds >= costEuros;
                        return (
                          <div
                            key={opt.id}
                            className="p-4 rounded-2xl paper-darker border-2 border-[var(--border-color)] hover:border-amber-500/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <h6 className="text-sm font-bold text-[var(--text-primary)]">{opt.label}</h6>
                              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{opt.description}</p>
                              <div className="flex flex-wrap gap-2 text-[11px] font-mono pt-1">
                                <span className="text-emerald-400 font-bold">+{opt.happinessImpact} Happiness</span>
                                <span>•</span>
                                <span className="text-amber-400 font-bold">+{opt.trustImpact} Trust</span>
                                <span>•</span>
                                <span className="text-indigo-300">
                                  {opt.clubRelationImpact >= 0 ? `+${opt.clubRelationImpact}` : opt.clubRelationImpact} Club Rel
                                </span>
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                              <span className={`text-xs font-mono font-bold ${canAfford ? "text-emerald-400" : "text-rose-400"}`}>
                                {costEuros > 0 ? `€${costEuros.toLocaleString()}` : "Free"}
                              </span>

                              <button
                                onClick={() => handleSelectOption(opt)}
                                disabled={!canAfford}
                                className={`min-h-[44px] px-4 py-2 rounded-xl font-black text-xs transition-all flex items-center gap-1.5 ${
                                  canAfford
                                    ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 hover:brightness-110 shadow-md shadow-amber-500/20"
                                    : "paper-bg text-[var(--text-muted)] border border-[var(--border-color)] opacity-60 cursor-not-allowed"
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> {canAfford ? "Execute Solution" : "Insufficient Funds"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {resolutionFeedback && (
                    <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold text-center animate-pulse">
                      {resolutionFeedback}
                    </div>
                  )}

                  {resolutionError && (
                    <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs font-bold text-center">
                      {resolutionError}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[var(--bg-secondary)] border-t border-[var(--border-color)] flex items-center justify-between gap-3">
          <span className="text-xs text-[var(--text-muted)] font-mono">
            Treasury Available: €{agent.funds.toLocaleString()}
          </span>
          <button
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-xl paper-bg hover:text-[var(--text-primary)] text-[var(--text-secondary)] text-xs font-bold border border-[var(--border-color)]"
          >
            Close Crisis Manager
          </button>
        </div>
      </div>
    </div>
  );
};
