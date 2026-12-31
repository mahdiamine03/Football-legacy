import React, { useMemo } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  DollarSign,
  Target,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { AgentCareerSave, DiscoverableMarketPlayer } from "../../types/agentCareer";
import {
  AGENCY_BUSINESS_STRATEGIES,
  AGENCY_STAGE_META,
  buildDiscoverablePlayerMarket,
  computeAgencyStage,
} from "../../engine/AgentReworkEngine";
import { AgencyEmblemBadge } from "./AgencyEmblemBadge";

interface Props {
  save: AgentCareerSave;
  onClose: () => void;
  onStartFirstAcquisition: (player: DiscoverableMarketPlayer) => void;
  onGoToMarket: () => void;
}

export const AgentFirstDayModal: React.FC<Props> = ({
  save,
  onClose,
  onStartFirstAcquisition,
  onGoToMarket,
}) => {
  const firstDay = save.firstDayState;
  const finances = save.startingFinanceBreakdown;
  const stage = save.agencyStage || computeAgencyStage(save);
  const stageMeta = AGENCY_STAGE_META[stage];
  const branding = save.agencyBranding;

  const approachablePlayers = useMemo(
    () => buildDiscoverablePlayerMarket(save, { onlyRealisticForAgency: true, limit: 5 }),
    [save],
  );

  const monthlyBurn =
    (finances?.monthlyOfficeExpenses || 0) +
    (finances?.monthlyOperatingCosts || 0) +
    (finances?.monthlyMarketingCosts || 0) +
    (finances?.monthlyEmployeeSalaries || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <AgencyEmblemBadge branding={branding} agencyName={save.agent.agencyName} size={56} />
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)] font-bold">
                Day 1 Agency Launch Briefing · {save.dateString || `1 September ${save.currentYear}`}
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)] truncate">
                {save.agent.agencyName}
              </h2>
              <div className="text-xs text-[var(--text-secondary)]">
                {stageMeta.label} · HQ: {branding?.headquartersCity || "London"},{" "}
                {branding?.headquartersCountry || save.agent.nationality} ·{" "}
                {branding ? AGENCY_BUSINESS_STRATEGIES[branding.businessStrategy].label : "Independent Strategy"}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 border border-[var(--border-color)] hover:border-[var(--accent-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close First Day Briefing"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 1. Agency Intro & 3. Market Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/50 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                <Building2 className="w-4 h-4 text-[var(--accent-primary)]" />
                1. Agency Introduction
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {firstDay?.agencyIntro}
              </p>
            </div>
            <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/50 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                <Compass className="w-4 h-4 text-[var(--accent-primary)]" />
                2. Market Overview & Reach
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {firstDay?.marketOverview}
              </p>
            </div>
          </div>

          {/* 2. Starting Finances & 4. Initial Contacts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 border border-[var(--border-color)] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <DollarSign className="w-4 h-4 text-emerald-500" />
                  3. Starting Financial Position
                </div>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  €{save.agent.funds.toLocaleString()} Liquid
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40">
                  <div className="text-[10px] uppercase text-[var(--text-secondary)]">Office Rent / mo</div>
                  <div className="font-bold text-[var(--text-primary)]">
                    €{(finances?.monthlyOfficeExpenses || 0).toLocaleString()}
                  </div>
                </div>
                <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40">
                  <div className="text-[10px] uppercase text-[var(--text-secondary)]">Operations / mo</div>
                  <div className="font-bold text-[var(--text-primary)]">
                    €{(finances?.monthlyOperatingCosts || 0).toLocaleString()}
                  </div>
                </div>
                <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40">
                  <div className="text-[10px] uppercase text-[var(--text-secondary)]">Marketing / mo</div>
                  <div className="font-bold text-[var(--text-primary)]">
                    €{(finances?.monthlyMarketingCosts || 0).toLocaleString()}
                  </div>
                </div>
                <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40">
                  <div className="text-[10px] uppercase text-[var(--text-secondary)]">Emergency Reserve</div>
                  <div className="font-bold text-[var(--text-primary)]">
                    €{(finances?.emergencyReserve || 0).toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] flex items-center justify-between pt-1 border-t border-[var(--border-color)]">
                <span>Registration Paid: €{(finances?.registrationFeePaid || 0).toLocaleString()}</span>
                <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                  Monthly Burn: €{monthlyBurn.toLocaleString()}/mo
                </span>
              </div>
            </div>

            <div className="p-4 border border-[var(--border-color)] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <Users className="w-4 h-4 text-[var(--accent-primary)]" />
                  4. Initial Industry Contacts & Club Requests
                </div>
                <span className="text-xs font-mono text-[var(--text-secondary)]">
                  {(save.networkContacts || []).length} contacts · {(save.clubProposalRequests || []).length} briefs
                </span>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {(save.networkContacts || []).slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    className="px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[var(--text-primary)] truncate">{c.name}</div>
                      <div className="text-[11px] text-[var(--text-secondary)] truncate">
                        {c.role || c.roleTitle || "Contact"} · {c.organization || c.category || "Football Network"}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--accent-primary)] shrink-0">
                      Trust {c.relationship ?? c.relationshipScore ?? 65}%
                    </span>
                  </div>
                ))}
                {(save.clubProposalRequests || []).slice(0, 2).map((req) => (
                  <div
                    key={req.id}
                    className="px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/30 text-xs"
                  >
                    <div className="font-semibold text-[var(--text-primary)]">
                      Club Brief: {req.clubName} seeks {req.positionNeeded}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      {req.contactName} ({req.contactRole}) · Budget €{req.maxBudgetM}M
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Initial Business Objectives */}
          <div className="p-4 border border-[var(--border-color)] space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              <Target className="w-4 h-4 text-[var(--accent-primary)]" />
              5. Opening Business Objectives
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(firstDay?.objectives || []).map((obj) => (
                <div
                  key={obj.id}
                  className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 space-y-1.5"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        obj.completed ? "text-emerald-500" : "text-[var(--text-secondary)]"
                      }`}
                    />
                    <span>{obj.title}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{obj.description}</p>
                  <div className="text-[10px] font-mono text-[var(--accent-primary)]">{obj.rewardText}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 6 & 7. Available Players to Approach & First Opportunity */}
          <div className="p-4 border border-[var(--border-color)] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                <UserPlus className="w-4 h-4 text-emerald-500" />
                6. First Opportunity — Approachable Players in Your Market
              </div>
              <button
                type="button"
                onClick={onGoToMarket}
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                Browse Full Player Market
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)]">
              {approachablePlayers.map((p) => (
                <div
                  key={p.id}
                  className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-primary)] hover:bg-[var(--bg-secondary)]/50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                      <span>{p.name}</span>
                      <span className="text-xs font-mono text-[var(--accent-primary)]">{p.position}</span>
                      <span className="text-xs font-mono text-[var(--text-secondary)]">
                        {p.age}y · {p.ovr} OVR
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {p.clubName} ({p.league}) · {p.representationStatus.replace(/_/g, " ")} ·{" "}
                      {p.contractYearsLeft}y left · €{p.marketValueM}M
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartFirstAcquisition(p)}
                    className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 cursor-pointer shrink-0"
                  >
                    Approach & Meet
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-3">
          <div className="text-xs text-[var(--text-secondary)]">
            You can reopen your agency overview and market targets at any time from the hub.
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 cursor-pointer"
          >
            Open Agency Desk
          </button>
        </div>
      </div>
    </div>
  );
};
