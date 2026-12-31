import React, { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FilePlus2,
  RefreshCw,
  Send,
  Shield,
  ShieldAlert,
} from "lucide-react";
import type {
  FormalRecommendationStatus,
  FormalRecommendationVerdict,
  ScoutCareerSave,
} from "../../types/scoutCareer";
import { formatScoutDate } from "../../engine/ScoutCareerEngine";
import {
  defendScoutRecommendation,
  provideFurtherRecommendationEvidence,
  submitFormalScoutRecommendation,
} from "../../engine/ScoutReworkEngine";
import { computeDecisionTimeFairnessAudit } from "../../engine/ScoutPhase3Engine";
import { computeTraceableScoutLedger } from "../../engine/ScoutPhase4Engine";
import { ClubLogo } from "../ClubLogo";

interface Props {
  save: ScoutCareerSave;
  onUpdateSave: (next: ScoutCareerSave) => void;
  onOpenDossier: (playerId: string) => void;
}

const STATUS_LABELS: Record<FormalRecommendationStatus, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  FURTHER_SCOUTING_REQUESTED: "Further Scouting Requested",
  APPROVED_FOR_RECRUITMENT: "Approved for Recruitment",
  REJECTED: "Rejected / Closed",
  ADDED_TO_SHORTLIST: "Added to Shortlist",
  NEGOTIATIONS_STARTED: "Negotiations Started",
  SIGNED: "Signed by Club",
  NO_LONGER_AVAILABLE: "No Longer Available",
};

const VERDICT_LABELS: Record<FormalRecommendationVerdict, string> = {
  STRONGLY_RECOMMEND: "Strongly Recommend",
  RECOMMEND: "Recommend",
  MONITOR_FURTHER: "Monitor Further",
  NOT_CURRENTLY_SUITABLE: "Not Currently Suitable",
  DO_NOT_RECOMMEND: "Do Not Recommend",
};

export const ScoutRecommendationsPipelinePanel: React.FC<Props> = ({
  save,
  onUpdateSave,
  onOpenDossier,
}) => {
  const composerRef = useRef<HTMLDivElement | null>(null);
  const knownPlayers = useMemo(
    () =>
      Object.values(save.knowledge)
        .map((k) => ({ k, p: save.players[k.playerId] }))
        .filter((x) => Boolean(x.p))
        .sort((a, b) => b.k.knowledgeStage - a.k.knowledgeStage),
    [save.knowledge, save.players],
  );

  const activeAssignments = useMemo(
    () => save.assignments.filter((a) => a.status === "ACTIVE"),
    [save.assignments],
  );

  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(knownPlayers[0]?.p.id || "");
  const [assignmentId, setAssignmentId] = useState<string>(activeAssignments[0]?.id || "");
  const [verdict, setVerdict] = useState<FormalRecommendationVerdict>("RECOMMEND");
  const [tacticalNote, setTacticalNote] = useState("");
  const [financialNote, setFinancialNote] = useState("");
  const [strengthsText, setStrengthsText] = useState("Composed under pressure, Strong tactical positioning");
  const [risksText, setRisksText] = useState("League tempo adaptation");
  const [confidence, setConfidence] = useState(74);
  const [moreObs, setMoreObs] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"ALL" | FormalRecommendationStatus>("ALL");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [evidenceDraftById, setEvidenceDraftById] = useState<Record<string, string>>({});
  const [expandedEvidenceId, setExpandedEvidenceId] = useState<string | null>(null);

  const recs = useMemo(() => {
    const all = save.formalRecommendations || [];
    if (statusFilter === "ALL") return all;
    return all.filter((r) => r.status === statusFilter);
  }, [save.formalRecommendations, statusFilter]);

  const traceableLedger = useMemo(() => computeTraceableScoutLedger(save), [save]);
  const ledgerCounts = useMemo(() => {
    const counts = {
      RECOMMENDED: 0,
      SHORTLISTED: 0,
      SIGNED: 0,
      PROVEN_SUCCESS: 0,
      REJECTED_OR_LOST: 0,
    };
    for (const row of traceableLedger) counts[row.stageReached] += 1;
    return counts;
  }, [traceableLedger]);

  const handleSubmit = () => {
    const pid = selectedPlayerId || knownPlayers[0]?.p.id;
    if (!pid) {
      setFeedback("Scout at least one player (via Match Center or Player Search) before submitting a formal recommendation.");
      return;
    }
    const res = submitFormalScoutRecommendation(save, {
      playerId: pid,
      assignmentId: assignmentId || undefined,
      verdict,
      tacticalRationale: tacticalNote,
      financialRationale: financialNote,
      mainStrengths: strengthsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      mainRisks: risksText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      confidenceLevel: confidence,
      additionalObservationsNeeded: moreObs,
    });
    onUpdateSave(res.updatedSave);
    setFeedback(res.message);
    setTacticalNote("");
    setFinancialNote("");
  };

  const handleDefend = (recId: string) => {
    const res = defendScoutRecommendation(save, recId);
    onUpdateSave(res.updatedSave);
    setFeedback(res.message);
  };

  const handleSubmitEvidence = (recId: string) => {
    const note = evidenceDraftById[recId] || "";
    const res = provideFurtherRecommendationEvidence(save, recId, note);
    onUpdateSave(res.updatedSave);
    setFeedback(res.message);
    setExpandedEvidenceId(null);
    setEvidenceDraftById((prev) => ({ ...prev, [recId]: "" }));
  };

  const handleRecommendAlternative = (linkedAssignmentId?: string, previousPlayerName?: string) => {
    if (linkedAssignmentId) {
      setAssignmentId(linkedAssignmentId);
    }
    setTacticalNote(
      previousPlayerName
        ? `Alternative target to ${previousPlayerName} addressing panel feedback on fit and budget.`
        : "",
    );
    setFeedback(
      previousPlayerName
        ? `Select an alternative scouted player above to replace ${previousPlayerName}.`
        : "Select an alternative scouted player above.",
    );
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      {/* Formal Submission Composer */}
      <div ref={composerRef} className="p-5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] font-bold">
              Formal Recruitment Dossier Submission
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Submit Structured Player Recommendation or Risk Warning
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Honest &ldquo;Do Not Recommend&rdquo; warnings on poor-fit or overpriced targets protect club budgets and earn leadership trust.
            </p>
          </div>
          <span className="text-xs font-mono text-[var(--text-secondary)]">
            {(save.formalRecommendations || []).length} total filed
          </span>
        </div>

        {feedback && (
          <div className="p-3 border border-[var(--accent-primary)]/45 bg-[var(--accent-primary)]/10 text-xs text-[var(--text-primary)]">
            {feedback}
          </div>
        )}

        {knownPlayers.length === 0 ? (
          <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-xs text-[var(--text-secondary)]">
            No scouted dossiers yet. Attend a match in <strong>Match Center</strong> or scout players in{" "}
            <strong>Player Search</strong> first.
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-semibold text-[var(--text-secondary)]">Scouted Player</span>
                <select
                  value={selectedPlayerId || knownPlayers[0]?.p.id || ""}
                  onChange={(e) => setSelectedPlayerId(e.target.value)}
                  className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                >
                  {knownPlayers.slice(0, 60).map(({ k, p }) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.position}, {p.age}y, {p.club}) — Stage {k.knowledgeStage}/4
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-[var(--text-secondary)]">Linked Assignment</span>
                <select
                  value={assignmentId}
                  onChange={(e) => setAssignmentId(e.target.value)}
                  className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                >
                  <option value="">Proactive Club Recommendation</option>
                  {activeAssignments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title} ({a.targetPosition})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-[var(--text-secondary)]">Formal Verdict</span>
                <select
                  value={verdict}
                  onChange={(e) => setVerdict(e.target.value as FormalRecommendationVerdict)}
                  className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 font-semibold"
                >
                  {(Object.keys(VERDICT_LABELS) as FormalRecommendationVerdict[]).map((v) => (
                    <option key={v} value={v}>
                      {VERDICT_LABELS[v]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-semibold text-[var(--text-secondary)]">Tactical Fit Rationale</span>
                <input
                  type="text"
                  value={tacticalNote}
                  onChange={(e) => setTacticalNote(e.target.value)}
                  placeholder="How player fits club formation, role, pressing & tempo..."
                  className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[var(--text-secondary)]">Financial &amp; Market Rationale</span>
                <input
                  type="text"
                  value={financialNote}
                  onChange={(e) => setFinancialNote(e.target.value)}
                  placeholder="Fee affordability, contract leverage, wage fit & resale value..."
                  className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[var(--text-secondary)]">Main Strengths (comma-separated)</span>
                <input
                  type="text"
                  value={strengthsText}
                  onChange={(e) => setStrengthsText(e.target.value)}
                  className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[var(--text-secondary)]">Main Risks (comma-separated)</span>
                <input
                  type="text"
                  value={risksText}
                  onChange={(e) => setRisksText(e.target.value)}
                  className="w-full px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2">
                  <span className="text-[var(--text-secondary)]">Confidence:</span>
                  <input
                    type="range"
                    min={25}
                    max={98}
                    value={confidence}
                    onChange={(e) => setConfidence(Number(e.target.value))}
                  />
                  <span className="font-mono font-bold">{confidence}%</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={moreObs}
                    onChange={(e) => setMoreObs(e.target.checked)}
                  />
                  <span className="text-[var(--text-secondary)]">Flag that more live observations are needed</span>
                </label>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className="px-5 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Submit to Recruitment Desk
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Traceable Recommendation-to-Outcome Ledger */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Verified Impact Ledger (Recommended vs. Shortlisted vs. Signed vs. Proven Success)
          </div>
          <span className="text-[11px] text-[var(--text-secondary)]">
            Observation alone never counts — only formal recommendations &amp; verified transfers
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono tabular-nums text-xs">
          <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">Recommended</div>
            <div className="text-base font-bold mt-0.5">{traceableLedger.length}</div>
          </div>
          <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">Shortlisted</div>
            <div className="text-base font-bold mt-0.5 text-[var(--accent-primary)]">{ledgerCounts.SHORTLISTED}</div>
          </div>
          <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">Signed</div>
            <div className="text-base font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">
              {ledgerCounts.SIGNED + ledgerCounts.PROVEN_SUCCESS}
            </div>
          </div>
          <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">Proven Success</div>
            <div className="text-base font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">
              {ledgerCounts.PROVEN_SUCCESS}
            </div>
          </div>
          <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">Rejected / Missed</div>
            <div className="text-base font-bold mt-0.5 text-rose-600 dark:text-rose-400">{ledgerCounts.REJECTED_OR_LOST}</div>
          </div>
        </div>
        {traceableLedger.length > 0 && (
          <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)] bg-[var(--bg-primary)] max-h-44 overflow-y-auto text-xs">
            {traceableLedger.slice(0, 10).map((row) => (
              <div key={row.recommendationId} className="px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenDossier(row.playerId)}
                    className="font-bold hover:text-[var(--accent-primary)] text-left"
                  >
                    {row.playerName} ({row.position})
                  </button>
                  <div className="text-[11px] text-[var(--text-secondary)]">{row.summary}</div>
                </div>
                <span className="font-mono text-[11px] font-bold text-[var(--accent-primary)] shrink-0">
                  {row.stageReached.replace(/_/g, " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 9-Stage Recommendation Pipeline Tracker */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-[var(--accent-primary)]" />
            Recommendation Lifecycle Pipeline ({recs.length})
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-2.5 py-1 text-xs border border-[var(--border-color)] bg-[var(--bg-primary)]"
          >
            <option value="ALL">All Statuses</option>
            {(Object.keys(STATUS_LABELS) as FormalRecommendationStatus[]).map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>

        <div className="divide-y divide-[var(--border-color)]">
          {recs.map((r) => {
            const canDefend =
              !r.scoutDefended &&
              (r.status === "UNDER_REVIEW" ||
                r.status === "FURTHER_SCOUTING_REQUESTED" ||
                r.status === "REJECTED");
            const needsEvidence =
              !r.additionalEvidenceSubmitted &&
              (r.status === "FURTHER_SCOUTING_REQUESTED" ||
                r.clubResponseType === "MORE_SCOUTING_REQUIRED" ||
                r.clubResponseType === "REQUEST_ADDITIONAL_INFO" ||
                r.status === "UNDER_REVIEW");
            return (
              <div key={r.id} className="p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <ClubLogo clubName={r.playerClub} year={save.currentDate.year} className="w-8 h-8 object-contain shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-[var(--text-primary)] flex flex-wrap items-center gap-2">
                        <span>{r.playerName}</span>
                        <span className="font-mono text-xs text-[var(--accent-primary)]">{r.playerPosition}</span>
                        <span className="font-mono text-xs text-[var(--text-secondary)]">
                          {r.playerAge}y · {r.playerClub}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        Verdict: <strong className="text-[var(--text-primary)]">{VERDICT_LABELS[r.verdict]}</strong> ·
                        Est. {r.estimatedFeeRange} ({r.affordabilityLabel.replace(/_/g, " ")}) · Resale {r.resalePotential} ·
                        Confidence {r.confidenceLevel}%
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        r.status === "SIGNED" || r.status === "APPROVED_FOR_RECRUITMENT"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : r.status === "REJECTED" || r.status === "NO_LONGER_AVAILABLE"
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-[var(--accent-primary)]"
                      }`}
                    >
                      {STATUS_LABELS[r.status]}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenDossier(r.playerId)}
                      className="px-2.5 py-1 border border-[var(--border-color)] hover:border-[var(--accent-primary)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Dossier
                    </button>
                  </div>
                </div>

                {/* Club Formal Response Box */}
                {r.clubResponseMessage && (
                  <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]/50 space-y-1">
                    <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--accent-primary)]">
                      Club Recruitment Response
                      {r.clubResponseType ? ` · ${r.clubResponseType.replace(/_/g, " ")}` : ""}
                    </div>
                    <div className="text-xs text-[var(--text-primary)] leading-relaxed">
                      {r.clubResponseMessage}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px] bg-[var(--bg-secondary)]/35 p-3 border border-[var(--border-color)]">
                  <div>
                    <strong className="text-[var(--text-primary)]">Manager:</strong>{" "}
                    <span className="text-[var(--text-secondary)]">{r.managerOpinion}</span>
                  </div>
                  <div>
                    <strong className="text-[var(--text-primary)]">Sporting Director:</strong>{" "}
                    <span className="text-[var(--text-secondary)]">{r.sportingDirectorOpinion}</span>
                  </div>
                  <div>
                    <strong className="text-[var(--text-primary)]">Board:</strong>{" "}
                    <span className="text-[var(--text-secondary)]">{r.boardOpinion}</span>
                  </div>
                </div>

                {/* Scout Interactive Follow-Up Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  {canDefend && (
                    <button
                      type="button"
                      onClick={() => handleDefend(r.id)}
                      className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      Defend Assessment
                    </button>
                  )}
                  {needsEvidence && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedEvidenceId((curr) => (curr === r.id ? null : r.id))
                      }
                      className="px-3 py-1.5 text-[11px] font-semibold border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 hover:border-[var(--accent-primary)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <FilePlus2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      Provide Further Evidence
                    </button>
                  )}
                  {r.status !== "SIGNED" && (
                    <button
                      type="button"
                      onClick={() => handleRecommendAlternative(r.assignmentId, r.playerName)}
                      className="px-3 py-1.5 text-[11px] font-semibold border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 hover:border-[var(--accent-primary)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Recommend Alternative
                    </button>
                  )}
                  {r.scoutDefended && (
                    <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                      · Assessment defended
                    </span>
                  )}
                  {r.additionalEvidenceSubmitted && (
                    <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                      · Follow-up evidence submitted
                    </span>
                  )}
                </div>

                {/* Inline Additional Evidence Submission */}
                {expandedEvidenceId === r.id && (
                  <div className="p-3 border border-[var(--accent-primary)]/45 bg-[var(--bg-secondary)]/40 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={evidenceDraftById[r.id] || ""}
                      onChange={(e) =>
                        setEvidenceDraftById((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      placeholder="Add live-match tactical observation, contract leverage, or physical verification..."
                      className="flex-1 px-3 py-1.5 text-xs border border-[var(--border-color)] bg-[var(--bg-primary)] outline-none focus:border-[var(--accent-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => handleSubmitEvidence(r.id)}
                      className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Send Follow-Up Evidence
                    </button>
                  </div>
                )}

                {r.accuracyAuditFeedback && (
                  <div className="p-2.5 border border-emerald-500/35 bg-emerald-500/8 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <strong>Scout Accuracy Audit ({r.accuracyAuditScore}/100):</strong> {r.accuracyAuditFeedback}
                    </span>
                  </div>
                )}

                {(() => {
                  const audit =
                    r.decisionTimeAudit ||
                    computeDecisionTimeFairnessAudit(
                      r,
                      save.players[r.playerId],
                      save.knowledge[r.playerId],
                      save.clubProfiles[r.targetClubName],
                    );
                  return (
                    <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]/30 space-y-1 text-[11px]">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                        <span className="uppercase tracking-wider font-bold text-[var(--text-primary)]">
                          Decision-Time Fairness Audit · Stage {audit.submittedStage}/4
                        </span>
                        <span className="tabular-nums text-[var(--accent-primary)] font-bold">
                          Process {audit.processQualityScore}/100 · Outcome {audit.realizedOutcomeScore}/100
                        </span>
                      </div>
                      <div className="text-[var(--text-secondary)]">
                        {audit.fairVerdict} · Affordability at filing: {audit.affordabilityAtTime}
                      </div>
                    </div>
                  );
                })()}

                <div className="text-[11px] text-[var(--text-secondary)] flex flex-wrap gap-x-4 gap-y-1">
                  <span>Submitted {formatScoutDate(r.dateSubmitted)}</span>
                  <span>Latest: {r.statusHistory[0]?.note}</span>
                </div>
              </div>
            );
          })}

          {recs.length === 0 && (
            <div className="py-10 text-center text-xs text-[var(--text-secondary)]">
              <ShieldAlert className="w-6 h-6 mx-auto mb-2 opacity-40" />
              No formal recommendations filed yet. Submit a player dossier above to track its lifecycle through club recruitment.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
