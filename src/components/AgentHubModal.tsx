import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Briefcase,
  Award,
  DollarSign,
  TrendingUp,
  X,
  CheckCircle2,
  Users,
  Shield,
  Star,
  Zap,
  Sparkles,
} from "lucide-react";
import { AgentProfile, JourneyState } from "../types";
import { AGENTS } from "../data/agents";

interface AgentHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: JourneyState;
  onSelectAgent: (agent: AgentProfile) => void;
  playSound?: (type: string) => void;
  showToast?: (message: string, type?: "success" | "error" | "info" | "warning") => void;
}

export const AgentHubModal: React.FC<AgentHubModalProps> = ({
  isOpen,
  onClose,
  state,
  onSelectAgent,
  playSound,
  showToast,
}) => {
  const currentAgent = state.currentAgent || AGENTS[0];
  const [selectedAgentId, setSelectedAgentId] = useState<string>(currentAgent.id);

  if (!isOpen) return null;

  const handleHire = (agent: AgentProfile) => {
    if (agent.id === currentAgent.id) return;
    if (playSound) playSound("cash");
    onSelectAgent(agent);
    if (showToast) {
      showToast(`💼 Hired ${agent.name} as your official representative! (${agent.specializationName})`, "success");
    }
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 16 }}
          className="relative w-full sm:max-w-4xl paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90dvh] pb-safe"
        >
          {/* Header */}
          <div className="paper-darker p-4 sm:p-6 border-b border-[var(--border-color)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 sm:p-3 bg-indigo-500/15 border border-indigo-500/30 rounded-xl text-indigo-700 dark:text-indigo-400 shrink-0">
                <Briefcase className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-700 dark:text-indigo-400 font-bold block">
                  🧑‍💼 Football Agency Hub
                </span>
                <h2 className="text-lg sm:text-2xl font-black text-[var(--text-primary)] uppercase tracking-wide truncate">
                  Representative & Negotiations
                </h2>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close agency hub"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl paper-bg border border-[var(--border-color)] hover:opacity-80 text-[var(--text-secondary)] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Current Active Agent Banner */}
          <div className="p-4 sm:p-6 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-indigo-500/15 border-2 border-indigo-500/40 flex items-center justify-center text-2xl shadow-sm shrink-0">
                {currentAgent.icon}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">{currentAgent.name}</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/40 uppercase">
                    Current Agent
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] font-medium">{currentAgent.title}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] font-mono text-[var(--text-secondary)]">
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">{currentAgent.specializationName}</span>
                  <span className="hidden sm:inline">•</span>
                  <span className="text-amber-700 dark:text-amber-400 font-bold">{currentAgent.commissionPercent}% Commission</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < currentAgent.reputationStars
                      ? "text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400"
                      : "text-[var(--text-faint)]"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Grid of Available Agents */}
          <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Available Representatives & Super-Agents
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {AGENTS.map((agent) => {
                const isCurrent = agent.id === currentAgent.id;
                const isSelected = agent.id === selectedAgentId;

                return (
                  <div
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isCurrent
                        ? "bg-indigo-500/10 border-indigo-500/60 shadow-lg ring-1 ring-indigo-500/40"
                        : isSelected
                        ? "paper-darker border-[var(--theme-accent)] shadow-md"
                        : "paper-bg border-[var(--border-color)] hover:border-[var(--theme-accent)]/50"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl p-2 paper-darker rounded-xl border border-[var(--border-color)] shrink-0">
                            {agent.icon}
                          </span>
                          <div className="min-w-0">
                            <h5 className="font-bold text-[var(--text-primary)] text-base truncate">{agent.name}</h5>
                            <span className="text-[11px] text-[var(--text-muted)] block truncate">{agent.title}</span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 font-mono block">
                            {agent.commissionPercent}% Cut
                          </span>
                          <div className="flex items-center gap-0.5 mt-0.5 justify-end">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < agent.reputationStars
                                    ? "text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400"
                                    : "text-[var(--text-faint)]"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="inline-block px-2.5 py-1 rounded paper-darker border border-[var(--border-color)] text-indigo-700 dark:text-indigo-300 font-bold text-xs mb-2">
                        {agent.specializationName}
                      </div>

                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-3">
                        {agent.description}
                      </p>

                      <div className="space-y-1 mb-4">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                          Representation Perks
                        </span>
                        {agent.perks.map((perk, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                            <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span>{perk}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between">
                      {isCurrent ? (
                        <span className="min-h-[44px] text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 font-mono">
                          <CheckCircle2 className="w-4 h-4" /> Active Agent
                        </span>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleHire(agent);
                          }}
                          className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                        >
                          <Briefcase className="w-3.5 h-3.5" />
                          Sign Representation Contract
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
