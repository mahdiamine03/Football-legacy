import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  CheckCircle2,
  Compass,
  Eye,
  FileText,
  Lock,
  Plus,
  Send,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import type {
  AttributeRange,
  PlayerMonitoringStatus,
  ScoutCareerSave,
  ScoutObservationReport,
  ScoutPlayerKnowledge,
} from "../../types/scoutCareer";
import {
  addToClubShortlist,
  computePlayerPerformancePercentiles,
  createManualScoutReport,
  DISCOVERY_ARCHETYPE_META,
  evaluatePerformanceScoutGrade,
  evaluatePlayerTacticalFitForClub,
  formatScoutDate,
  getDivisionLabel,
  removeFromClubShortlist,
  schedulePlayerFollowUp,
  scoutPlayerDirectly,
  setPlayerMonitoringStatus,
  submitRecommendationToAssignment,
  togglePlayerWatchlist,
  updatePlayerPersonalNote,
} from "../../engine/ScoutCareerEngine";
import { submitFormalScoutRecommendation } from "../../engine/ScoutReworkEngine";
import { evaluateDeepTacticalCompatibility } from "../../engine/ScoutPhase3Engine";
import { ClubLogo } from "../ClubLogo";
import { CompetitionLogo } from "../CompetitionLogo";
import { RealPlayerImage } from "../RealPlayerImage";
import { playSound } from "../../utils/audio";

interface Props {
  save: ScoutCareerSave;
  playerId: string;
  initialTab?: "DOSSIER" | "WRITE_REPORT" | "REPORTS" | "TIMELINE";
  onClose: () => void;
  onUpdateSave: (save: ScoutCareerSave) => void;
}

const ATTR_LABELS: Record<string, string> = {
  finishing: "Finishing",
  passing: "Passing",
  dribbling: "Dribbling",
  firstTouch: "First Touch",
  tackling: "Tackling",
  crossing: "Crossing",
  vision: "Vision",
  composure: "Composure",
  positioning: "Positioning",
  workRate: "Work Rate",
  decisionMaking: "Decisions",
  leadership: "Leadership",
  pace: "Pace",
  acceleration: "Acceleration",
  stamina: "Stamina",
  strength: "Strength",
  agility: "Agility",
  aerial: "Aerial",
};

const TECH_KEYS = ["finishing", "passing", "dribbling", "firstTouch", "tackling", "crossing"] as const;
const MENT_KEYS = ["vision", "composure", "positioning", "workRate", "decisionMaking", "leadership"] as const;
const PHYS_KEYS = ["pace", "acceleration", "stamina", "strength", "agility", "aerial"] as const;

const PERF_GRADE_META: Record<
  ReturnType<typeof evaluatePerformanceScoutGrade>,
  { label: string; color: string }
> = {
  ELITE_IMPACT: { label: "Elite Output", color: "text-emerald-600 dark:text-emerald-400" },
  STRONG_OUTPUT: { label: "Strong Output", color: "text-[var(--accent-primary)]" },
  SOLID_CONTRIBUTOR: { label: "Solid Contributor", color: "text-[var(--text-primary)]" },
  INCONSISTENT: { label: "Inconsistent Form", color: "text-amber-600 dark:text-amber-400" },
  RAW_UNPROVEN: { label: "Small Sample", color: "text-[var(--text-secondary)]" },
};

const SCOUT_STAGES = [
  { stage: 1, title: "Stage 1 · Initial Read", unlocks: "Wide OVR/POT range & value band" },
  { stage: 2, title: "Stage 2 · Key Profile", unlocks: "Core role attributes & 2 traits" },
  { stage: 3, title: "Stage 3 · Deep Scouting", unlocks: "Mental attributes, consistency & big-match" },
  { stage: 4, title: "Stage 4 · Full Verdict", unlocks: "Tight ceiling, durability & all traits" },
] as const;

const PIPELINE_STAGES: Array<{ id: PlayerMonitoringStatus; label: string }> = [
  { id: "WATCHLIST", label: "Watchlist" },
  { id: "LONGLIST", label: "Longlist" },
  { id: "SHORTLIST", label: "Shortlist" },
  { id: "RECOMMENDED", label: "Recommended" },
  { id: "REJECTED", label: "Rejected" },
];

const REPORT_VERDICT_OPTIONS: Array<{
  id: ScoutObservationReport["recommendation"];
  label: string;
  desc: string;
}> = [
  { id: "SIGN_IMMEDIATELY", label: "Sign Immediately", desc: "Ready to improve the first XI right now" },
  { id: "PRIORITY_SHORTLIST", label: "Priority Shortlist", desc: "High-value target for next transfer window" },
  { id: "MONITOR_CLOSELY", label: "Monitor Closely", desc: "Promising signs — re-watch in upcoming matches" },
  { id: "DEPTH_OPTION", label: "Depth / Squad Option", desc: "Useful rotation or budget fallback profile" },
  { id: "PASS", label: "Pass / Do Not Pursue", desc: "Level, fit, or profile falls below requirement" },
];

const MANUAL_STRENGTH_TAGS = [
  "Composure under pressure",
  "Line-breaking passing",
  "Explosive acceleration",
  "Defensive anticipation",
  "Aerial dominance",
  "High work rate & pressing",
  "Clinical final-third instinct",
  "Strong weak-foot / ball control",
];

const MANUAL_CONCERN_TAGS = [
  "Needs physical maturation",
  "Inconsistent decision making",
  "Limited off-ball tracking",
  "Unproven at higher tempo",
  "Aerial vulnerability",
  "Narrow positional versatility",
];

export const ScoutPlayerDossierModal: React.FC<Props> = ({
  save,
  playerId,
  initialTab = "DOSSIER",
  onClose,
  onUpdateSave,
}) => {
  const player = save.players[playerId];
  const knowledge: ScoutPlayerKnowledge | undefined = save.knowledge[playerId];

  const [activeSubTab, setActiveSubTab] = useState<"DOSSIER" | "WRITE_REPORT" | "REPORTS" | "TIMELINE">(initialTab);
  const [noteDraft, setNoteDraft] = useState(knowledge?.personalNotes || "");
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(
    save.assignments.find((a) => a.status === "ACTIVE")?.id || "",
  );
  const [recNote, setRecNote] = useState("");
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // Manual Scouting Report Composer State
  const [reportVerdict, setReportVerdict] = useState<ScoutObservationReport["recommendation"]>(
    knowledge?.recommendationVerdict || "MONITOR_CLOSELY",
  );
  const [reportRole, setReportRole] = useState<string>(
    player?.playingStyle || `${player?.position || "Player"} Role`,
  );
  const [reportSummary, setReportSummary] = useState<string>("");
  const [reportTacticalNotes, setReportTacticalNotes] = useState<string>("");
  const [reportStrengths, setReportStrengths] = useState<string[]>([]);
  const [reportConcerns, setReportConcerns] = useState<string[]>([]);
  const [reportPipelineStatus, setReportPipelineStatus] = useState<PlayerMonitoringStatus>(
    knowledge?.monitoringStatus || (knowledge?.watched ? "WATCHLIST" : "WATCHLIST"),
  );

  const clubList = useMemo(
    () =>
      Object.values(save.clubProfiles).sort((a, b) => b.reputation - a.reputation),
    [save.clubProfiles],
  );

  const defaultEvalClub = useMemo(() => {
    if (save.employment.clubName && save.clubProfiles[save.employment.clubName]) {
      return save.employment.clubName;
    }
    return clubList[0]?.clubName || "";
  }, [save.employment.clubName, save.clubProfiles, clubList]);

  const [evalClubName, setEvalClubName] = useState<string>(defaultEvalClub);

  const activeAssignments = useMemo(
    () => save.assignments.filter((a) => a.status === "ACTIVE"),
    [save.assignments],
  );

  const isShortlisted = useMemo(
    () => save.shortlist.some((s) => s.playerId === playerId),
    [save.shortlist, playerId],
  );

  const perfGrade = useMemo(
    () => (player ? evaluatePerformanceScoutGrade(player) : "RAW_UNPROVEN"),
    [player],
  );

  const peerAnalysis = useMemo(
    () => (player ? computePlayerPerformancePercentiles(player, save.players) : null),
    [player, save.players],
  );

  const tacticalFit = useMemo(() => {
    if (!player) return null;
    const targetClub = save.clubProfiles[evalClubName] || save.clubProfiles[defaultEvalClub];
    if (!targetClub) return null;
    return {
      club: targetClub,
      eval: evaluatePlayerTacticalFitForClub(player, knowledge, targetClub),
      deepMatrix: evaluateDeepTacticalCompatibility(player, knowledge, targetClub),
    };
  }, [player, knowledge, evalClubName, defaultEvalClub, save.clubProfiles]);

  const radarData = useMemo(() => {
    if (!knowledge) return [];
    const avgOf = (obj: Record<string, AttributeRange | undefined>) => {
      const vals = Object.values(obj).filter(Boolean) as AttributeRange[];
      if (!vals.length) return 45;
      return Math.round(vals.reduce((s, r) => s + (r.min + r.max) / 2, 0) / vals.length);
    };
    const pickMid = (r?: AttributeRange) => (r ? Math.round((r.min + r.max) / 2) : 50);
    return [
      { axis: "Pace", val: pickMid(knowledge.revealedPhysical.pace) },
      { axis: "Passing", val: pickMid(knowledge.revealedTechnical.passing) },
      { axis: "Control", val: pickMid(knowledge.revealedTechnical.firstTouch) },
      { axis: "Physical", val: avgOf(knowledge.revealedPhysical as Record<string, AttributeRange | undefined>) },
      { axis: "Mental", val: avgOf(knowledge.revealedMental as Record<string, AttributeRange | undefined>) },
      { axis: "Impact", val: Math.round((knowledge.estOvrMin + knowledge.estOvrMax) / 2) },
    ];
  }, [knowledge]);

  if (!player) return null;

  const mins = Math.max(1, player.seasonMinutes ?? player.seasonApps * 78);
  const per90Factor = player.seasonApps > 0 ? 90 / mins : 0;
  const gaPer90 = (player.seasonGoals + player.seasonAssists) * per90Factor;
  const xgVal = player.seasonXG ?? 0;
  const xaVal = player.seasonXA ?? 0;
  const kpPer90 = (player.seasonKeyPasses ?? 0) * per90Factor;
  const defPer90 = ((player.seasonTackles ?? 0) + (player.seasonInterceptions ?? 0)) * per90Factor;
  const recentLog = player.recentMatchLog || [];
  const totalTraitsCount = (player.characteristics || []).length;
  const revealedTraits = knowledge?.revealedCharacteristics || [];
  const hiddenTraitsCount = Math.max(0, totalTraitsCount - revealedTraits.length);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setFeedbackToast(null), 3200);
  };

  const handleDeepenObservation = () => {
    playSound("click");
    const next = scoutPlayerDirectly(save, playerId, "COMPETITION_SCOUTING");
    onUpdateSave(next);
    showToast("Additional video & performance check completed.");
  };

  const handleToggleWatch = () => {
    playSound("click");
    if (!knowledge) {
      const scouted = scoutPlayerDirectly(save, playerId, "DATABASE_RESEARCH");
      onUpdateSave(togglePlayerWatchlist(scouted, playerId));
      showToast("Preliminary dossier opened & added to Watchlist.");
      return;
    }
    onUpdateSave(togglePlayerWatchlist(save, playerId));
    showToast(knowledge.watched ? "Removed from Watchlist." : "Added to Watchlist.");
  };

  const handleFollowUp = (days: number) => {
    playSound("click");
    onUpdateSave(schedulePlayerFollowUp(save, playerId, days));
    showToast(`Follow-up reassessment scheduled in ${days} days.`);
  };

  const handleToggleShortlist = () => {
    playSound("click");
    if (isShortlisted) {
      onUpdateSave(removeFromClubShortlist(save, playerId));
      showToast("Removed from Club Shortlist.");
    } else {
      onUpdateSave(addToClubShortlist(save, playerId));
      showToast("Added to Club Recruitment Shortlist.");
    }
  };

  const handleSubmitAssignment = () => {
    if (!selectedAssignmentId || !knowledge) return;
    playSound("click");
    if (save.employment.status === "EMPLOYED" && save.employment.clubName) {
      const formal = submitFormalScoutRecommendation(save, {
        playerId,
        assignmentId: selectedAssignmentId,
        verdict: "RECOMMEND",
        tacticalRationale:
          recNote.trim() ||
          `Fits ${save.employment.clubName}'s brief requirements (${player.playingStyle}).`,
        financialRationale: `Estimated valuation €${knowledge.estMarketValueMin}–${knowledge.estMarketValueMax}M (${player.contractYearsLeft}y left).`,
        mainStrengths: knowledge.strengths.slice(0, 3),
        mainRisks: knowledge.weaknesses.slice(0, 2),
        confidenceLevel: knowledge.confidence,
        additionalObservationsNeeded: knowledge.knowledgeStage < 3,
      });
      onUpdateSave(formal.updatedSave);
      setRecNote("");
      showToast(formal.message);
      return;
    }
    const next = submitRecommendationToAssignment(save, selectedAssignmentId, playerId, recNote);
    onUpdateSave(next);
    setRecNote("");
    showToast("Recommendation submitted to club recruitment desk.");
  };

  const handleSetPipelineStatus = (status: PlayerMonitoringStatus) => {
    playSound("click");
    const current = knowledge?.monitoringStatus || (knowledge?.watched ? "WATCHLIST" : "NONE");
    const nextStatus: PlayerMonitoringStatus = current === status ? "NONE" : status;
    onUpdateSave(setPlayerMonitoringStatus(save, playerId, nextStatus));
    showToast(
      nextStatus === "NONE"
        ? "Cleared from monitoring pipeline."
        : `Monitoring stage set to ${nextStatus}.`,
    );
  };

  const handleSaveManualReport = () => {
    playSound("click");
    let updated = createManualScoutReport(save, {
      playerId,
      recommendation: reportVerdict,
      suggestedRole: reportRole,
      summary: reportSummary,
      tacticalNotes: reportTacticalNotes,
      strengthsObserved: reportStrengths,
      weaknessesObserved: reportConcerns,
      monitoringStatus: reportPipelineStatus,
    });
    if (updated.employment.status === "EMPLOYED" && updated.employment.clubName) {
      const mappedVerdict =
        reportVerdict === "SIGN_IMMEDIATELY"
          ? "STRONGLY_RECOMMEND"
          : reportVerdict === "PRIORITY_SHORTLIST"
            ? "RECOMMEND"
            : reportVerdict === "MONITOR_CLOSELY"
              ? "MONITOR_FURTHER"
              : reportVerdict === "DEPTH_OPTION"
                ? "NOT_CURRENTLY_SUITABLE"
                : "DO_NOT_RECOMMEND";
      const formal = submitFormalScoutRecommendation(updated, {
        playerId,
        verdict: mappedVerdict,
        tacticalRationale: reportTacticalNotes || reportSummary || `Manual dossier assessment (${reportRole}).`,
        financialRationale: `Assessed via live/dossier scouting for ${updated.employment.clubName}.`,
        mainStrengths: reportStrengths,
        mainRisks: reportConcerns,
        confidenceLevel: knowledge?.knowledgeStage ? Math.min(95, 50 + knowledge.knowledgeStage * 11) : 68,
        additionalObservationsNeeded: reportVerdict === "MONITOR_CLOSELY",
      });
      updated = formal.updatedSave;
    }
    onUpdateSave(updated);
    setReportSummary("");
    setReportTacticalNotes("");
    setReportStrengths([]);
    setReportConcerns([]);
    setActiveSubTab("REPORTS");
    showToast("Scouting report filed & submitted to club recruitment recommendation pipeline.");
  };

  const renderRangeRow = (label: string, range?: AttributeRange) => {
    if (!range) {
      return (
        <div
          key={label}
          className="flex items-center justify-between py-1.5 text-xs border-b border-[var(--border-color)]/50 last:border-b-0"
        >
          <span className="text-[var(--text-secondary)]">{label}</span>
          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)]/70">
            <Lock className="w-3 h-3" />
            Unrevealed
          </span>
        </div>
      );
    }
    const mid = Math.round((range.min + range.max) / 2);
    const color =
      mid >= 82
        ? "text-emerald-600 dark:text-emerald-400"
        : mid >= 72
          ? "text-[var(--accent-primary)]"
          : "text-[var(--text-primary)]";
    return (
      <div
        key={label}
        className="flex items-center justify-between py-1.5 text-xs border-b border-[var(--border-color)]/50 last:border-b-0"
      >
        <span className="text-[var(--text-secondary)]">{label}</span>
        <span className={`font-mono tabular-nums font-bold ${color}`}>
          {range.min === range.max ? range.min : `${range.min}–${range.max}`}
        </span>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="scout-theme-shell scout-modal-frame w-full max-w-6xl max-h-[92vh] flex flex-col border border-[var(--border-color)] overflow-hidden">
        {/* Header */}
        <div className="scout-command-header p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4 min-w-0">
            <RealPlayerImage
              name={player.name}
              position={player.position}
              className="w-16 h-16 border border-[var(--border-color)] bg-[var(--bg-primary)] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                <span>{player.position}</span>
                {player.secondaryPositions.length > 0 && (
                  <span className="text-[var(--text-secondary)] font-normal">
                    / {player.secondaryPositions.join(", ")}
                  </span>
                )}
                <span>·</span>
                <span>{player.nationality}</span>
                <span>·</span>
                <span className="font-mono tabular-nums">{player.age} yrs</span>
                <span>·</span>
                <span className={PERF_GRADE_META[perfGrade].color}>
                  {PERF_GRADE_META[perfGrade].label}
                </span>
                {player.discoveryArchetype && (
                  <>
                    <span>·</span>
                    <span className="text-amber-600 dark:text-amber-400">
                      {DISCOVERY_ARCHETYPE_META[player.discoveryArchetype].shortLabel}
                    </span>
                  </>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold truncate mt-0.5">{player.name}</h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)] mt-1">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                  <ClubLogo clubName={player.club} year={save.currentDate.year} className="w-4 h-4 object-contain" />
                  {player.club}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CompetitionLogo competitionName={player.league} year={save.currentDate.year} className="w-4 h-4 object-contain" />
                  {player.league}
                  <span className="font-mono text-[11px]">
                    ({getDivisionLabel(player.divisionLevel)})
                  </span>
                </span>
                <span>
                  {player.height}cm · {player.preferredFoot} foot · {player.contractYearsLeft}y deal
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={handleDeepenObservation}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              {knowledge ? "Video & Data Check (€280)" : "Open Stage 1 Dossier (€280)"}
            </button>
            <button
              type="button"
              onClick={handleToggleWatch}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
            >
              {knowledge?.watched ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  Watching
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  Watchlist
                </>
              )}
            </button>
            {save.employment.status === "EMPLOYED" && knowledge && (
              <button
                type="button"
                onClick={handleToggleShortlist}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
              >
                {isShortlisted ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Shortlisted
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    Shortlist
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] shrink-0"
              aria-label="Close player dossier"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {feedbackToast && (
          <div className="px-5 py-2 bg-[var(--accent-primary)]/15 border-b border-[var(--accent-primary)]/40 text-xs font-semibold text-[var(--accent-primary)]">
            {feedbackToast}
          </div>
        )}

        {/* Sub-navigation + 5-Stage Monitoring Pipeline */}
        <div className="px-5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-5 overflow-x-auto">
            {[
              { id: "DOSSIER", label: "Performances, Abilities & Fit" },
              { id: "WRITE_REPORT", label: "Author Scouting Report" },
              { id: "REPORTS", label: `Historical Reports (${knowledge?.reports?.length || 0})` },
              { id: "TIMELINE", label: `Timeline (${knowledge?.watchTimeline?.length || 0})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playSound("click");
                  setActiveSubTab(t.id as "DOSSIER" | "WRITE_REPORT" | "REPORTS" | "TIMELINE");
                }}
                className={`py-2.5 font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeSubTab === t.id
                    ? "border-[var(--accent-primary)] text-[var(--accent-primary)]"
                    : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 py-1.5 overflow-x-auto">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mr-1 shrink-0">
              Pipeline:
            </span>
            {PIPELINE_STAGES.map((st) => {
              const current = knowledge?.monitoringStatus || (knowledge?.watched ? "WATCHLIST" : "NONE");
              const active = current === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSetPipelineStatus(st.id)}
                  className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? st.id === "REJECTED"
                        ? "border-red-500/60 bg-red-500/15 text-red-600 dark:text-red-400"
                        : "border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {activeSubTab === "DOSSIER" && (
            <>
              {/* ================================================================ */}
              {/* LAYER 1: MATCH PERFORMANCES & OUTPUT (ALWAYS VISIBLE FIRST)      */}
              {/* ================================================================ */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[var(--accent-primary)]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider">
                      1. Match Performances & Season Output ({save.seasonLabel})
                    </h3>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    Public competition telemetry · Evaluate match impact before spending budget on deeper scouting
                  </div>
                </div>

                {/* Performance KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono tabular-nums">
                  <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                      Apps / Mins
                    </div>
                    <div className="text-base font-bold mt-0.5">
                      {player.seasonApps}{" "}
                      <span className="text-xs font-normal text-[var(--text-secondary)]">
                        ({player.seasonMinutes ?? player.seasonApps * 78}')
                      </span>
                    </div>
                  </div>
                  <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                      {player.position === "GK" ? "Clean Sheets" : "Goals / Assists"}
                    </div>
                    <div className="text-base font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">
                      {player.position === "GK"
                        ? `${player.seasonCleanSheets ?? 0} CS`
                        : `${player.seasonGoals}G · ${player.seasonAssists}A`}
                    </div>
                    {player.position !== "GK" && (
                      <div className="text-[10px] text-[var(--text-secondary)]">
                        {gaPer90.toFixed(2)} G+A / 90
                      </div>
                    )}
                  </div>
                  <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                      xG / xA
                    </div>
                    <div className="text-base font-bold mt-0.5">
                      {xgVal.toFixed(2)} / {xaVal.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-[var(--text-secondary)]">
                      {player.seasonShots ?? 0} shots
                    </div>
                  </div>
                  <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                      Creation & Carry
                    </div>
                    <div className="text-base font-bold mt-0.5">
                      {kpPer90.toFixed(1)}{" "}
                      <span className="text-xs font-normal text-[var(--text-secondary)]">KP/90</span>
                    </div>
                    <div className="text-[10px] text-[var(--text-secondary)]">
                      {player.seasonDribbles ?? 0} dribbles won
                    </div>
                  </div>
                  <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                      Defense & Pass%
                    </div>
                    <div className="text-base font-bold mt-0.5">
                      {defPer90.toFixed(1)}{" "}
                      <span className="text-xs font-normal text-[var(--text-secondary)]">T+I/90</span>
                    </div>
                    <div className="text-[10px] text-[var(--text-secondary)]">
                      {player.seasonPassAccuracy ?? 80}% pass · {player.seasonDuelsWonPct ?? 54}% duels
                    </div>
                  </div>
                  <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                      Avg Rating / Form
                    </div>
                    <div className="text-base font-bold mt-0.5 text-[var(--accent-primary)]">
                      {player.avgMatchRating.toFixed(2)}{" "}
                      <span className="text-xs font-normal text-[var(--text-secondary)]">
                        / {(player.form ?? player.avgMatchRating).toFixed(2)}
                      </span>
                    </div>
                    <div className={`text-[10px] font-sans font-semibold ${PERF_GRADE_META[perfGrade].color}`}>
                      {PERF_GRADE_META[perfGrade].label}
                    </div>
                  </div>
                </div>

                {/* Position Peer Percentiles & Performance Evidence */}
                {peerAnalysis && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                    <div className="lg:col-span-8 p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-color)]/70">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                          Peer Percentile Benchmarks vs {peerAnalysis.posGroupLabel}
                        </span>
                        <span className="text-[10px] font-mono text-[var(--text-secondary)]">
                          {peerAnalysis.peerCount} peers in live world DB
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
                        {peerAnalysis.metrics.map((m) => {
                          const barColor =
                            m.percentile >= 80
                              ? "bg-emerald-500"
                              : m.percentile >= 60
                                ? "bg-[var(--accent-primary)]"
                                : m.percentile >= 40
                                  ? "bg-amber-500"
                                  : "bg-slate-500/60";
                          const txtColor =
                            m.percentile >= 80
                              ? "text-emerald-600 dark:text-emerald-400"
                              : m.percentile >= 60
                                ? "text-[var(--accent-primary)]"
                                : "text-[var(--text-secondary)]";
                          return (
                            <div key={m.key} className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="text-[var(--text-secondary)] truncate">{m.label}</span>
                                <span className="font-mono tabular-nums shrink-0">
                                  <span className="font-semibold text-[var(--text-primary)]">{m.rawDisplay}</span>
                                  <span className={`ml-2 font-bold ${txtColor}`}>
                                    {player.seasonApps > 0 ? `${m.percentile}th` : "—"}
                                  </span>
                                </span>
                              </div>
                              <div className="h-1.5 w-full bg-[var(--bg-primary)] border border-[var(--border-color)]/50 overflow-hidden">
                                <div
                                  className={`h-full transition-all ${barColor}`}
                                  style={{ width: `${player.seasonApps > 0 ? m.percentile : 0}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="lg:col-span-4 p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col justify-between gap-3">
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                          Performance Scouting Evidence
                        </div>
                        <ul className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {peerAnalysis.diagnostics.map((d, idx) => (
                            <li key={idx} className="text-[var(--text-primary)]">
                              · {d}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="pt-2 border-t border-[var(--border-color)] text-[11px] text-[var(--text-secondary)]">
                        Form & per-90 output are always public. Verify underlying attributes & traits below via scouting.
                      </div>
                    </div>
                  </div>
                )}

                {/* Recent Match Performance Log */}
                <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] overflow-x-auto">
                  <div className="px-4 py-2 border-b border-[var(--border-color)] flex items-center justify-between text-[11px]">
                    <span className="font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Recent Match Performance Log ({recentLog.length})
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      Driven by Football Legacy match engine
                    </span>
                  </div>
                  {recentLog.length === 0 ? (
                    <div className="px-4 py-4 text-xs text-[var(--text-secondary)]">
                      No match logs recorded yet this season. Advance the calendar or attend {player.club}'s next match to observe live output.
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border-color)] text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          <th className="py-2 px-3 font-semibold">Date</th>
                          <th className="py-2 px-3 font-semibold">Opponent</th>
                          <th className="py-2 px-3 font-semibold">Comp</th>
                          <th className="py-2 px-2 font-semibold text-center">Score</th>
                          <th className="py-2 px-2 font-semibold text-right">Min</th>
                          <th className="py-2 px-2 font-semibold text-right">G/A</th>
                          <th className="py-2 px-2 font-semibold text-right">xG/xA</th>
                          <th className="py-2 px-2 font-semibold text-right">KP</th>
                          <th className="py-2 px-2 font-semibold text-right">Tkl</th>
                          <th className="py-2 px-2 font-semibold text-right">Pass%</th>
                          <th className="py-2 px-3 font-semibold text-right">Rating</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-color)]/60 font-mono tabular-nums">
                        {recentLog.slice(0, 8).map((m, idx) => (
                          <tr
                            key={`${m.dateLabel}-${m.opponent}-${idx}`}
                            className={m.scoutedLive ? "bg-[var(--accent-primary)]/8" : ""}
                          >
                            <td className="py-2 px-3 text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
                              {m.dateLabel}
                              {m.scoutedLive && (
                                <span className="ml-1.5 font-sans text-[10px] font-bold uppercase text-[var(--accent-primary)]">
                                  LIVE
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 font-sans font-medium truncate max-w-[160px]">
                              {m.opponent}
                            </td>
                            <td className="py-2 px-3 font-sans text-[11px] text-[var(--text-secondary)] truncate max-w-[140px]">
                              {m.competition}
                            </td>
                            <td className="py-2 px-2 text-center whitespace-nowrap">{m.score}</td>
                            <td className="py-2 px-2 text-right text-[var(--text-secondary)]">
                              {m.minutes}'
                            </td>
                            <td className="py-2 px-2 text-right font-semibold">
                              {m.goals}/{m.assists}
                            </td>
                            <td className="py-2 px-2 text-right text-[var(--text-secondary)]">
                              {m.xg.toFixed(2)}/{m.xa.toFixed(2)}
                            </td>
                            <td className="py-2 px-2 text-right">{m.keyPasses}</td>
                            <td className="py-2 px-2 text-right">{m.tackles}</td>
                            <td className="py-2 px-2 text-right text-[var(--text-secondary)]">
                              {m.passAccuracy}%
                            </td>
                            <td
                              className={`py-2 px-3 text-right font-bold ${
                                m.rating >= 7.7
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : m.rating >= 6.8
                                    ? "text-[var(--text-primary)]"
                                    : "text-amber-600 dark:text-amber-400"
                              }`}
                            >
                              {m.rating.toFixed(1)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </section>

              {/* ================================================================ */}
              {/* LAYER 2: SCOUTED ABILITIES & FOG-OF-WAR                          */}
              {/* ================================================================ */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-[var(--accent-primary)]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider">
                      2. Scouted Ability Assessment & Attribute Ranges
                    </h3>
                  </div>
                  {knowledge && (
                    <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                      Stage {knowledge.knowledgeStage}/4 · {knowledge.confidence}% confidence ·{" "}
                      {knowledge.observedMatchCount ?? 0} live matches watched
                      {knowledge.competitionDifficultyTag && (
                        <>
                          {" · "}
                          <span
                            className={
                              knowledge.competitionDifficultyTag === "LIMITED_COVERAGE"
                                ? "text-amber-600 dark:text-amber-400 font-semibold"
                                : "text-[var(--text-secondary)]"
                            }
                          >
                            {knowledge.competitionDifficultyTag === "LIMITED_COVERAGE"
                              ? "Limited Lower-League Data (Live Bonus Active)"
                              : knowledge.competitionDifficultyTag === "REGIONAL_DATA"
                                ? "Regional Data Coverage"
                                : "High Media Coverage"}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Rival Scouts & Market Competition Strip */}
                {((player.rivalInterest && player.rivalInterest.length > 0) ||
                  knowledge?.discoveredBeforeRivals) && (
                  <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        Rival Club Tracking:
                      </span>
                      {player.rivalInterest && player.rivalInterest.length > 0 ? (
                        player.rivalInterest.map((rv, rIdx) => (
                          <span key={`${rv.clubName}-${rIdx}`} className="text-[11px]">
                            <span className="font-semibold text-[var(--text-primary)]">
                              {rv.clubName}
                            </span>{" "}
                            <span className="text-[var(--text-secondary)] font-mono">
                              ({rv.intensity.replace(/_/g, " ")})
                            </span>
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                          No rival clubs currently tracking this prospect
                        </span>
                      )}
                    </div>
                    {knowledge?.discoveredBeforeRivals && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        Early Discovery · Spotted Ahead of Rival Scouts
                      </span>
                    )}
                  </div>
                )}

                {/* 4-Stage Scouting Progression Roadmap */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                  {SCOUT_STAGES.map((st) => {
                    const currentStage = knowledge?.knowledgeStage ?? 0;
                    const unlocked = currentStage >= st.stage;
                    const isNext = currentStage + 1 === st.stage;
                    return (
                      <div
                        key={st.stage}
                        className={`p-2.5 border text-[11px] ${
                          unlocked
                            ? "border-emerald-500/45 bg-[var(--bg-secondary)]"
                            : isNext
                              ? "border-[var(--accent-primary)]/60 bg-[var(--bg-secondary)]"
                              : "border-[var(--border-color)] bg-[var(--bg-secondary)]/50 opacity-75"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 font-bold">
                          <span className={unlocked ? "text-emerald-600 dark:text-emerald-400" : isNext ? "text-[var(--accent-primary)]" : "text-[var(--text-secondary)]"}>
                            {st.title}
                          </span>
                          {unlocked ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <Lock className="w-3 h-3 text-[var(--text-secondary)] shrink-0" />
                          )}
                        </div>
                        <div className="text-[10px] text-[var(--text-secondary)] mt-0.5">{st.unlocks}</div>
                      </div>
                    );
                  })}
                </div>

                {!knowledge ? (
                  <div className="p-6 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-bold flex items-center gap-2">
                        <Lock className="w-4 h-4 text-[var(--accent-primary)]" />
                        Underlying Abilities & Traits Hidden Under Fog-of-War
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                        You can see {player.name}'s match output and peer percentiles above, but true OVR, potential ceiling, technical/mental/physical attributes, and on-pitch habits require live observation or a scouting check. Attend a {player.club} fixture in Matches for the fastest Stage 2–4 unlock.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDeepenObservation}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap shrink-0"
                    >
                      <Eye className="w-4 h-4" />
                      Open Stage 1 Dossier (€280)
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Top KPI Assessment Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          Knowledge Depth
                        </div>
                        <div className="text-lg font-bold font-mono tabular-nums mt-0.5 text-[var(--accent-primary)]">
                          Stage {knowledge.knowledgeStage}/4
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] font-mono">
                          {knowledge.confidence}% conf · {knowledge.observationCount} obs
                        </div>
                      </div>
                      <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          Est. Current Ability
                        </div>
                        <div className="text-lg font-bold font-mono tabular-nums mt-0.5">
                          {knowledge.estOvrMin === knowledge.estOvrMax
                            ? knowledge.estOvrMin
                            : `${knowledge.estOvrMin}–${knowledge.estOvrMax}`}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {knowledge.developmentTrajectory.replace(/_/g, " ")}
                        </div>
                      </div>
                      <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          Est. Potential
                        </div>
                        <div className="text-lg font-bold font-mono tabular-nums mt-0.5 text-emerald-600 dark:text-emerald-400">
                          {knowledge.estPotMin === knowledge.estPotMax
                            ? knowledge.estPotMin
                            : `${knowledge.estPotMin}–${knowledge.estPotMax}`}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {player.age <= 21 ? "High-upside age curve" : "Established profile"}
                        </div>
                      </div>
                      <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          Est. Value & Status
                        </div>
                        <div className="text-lg font-bold font-mono tabular-nums mt-0.5">
                          €{knowledge.estMarketValueMin}–{knowledge.estMarketValueMax}M
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {player.contractYearsLeft}y left · {player.transferStatus.replace(/_/g, " ")}
                        </div>
                      </div>
                      <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] col-span-2 sm:col-span-1">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          Scout Verdict
                        </div>
                        <div className="text-xs font-bold uppercase tracking-wider mt-1.5 text-[var(--accent-primary)]">
                          {knowledge.recommendationVerdict.replace(/_/g, " ")}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                          {knowledge.observedMatchCount ?? 0} live fixtures scouted
                        </div>
                      </div>
                    </div>

                    {/* Staged Attribute Grid + Radar */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] mb-2">
                            Technical
                          </div>
                          {TECH_KEYS.map((k) => renderRangeRow(ATTR_LABELS[k], knowledge.revealedTechnical[k]))}
                        </div>
                        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] mb-2">
                            Mental (Stage 3–4)
                          </div>
                          {MENT_KEYS.map((k) => renderRangeRow(ATTR_LABELS[k], knowledge.revealedMental[k]))}
                        </div>
                        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] mb-2">
                            Physical
                          </div>
                          {PHYS_KEYS.map((k) => renderRangeRow(ATTR_LABELS[k], knowledge.revealedPhysical[k]))}
                        </div>
                      </div>

                      <div className="lg:col-span-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 flex flex-col justify-between">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                            Estimated Attribute Shape
                          </div>
                          <div className="h-44 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <RadarChart data={radarData}>
                                <PolarGrid stroke="rgba(255,255,255,0.12)" />
                                <PolarAngleAxis
                                  dataKey="axis"
                                  tick={{ fill: "var(--text-secondary)", fontSize: 10 }}
                                />
                                <Radar
                                  name="Est"
                                  dataKey="val"
                                  stroke="var(--accent-primary)"
                                  fill="var(--accent-primary)"
                                  fillOpacity={0.28}
                                />
                              </RadarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                        <div className="text-xs border-t border-[var(--border-color)] pt-3 space-y-1.5">
                          <div>
                            <span className="text-[var(--text-secondary)]">Playing Style: </span>
                            <span className="font-semibold">{knowledge.playingStyleAssessment}</span>
                          </div>
                          <div>
                            <span className="text-[var(--text-secondary)]">System Suitability: </span>
                            <span className="font-semibold">{knowledge.tacticalSuitability.join(" · ")}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </section>

              {/* ================================================================ */}
              {/* LAYER 3: CHARACTERISTICS, MENTALITY & CLUB TACTICAL FIT          */}
              {/* ================================================================ */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[var(--accent-primary)]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider">
                    3. On-Pitch Characteristics, Mentality & Club Tactical Fit
                  </h3>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Left: Characteristics, Hidden Mentality, Strengths/Weaknesses, Medical, Notes */}
                  <div className="lg:col-span-6 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-4">
                    {/* Revealed On-Pitch Characteristics */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                          Observed Characteristics & Habits
                        </span>
                        <span className="text-[10px] font-mono text-[var(--text-secondary)]">
                          {revealedTraits.length}/{Math.max(revealedTraits.length, totalTraitsCount)} revealed
                        </span>
                      </div>
                      {revealedTraits.length === 0 ? (
                        <div className="text-xs text-[var(--text-secondary)] py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] px-3">
                          Scout this player live or open a Stage 1+ dossier to identify recurring tactical habits.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {revealedTraits.map((tr, idx) => (
                            <div
                              key={`${tr}-${idx}`}
                              className="px-3 py-2 text-xs font-medium border border-[var(--border-color)] bg-[var(--bg-primary)]"
                            >
                              {tr}
                            </div>
                          ))}
                          {hiddenTraitsCount > 0 && (
                            <div className="px-3 py-2 text-xs text-[var(--text-secondary)] border border-dashed border-[var(--border-color)] bg-[var(--bg-primary)]/50 flex items-center gap-1.5">
                              <Lock className="w-3 h-3 shrink-0" />
                              +{hiddenTraitsCount} hidden until Stage 4
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Stage 3-4 Hidden Mentality & Durability */}
                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--border-color)]">
                      <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          Consistency
                        </div>
                        <div className="text-xs font-semibold mt-1">
                          {knowledge?.revealedConsistencyLabel || (
                            <span className="text-[var(--text-secondary)] inline-flex items-center gap-1 font-normal">
                              <Lock className="w-3 h-3" /> Stage 3
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          Big Matches
                        </div>
                        <div className="text-xs font-semibold mt-1">
                          {knowledge?.revealedBigMatchLabel || (
                            <span className="text-[var(--text-secondary)] inline-flex items-center gap-1 font-normal">
                              <Lock className="w-3 h-3" /> Stage 3
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          Durability
                        </div>
                        <div className="text-xs font-semibold mt-1">
                          {knowledge?.revealedInjuryRiskLabel || (
                            <span className="text-[var(--text-secondary)] inline-flex items-center gap-1 font-normal">
                              <Lock className="w-3 h-3" /> Stage 4
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {knowledge && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border-color)]">
                          <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5">
                              Observed Strengths
                            </div>
                            <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                              {knowledge.strengths.map((s, i) => (
                                <li key={i}>+ {s}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1.5">
                              Observed Weaknesses
                            </div>
                            <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                              {knowledge.weaknesses.map((w, i) => (
                                <li key={i}>− {w}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Injury & Medical */}
                        <div className="pt-3 border-t border-[var(--border-color)] text-xs">
                          <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] text-[var(--text-secondary)] mb-1">
                            <ShieldAlert className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                            Medical & Injury History
                          </div>
                          {player.injuryStatus.injured ? (
                            <div className="text-red-600 dark:text-red-400 font-semibold">
                              Currently sidelined: {player.injuryStatus.type} ({player.injuryStatus.weeksRemaining} weeks left)
                            </div>
                          ) : (
                            <div className="text-emerald-600 dark:text-emerald-400">Fully fit and available for selection</div>
                          )}
                          {knowledge.knowledgeStage >= 3 && player.injuryHistory.length > 0 && (
                            <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                              Prior history:{" "}
                              {player.injuryHistory
                                .map((ih) => `${ih.type} (${ih.weeksOut}w, ${formatScoutDate(ih.date)})`)
                                .join(" · ")}
                            </div>
                          )}
                        </div>

                        {/* Personal Notes */}
                        <div className="pt-3 border-t border-[var(--border-color)]">
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                            Personal Scout Notes
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              placeholder="Add private tactical or contract reminder..."
                              className="flex-1 px-3 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] focus:border-[var(--accent-primary)] outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                playSound("click");
                                onUpdateSave(updatePlayerPersonalNote(save, playerId, noteDraft));
                                showToast("Personal note saved to dossier.");
                              }}
                              className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Right: Club Tactical Fit Matrix + Follow-Up + Recommendation */}
                  <div className="lg:col-span-6 space-y-4">
                    {tacticalFit && (
                      <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-color)]">
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                              Club Tactical & Profile Compatibility
                            </div>
                            <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                              Target Role: <span className="font-semibold text-[var(--text-primary)]">{tacticalFit.eval.matchedRoleTitle}</span>
                            </div>
                          </div>
                          <select
                            value={tacticalFit.club.clubName}
                            onChange={(e) => setEvalClubName(e.target.value)}
                            className="px-2.5 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none max-w-[220px]"
                          >
                            {save.employment.clubName && save.clubProfiles[save.employment.clubName] && (
                              <option value={save.employment.clubName}>
                                ★ {save.employment.clubName} (Employer)
                              </option>
                            )}
                            {clubList
                              .filter((c) => c.clubName !== save.employment.clubName)
                              .slice(0, 60)
                              .map((c, idx) => (
                                <option key={`${c.clubName}-${idx}`} value={c.clubName}>
                                  {c.clubName} ({c.formation})
                                </option>
                              ))}
                          </select>
                        </div>

                        {/* Fit Score & Verdict */}
                        <div className="flex items-center justify-between gap-3 p-3 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <ClubLogo
                              clubName={tacticalFit.club.clubName}
                              year={save.currentDate.year}
                              className="w-7 h-7 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">
                                {tacticalFit.club.clubName} · {tacticalFit.club.formation}
                              </div>
                              <div className="text-[11px] text-[var(--text-secondary)] truncate">
                                {tacticalFit.club.tacticalBlueprint?.buildUpStyle ||
                                  tacticalFit.club.tacticalPhilosophy}
                              </div>
                            </div>
                          </div>
                          <div className="text-right font-mono tabular-nums shrink-0">
                            <div
                              className={`text-base font-bold ${
                                tacticalFit.eval.verdict === "IDEAL_FIT"
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : tacticalFit.eval.verdict === "STRONG_FIT"
                                    ? "text-[var(--accent-primary)]"
                                    : tacticalFit.eval.verdict === "WORKABLE_FIT"
                                      ? "text-amber-600 dark:text-amber-400"
                                      : "text-red-600 dark:text-red-400"
                              }`}
                            >
                              {tacticalFit.eval.overallScore}/100
                            </div>
                            <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                              {tacticalFit.eval.verdict.replace(/_/g, " ")}
                            </div>
                          </div>
                        </div>

                        {/* Fit Checks */}
                        <div className="divide-y divide-[var(--border-color)]/60">
                          {tacticalFit.eval.checks.map((chk) => (
                            <div key={chk.label} className="py-2 flex items-start gap-2.5 text-xs">
                              {chk.status === "PASS" ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                              ) : chk.status === "WARN" ? (
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                              )}
                              <div className="min-w-0">
                                <span className="font-semibold">{chk.label}: </span>
                                <span className="text-[var(--text-secondary)]">{chk.detail}</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Phase 3: 9-Axis Deep Tactical Compatibility Matrix */}
                        <div className="pt-2.5 border-t border-[var(--border-color)] space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                            <span>9-Axis Tactical Compatibility Breakdown</span>
                            <span className="font-mono text-[var(--accent-primary)] tabular-nums">
                              Matrix {tacticalFit.deepMatrix.overallScore}/100
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                            {[
                              { label: "Formation", val: tacticalFit.deepMatrix.formationFit },
                              { label: "Playing Style", val: tacticalFit.deepMatrix.playingStyleFit },
                              { label: "Pressing", val: tacticalFit.deepMatrix.pressingFit },
                              { label: "Defensive Line", val: tacticalFit.deepMatrix.defensiveLineFit },
                              { label: "Build-Up", val: tacticalFit.deepMatrix.buildUpTransitionFit },
                              { label: "Role Demand", val: tacticalFit.deepMatrix.roleDemandFit },
                              { label: "Squad Depth", val: tacticalFit.deepMatrix.squadDepthNeed },
                              { label: "Mgr Preference", val: tacticalFit.deepMatrix.managerPreferenceFit },
                              { label: "Attr & Form", val: tacticalFit.deepMatrix.attributesAndFormFit },
                            ].map((ax) => (
                              <div key={ax.label} className="px-2 py-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-center justify-between gap-1">
                                <span className="text-[var(--text-secondary)] truncate">{ax.label}</span>
                                <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">{ax.val}</span>
                              </div>
                            ))}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)]">
                            {tacticalFit.deepMatrix.verdictSummary}
                          </div>
                        </div>

                        {/* Direct Club Tactical Role Attribute Floor & Trait Audit */}
                        {(() => {
                          const roleDemand =
                            tacticalFit.club.tacticalBlueprint?.keyRoleDemands.find(
                              (r) =>
                                r.position === player.position ||
                                player.secondaryPositions.includes(r.position),
                            ) || tacticalFit.club.tacticalBlueprint?.keyRoleDemands[0];
                          if (!roleDemand) return null;
                          const allRevealed: Record<string, AttributeRange | undefined> = {
                            ...(knowledge?.revealedTechnical || {}),
                            ...(knowledge?.revealedMental || {}),
                            ...(knowledge?.revealedPhysical || {}),
                          };
                          return (
                            <div className="pt-2.5 border-t border-[var(--border-color)] space-y-2">
                              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                                <span>Role Benchmark Audit ({roleDemand.roleTitle})</span>
                                <span className="font-mono text-[var(--accent-primary)]">
                                  {roleDemand.targetMetrics}
                                </span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {roleDemand.minAttributes.map((req) => {
                                  const rev = allRevealed[req.key];
                                  const mid = rev ? Math.round((rev.min + rev.max) / 2) : null;
                                  const meets = mid !== null && mid >= req.min;
                                  return (
                                    <div
                                      key={req.key}
                                      className="px-2.5 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[11px] flex items-center justify-between gap-2"
                                    >
                                      <span className="text-[var(--text-secondary)] truncate">
                                        {req.label} ≥ {req.min}
                                      </span>
                                      {rev ? (
                                        <span
                                          className={`font-mono font-bold shrink-0 ${
                                            meets
                                              ? "text-emerald-600 dark:text-emerald-400"
                                              : "text-amber-600 dark:text-amber-400"
                                          }`}
                                        >
                                          {rev.min === rev.max ? rev.min : `${rev.min}–${rev.max}`}
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-0.5 text-[10px] text-[var(--text-secondary)] shrink-0">
                                          <Lock className="w-2.5 h-2.5" />
                                          Scout
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {knowledge && (
                      <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                            <CalendarClock className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                            Schedule Follow-Up Observation
                          </span>
                          {knowledge.nextFollowUpDate && (
                            <span className="text-[11px] font-mono text-[var(--accent-primary)]">
                              Next: {formatScoutDate(knowledge.nextFollowUpDate)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {[14, 30, 60].map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => handleFollowUp(d)}
                              className="flex-1 py-2 text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
                            >
                              In {d} Days
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {knowledge && activeAssignments.length > 0 && (() => {
                      const activeAsg =
                        activeAssignments.find((a) => a.id === selectedAssignmentId) || activeAssignments[0];
                      const posMatch =
                        player.position === activeAsg.targetPosition ||
                        player.secondaryPositions.includes(activeAsg.targetPosition);
                      const ageMatch = player.age >= activeAsg.minAge && player.age <= activeAsg.maxAge;
                      const estMidVal = (knowledge.estMarketValueMin + knowledge.estMarketValueMax) / 2;
                      const budgetMatch = estMidVal <= activeAsg.budgetMax;
                      return (
                        <div className="border border-[var(--accent-primary)]/40 bg-[var(--bg-secondary)] p-4 space-y-3">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1.5">
                            <Send className="w-3.5 h-3.5" />
                            Assignment Fit Comparison &amp; Formal Recommendation
                          </div>
                          <select
                            value={activeAsg.id}
                            onChange={(e) => setSelectedAssignmentId(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                          >
                            {activeAssignments.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.title} — {a.targetPosition} (Age {a.minAge}–{a.maxAge} · ≤€{a.budgetMax}M)
                              </option>
                            ))}
                          </select>

                          {/* Criteria Fit Checklist */}
                          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono tabular-nums">
                            <div className="p-2 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                              <div className="text-[10px] font-sans text-[var(--text-secondary)]">Position</div>
                              <div className={`font-bold ${posMatch ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                                {player.position} {posMatch ? "✓" : `≠ ${activeAsg.targetPosition}`}
                              </div>
                            </div>
                            <div className="p-2 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                              <div className="text-[10px] font-sans text-[var(--text-secondary)]">Age Band</div>
                              <div className={`font-bold ${ageMatch ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                                {player.age}y {ageMatch ? "✓" : `(${activeAsg.minAge}–${activeAsg.maxAge})`}
                              </div>
                            </div>
                            <div className="p-2 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                              <div className="text-[10px] font-sans text-[var(--text-secondary)]">Budget Fit</div>
                              <div className={`font-bold ${budgetMatch ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                                €{knowledge.estMarketValueMin}–{knowledge.estMarketValueMax}M {budgetMatch ? "✓" : `> €${activeAsg.budgetMax}M`}
                              </div>
                            </div>
                          </div>

                          {(activeAsg.preferredRole || activeAsg.contractPreferences) && (
                            <div className="text-[11px] text-[var(--text-secondary)]">
                              {activeAsg.preferredRole && <span>Role: <strong className="text-[var(--text-primary)]">{activeAsg.preferredRole}</strong></span>}
                              {activeAsg.preferredRole && activeAsg.contractPreferences && <span> · </span>}
                              {activeAsg.contractPreferences && <span>{activeAsg.contractPreferences}</span>}
                            </div>
                          )}

                          <input
                            type="text"
                            value={recNote}
                            onChange={(e) => setRecNote(e.target.value)}
                            placeholder="Brief tactical & financial justification for club leadership..."
                            className="w-full px-3 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleSubmitAssignment}
                            className="w-full py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 cursor-pointer"
                          >
                            Submit Formal Recommendation
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </section>
            </>
          )}

          {activeSubTab === "WRITE_REPORT" && (
            <div className="space-y-5 max-w-4xl">
              <div className="p-4 border border-[var(--accent-primary)]/50 bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                    Author Personal Scouting Report · {player.name}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Record your independent judgment based on live match observation & competition data. Historical reports are preserved permanently so you can track how your evaluation evolves over time.
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums text-xs">
                  <div className="font-bold">
                    {knowledge
                      ? `Stage ${knowledge.knowledgeStage}/4 · ${knowledge.confidence}% conf`
                      : "Initial Field Report"}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {knowledge
                      ? `Est OVR ${knowledge.estOvrMin}–${knowledge.estOvrMax} · POT ${knowledge.estPotMin}–${knowledge.estPotMax}`
                      : `Form ${(player.form ?? player.avgMatchRating).toFixed(1)} · ${player.seasonApps} apps`}
                  </div>
                </div>
              </div>

              {/* 1. Recommendation Verdict */}
              <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  1. Scouting Recommendation Verdict
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  {REPORT_VERDICT_OPTIONS.map((opt) => {
                    const active = reportVerdict === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playSound("click");
                          setReportVerdict(opt.id);
                          if (opt.id === "PASS") setReportPipelineStatus("REJECTED");
                          else if (opt.id === "SIGN_IMMEDIATELY" || opt.id === "PRIORITY_SHORTLIST")
                            setReportPipelineStatus("SHORTLIST");
                          else if (reportPipelineStatus === "REJECTED") setReportPipelineStatus("WATCHLIST");
                        }}
                        className={`p-2.5 border text-left transition-colors ${
                          active
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/15"
                            : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]/50"
                        }`}
                      >
                        <div className={`text-xs font-bold ${active ? "text-[var(--accent-primary)]" : ""}`}>
                          {opt.label}
                        </div>
                        <div className="text-[10px] text-[var(--text-secondary)] mt-0.5 leading-snug">
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Role Suitability & Monitoring Stage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                <label className="block">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    2. Projected Role Suitability
                  </span>
                  <input
                    type="text"
                    value={reportRole}
                    onChange={(e) => setReportRole(e.target.value)}
                    placeholder="e.g., Press-resistant #6, Ball-playing CB, Inside Forward..."
                    className="mt-1.5 w-full px-3 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none focus:border-[var(--accent-primary)]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    3. Assign Monitoring Pipeline Stage
                  </span>
                  <select
                    value={reportPipelineStatus}
                    onChange={(e) => setReportPipelineStatus(e.target.value as PlayerMonitoringStatus)}
                    className="mt-1.5 w-full px-3 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                  >
                    {PIPELINE_STAGES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* 3. Observed Strengths & Concerns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Observed Strengths (Select Any)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {MANUAL_STRENGTH_TAGS.map((tag) => {
                      const active = reportStrengths.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            playSound("click");
                            setReportStrengths((prev) =>
                              prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag],
                            );
                          }}
                          className={`px-2 py-1 text-[11px] border transition-colors ${
                            active
                              ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold"
                              : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                          }`}
                        >
                          + {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Observed Concerns / Risks (Select Any)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {MANUAL_CONCERN_TAGS.map((tag) => {
                      const active = reportConcerns.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            playSound("click");
                            setReportConcerns((prev) =>
                              prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag],
                            );
                          }}
                          className={`px-2 py-1 text-[11px] border transition-colors ${
                            active
                              ? "border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold"
                              : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                          }`}
                        >
                          − {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4. Written Assessment */}
              <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-3">
                <label className="block">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    4. Executive Summary & Overall Judgment
                  </span>
                  <textarea
                    rows={3}
                    value={reportSummary}
                    onChange={(e) => setReportSummary(e.target.value)}
                    placeholder={`Summarize what you saw from ${player.name} on the pitch — current readiness, ceiling, and whether to pursue or re-watch...`}
                    className="mt-1.5 w-full px-3 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none focus:border-[var(--accent-primary)] resize-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    5. Tactical & Development Notes (Optional)
                  </span>
                  <textarea
                    rows={2}
                    value={reportTacticalNotes}
                    onChange={(e) => setReportTacticalNotes(e.target.value)}
                    placeholder="Best formation fit, defensive transitions, physical projection, or contract timing..."
                    className="mt-1.5 w-full px-3 py-2 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none focus:border-[var(--accent-primary)] resize-none"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-color)]">
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    Filing a manual report logs your assessment permanently, updates your portfolio, and earns scouting XP.
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveManualReport}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-widest bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    File Scouting Report
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === "REPORTS" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                <span className="text-xs text-[var(--text-secondary)]">
                  All past field notes and manual reports are preserved chronologically so you can compare how {player.name}'s evaluation evolved.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setActiveSubTab("WRITE_REPORT");
                  }}
                  className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  + Author New Report
                </button>
              </div>
              {!knowledge || knowledge.reports.length === 0 ? (
                <div className="p-8 text-center border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)]">
                  No reports filed for {player.name} yet. Attend a match or click Author New Report to file your first evaluation.
                </div>
              ) : (
                knowledge.reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <FileText className="w-4 h-4 text-[var(--accent-primary)]" />
                        <span>{rep.authorName}</span>
                        <span className="text-[var(--text-secondary)] font-normal">
                          ({rep.authorRole}) · {formatScoutDate(rep.date)}
                        </span>
                        {rep.isManualReport && (
                          <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">
                            · Manual Report
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-[var(--accent-primary)]">
                        Stage {rep.stageAtReport} · {rep.confidenceAtReport}% conf · OVR{" "}
                        {rep.estOvrRange.min}–{rep.estOvrRange.max} · POT {rep.estPotRange.min}–
                        {rep.estPotRange.max}
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed">{rep.summary}</p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {rep.tacticalNotes}
                    </p>
                    {(rep.strengthsObserved.length > 0 || rep.weaknessesObserved.length > 0) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                        {rep.strengthsObserved.length > 0 && (
                          <div className="text-emerald-700 dark:text-emerald-400">
                            <strong>Strengths:</strong> {rep.strengthsObserved.join(" · ")}
                          </div>
                        )}
                        {rep.weaknessesObserved.length > 0 && (
                          <div className="text-amber-700 dark:text-amber-400">
                            <strong>Concerns:</strong> {rep.weaknessesObserved.join(" · ")}
                          </div>
                        )}
                      </div>
                    )}
                    {rep.subjectiveNote && (
                      <div className="pt-1.5 border-t border-[var(--border-color)]/60 text-xs italic text-[var(--text-secondary)]">
                        <span className="not-italic font-semibold text-[var(--accent-primary)] mr-1.5">
                          Scout Judgment:
                        </span>
                        {rep.subjectiveNote}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {knowledge && activeSubTab === "TIMELINE" && (
            <div className="space-y-3">
              {knowledge.watchTimeline.length === 0 ? (
                <div className="p-8 text-center border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)]">
                  Add {player.name} to your Watchlist to record long-term debuts, breakthroughs, contract shifts, and value changes here.
                </div>
              ) : (
                knowledge.watchTimeline.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-start gap-3"
                  >
                    <Activity className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold">{ev.headline}</span>
                        <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                          {formatScoutDate(ev.date)}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">{ev.detail}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
