import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lock,
  Network,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import type {
  DepartmentScout,
  ScoutCareerSave,
  ScoutRegionFocus,
} from "../../types/scoutCareer";
import {
  fireDepartmentScout,
  formatScoutDate,
  hireDepartmentScout,
  REGION_META,
  reviewStaffReport,
  SCOUT_RANK_META,
  SPECIALIZATION_META,
  updateStaffScoutAssignment,
} from "../../engine/ScoutCareerEngine";
import {
  auditScoutNetworkCoverage,
  requestTargetedStaffReport,
} from "../../engine/ScoutPhase3Engine";
import {
  allocateScoutingDepartmentBudget,
  assignDepartmentScoutPhase4,
  computeScoutReportReliability,
  hydrateDepartmentScoutPhase4,
} from "../../engine/ScoutPhase4Engine";
import { playSound } from "../../utils/audio";

interface Props {
  save: ScoutCareerSave;
  onUpdateSave: (save: ScoutCareerSave) => void;
  onOpenDossier: (playerId: string) => void;
}

const REGIONS: ScoutRegionFocus[] = [
  "EUROPE",
  "SOUTH_AMERICA",
  "EASTERN_EUROPE",
  "NORTH_AMERICA",
  "AFRICA",
  "ASIA",
];

const PRIORITIES: DepartmentScout["assignedPriority"][] = [
  "YOUTH",
  "FIRST_TEAM",
  "BARGAINS",
  "EXPIRING_CONTRACTS",
  "LOWER_LEAGUE_GEMS",
];

export const ScoutDepartmentPanel: React.FC<Props> = ({
  save,
  onUpdateSave,
  onOpenDossier,
}) => {
  const dept = save.department;
  const monthlySpend = dept.staffScouts.reduce((s, x) => s + x.monthlySalary, 0);
  const remainingBudget = Math.max(0, dept.monthlyBudget - monthlySpend);
  const pendingReports = dept.pendingStaffReports.filter((r) => !r.reviewed);
  const employerClub = save.employment.clubName
    ? save.clubProfiles[save.employment.clubName]
    : undefined;
  const [reqScoutId, setReqScoutId] = useState<string>(dept.staffScouts[0]?.id || "");
  const [reqMode, setReqMode] = useState<"PLAYER" | "REGION">("PLAYER");
  const [reqPlayerId, setReqPlayerId] = useState<string>("");
  const [reqRegion, setReqRegion] = useState<ScoutRegionFocus>("EUROPE");
  const [reqFeedback, setReqFeedback] = useState<string | null>(null);
  const [travelPct, setTravelPct] = useState<number>(dept.budgetAllocation?.travelPct ?? 40);
  const [analyticsPct, setAnalyticsPct] = useState<number>(dept.budgetAllocation?.analyticsPct ?? 30);
  const [youthPct, setYouthPct] = useState<number>(dept.budgetAllocation?.youthPct ?? 30);
  const [deptFeedback, setDeptFeedback] = useState<string | null>(null);

  const coverageAudit = useMemo(() => auditScoutNetworkCoverage(save), [save]);
  const sampleTargetPlayers = useMemo(
    () =>
      Object.values(save.players)
        .filter((p) => p.club !== save.employment.clubName)
        .sort((a, b) => b.truePotential - a.truePotential)
        .slice(0, 40),
    [save.players, save.employment.clubName],
  );

  const regionalScopeOptions = useMemo(() => {
    const byRegion: Record<
      ScoutRegionFocus,
      { countries: string[]; competitions: string[]; clubs: string[] }
    > = {
      EUROPE: { countries: [], competitions: [], clubs: [] },
      SOUTH_AMERICA: { countries: [], competitions: [], clubs: [] },
      EASTERN_EUROPE: { countries: [], competitions: [], clubs: [] },
      NORTH_AMERICA: { countries: [], competitions: [], clubs: [] },
      AFRICA: { countries: [], competitions: [], clubs: [] },
      ASIA: { countries: [], competitions: [], clubs: [] },
    };
    const countrySets: Record<ScoutRegionFocus, Set<string>> = {
      EUROPE: new Set(),
      SOUTH_AMERICA: new Set(),
      EASTERN_EUROPE: new Set(),
      NORTH_AMERICA: new Set(),
      AFRICA: new Set(),
      ASIA: new Set(),
    };
    const compSets: Record<ScoutRegionFocus, Set<string>> = {
      EUROPE: new Set(),
      SOUTH_AMERICA: new Set(),
      EASTERN_EUROPE: new Set(),
      NORTH_AMERICA: new Set(),
      AFRICA: new Set(),
      ASIA: new Set(),
    };
    const clubSets: Record<ScoutRegionFocus, Set<string>> = {
      EUROPE: new Set(),
      SOUTH_AMERICA: new Set(),
      EASTERN_EUROPE: new Set(),
      NORTH_AMERICA: new Set(),
      AFRICA: new Set(),
      ASIA: new Set(),
    };

    Object.values(save.clubProfiles).forEach((c) => {
      if (countrySets[c.region]) {
        if (c.country) countrySets[c.region].add(c.country);
        if (c.league) compSets[c.region].add(c.league);
        clubSets[c.region].add(c.clubName);
      }
    });
    Object.values(save.players).forEach((p) => {
      if (countrySets[p.region]) {
        if (p.nationality) countrySets[p.region].add(p.nationality);
        if (p.league) compSets[p.region].add(p.league);
      }
    });

    (Object.keys(byRegion) as ScoutRegionFocus[]).forEach((r) => {
      byRegion[r] = {
        countries: Array.from(countrySets[r]).sort(),
        competitions: Array.from(compSets[r]).sort(),
        clubs: Array.from(clubSets[r]).sort(),
      };
    });
    return byRegion;
  }, [save.clubProfiles, save.players]);

  if (!dept.unlocked) {
    return (
      <div className="p-8 border border-[var(--border-color)] bg-[var(--bg-secondary)] max-w-3xl">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5 text-[var(--accent-primary)]" />
          </div>
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
              Scouting Department Locked · Senior Leadership Only
            </div>
            <h3 className="text-xl font-bold">
              Earn a Senior Leadership Appointment
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Department management unlocks when you are appointed at a club in senior leadership —{" "}
              <strong className="text-[var(--text-primary)]">Chief Scout</strong>,{" "}
              <strong className="text-[var(--text-primary)]">Head of Recruitment</strong>,{" "}
              <strong className="text-[var(--text-primary)]">Director of Recruitment</strong>, or{" "}
              <strong className="text-[var(--text-primary)]">Sporting Director</strong>{" "}
              (earned via formal Club Performance Reviews or club vacancy interviews, never XP alone).
            </p>
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono tabular-nums">
              <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                <div className="text-[10px] uppercase text-[var(--text-secondary)]">Current Rank</div>
                <div className="font-bold mt-0.5">{SCOUT_RANK_META[save.profile.rank].shortLabel}</div>
              </div>
              <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                <div className="text-[10px] uppercase text-[var(--text-secondary)]">Reputation</div>
                <div className="font-bold mt-0.5">{save.profile.reputation} / 74</div>
              </div>
              <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                <div className="text-[10px] uppercase text-[var(--text-secondary)]">Board Trust</div>
                <div className="font-bold mt-0.5">{save.employment.boardTrust} / 76</div>
              </div>
            </div>
            <div className="text-xs text-[var(--text-secondary)] pt-2">
              {save.employment.status !== "EMPLOYED"
                ? "You are currently operating independently. Build your portfolio, secure a club role, and climb into senior recruitment leadership to manage a full scouting staff."
                : "Once unlocked, you will hire and manage staff scouts, assign regional & competition mandates, allocate department budgets, review incoming staff reports, and steer the club shortlist."}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Department Budget & KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Department Budget / Mo
          </div>
          <div className="text-xl font-bold font-mono tabular-nums mt-1">
            €{dept.monthlyBudget.toLocaleString()}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
            {save.employment.clubName} Recruitment Desk
          </div>
        </div>
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Active Payroll
          </div>
          <div className="text-xl font-bold font-mono tabular-nums mt-1 text-[var(--accent-primary)]">
            €{monthlySpend.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
            €{remainingBudget.toLocaleString()} available
          </div>
        </div>
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Active Staff Scouts
          </div>
          <div className="text-xl font-bold font-mono tabular-nums mt-1">
            {dept.staffScouts.length}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
            Filing monthly regional reports
          </div>
        </div>
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Pending Staff Reports
          </div>
          <div className="text-xl font-bold font-mono tabular-nums mt-1 text-amber-600 dark:text-amber-400">
            {pendingReports.length}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
            Awaiting Chief Scout sign-off
          </div>
        </div>
      </div>

      {/* Department Budget Allocation Controls */}
      <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
          <div className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Department Resource Allocation (Travel · Analytics · Youth)
          </div>
          <span className="font-mono tabular-nums text-[11px] text-[var(--text-secondary)]">
            Active Split: {dept.budgetAllocation?.travelPct ?? 40}% Travel · {dept.budgetAllocation?.analyticsPct ?? 30}% Data · {dept.budgetAllocation?.youthPct ?? 30}% Youth
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <label className="space-y-1">
            <span className="text-[11px] text-[var(--text-secondary)]">Field Travel ({travelPct}%)</span>
            <input
              type="range"
              min={15}
              max={65}
              value={travelPct}
              onChange={(e) => setTravelPct(Number(e.target.value))}
              className="w-full"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-[var(--text-secondary)]">Video &amp; Analytics ({analyticsPct}%)</span>
            <input
              type="range"
              min={15}
              max={65}
              value={analyticsPct}
              onChange={(e) => setAnalyticsPct(Number(e.target.value))}
              className="w-full"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-[var(--text-secondary)]">Youth Network ({youthPct}%)</span>
            <input
              type="range"
              min={15}
              max={65}
              value={youthPct}
              onChange={(e) => setYouthPct(Number(e.target.value))}
              className="w-full"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              playSound("click");
              const res = allocateScoutingDepartmentBudget(save, {
                travelPct,
                analyticsPct,
                youthPct,
              });
              onUpdateSave(res.updatedSave);
              setDeptFeedback(res.message);
            }}
            className="px-3 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer whitespace-nowrap"
          >
            Apply Allocation
          </button>
        </div>
        {deptFeedback && (
          <div className="text-[11px] font-mono text-[var(--accent-primary)]">{deptFeedback}</div>
        )}
      </div>

      {/* Phase 3: Network Coverage Audit & Targeted Staff Report Dispatch */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
          <div className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Global Network Coverage &amp; Targeted Staff Commissions
          </div>
          <span className="font-mono text-[11px] text-[var(--accent-primary)] tabular-nums">
            {coverageAudit.coveredRegions.length}/6 Regions Covered · Avg Accuracy {coverageAudit.staffEfficiencyAvg}%
          </span>
        </div>
        <div className="text-[11px] text-[var(--text-secondary)]">
          {coverageAudit.summary}{" "}
          {coverageAudit.uncoveredRegions.length > 0 && (
            <span>
              Uncovered: <strong className="text-[var(--text-primary)]">{coverageAudit.uncoveredRegions.map((r) => REGION_META[r].short).join(", ")}</strong>
            </span>
          )}
        </div>
        {dept.staffScouts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <select
              value={reqScoutId || dept.staffScouts[0]?.id || ""}
              onChange={(e) => setReqScoutId(e.target.value)}
              className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]"
            >
              {dept.staffScouts.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.accuracyRating}% ACC)
                </option>
              ))}
            </select>
            <select
              value={reqMode}
              onChange={(e) => setReqMode(e.target.value as "PLAYER" | "REGION")}
              className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]"
            >
              <option value="PLAYER">Target Specific Player</option>
              <option value="REGION">Scan Region Focus</option>
            </select>
            {reqMode === "PLAYER" ? (
              <select
                value={reqPlayerId || sampleTargetPlayers[0]?.id || ""}
                onChange={(e) => setReqPlayerId(e.target.value)}
                className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]"
              >
                {sampleTargetPlayers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.position}, {p.age}y, {p.club})
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={reqRegion}
                onChange={(e) => setReqRegion(e.target.value as ScoutRegionFocus)}
                className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {REGION_META[r].label}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => {
                playSound("click");
                const sid = reqScoutId || dept.staffScouts[0]?.id;
                const pid = reqPlayerId || sampleTargetPlayers[0]?.id;
                if (!sid) return;
                const res = requestTargetedStaffReport(
                  save,
                  sid,
                  reqMode === "PLAYER" ? { type: "PLAYER", playerId: pid } : { type: "REGION", region: reqRegion },
                );
                onUpdateSave(res.updatedSave);
                setReqFeedback(res.message);
              }}
              className="px-3 py-1.5 font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
            >
              Commission Report
            </button>
          </div>
        )}
        {reqFeedback && <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">{reqFeedback}</div>}

        {/* Requested Reports & Colleague Comparisons */}
        {((save.requestedStaffReports || []).length > 0 || (save.colleagueComparisons || []).length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-color)]">
            {(save.requestedStaffReports || []).length > 0 && (
              <div className="space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--text-secondary)]">
                  Targeted Staff Reports ({save.requestedStaffReports!.length})
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {save.requestedStaffReports!.slice(0, 6).map((sr) => (
                    <div key={sr.id} className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => sr.playerId && onOpenDossier(sr.playerId)}
                          className="font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)] text-left"
                        >
                          {sr.targetLabel} · OVR {sr.estimatedOvrRange}
                        </button>
                        <span className="font-mono text-[10px] text-[var(--accent-primary)]">{sr.staffVerdict.replace(/_/g, " ")}</span>
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        By {sr.staffScoutName} ({sr.confidence}% conf) · {sr.comparedToUserNote}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(save.colleagueComparisons || []).length > 0 && (
              <div className="space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--text-secondary)]">
                  Colleague vs. User Assessment Comparisons ({save.colleagueComparisons!.length})
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {save.colleagueComparisons!.slice(0, 6).map((cmp) => (
                    <div key={cmp.id} className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenDossier(cmp.playerId)}
                          className="font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)] text-left"
                        >
                          {cmp.playerName} ({cmp.colleaguePosition})
                        </button>
                        <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                          You: {cmp.userVerdict} · {cmp.colleagueName}: {cmp.colleagueVerdict}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">{cmp.divergenceNote}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Incoming Staff Reports Queue */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-[var(--accent-primary)]" />
            Staff Scouting Reports Queue ({pendingReports.length} Unreviewed)
          </span>
        </div>
        {pendingReports.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--text-secondary)]">
            All staff reports reviewed. Advance into the next month to receive fresh discoveries from your scouts on the road.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {pendingReports.map((rep) => (
              <div
                key={rep.id}
                className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                    <span className="font-bold text-[var(--accent-primary)]">
                      {rep.staffScoutName}
                    </span>
                    <span>·</span>
                    <span>{formatScoutDate(rep.date)}</span>
                    <span>·</span>
                    <span>
                      {rep.playerPosition} · {rep.playerAge}y · {rep.playerClub}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDossier(rep.playerId)}
                    className="text-sm font-bold hover:text-[var(--accent-primary)] mt-0.5 text-left"
                  >
                    {rep.headline}
                  </button>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">{rep.summary}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      onUpdateSave(reviewStaffReport(save, rep.id, "SHORTLIST"));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Shortlist
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      onUpdateSave(reviewStaffReport(save, rep.id, "PERSONAL_FOLLOWUP"));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Follow Up
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      onUpdateSave(reviewStaffReport(save, rep.id, "DISMISS"));
                    }}
                    className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-red-600 dark:hover:text-red-400"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Staff Scouts Roster & Granular Global Assignments */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Network className="w-4 h-4 text-[var(--accent-primary)]" />
            Active Scouting Staff & Global Coverage ({dept.staffScouts.length})
          </span>
          {employerClub && (
            <span className="text-[11px] text-[var(--text-secondary)]">
              Club Territories:{" "}
              <strong className="text-[var(--text-primary)]">
                {(employerClub.geographicCoverage || [employerClub.region])
                  .map((r) => REGION_META[r].short)
                  .join(" · ")}
              </strong>
            </span>
          )}
        </div>
        {dept.staffScouts.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--text-secondary)]">
            No scouts currently on payroll. Hire candidates from the recruitment staff market below.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {dept.staffScouts.map((rawSt) => {
              const st = hydrateDepartmentScoutPhase4(rawSt);
              const relCheck = computeScoutReportReliability(st, st.assignedRegion, dept.budgetAllocation);
              const scopeOpts = regionalScopeOptions[st.assignedRegion];
              return (
                <div key={st.id} className="p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold">
                        {st.name}{" "}
                        <span className="text-xs font-normal text-[var(--text-secondary)]">
                          · {st.nationality} · {SPECIALIZATION_META[st.specialization].label}
                        </span>
                      </div>
                      <div className="text-xs font-mono tabular-nums text-[var(--text-secondary)] mt-0.5">
                        JPA {st.judgingAbility} · JPP {st.judgingPotential} · TAC {st.tacticalKnowledge} ·
                        Reliability {st.reliability ?? st.accuracyRating}% · Region Familiarity {relCheck.regionalFamiliarity}% · Eff. ACC {relCheck.effectiveAccuracy}% · Reports: {st.reportsSubmitted} · €
                        {st.monthlySalary.toLocaleString()}/mo
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                        Strengths: {(st.strengths || []).join(", ")} · Weaknesses: {(st.weaknesses || []).join(", ")}
                      </div>
                      {relCheck.unfamiliarWarning && (
                        <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400 mt-1">
                          Regional Mismatch Warning: {relCheck.note}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        onUpdateSave(fireDepartmentScout(save, st.id));
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[var(--border-color)] text-red-600 dark:text-red-400 hover:border-red-600 dark:hover:border-red-400 whitespace-nowrap shrink-0 self-start sm:self-center"
                      title="Release scout"
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                      Release
                    </button>
                  </div>

                  {/* Granular Assignment Controls: Region -> Country -> Competition -> Club + Focus */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                    <select
                      value={st.assignedRegion}
                      onChange={(e) => {
                        playSound("click");
                        const nextReg = e.target.value as ScoutRegionFocus;
                        const p4Res = assignDepartmentScoutPhase4(save, st.id, nextReg, st.assignedPriority);
                        onUpdateSave(
                          updateStaffScoutAssignment(
                            p4Res.updatedSave,
                            st.id,
                            nextReg,
                            st.assignedPriority,
                            { assignedCountry: "", assignedCompetition: "", assignedClub: "" },
                          ),
                        );
                        setDeptFeedback(p4Res.warning ? `${p4Res.message} ${p4Res.warning}` : p4Res.message);
                      }}
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                      title="Assigned Region"
                    >
                      {REGIONS.map((r) => (
                        <option key={r} value={r}>
                          Region: {REGION_META[r].short}
                        </option>
                      ))}
                    </select>

                    <select
                      value={st.assignedCountry || ""}
                      onChange={(e) => {
                        playSound("click");
                        onUpdateSave(
                          updateStaffScoutAssignment(save, st.id, st.assignedRegion, st.assignedPriority, {
                            assignedCountry: e.target.value,
                            assignedCompetition: st.assignedCompetition,
                            assignedClub: st.assignedClub,
                          }),
                        );
                      }}
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                      title="Specific Country / Nation"
                    >
                      <option value="">Country: Any in Region</option>
                      {scopeOpts.countries.map((ctry) => (
                        <option key={ctry} value={ctry}>
                          {ctry}
                        </option>
                      ))}
                    </select>

                    <select
                      value={st.assignedCompetition || ""}
                      onChange={(e) => {
                        playSound("click");
                        onUpdateSave(
                          updateStaffScoutAssignment(save, st.id, st.assignedRegion, st.assignedPriority, {
                            assignedCountry: st.assignedCountry,
                            assignedCompetition: e.target.value,
                            assignedClub: st.assignedClub,
                          }),
                        );
                      }}
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                      title="Specific Competition / Division"
                    >
                      <option value="">League: All Divisions</option>
                      {scopeOpts.competitions.map((lg) => (
                        <option key={lg} value={lg}>
                          {lg}
                        </option>
                      ))}
                    </select>

                    <select
                      value={st.assignedClub || ""}
                      onChange={(e) => {
                        playSound("click");
                        onUpdateSave(
                          updateStaffScoutAssignment(save, st.id, st.assignedRegion, st.assignedPriority, {
                            assignedCountry: st.assignedCountry,
                            assignedCompetition: st.assignedCompetition,
                            assignedClub: e.target.value,
                          }),
                        );
                      }}
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                      title="Specific Focus Club"
                    >
                      <option value="">Club: All Clubs</option>
                      {scopeOpts.clubs.map((cl) => (
                        <option key={cl} value={cl}>
                          {cl}
                        </option>
                      ))}
                    </select>

                    <select
                      value={st.assignedPriority}
                      onChange={(e) => {
                        playSound("click");
                        onUpdateSave(
                          updateStaffScoutAssignment(
                            save,
                            st.id,
                            st.assignedRegion,
                            e.target.value as DepartmentScout["assignedPriority"],
                            {
                              assignedCountry: st.assignedCountry,
                              assignedCompetition: st.assignedCompetition,
                              assignedClub: st.assignedClub,
                            },
                          ),
                        );
                      }}
                      className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                      title="Scouting Priority"
                    >
                      {PRIORITIES.map((pr) => (
                        <option key={pr} value={pr}>
                          Focus: {pr.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Hireable Staff Market */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-[var(--accent-primary)]" />
            Available Scouting Candidates ({dept.hireableCandidates.length})
          </span>
          <span className="text-[11px] font-mono text-[var(--text-secondary)]">
            Remaining Budget: €{remainingBudget.toLocaleString()}/mo
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4">
          {dept.hireableCandidates.map((cand) => {
            const affordable = cand.monthlySalary <= remainingBudget;
            return (
              <div
                key={cand.id}
                className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">
                    {cand.name} ·{" "}
                    <span className="text-[var(--accent-primary)]">
                      {SPECIALIZATION_META[cand.specialization].short}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {cand.nationality} · Default {REGION_META[cand.assignedRegion].short}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)] mt-1">
                    JPA {cand.judgingAbility} · JPP {cand.judgingPotential} · TAC {cand.tacticalKnowledge} · €
                    {cand.monthlySalary.toLocaleString()}/mo
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!affordable}
                  onClick={() => {
                    playSound("click");
                    onUpdateSave(hireDepartmentScout(save, cand.id));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-35 whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Hire
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
