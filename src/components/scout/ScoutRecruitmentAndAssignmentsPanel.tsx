import React, { useMemo, useState } from "react";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  Globe,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import type {
  BoardReviewActionType,
  ClubRecruitmentStrategyConfig,
  MeetingActionType,
  ScoutCareerSave,
  ScoutRegionFocus,
  ShortlistEntry,
} from "../../types/scoutCareer";
import {
  computeBoardSatisfactionFactors,
  createPersonalScoutingProject,
  formatScoutDate,
  getDivisionLabel,
  getWindowPhaseLabel,
  holdRecruitmentMeeting,
  REGION_META,
  removeFromClubShortlist,
  requestBoardroomReview,
  resolveBoardReviewAction,
  submitRecommendationToAssignment,
} from "../../engine/ScoutCareerEngine";
import {
  generateScheduledRecruitmentMeeting,
  resolveScheduledMeetingAction,
} from "../../engine/ScoutPhase3Engine";
import {
  hasDirectorPlanAuthority,
  hasRecruitmentStrategyAuthority,
  manageShortlistPriority,
  mediateRecruitmentDisagreement,
  setClubRecruitmentStrategy,
  submitDirectorStrategicPlan,
} from "../../engine/ScoutPhase4Engine";
import { formatPersonalityTag } from "../../engine/IndustryCharactersEngine";
import { ClubLogo } from "../ClubLogo";
import { playSound } from "../../utils/audio";
import { ClubTacticsBlueprintCard } from "./ClubTacticsBlueprintCard";

interface Props {
  save: ScoutCareerSave;
  mode: "ASSIGNMENTS" | "RECRUITMENT";
  onUpdateSave: (save: ScoutCareerSave) => void;
  onOpenDossier: (playerId: string) => void;
  onSearchProfile?: (position: string, maxAge: number, clubName?: string) => void;
}

export const ScoutRecruitmentAndAssignmentsPanel: React.FC<Props> = ({
  save,
  mode,
  onUpdateSave,
  onOpenDossier,
  onSearchProfile,
}) => {
  const [selectedCandidateByAsg, setSelectedCandidateByAsg] = useState<Record<string, string>>({});
  const [noteByAsg, setNoteByAsg] = useState<Record<string, string>>({});
  const [showNewProjectForm, setShowNewProjectForm] = useState(false);
  const [projTitle, setProjTitle] = useState("");
  const [projPos, setProjPos] = useState("CM");
  const [projMaxAge, setProjMaxAge] = useState(22);
  const [projBudget, setProjBudget] = useState(15);
  const [projRegion, setProjRegion] = useState<ScoutRegionFocus>(
    save.profile.preferredRegions[0] || "EUROPE",
  );
  const [projDuration, setProjDuration] = useState(28);
  const [boardPitchPlayerId, setBoardPitchPlayerId] = useState<string>("");
  const [boardRegionProposal, setBoardRegionProposal] = useState<ScoutRegionFocus>("EASTERN_EUROPE");
  const [meetingPlayerId, setMeetingPlayerId] = useState<string>("");
  const [meetingRegion, setMeetingRegion] = useState<ScoutRegionFocus>("SOUTH_AMERICA");
  const [meetingNote, setMeetingNote] = useState<string>("");
  const [meetingFeedback, setMeetingFeedback] = useState<string | null>(null);
  const [stratMode, setStratMode] = useState<ClubRecruitmentStrategyConfig["mode"]>(
    save.recruitmentStrategy?.mode || "BALANCED_VALUE",
  );
  const [stratMaxAge, setStratMaxAge] = useState<number>(
    save.recruitmentStrategy?.maxTargetAge ?? 26,
  );
  const [stratMaxFee, setStratMaxFee] = useState<number>(
    save.recruitmentStrategy?.maxTransferFeeM ?? 20,
  );
  const [stratYouthQuota, setStratYouthQuota] = useState<number>(
    save.recruitmentStrategy?.youthQuotaPct ?? 35,
  );
  const [stratFeedback, setStratFeedback] = useState<string | null>(null);
  const [planTitle, setPlanTitle] = useState<string>("");
  const [planFinish, setPlanFinish] = useState<string>("Top-half consolidation & European push");
  const [planAcademyPct, setPlanAcademyPct] = useState<number>(30);
  const [planSpendCap, setPlanSpendCap] = useState<number>(25);
  const [planDeptBudget, setPlanDeptBudget] = useState<number>(
    Math.max(12000, Math.round((save.department.monthlyBudget || 18000) * 1.15)),
  );
  const [planStaffCap, setPlanStaffCap] = useState<number>(5);
  const [planFeedback, setPlanFeedback] = useState<string | null>(null);

  const employedClub = save.employment.clubName
    ? save.clubProfiles[save.employment.clubName]
    : null;

  const boardFactors = useMemo(
    () => (employedClub ? computeBoardSatisfactionFactors(save) : null),
    [employedClub, save],
  );

  const unmappedRegions = useMemo(() => {
    const allRegions = Object.keys(REGION_META) as ScoutRegionFocus[];
    const covered = employedClub?.geographicCoverage || [];
    const remaining = allRegions.filter((r) => !covered.includes(r));
    return remaining.length > 0 ? remaining : allRegions;
  }, [employedClub]);

  const employerLeagueTable = employedClub
    ? save.leagueStandings?.[employedClub.league] || []
    : [];
  const employerStanding = employedClub
    ? employerLeagueTable.find((e) => e.clubName === employedClub.clubName)
    : undefined;

  const knownPlayers = useMemo(() => {
    return Object.keys(save.knowledge)
      .map((id) => ({
        player: save.players[id],
        knowledge: save.knowledge[id],
      }))
      .filter((x) => Boolean(x.player))
      .sort((a, b) => b.knowledge.estOvrMax - a.knowledge.estOvrMax);
  }, [save.knowledge, save.players]);

  const activeAssignments = useMemo(
    () => save.assignments.filter((a) => a.status === "ACTIVE"),
    [save.assignments],
  );
  const pastAssignments = useMemo(
    () => save.assignments.filter((a) => a.status !== "ACTIVE"),
    [save.assignments],
  );

  if (mode === "ASSIGNMENTS") {
    return (
      <div className="space-y-6">
        {/* Club Tactics, Season Goals & Profile Requirements */}
        {employedClub ? (
          <ClubTacticsBlueprintCard
            club={employedClub}
            standingEntry={employerStanding}
            leagueSize={employerLeagueTable.length || undefined}
            isEmployer
            clubSquadPlayers={Object.values(save.players).filter(
              (p) => p.club === employedClub.clubName,
            )}
            onInspectPlayer={onOpenDossier}
            onSearchProfile={onSearchProfile}
          />
        ) : (
          <div className="p-6 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold">
                {save.employment.status === "UNEMPLOYED"
                  ? "Unemployed · Seeking Club Appointment"
                  : "Operating as an Independent Scout"}
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Complete paid freelance scouting commissions below to earn personal funds and build reputation, launch personal scouting projects, or apply to clubs in the Career & Clubs tabs.
              </p>
            </div>
            <Briefcase className="w-7 h-7 text-[var(--accent-primary)] shrink-0" />
          </div>
        )}

        {/* Active Assignments & Personal Projects */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[var(--accent-primary)]" />
              Active Recruitment Briefs & Personal Projects ({activeAssignments.length})
            </h3>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                setShowNewProjectForm((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              {showNewProjectForm ? "Cancel Project" : "New Personal Project"}
            </button>
          </div>

          {showNewProjectForm && (
            <div className="p-4 border border-[var(--accent-primary)]/60 bg-[var(--bg-secondary)] space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Create Personal Scouting Project
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
                <input
                  type="text"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  placeholder="Project title (e.g. U21 Ball-Playing CB)"
                  className="lg:col-span-2 px-3 py-2 bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none focus:border-[var(--accent-primary)]"
                />
                <select
                  value={projPos}
                  onChange={(e) => setProjPos(e.target.value)}
                  className="px-2.5 py-2 bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                >
                  {["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"].map((pos) => (
                    <option key={pos} value={pos}>
                      Pos: {pos}
                    </option>
                  ))}
                </select>
                <select
                  value={projMaxAge}
                  onChange={(e) => setProjMaxAge(Number(e.target.value))}
                  className="px-2.5 py-2 bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                >
                  {[19, 21, 23, 26, 30].map((age) => (
                    <option key={age} value={age}>
                      Max {age}y
                    </option>
                  ))}
                </select>
                <select
                  value={projBudget}
                  onChange={(e) => setProjBudget(Number(e.target.value))}
                  className="px-2.5 py-2 bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                >
                  {[5, 10, 15, 25, 45, 80].map((b) => (
                    <option key={b} value={b}>
                      Max €{b}M
                    </option>
                  ))}
                </select>
                <select
                  value={projRegion}
                  onChange={(e) => setProjRegion(e.target.value as ScoutRegionFocus)}
                  className="px-2.5 py-2 bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                >
                  {(Object.keys(REGION_META) as ScoutRegionFocus[]).map((r) => (
                    <option key={r} value={r}>
                      {REGION_META[r].short}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>Target Deadline:</span>
                  <select
                    value={projDuration}
                    onChange={(e) => setProjDuration(Number(e.target.value))}
                    className="px-2.5 py-1 bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none text-[var(--text-primary)]"
                  >
                    <option value={21}>3 Weeks (+21d)</option>
                    <option value={28}>1 Month (+28d)</option>
                    <option value={56}>2 Months (+56d)</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    onUpdateSave(
                      createPersonalScoutingProject(save, {
                        title: projTitle || `${projPos} Talent Identification`,
                        targetPosition: projPos,
                        maxAge: projMaxAge,
                        budgetMax: projBudget,
                        preferredRegion: projRegion,
                        durationDays: projDuration,
                      }),
                    );
                    setProjTitle("");
                    setShowNewProjectForm(false);
                  }}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90"
                >
                  Launch Project
                </button>
              </div>
            </div>
          )}

          {activeAssignments.length === 0 ? (
            <div className="p-8 text-center border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)]">
              No active briefs right now. Click New Personal Project above to start your own scouting mandate, or sign with a club to receive official assignments.
            </div>
          ) : (
            activeAssignments.map((asg) => {
              const matchingCandidates = knownPlayers.filter(
                (x) =>
                  (x.player.position === asg.targetPosition ||
                    x.player.secondaryPositions.includes(asg.targetPosition)) &&
                  x.player.club !== asg.clubName &&
                  !asg.recommendations.some((r) => r.playerId === x.player.id),
              );
              const fallbackCandidates =
                matchingCandidates.length > 0
                  ? matchingCandidates
                  : knownPlayers.filter(
                      (x) =>
                        x.player.club !== asg.clubName &&
                        !asg.recommendations.some((r) => r.playerId === x.player.id),
                    );
              const chosenId = selectedCandidateByAsg[asg.id] || fallbackCandidates[0]?.player.id || "";

              return (
                <div
                  key={asg.id}
                  className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[var(--border-color)] pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                        <span className="text-[var(--accent-primary)]">{asg.targetPosition}</span>
                        <span>·</span>
                        <span
                          className={
                            asg.priority === "CRITICAL"
                              ? "text-red-600 dark:text-red-400"
                              : "text-amber-600 dark:text-amber-400"
                          }
                        >
                          {asg.priority} Priority
                        </span>
                        {asg.isFreelanceCommission && (
                          <>
                            <span>·</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                              Freelance Commission · +€{(asg.commissionReward || 0).toLocaleString()} Fee
                            </span>
                          </>
                        )}
                        <span>·</span>
                        <span className="text-[var(--text-secondary)]">Issued by {asg.issuedBy}</span>
                      </div>
                      <h4 className="text-base font-bold mt-0.5">{asg.title}</h4>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        {asg.desiredProfile} · Tactical preference: {asg.tacticalPreference}
                      </p>
                    </div>
                    <div className="text-right font-mono tabular-nums text-xs shrink-0">
                      <div className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        Due {formatScoutDate(asg.deadlineDate)}
                      </div>
                      <div className="text-[var(--text-secondary)] mt-0.5">
                        Age {asg.minAge}–{asg.maxAge} · Budget ≤ €{asg.budgetMax}M
                      </div>
                    </div>
                  </div>

                  {/* Key Traits, Detailed Requirements + Search Jump */}
                  <div className="space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {asg.preferredRole ? `Target Role: ${asg.preferredRole}` : "Key Requirements:"}
                        </span>
                        {asg.keyTraits.map((tr, idx) => (
                          <span key={`${tr}-${idx}`}>· {tr}</span>
                        ))}
                      </div>
                      {onSearchProfile && (
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            onSearchProfile(asg.targetPosition, asg.maxAge);
                          }}
                          className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Find Matching {asg.targetPosition}s →
                        </button>
                      )}
                    </div>

                    {(asg.tacticalProfile ||
                      (asg.technicalRequirements && asg.technicalRequirements.length > 0) ||
                      (asg.physicalRequirements && asg.physicalRequirements.length > 0) ||
                      (asg.mentalRequirements && asg.mentalRequirements.length > 0) ||
                      asg.contractPreferences) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-[var(--border-color)]/70 text-[11px]">
                        {asg.technicalRequirements && asg.technicalRequirements.length > 0 && (
                          <div>
                            <div className="font-bold uppercase tracking-wider text-[10px] text-[var(--text-secondary)]">
                              Technical Focus
                            </div>
                            <div className="text-[var(--text-primary)] mt-0.5">
                              {asg.technicalRequirements.join(" · ")}
                            </div>
                          </div>
                        )}
                        {asg.physicalRequirements && asg.physicalRequirements.length > 0 && (
                          <div>
                            <div className="font-bold uppercase tracking-wider text-[10px] text-[var(--text-secondary)]">
                              Physical Profile
                            </div>
                            <div className="text-[var(--text-primary)] mt-0.5">
                              {asg.physicalRequirements.join(" · ")}
                            </div>
                          </div>
                        )}
                        {asg.mentalRequirements && asg.mentalRequirements.length > 0 && (
                          <div>
                            <div className="font-bold uppercase tracking-wider text-[10px] text-[var(--text-secondary)]">
                              Mental Traits
                            </div>
                            <div className="text-[var(--text-primary)] mt-0.5">
                              {asg.mentalRequirements.join(" · ")}
                            </div>
                          </div>
                        )}
                        {(asg.contractPreferences || asg.tacticalProfile) && (
                          <div>
                            <div className="font-bold uppercase tracking-wider text-[10px] text-[var(--text-secondary)]">
                              Contract &amp; System
                            </div>
                            <div className="text-[var(--text-primary)] mt-0.5">
                              {[asg.contractPreferences, asg.tacticalProfile].filter(Boolean).join(" · ")}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Submit Recommendation Form */}
                  <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                      Submit Scouted Candidate ({asg.recommendations.length}/3 Submitted)
                    </div>
                    {fallbackCandidates.length === 0 ? (
                      <div className="text-xs text-[var(--text-secondary)]">
                        Scout players matching {asg.targetPosition} via Matches or Discover first to build a dossier you can recommend.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                        <select
                          value={chosenId}
                          onChange={(e) =>
                            setSelectedCandidateByAsg((prev) => ({
                              ...prev,
                              [asg.id]: e.target.value,
                            }))
                          }
                          className="md:col-span-5 px-3 py-2 text-xs bg-[var(--bg-secondary)] border border-[var(--border-color)] outline-none"
                        >
                          {fallbackCandidates.slice(0, 40).map(({ player, knowledge }) => (
                            <option key={player.id} value={player.id}>
                              {player.name} ({player.position}, {player.age}y, {player.club}) · Est{" "}
                              {knowledge.estOvrMin}–{knowledge.estOvrMax} · €{knowledge.estMarketValueMin}–
                              {knowledge.estMarketValueMax}M
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={noteByAsg[asg.id] || ""}
                          onChange={(e) =>
                            setNoteByAsg((prev) => ({ ...prev, [asg.id]: e.target.value }))
                          }
                          placeholder="Scout pitch / tactical fit note..."
                          className="md:col-span-4 px-3 py-2 text-xs bg-[var(--bg-secondary)] border border-[var(--border-color)] outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!chosenId) return;
                            playSound("click");
                            onUpdateSave(
                              submitRecommendationToAssignment(
                                save,
                                asg.id,
                                chosenId,
                                noteByAsg[asg.id] || "",
                              ),
                            );
                            setNoteByAsg((prev) => ({ ...prev, [asg.id]: "" }));
                          }}
                          className="md:col-span-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Recommend
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Submitted Candidates Log */}
                  {asg.recommendations.length > 0 && (
                    <div className="space-y-2">
                      {asg.recommendations.map((rec, idx) => (
                        <div
                          key={`${rec.playerId}-${idx}`}
                          className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onOpenDossier(rec.playerId)}
                              className="text-xs font-bold hover:text-[var(--accent-primary)] underline-offset-2 hover:underline"
                            >
                              {rec.playerName}
                            </button>
                            <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                              {rec.clubFeedback}
                            </div>
                          </div>
                          <div className="text-right font-mono tabular-nums text-xs shrink-0">
                            <div
                              className={`font-bold ${
                                rec.clubVerdict === "SHORTLISTED"
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : rec.clubVerdict === "UNDER_REVIEW"
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-red-600 dark:text-red-400"
                              }`}
                            >
                              {rec.clubVerdict.replace(/_/g, " ")} ({rec.fitScore}/100)
                            </div>
                            <div className="text-[10px] text-[var(--text-secondary)]">
                              Dossier conf: {rec.scoutConfidence}%
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Past Assignments Archive */}
        {pastAssignments.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Completed & Archived Briefs ({pastAssignments.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pastAssignments.slice(0, 8).map((a) => (
                <div
                  key={a.id}
                  className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold">{a.title}</span>
                    <span
                      className={`font-mono font-bold ${
                        a.status === "COMPLETED"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {a.status} {a.clubEvaluationScore ? `(${a.clubEvaluationScore}/100)` : ""}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                    {a.clubSummaryFeedback || `${a.clubName} · Deadline ${formatScoutDate(a.deadlineDate)}`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // RECRUITMENT & TRANSFER WINDOW CYCLES VIEW
  const activeBoardReview = save.pendingBoardReview;
  const chosenBoardPitchId =
    boardPitchPlayerId ||
    knownPlayers.find((x) => x.player.club !== employedClub?.clubName)?.player.id ||
    "";
  const chosenRegionProposal = unmappedRegions.includes(boardRegionProposal)
    ? boardRegionProposal
    : unmappedRegions[0];

  const handleBoardAction = (action: BoardReviewActionType) => {
    playSound("click");
    onUpdateSave(
      resolveBoardReviewAction(save, action, {
        playerId: chosenBoardPitchId || undefined,
        region: chosenRegionProposal,
      }),
    );
  };

  return (
    <div className="space-y-6">
      {/* Window Cycle Banner */}
      <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
            Transfer Window Cycle · {save.seasonLabel}
          </div>
          <h3 className="text-lg font-bold mt-0.5">{getWindowPhaseLabel(save.windowPhase)}</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            During January and Summer windows, your club evaluates shortlisted recommendations against fee ceilings, wage structure, squad depth, player willingness, rival competition, and manager preferences.
          </p>
        </div>
        {save.employment.status === "EMPLOYED" && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                onUpdateSave(requestBoardroomReview(save));
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)]" />
              {activeBoardReview ? "Review Active" : "Request Board Review"}
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                onUpdateSave(holdRecruitmentMeeting(save));
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Users className="w-4 h-4" />
              Hold Recruitment Meeting
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                const created = generateScheduledRecruitmentMeeting(
                  save,
                  "Scout-initiated recruitment committee session",
                );
                if (created) {
                  onUpdateSave({
                    ...save,
                    scheduledMeetings: [created, ...(save.scheduledMeetings || [])].slice(0, 12),
                  });
                  setMeetingFeedback(`Convened interactive committee meeting: ${created.agendaTitle}`);
                }
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 whitespace-nowrap shrink-0"
            >
              <Users className="w-4 h-4" />
              Convene Committee
            </button>
          </div>
        )}
      </div>

      {/* Phase 3: Scheduled Interactive Recruitment Meetings */}
      {employedClub && ((save.scheduledMeetings || []).length > 0 || meetingFeedback) && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)] font-bold">
                Scheduled Recruitment Committee Meetings ({(save.scheduledMeetings || []).length})
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Resolve internal leadership disagreements, defend evaluations, and align squad strategy.
              </div>
            </div>
          </div>

          {meetingFeedback && (
            <div className="p-3 border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/10 text-xs text-[var(--text-primary)]">
              {meetingFeedback}
            </div>
          )}

          {(save.scheduledMeetings || []).slice(0, 3).map((mtg) => {
            const targetPid =
              meetingPlayerId ||
              mtg.focusPlayerIds[0] ||
              knownPlayers.find((x) => x.player.club !== employedClub.clubName)?.player.id ||
              "";
            const runMeetingAction = (action: MeetingActionType, disagreementId?: string) => {
              playSound("click");
              const res = resolveScheduledMeetingAction(save, mtg.id, action, {
                playerId: targetPid || undefined,
                region: meetingRegion,
                note: meetingNote.trim() || undefined,
                disagreementId,
              });
              onUpdateSave(res.updatedSave);
              setMeetingFeedback(res.message);
            };
            return (
              <div key={mtg.id} className="p-4 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-3 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
                  <div>
                    <div className="font-bold text-sm text-[var(--text-primary)]">{mtg.agendaTitle}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      {formatScoutDate(mtg.date)} · {mtg.triggerReason}
                    </div>
                  </div>
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      mtg.status === "COMPLETED"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-[var(--accent-primary)]"
                    }`}
                  >
                    {mtg.status.replace(/_/g, " ")}
                  </span>
                </div>

                {/* Attendees & Squad Context */}
                <div className="space-y-1.5">
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    Attendees:{" "}
                    {mtg.attendees
                      .map((a) => `${a.name} (${a.roleLabel} · ${formatPersonalityTag(a.personality)})`)
                      .join(" · ")}
                  </div>
                  {mtg.squadGapContext.length > 0 && (
                    <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                      {mtg.squadGapContext.join(" · ")}
                    </div>
                  )}
                </div>

                {/* Multi-Stakeholder Disagreements */}
                {mtg.disagreements.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--text-secondary)]">
                      Leadership Disagreements ({mtg.disagreements.filter((d) => !d.resolved).length} Open)
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {mtg.disagreements.map((dis) => (
                        <div key={dis.id} className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]/35 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[var(--text-primary)]">{dis.title}</span>
                            <span className="font-mono text-[10px] text-[var(--accent-primary)]">
                              {dis.resolved ? `RESOLVED (${dis.favoredSide})` : "OPEN"}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)]">
                            <strong className="text-[var(--text-primary)]">{dis.sideAStaffName} ({dis.sideARole}):</strong> {dis.sideAPosition}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)]">
                            <strong className="text-[var(--text-primary)]">{dis.sideBStaffName} ({dis.sideBRole}):</strong> {dis.sideBPosition}
                          </div>
                          {dis.resolutionSummary && (
                            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 pt-1 border-t border-[var(--border-color)]">
                              {dis.resolutionSummary}
                            </div>
                          )}
                          {!dis.resolved && (
                            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-color)]">
                              <button
                                type="button"
                                onClick={() => {
                                  playSound("click");
                                  const res = mediateRecruitmentDisagreement(save, mtg.id, dis.id, "A");
                                  onUpdateSave(res.updatedSave);
                                  setMeetingFeedback(res.message);
                                }}
                                className="px-2 py-1 text-[10px] font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                              >
                                Back {dis.sideAStaffName.split(" ")[0]}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  playSound("click");
                                  const res = mediateRecruitmentDisagreement(save, mtg.id, dis.id, "COMPROMISE");
                                  onUpdateSave(res.updatedSave);
                                  setMeetingFeedback(res.message);
                                }}
                                className="px-2 py-1 text-[10px] font-semibold border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 cursor-pointer"
                              >
                                Broker Compromise
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  playSound("click");
                                  const res = mediateRecruitmentDisagreement(save, mtg.id, dis.id, "B");
                                  onUpdateSave(res.updatedSave);
                                  setMeetingFeedback(res.message);
                                }}
                                className="px-2 py-1 text-[10px] font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                              >
                                Back {dis.sideBStaffName.split(" ")[0]}
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Meeting Controls: Context Inputs & 8 Actions */}
                <div className="space-y-2.5 pt-2 border-t border-[var(--border-color)]">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={targetPid}
                      onChange={(e) => setMeetingPlayerId(e.target.value)}
                      className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs"
                    >
                      <option value="">Select Player Subject...</option>
                      {knownPlayers
                        .filter((x) => x.player.club !== employedClub.clubName)
                        .slice(0, 35)
                        .map(({ player, knowledge }) => (
                          <option key={player.id} value={player.id}>
                            {player.name} ({player.position}, Stg {knowledge.knowledgeStage}, €{player.marketValue}M)
                          </option>
                        ))}
                    </select>
                    <select
                      value={meetingRegion}
                      onChange={(e) => setMeetingRegion(e.target.value as ScoutRegionFocus)}
                      className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs"
                    >
                      {unmappedRegions.map((r) => (
                        <option key={r} value={r}>
                          Region: {REGION_META[r].short}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={meetingNote}
                      onChange={(e) => setMeetingNote(e.target.value)}
                      placeholder="Optional argument or risk warning note..."
                      className="px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: "PRESENT_PLAYER", label: "Present Player", disabled: !targetPid },
                        { id: "EXPLAIN_TACTICAL_SUITABILITY", label: "Explain Tactical Fit", disabled: false },
                        { id: "DISCUSS_FINANCIAL_VALUE", label: "Discuss Financial Value", disabled: false },
                        { id: "DEFEND_ASSESSMENT", label: "Defend Assessment", disabled: false },
                        { id: "RECOMMEND_ALTERNATIVE", label: "Recommend Alternative", disabled: false },
                        { id: "RAISE_CONCERNS", label: "Raise Concerns", disabled: false },
                        { id: "REQUEST_FURTHER_SCOUTING", label: "Request Further Scouting", disabled: false },
                        { id: "PROPOSE_NEW_REGION", label: "Propose New Region", disabled: false },
                      ] as const
                    ).map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        disabled={btn.disabled}
                        onClick={() => runMeetingAction(btn.id)}
                        className="px-2.5 py-1.5 text-[11px] font-semibold border border-[var(--border-color)] bg-[var(--bg-secondary)]/50 hover:border-[var(--accent-primary)] disabled:opacity-40 cursor-pointer"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                  {mtg.actionsTaken.length > 0 && (
                    <div className="text-[11px] text-[var(--text-secondary)] space-y-0.5 pt-1">
                      {mtg.actionsTaken.slice(-3).map((act, idx) => (
                        <div key={idx}>
                          · <strong className="text-[var(--text-primary)]">{act.action.replace(/_/g, " ")}</strong>: {act.summary}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Boardroom Review Desk */}
      {employedClub && activeBoardReview && (
        <div className="border-2 border-[var(--accent-primary)] bg-[var(--bg-secondary)] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[var(--border-color)] pb-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                Boardroom Review Session · {formatScoutDate(activeBoardReview.date)} ·{" "}
                {activeBoardReview.triggerReason}
              </div>
              <h3 className="text-base font-bold mt-0.5">
                {employedClub.clubName} Executive Leadership Review
              </h3>
              <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                Attendees:{" "}
                {activeBoardReview.attendees.map((a) => `${a.name} (${a.role})`).join(" · ")}
              </div>
            </div>
            <div className="text-right font-mono tabular-nums shrink-0">
              <div
                className={`text-sm font-bold ${
                  activeBoardReview.grade === "OUTSTANDING" || activeBoardReview.grade === "STRONG"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : activeBoardReview.grade === "SATISFACTORY"
                      ? "text-[var(--accent-primary)]"
                      : "text-red-600 dark:text-red-400"
                }`}
              >
                {activeBoardReview.grade} ({activeBoardReview.factors.overallScore}/100)
              </div>
              <div className="text-[10px] font-sans text-[var(--text-secondary)]">
                Select one agenda action to conclude
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-primary)]">
            {activeBoardReview.boardSummary}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* Action 1: Present Discovery */}
            <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                1. Present Breakout Discovery to the Board
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={chosenBoardPitchId}
                  onChange={(e) => setBoardPitchPlayerId(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-xs bg-[var(--bg-secondary)] border border-[var(--border-color)] outline-none"
                >
                  {knownPlayers
                    .filter((x) => x.player.club !== employedClub.clubName)
                    .slice(0, 35)
                    .map(({ player, knowledge }) => (
                      <option key={player.id} value={player.id}>
                        {player.name} ({player.position}, {player.age}y, {player.club}) · Stg{" "}
                        {knowledge.knowledgeStage} · €{player.marketValue}M
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  disabled={!chosenBoardPitchId}
                  onClick={() => handleBoardAction("PRESENT_DISCOVERY")}
                  className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-40 whitespace-nowrap shrink-0"
                >
                  Present Target
                </button>
              </div>
            </div>

            {/* Action 2: Propose New Scouting Region */}
            <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                2. Propose New Scouting Territory
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={chosenRegionProposal}
                  onChange={(e) => setBoardRegionProposal(e.target.value as ScoutRegionFocus)}
                  className="flex-1 px-2.5 py-1.5 text-xs bg-[var(--bg-secondary)] border border-[var(--border-color)] outline-none"
                >
                  {unmappedRegions.map((r) => (
                    <option key={r} value={r}>
                      Expand Coverage: {REGION_META[r].label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleBoardAction("PROPOSE_NEW_REGION")}
                  className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 whitespace-nowrap shrink-0"
                >
                  Propose Region
                </button>
              </div>
            </div>
          </div>

          {/* Actions 3, 4, 5 */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleBoardAction("DEFEND_ASSESSMENT")}
              className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
            >
              Defend Recent Assessments
            </button>
            <button
              type="button"
              onClick={() => handleBoardAction("REQUEST_BUDGET")}
              className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
            >
              Request Travel / Dept Budget Boost
            </button>
            <button
              type="button"
              onClick={() => handleBoardAction("REQUEST_CONTRACT_REVIEW")}
              className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
            >
              Request Contract & Salary Review
            </button>
          </div>
        </div>
      )}

      {/* Club Governance & 5-Factor Board Satisfaction Panel */}
      {employedClub && boardFactors && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Building2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider truncate">
                  {employedClub.clubName} Board & Recruitment Structure
                </span>
              </div>
              <span className="text-[11px] font-mono text-[var(--text-secondary)] shrink-0">
                {getDivisionLabel(employedClub.divisionLevel)} ·{" "}
                {(employedClub.recruitmentInfrastructure || "NATIONAL").replace(/_/g, " ")}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  President / Owner
                </div>
                <div className="font-semibold mt-0.5">
                  {employedClub.presidentOrOwner || "Club Board"}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Sporting Director
                </div>
                <div className="font-semibold mt-0.5">{employedClub.sportingDirector}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  First-Team Manager
                </div>
                <div className="font-semibold mt-0.5">
                  {employedClub.managerName} ({employedClub.formation})
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Head of Recruitment
                </div>
                <div className="font-semibold mt-0.5">
                  {employedClub.headOfRecruitment || employedClub.sportingDirector}
                </div>
              </div>
            </div>

            <div className="pt-2.5 border-t border-[var(--border-color)] text-xs space-y-1.5">
              <div>
                <span className="text-[var(--text-secondary)]">Recruitment Identity: </span>
                <span className="font-semibold">
                  {employedClub.recruitmentIdentityLabel ||
                    employedClub.recruitmentPhilosophy.replace(/_/g, " ")}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
                <span>Staff: {employedClub.staffCount ?? 3} scouts</span>
                <span>·</span>
                <span>
                  Scouting Ops: €{(employedClub.scoutingBudgetMonthly ?? 8000).toLocaleString()}/mo
                </span>
                <span>·</span>
                <span>Transfer Kitty: €{employedClub.transferBudget}M</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                <Globe className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                <span>
                  Coverage:{" "}
                  {(employedClub.geographicCoverage || [employedClub.region])
                    .map((r) => REGION_META[r].short)
                    .join(" · ")}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)]" />
                Board Satisfaction Breakdown
              </span>
              <span
                className={`text-xs font-mono tabular-nums font-bold ${
                  boardFactors.overallScore >= 72
                    ? "text-emerald-600 dark:text-emerald-400"
                    : boardFactors.overallScore >= 54
                      ? "text-[var(--accent-primary)]"
                      : "text-red-600 dark:text-red-400"
                }`}
              >
                Overall {boardFactors.overallScore}/100 · Trust {save.employment.boardTrust}%
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              {[
                { label: "Assignment Completion", val: boardFactors.assignmentCompletion },
                { label: "Recommendation Quality", val: boardFactors.recommendationQuality },
                { label: "Scouting Report Accuracy", val: boardFactors.reportAccuracy },
                { label: "Budget & Wage Awareness", val: boardFactors.budgetAwareness },
                { label: "Strategic & Tactical Alignment", val: boardFactors.strategicAlignment },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between font-mono tabular-nums text-[11px]">
                    <span className="font-sans text-[var(--text-secondary)]">{row.label}</span>
                    <span className="font-bold">{row.val}%</span>
                  </div>
                  <div className="h-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] overflow-hidden">
                    <div
                      className={`h-full ${
                        row.val >= 72
                          ? "bg-emerald-500"
                          : row.val >= 52
                            ? "bg-[var(--accent-primary)]"
                            : "bg-red-500"
                      }`}
                      style={{ width: `${Math.min(100, Math.max(4, row.val))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {(save.employment.boardWarningCount ?? 0) > 0 && (
              <div className="p-2.5 border border-red-500/50 bg-red-500/10 text-[11px] text-red-600 dark:text-red-400 font-semibold">
                Formal Board Warning Active: Deliver accurate, budget-compliant Stage 3+ recommendations to avoid contract termination.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Phase 4: Head of Recruitment Strategy & Director Multi-Window Strategic Plan */}
      {employedClub && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Head of Recruitment Strategy Desk */}
          <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
              <span className="font-bold uppercase tracking-wider">
                Club Recruitment Strategy Desk
              </span>
              <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                {hasRecruitmentStrategyAuthority(save.profile.rank)
                  ? "AUTHORITY ACTIVE"
                  : "HEAD OF RECRUITMENT+"}
              </span>
            </div>
            {save.recruitmentStrategy && (
              <div className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1">
                <div className="font-mono text-[11px] font-bold">
                  Active Mandate: {save.recruitmentStrategy.mode.replace(/_/g, " ")} · Max Age{" "}
                  {save.recruitmentStrategy.maxTargetAge} · Cap €{save.recruitmentStrategy.maxTransferFeeM}M · Youth{" "}
                  {save.recruitmentStrategy.youthQuotaPct}%
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  {save.recruitmentStrategy.boardPushbackNote}
                </div>
              </div>
            )}
            {stratFeedback && (
              <div className="p-2.5 border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/10 text-[11px]">
                {stratFeedback}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
                  Policy Mode
                </span>
                <select
                  value={stratMode}
                  onChange={(e) => setStratMode(e.target.value as ClubRecruitmentStrategyConfig["mode"])}
                  className="w-full px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)]"
                >
                  <option value="BALANCED_VALUE">Balanced Value</option>
                  <option value="YOUTH_RESALE">Youth Resale Focus</option>
                  <option value="FREE_AND_LOANS">Free Agents &amp; Loans</option>
                  <option value="WIN_NOW_PRIME">Win-Now Prime</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
                  Max Target Age
                </span>
                <input
                  type="number"
                  min={20}
                  max={34}
                  value={stratMaxAge}
                  onChange={(e) => setStratMaxAge(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
                  Fee Ceiling (€M · Club €{employedClub.transferBudget}M)
                </span>
                <input
                  type="number"
                  min={1}
                  max={250}
                  value={stratMaxFee}
                  onChange={(e) => setStratMaxFee(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
                  U23 Youth Quota (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={stratYouthQuota}
                  onChange={(e) => setStratYouthQuota(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] font-mono tabular-nums"
                />
              </label>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[var(--text-secondary)]">
                Overreaching club budget triggers Board/Manager pushback.
              </span>
              <button
                type="button"
                disabled={!hasRecruitmentStrategyAuthority(save.profile.rank)}
                onClick={() => {
                  playSound("click");
                  const res = setClubRecruitmentStrategy(save, {
                    mode: stratMode,
                    maxTargetAge: stratMaxAge,
                    maxTransferFeeM: stratMaxFee,
                    youthQuotaPct: stratYouthQuota,
                    priorityPositions: employedClub.weakPositions.slice(0, 3),
                    targetRegions: employedClub.geographicCoverage || [employedClub.region],
                  });
                  onUpdateSave(res.updatedSave);
                  setStratFeedback(res.message);
                }}
                className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] disabled:opacity-40 whitespace-nowrap cursor-pointer"
              >
                Propose Mandate
              </button>
            </div>
          </div>

          {/* Director / Sporting Director Strategic Plans */}
          <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
              <span className="font-bold uppercase tracking-wider">
                Executive Multi-Window Strategic Plans
              </span>
              <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                {hasDirectorPlanAuthority(save.profile.rank)
                  ? "DIRECTOR AUTHORITY"
                  : "DIRECTOR / SD ONLY"}
              </span>
            </div>
            {planFeedback && (
              <div className="p-2.5 border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/10 text-[11px]">
                {planFeedback}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={planTitle}
                onChange={(e) => setPlanTitle(e.target.value)}
                placeholder="Plan title (e.g. 3-Window Cycle)"
                className="col-span-2 px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <input
                type="text"
                value={planFinish}
                onChange={(e) => setPlanFinish(e.target.value)}
                placeholder="League finish target"
                className="col-span-2 px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <label className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
                  Net Spend Cap (€M)
                </span>
                <input
                  type="number"
                  min={1}
                  max={300}
                  value={planSpendCap}
                  onChange={(e) => setPlanSpendCap(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
                  Dept Budget Ask (€/mo)
                </span>
                <input
                  type="number"
                  min={5000}
                  max={250000}
                  step={1000}
                  value={planDeptBudget}
                  onChange={(e) => setPlanDeptBudget(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
                  Academy Quota (%)
                </span>
                <input
                  type="number"
                  min={5}
                  max={75}
                  value={planAcademyPct}
                  onChange={(e) => setPlanAcademyPct(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
                  Target Staff Seats
                </span>
                <input
                  type="number"
                  min={2}
                  max={12}
                  value={planStaffCap}
                  onChange={(e) => setPlanStaffCap(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] font-mono tabular-nums"
                />
              </label>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[var(--text-secondary)]">
                Chairman &amp; Finance audit plans for sustainability.
              </span>
              <button
                type="button"
                disabled={!hasDirectorPlanAuthority(save.profile.rank)}
                onClick={() => {
                  playSound("click");
                  const res = submitDirectorStrategicPlan(save, {
                    title: planTitle || `${save.seasonLabel} Strategic Blueprint`,
                    targetLeagueFinish: planFinish,
                    academyIntegrationPct: planAcademyPct,
                    netSpendCapM: planSpendCap,
                    requestedDeptBudgetEur: planDeptBudget,
                    recommendedStaffCapacity: planStaffCap,
                  });
                  onUpdateSave(res.updatedSave);
                  setPlanFeedback(res.message);
                  if (res.plan) setPlanTitle("");
                }}
                className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] disabled:opacity-40 whitespace-nowrap cursor-pointer"
              >
                Submit To Board
              </button>
            </div>
            {(save.strategicPlans || []).length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-[var(--border-color)]">
                {(save.strategicPlans || []).slice(0, 3).map((pl) => (
                  <div key={pl.id} className="p-2 border border-[var(--border-color)] bg-[var(--bg-primary)]">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="font-bold font-sans truncate">{pl.title}</span>
                      <span
                        className={
                          pl.boardApprovalStatus === "APPROVED"
                            ? "text-emerald-600 dark:text-emerald-400 font-bold"
                            : pl.boardApprovalStatus === "CONDITIONAL"
                              ? "text-amber-600 dark:text-amber-400 font-bold"
                              : "text-red-600 dark:text-red-400 font-bold"
                        }
                      >
                        {pl.boardApprovalStatus}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                      {pl.boardCondition}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Club Shortlist */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[var(--accent-primary)]" />
            Club Recruitment Shortlist ({save.shortlist.length})
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">
            Targets evaluated automatically when transfer windows open
          </span>
        </div>

        {save.shortlist.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-secondary)]">
            Your club shortlist is empty. Recommend candidates via Assignments or add scouted players directly from their dossiers.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {save.shortlist.map((entry, idx) => {
              const p = save.players[entry.playerId];
              const k = save.knowledge[entry.playerId];
              if (!p) return null;
              return (
                <div
                  key={`${entry.playerId}-${idx}`}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ClubLogo clubName={p.club} className="w-7 h-7 object-contain shrink-0" />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenDossier(p.id)}
                        className="text-sm font-bold hover:text-[var(--accent-primary)] truncate block text-left"
                      >
                        {p.name}
                      </button>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {p.position} · {p.age}y · {p.club} · Est €
                        {k ? `${k.estMarketValueMin}–${k.estMarketValueMax}M` : `${entry.estimatedFee}M`}
                        {entry.note ? ` · ${entry.note}` : ""}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right font-mono tabular-nums text-xs">
                      <div
                        className={`font-bold ${
                          entry.status === "SIGNED"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : entry.status === "BID_PREPARING"
                              ? "text-[var(--accent-primary)]"
                              : entry.status === "REJECTED" || entry.status === "LOST_TO_RIVAL"
                                ? "text-red-600 dark:text-red-400"
                                : "text-[var(--text-primary)]"
                        }`}
                      >
                        {entry.status.replace(/_/g, " ")}
                      </div>
                      <div className="text-[10px] text-[var(--text-secondary)]">
                        Interest {entry.clubInterestLevel}% · {entry.priority.replace(/_/g, " ")}
                      </div>
                    </div>
                    {entry.status !== "SIGNED" && (
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Priority for ${p.name}`}
                          value={entry.priority}
                          onChange={(e) => {
                            playSound("click");
                            const res = manageShortlistPriority(
                              save,
                              entry.playerId,
                              e.target.value as ShortlistEntry["priority"],
                            );
                            onUpdateSave(res.updatedSave);
                          }}
                          className="px-2 py-1 text-[10px] font-mono bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
                        >
                          <option value="TIER_1_TARGET">Tier 1 Target</option>
                          <option value="TIER_2_ALTERNATIVE">Tier 2 Alt</option>
                          <option value="EMERGING_WATCH">Emerging Watch</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            onUpdateSave(removeFromClubShortlist(save, entry.playerId));
                          }}
                          className="p-1.5 border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-red-600 dark:hover:text-red-400 hover:border-red-600 dark:hover:border-red-400"
                          title="Remove from shortlist"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Transfer Outcomes & Post-Window Reviews */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--accent-primary)]" />
            Transfer Window Outcomes & Post-Window Audits ({save.transferOutcomes.length})
          </span>
        </div>
        {save.transferOutcomes.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-secondary)]">
            No transfer window decisions logged yet. Build your shortlist and advance into the January or Summer transfer window.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {save.transferOutcomes.map((o) => (
              <div key={o.id} className="p-4 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenDossier(o.playerId)}
                      className="text-sm font-bold hover:text-[var(--accent-primary)]"
                    >
                      {o.playerName}
                    </button>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {o.playerPosition} · {o.playerAgeAtWindow}y · {o.windowLabel}
                    </span>
                  </div>
                  <div className="font-mono tabular-nums text-xs font-bold">
                    <span
                      className={
                        o.decision === "SIGNED"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                      }
                    >
                      {o.decision.replace(/_/g, " ")}
                      {o.feePaid > 0 ? ` (€${o.feePaid}M)` : ""}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{o.decisionReason}</p>
                {o.postWindowReviewDone && o.postWindowVerdict && (
                  <div className="mt-2 p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-start gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                        Post-Window Audit: {o.postWindowVerdict.replace(/_/g, " ")} —{" "}
                      </span>
                      <span className="text-[var(--text-secondary)]">{o.postWindowNotes}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Boardroom Review History */}
      {save.boardReviewHistory && save.boardReviewHistory.length > 0 && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Boardroom Review History ({save.boardReviewHistory.length})
          </div>
          {save.boardReviewHistory.slice(0, 5).map((rev) => (
            <div key={rev.id} className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold">
                  {rev.clubName} · {rev.triggerReason}
                </span>
                <span className="font-mono text-[var(--text-secondary)]">
                  {rev.grade} ({rev.factors.overallScore}/100) · {formatScoutDate(rev.date)}
                </span>
              </div>
              {rev.chosenAction && (
                <div className="text-[11px] font-semibold text-[var(--accent-primary)]">
                  Action: {rev.chosenAction.replace(/_/g, " ")}
                </div>
              )}
              <div className="text-xs text-[var(--text-secondary)]">
                {rev.actionOutcome || rev.boardSummary}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recruitment Meetings Log */}
      {save.recruitmentMeetings.length > 0 && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Recent Recruitment Committee Meetings
          </div>
          {save.recruitmentMeetings.slice(0, 5).map((m) => (
            <div key={m.id} className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)]">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold">{m.agenda}</span>
                <span className="font-mono text-[var(--text-secondary)]">
                  {formatScoutDate(m.date)}
                </span>
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                Attendees: {m.attendees.join(", ")}
              </div>
              <ul className="mt-1.5 space-y-0.5 text-xs">
                {m.decisions.map((d, i) => (
                  <li key={i}>· {d}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
