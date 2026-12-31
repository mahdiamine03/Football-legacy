import React, { useMemo, useState } from "react";
import {
  Bookmark,
  Briefcase,
  Eye,
  Filter,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type {
  AgentCareerSave,
  DiscoverableMarketPlayer,
  DiscoverySourceTag,
} from "../../types/agentCareer";
import {
  AGENCY_STAGE_META,
  buildDiscoverablePlayerMarket,
  computeAgencyStage,
} from "../../engine/AgentReworkEngine";
import {
  evaluateEliteAcquisitionExpectations,
  getRegionPenetrationForPlayer,
} from "../../engine/AgentPhase4Engine";
import { ClubLogo } from "../ClubLogo";

interface Props {
  save: AgentCareerSave;
  onStartAcquisition: (player: DiscoverableMarketPlayer) => void;
  onOpenExistingMeeting: (meetingId: string) => void;
  onToggleWatchlist?: (playerId: string) => void;
}

const SOURCE_LABELS: Record<DiscoverySourceTag, string> = {
  LOWER_LEAGUE: "Lower Leagues",
  YOUTH_TEAM: "Youth Teams (U21)",
  RESERVE_B_TEAM: "Reserve / B Teams",
  EXPIRING_CONTRACT: "Expiring Contracts",
  UNREPRESENTED: "Unrepresented",
  UNHAPPY_AT_CLUB: "Unhappy at Club",
  TRANSFER_SEEKING: "Seeking Transfer",
  LIMITED_MINUTES: "Limited Minutes",
  CONTACT_RECOMMENDATION: "Contact Tips",
  CLIENT_REFERRAL: "Client Referrals",
};

export const AgentPlayerMarketReworkPanel: React.FC<Props> = ({
  save,
  onStartAcquisition,
  onOpenExistingMeeting,
  onToggleWatchlist,
}) => {
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState("ALL");
  const [source, setSource] = useState<DiscoverySourceTag | "ALL">("ALL");
  const [representation, setRepresentation] = useState<"ALL" | DiscoverableMarketPlayer["representationStatus"]>("ALL");
  const [division, setDivision] = useState<"ALL" | "1" | "2" | "3+">("ALL");
  const [onlyRealistic, setOnlyRealistic] = useState(true);
  const [onlyWatchlist, setOnlyWatchlist] = useState(false);
  const [inspectedPlayer, setInspectedPlayer] = useState<DiscoverableMarketPlayer | null>(null);

  const stage = save.agencyStage || computeAgencyStage(save);
  const stageMeta = AGENCY_STAGE_META[stage];
  const watchlistIds = save.prospectWatchlistIds || [];

  const players = useMemo(() => {
    const raw = buildDiscoverablePlayerMarket(save, {
      search,
      position,
      source,
      representation,
      division,
      onlyRealisticForAgency: onlyWatchlist ? false : onlyRealistic,
      limit: onlyWatchlist ? 240 : 80,
    });
    if (!onlyWatchlist) return raw;
    return raw.filter((p) => watchlistIds.includes(p.id));
  }, [save, search, position, source, representation, division, onlyRealistic, onlyWatchlist, watchlistIds]);

  const activeMeetings = (save.activeAcquisitionMeetings || []).filter(
    (m) => m.stage !== "ACCEPTED" && m.stage !== "REJECTED" && m.stage !== "IGNORED",
  );

  const rivalPursuitMap = useMemo(() => {
    const map = new Map<string, { rivalName: string; agencyName: string; discountPct: number }>();
    for (const r of save.rivalIndividualAgents || []) {
      for (const pid of r.activePursuitPlayerIds || []) {
        if (!map.has(pid)) {
          map.set(pid, { rivalName: r.name, agencyName: r.agencyName, discountPct: r.commissionDiscountPct });
        }
      }
    }
    for (const t of save.rivalMarketThreats || []) {
      if (t.status === "ACTIVE") {
        map.set(t.playerId, {
          rivalName: t.rivalAgentName,
          agencyName: t.rivalAgencyName,
          discountPct: t.commissionOfferedPct,
        });
      }
    }
    return map;
  }, [save.rivalIndividualAgents, save.rivalMarketThreats]);

  return (
    <div className="space-y-5">
      {/* Header summary */}
      <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] font-bold">
            Football Legacy Player Discovery Market
          </div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Identify & Recruit Representation Clients
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Current Standing: <strong className="text-[var(--text-primary)]">{stageMeta.label}</strong> ({save.agent.reputation} REP) · Realistic Access: {stageMeta.eliteAccessLabel}
          </p>
        </div>
        <div className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">
          {players.length} matching database players · {activeMeetings.length} active meetings
        </div>
      </div>

      {/* Active Meetings Banner */}
      {activeMeetings.length > 0 && (
        <div className="p-3.5 border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/8 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            Active Representation Meetings ({activeMeetings.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {activeMeetings.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onOpenExistingMeeting(m.id)}
                className="px-3 py-1.5 text-xs border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] flex items-center gap-2 cursor-pointer"
              >
                <span className="font-bold text-[var(--text-primary)]">{m.player.name}</span>
                <span className="font-mono text-[10px] text-[var(--accent-primary)]">
                  {m.stage.replace(/_/g, " ")}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Multi-Source Filter Bar */}
      <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          <div className="relative lg:col-span-2">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search player, club, league, nationality..."
              className="w-full pl-8 pr-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-[var(--text-primary)]"
            />
          </div>
          <select
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-[var(--text-primary)]"
          >
            <option value="ALL">All Positions</option>
            {["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"].map((pos) => (
              <option key={pos} value={pos}>
                {pos}
              </option>
            ))}
          </select>
          <select
            value={division}
            onChange={(e) => setDivision(e.target.value as any)}
            className="px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-[var(--text-primary)]"
          >
            <option value="ALL">All Divisions</option>
            <option value="1">Top Division (Tier 1)</option>
            <option value="2">Second Division (Tier 2)</option>
            <option value="3+">Lower & Regional (Tier 3+)</option>
          </select>
          <select
            value={representation}
            onChange={(e) => setRepresentation(e.target.value as any)}
            className="px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-[var(--text-primary)]"
          >
            <option value="ALL">Any Representation</option>
            <option value="UNREPRESENTED">Unrepresented Only</option>
            <option value="EXPIRING_AGENCY">Expiring Mandate</option>
            <option value="SMALL_AGENCY">Small Rival Agency</option>
            <option value="MAJOR_AGENCY">Major Agency</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-color)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[var(--text-secondary)] mr-1" />
            <button
              type="button"
              onClick={() => setSource("ALL")}
              className={`px-2.5 py-1 text-[11px] border cursor-pointer ${
                source === "ALL"
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                  : "border-[var(--border-color)] text-[var(--text-secondary)]"
              }`}
            >
              All Sources
            </button>
            {(Object.keys(SOURCE_LABELS) as DiscoverySourceTag[]).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSource(tag)}
                className={`px-2.5 py-1 text-[11px] border cursor-pointer ${
                  source === tag
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                    : "border-[var(--border-color)] text-[var(--text-secondary)]"
                }`}
              >
                {SOURCE_LABELS[tag]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOnlyWatchlist((v) => !v)}
              className={`px-2.5 py-1 text-xs border inline-flex items-center gap-1.5 cursor-pointer ${
                onlyWatchlist
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                  : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Prospect List ({watchlistIds.length})
            </button>
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyRealistic}
                onChange={(e) => setOnlyRealistic(e.target.checked)}
              />
              <span>Realistic for {stageMeta.shortLabel} only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Pre-Approach Inspection Panel */}
      {inspectedPlayer && (
        <div className="p-4 border border-[var(--accent-primary)]/50 bg-[var(--bg-secondary)]/50 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <ClubLogo
                clubName={inspectedPlayer.clubName}
                year={save.currentYear}
                className="w-9 h-9 object-contain shrink-0"
              />
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] font-bold">
                  Pre-Approach Player Inspection
                </div>
                <div className="text-base font-bold text-[var(--text-primary)]">
                  {inspectedPlayer.name} · {inspectedPlayer.position} · {inspectedPlayer.age}y · {inspectedPlayer.nationality}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {inspectedPlayer.clubName} · {inspectedPlayer.league} (Div {inspectedPlayer.divisionLevel})
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInspectedPlayer(null)}
              className="p-1.5 border border-[var(--border-color)] hover:border-[var(--accent-primary)] cursor-pointer"
              aria-label="Close inspection"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-t border-[var(--border-color)] pt-3">
            <div>
              <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)]">Ability & Value</div>
              <div className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                {inspectedPlayer.ovr} OVR / {inspectedPlayer.pot} POT
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] font-mono tabular-nums">
                €{inspectedPlayer.marketValueM}M · €{inspectedPlayer.weeklyWageK}k/wk
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)]">Contract Status</div>
              <div className="font-semibold text-[var(--text-primary)]">
                {inspectedPlayer.contractYearsLeft} yr{inspectedPlayer.contractYearsLeft > 1 ? "s" : ""} remaining
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {inspectedPlayer.contractYearsLeft <= 1 ? "Expiring leverage window" : "Standard club tie"}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)]">Representation</div>
              <div className="font-semibold text-[var(--text-primary)]">
                {inspectedPlayer.representationStatus.replace(/_/g, " ")}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {inspectedPlayer.currentAgencyName
                  ? `${inspectedPlayer.currentAgencyName} (Loyalty ${inspectedPlayer.loyaltyToCurrentAgent}%)`
                  : "No active representation"}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)]">Club Situation</div>
              <div className="font-semibold text-[var(--text-primary)]">
                {inspectedPlayer.clubSituation.replace(/_/g, " ")}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                Ambition {inspectedPlayer.ambitionLevel}/100
              </div>
            </div>
          </div>

          {(() => {
            const eliteEval = evaluateEliteAcquisitionExpectations(save, inspectedPlayer);
            const regionReach = getRegionPenetrationForPlayer(save, inspectedPlayer.region);
            return (
              <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[var(--accent-primary)]">
                    Representation Readiness: {eliteEval.tierLabel.replace(/_/g, " ")} · Max Fee ≤ {eliteEval.maxAcceptableCommissionPct}%
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    Regional Reach ({inspectedPlayer.region}): {regionReach}%
                  </span>
                </div>
                {eliteEval.unmetReasons.length > 0 && (
                  <div className="text-[11px] text-amber-600 dark:text-amber-400">
                    Barriers: {eliteEval.unmetReasons.join(" · ")}
                  </div>
                )}
                {eliteEval.metStrengths.length > 0 && (
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                    Strengths: {eliteEval.metStrengths.join(" · ")}
                  </div>
                )}
              </div>
            );
          })()}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-color)]">
            <div className="space-y-0.5">
              <div className="text-xs text-[var(--text-secondary)]">
                Interest Outlook: <strong className="text-[var(--text-primary)]">{inspectedPlayer.realisticInterestSummary}</strong>
              </div>
              {rivalPursuitMap.get(inspectedPlayer.id) && (
                <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
                  Rival Pursuit: {rivalPursuitMap.get(inspectedPlayer.id)!.rivalName} ({rivalPursuitMap.get(inspectedPlayer.id)!.agencyName}) pitching {rivalPursuitMap.get(inspectedPlayer.id)!.discountPct}% fee
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {onToggleWatchlist && (
                <button
                  type="button"
                  onClick={() => onToggleWatchlist(inspectedPlayer.id)}
                  className="px-3 py-1.5 text-xs font-semibold border border-[var(--border-color)] hover:border-[var(--accent-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  {watchlistIds.includes(inspectedPlayer.id) ? "Remove Prospect" : "Add to Prospects"}
                </button>
              )}
              <button
                type="button"
                onClick={() => onStartAcquisition(inspectedPlayer)}
                className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Begin Approach
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results Table */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)] overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
              <th className="py-2.5 px-3">Player</th>
              <th className="py-2.5 px-3">Club & Division</th>
              <th className="py-2.5 px-3">Profile</th>
              <th className="py-2.5 px-3">Representation & Situation</th>
              <th className="py-2.5 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-color)]">
            {players.map((p) => {
              const existingMeeting = (save.activeAcquisitionMeetings || []).find((m) => m.player.id === p.id);
              return (
                <tr key={p.id} className="hover:bg-[var(--bg-secondary)]/40 transition-colors">
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-[var(--text-primary)]">{p.name}</div>
                    <div className="text-[11px] text-[var(--text-secondary)] font-mono">
                      {p.position} · {p.age}y · {p.nationality}
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <ClubLogo clubName={p.clubName} year={save.currentYear} className="w-5 h-5 object-contain shrink-0" />
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">{p.clubName}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {p.league} · Div {p.divisionLevel}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums">
                    <div className="font-bold text-[var(--text-primary)]">
                      {p.ovr} OVR <span className="text-[var(--text-secondary)] font-normal">/ {p.pot} POT</span>
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      €{p.marketValueM}M · €{p.weeklyWageK}k/wk · {p.contractYearsLeft}y
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-[var(--text-primary)]">
                      {p.representationStatus.replace(/_/g, " ")}
                      {p.currentAgencyName ? ` · ${p.currentAgencyName}` : ""}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      {p.clubSituation.replace(/_/g, " ")}
                      {p.recommendedBy ? ` · Tip from ${p.recommendedBy}` : ""}
                    </div>
                    {rivalPursuitMap.get(p.id) && (
                      <div className="text-[10px] font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                        Contested by {rivalPursuitMap.get(p.id)!.rivalName} ({rivalPursuitMap.get(p.id)!.discountPct}% fee)
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {onToggleWatchlist && (
                        <button
                          type="button"
                          onClick={() => onToggleWatchlist(p.id)}
                          title={watchlistIds.includes(p.id) ? "Remove from Prospect List" : "Add to Prospect List"}
                          className={`p-1.5 border cursor-pointer ${
                            watchlistIds.includes(p.id)
                              ? "border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                              : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setInspectedPlayer(p)}
                        title="Inspect Player Dossier"
                        className="px-2 py-1.5 text-[11px] font-semibold border border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                      {existingMeeting &&
                      existingMeeting.stage !== "REJECTED" &&
                      existingMeeting.stage !== "IGNORED" &&
                      existingMeeting.stage !== "ACCEPTED" ? (
                        <button
                          type="button"
                          onClick={() => onOpenExistingMeeting(existingMeeting.id)}
                          className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 cursor-pointer"
                        >
                          Resume
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onStartAcquisition(p)}
                          className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Approach
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {players.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[var(--text-secondary)]">
                  <Users className="w-6 h-6 mx-auto mb-2 opacity-40" />
                  No database players match the active filters. Try relaxing division or source filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
