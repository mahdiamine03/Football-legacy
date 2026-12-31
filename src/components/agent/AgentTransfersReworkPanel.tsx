import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  FileSignature,
  Globe,
  Handshake,
  Plus,
  Send,
} from "lucide-react";
import type { AgentCareerSave, TwoStageDealType } from "../../types/agentCareer";
import {
  initiateTwoStageTransfer,
  proposeClientToClubRequest,
} from "../../engine/AgentReworkEngine";
import { getSharedWorldEvents } from "../../engine/SharedWorldBridge";
import { CLUBS } from "../../data/db";
import { ClubLogo } from "../ClubLogo";

interface Props {
  save: AgentCareerSave;
  onUpdateSave: (next: AgentCareerSave) => void;
  onOpenTwoStageDeal: (dealId: string) => void;
  onToast?: (msg: string, type?: "success" | "error" | "info") => void;
}

export const AgentTransfersReworkPanel: React.FC<Props> = ({
  save,
  onUpdateSave,
  onOpenTwoStageDeal,
  onToast,
}) => {
  const activeClients = useMemo(
    () => (save.clients || []).filter((c) => c.status === "ACTIVE"),
    [save.clients],
  );

  const [selectedClientId, setSelectedClientId] = useState<string>(activeClients[0]?.id || "");
  const [dealType, setDealType] = useState<TwoStageDealType>("PERMANENT");
  const [clubSearch, setClubSearch] = useState("");
  const [selectedClub, setSelectedClub] = useState<string>("");
  const [proposeSelections, setProposeSelections] = useState<Record<string, string>>({});

  const matchingClubs = useMemo(() => {
    const q = clubSearch.trim().toLowerCase();
    return CLUBS.filter((c) => !q || c.name.toLowerCase().includes(q) || (c.league || "").toLowerCase().includes(q)).slice(
      0,
      30,
    );
  }, [clubSearch]);

  const sharedEvents = useMemo(() => getSharedWorldEvents({ limit: 6 }), [save.updatedAt]);

  const handleLaunchDeal = () => {
    const cid = selectedClientId || activeClients[0]?.id;
    const client = activeClients.find((c) => c.id === cid);
    if (!client) {
      if (onToast) onToast("Sign at least one client before initiating transfer negotiations.", "error");
      return;
    }
    const target = dealType === "CONTRACT_RENEWAL" ? (client.club?.name || "") : selectedClub || matchingClubs[0]?.name;
    if (!target) {
      if (onToast) onToast("Select a destination club.", "error");
      return;
    }
    const res = initiateTwoStageTransfer(save, client.id, target, dealType);
    onUpdateSave(res.updatedSave);
    if (res.deal) {
      onOpenTwoStageDeal(res.deal.id);
    }
    if (onToast) onToast(res.message, "info");
  };

  const handleProposeClient = (requestId: string) => {
    const cid = proposeSelections[requestId] || activeClients[0]?.id;
    if (!cid) {
      if (onToast) onToast("Sign a client first to pitch to club recruitment briefs.", "error");
      return;
    }
    const res = proposeClientToClubRequest(save, requestId, cid);
    onUpdateSave(res.updatedSave);
    if (onToast) onToast(res.message, res.launchedDeal ? "success" : "error");
    if (res.launchedDeal) {
      onOpenTwoStageDeal(res.launchedDeal.id);
    }
  };

  const activeDeals = (save.twoStageDeals || []).filter((d) => d.phase === "CLUB_TO_CLUB" || d.phase === "PLAYER_CONTRACT");
  const finishedDeals = (save.twoStageDeals || []).filter((d) => d.phase === "COMPLETED" || d.phase === "COLLAPSED");

  return (
    <div className="space-y-6">
      {/* Start New Two-Stage Transfer or Contract Renewal */}
      <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] font-bold">
              Two-Stage Transfer & Contract Desk
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Initiate Club-to-Club & Personal Contract Negotiations
            </h3>
          </div>
          <span className="text-xs font-mono text-[var(--text-secondary)]">
            {activeClients.length} represented client{activeClients.length === 1 ? "" : "s"}
          </span>
        </div>

        {activeClients.length === 0 ? (
          <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-xs text-[var(--text-secondary)]">
            Your agency roster is currently empty. Visit <strong>Player Market</strong> to sign your first client, then return here to pitch transfers, loans, or renewals.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[var(--text-secondary)] font-semibold">Represented Client</span>
              <select
                value={selectedClientId || activeClients[0]?.id || ""}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
              >
                {activeClients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.position}, {c.ovr} OVR — {c.club?.name || "Free Agent"})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-[var(--text-secondary)] font-semibold">Deal Structure</span>
              <select
                value={dealType}
                onChange={(e) => setDealType(e.target.value as TwoStageDealType)}
                className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
              >
                <option value="PERMANENT">Permanent Transfer (2-Stage)</option>
                <option value="LOAN">Loan Move (2-Stage)</option>
                <option value="LOAN_TO_BUY">Loan with Buy Option (2-Stage)</option>
                <option value="FREE_TRANSFER">Free / Expiring Transfer</option>
                <option value="CONTRACT_RENEWAL">Contract Renewal (Current Club)</option>
              </select>
            </label>

            {dealType !== "CONTRACT_RENEWAL" ? (
              <div className="space-y-1">
                <span className="text-[var(--text-secondary)] font-semibold block">Target Club</span>
                <input
                  type="text"
                  value={clubSearch}
                  onChange={(e) => setClubSearch(e.target.value)}
                  placeholder="Filter club..."
                  className="w-full px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 mb-1"
                />
                <select
                  value={selectedClub || matchingClubs[0]?.name || ""}
                  onChange={(e) => setSelectedClub(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                >
                  {matchingClubs.map((c, cIdx) => (
                    <option key={`${c.id || c.name}-${c.league}-${cIdx}`} value={c.name}>
                      {c.name} ({c.league}, Tier {c.tier || 2})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-end pb-2 text-[var(--text-secondary)]">
                Negotiating directly with current club board.
              </div>
            )}

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleLaunchDeal}
                className="w-full px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Open Negotiations
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Active Two-Stage Deals */}
      {activeDeals.length > 0 && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Handshake className="w-4 h-4 text-[var(--accent-primary)]" />
            Active Negotiations ({activeDeals.length})
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {activeDeals.map((d) => (
              <div key={d.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ClubLogo clubName={d.toClubName} year={save.currentYear} className="w-8 h-8 object-contain shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      {d.clientName} → {d.toClubName}{" "}
                      <span className="text-xs font-mono text-[var(--accent-primary)]">
                        ({d.dealType.replace(/_/g, " ")})
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      Phase: <strong>{d.phase === "CLUB_TO_CLUB" ? "Stage 1 · Club-to-Club" : "Stage 2 · Player Personal Contract"}</strong> · Round {d.round}/{d.maxRounds} · Club Patience {d.clubTerms.clubPatience}%
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenTwoStageDeal(d.id)}
                  className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Continue Talks
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inbound Club Client Proposal Requests */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[var(--accent-primary)]" />
            Club Recruitment Requests — Propose Suitable Clients
          </div>
          <span className="text-[11px] font-mono text-[var(--text-secondary)]">
            {(save.clubProposalRequests || []).filter((r) => r.status === "OPEN").length} open briefs
          </span>
        </div>
        <div className="divide-y divide-[var(--border-color)]">
          {(save.clubProposalRequests || []).map((req) => (
            <div key={req.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <ClubLogo clubName={req.clubName} year={save.currentYear} className="w-8 h-8 object-contain shrink-0 mt-0.5" />
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    {req.clubName} · Seeking {req.positionNeeded}{" "}
                    <span className="text-xs font-mono text-[var(--accent-primary)]">({req.dealPreference.replace(/_/g, " ")})</span>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {req.contactName} ({req.contactRole}) · {req.league} · Min {req.minOvrExpected} OVR · Budget €{req.maxBudgetM}M · Max Wage €{req.maxWeeklyWageK}k/wk
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">{req.brief}</div>
                  {req.clubFeedback && (
                    <div className="text-xs font-semibold text-[var(--accent-primary)] pt-1">
                      Club Response: {req.clubFeedback}
                    </div>
                  )}
                </div>
              </div>

              {req.status === "OPEN" ? (
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={proposeSelections[req.id] || activeClients[0]?.id || ""}
                    onChange={(e) => setProposeSelections((prev) => ({ ...prev, [req.id]: e.target.value }))}
                    disabled={activeClients.length === 0}
                    className="px-2.5 py-1.5 text-xs border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                  >
                    {activeClients.length === 0 ? (
                      <option value="">No Clients Signed</option>
                    ) : (
                      activeClients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.position}, {c.ovr})
                        </option>
                      ))
                    )}
                  </select>
                  <button
                    type="button"
                    disabled={activeClients.length === 0}
                    onClick={() => handleProposeClient(req.id)}
                    className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Propose
                  </button>
                </div>
              ) : (
                <span className="text-[11px] font-mono font-bold uppercase text-[var(--text-secondary)]">
                  {req.status}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Completed / Collapsed History + Shared World Wire */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <FileSignature className="w-4 h-4 text-emerald-500" />
            Recent Agency Deal Log ({finishedDeals.length})
          </div>
          <div className="divide-y divide-[var(--border-color)] text-xs">
            {finishedDeals.slice(0, 6).map((d) => (
              <div key={d.id} className="px-4 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">
                    {d.clientName} → {d.toClubName}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {d.dealType.replace(/_/g, " ")} · {d.phase}
                  </div>
                </div>
                {d.phase === "COMPLETED" && (
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    +€{d.playerTerms.agentFeeAmount.toLocaleString()}
                  </span>
                )}
              </div>
            ))}
            {finishedDeals.length === 0 && (
              <div className="px-4 py-6 text-center text-[var(--text-secondary)]">No concluded deals yet.</div>
            )}
          </div>
        </div>

        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Globe className="w-4 h-4 text-[var(--accent-primary)]" />
            Football Legacy World Market Wire
          </div>
          <div className="divide-y divide-[var(--border-color)] text-xs">
            {sharedEvents.map((ev) => (
              <div key={ev.id} className="px-4 py-2.5">
                <div className="font-semibold text-[var(--text-primary)]">{ev.headline}</div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  {ev.dateLabel} · {ev.detail}
                </div>
              </div>
            ))}
            {sharedEvents.length === 0 && (
              <div className="px-4 py-6 text-center text-[var(--text-secondary)]">
                Public transfers and industry movements across Football Legacy will appear here.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
