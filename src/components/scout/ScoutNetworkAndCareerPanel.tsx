import React, { useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  LogOut,
  MessageSquarePlus,
  Search,
  TrendingUp,
  UserCheck,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ScoutCareerSave } from "../../types/scoutCareer";
import {
  applyForClubOpportunity,
  formatScoutDate,
  getEffectiveScoutAttributes,
  REGION_META,
  requestContactReferral,
  resignFromCurrentClub,
  respondToJobOffer,
  SCOUT_BACKGROUND_PRESETS,
  SCOUT_RANK_META,
  SCOUT_RANK_ORDER,
  SPECIALIZATION_META,
  toggleAnalyticsSubscription,
} from "../../engine/ScoutCareerEngine";
import {
  getScoutRankIndex,
  isScoutPromotionEligibleAtClub,
} from "../../engine/ScoutPhase4Engine";
import { getSharedWorldEvents } from "../../engine/SharedWorldBridge";
import { ClubLogo } from "../ClubLogo";
import { PlayerAvatar, DEFAULT_AVATAR } from "../PlayerAvatar";
import { playSound } from "../../utils/audio";
import { ClubTacticsBlueprintCard } from "./ClubTacticsBlueprintCard";

interface Props {
  save: ScoutCareerSave;
  mode: "CAREER" | "CLUBS_CONTACTS" | "STATISTICS";
  onUpdateSave: (save: ScoutCareerSave) => void;
  onOpenDossier?: (playerId: string) => void;
  onSearchProfile?: (position: string, maxAge: number, clubName?: string) => void;
}

export const ScoutNetworkAndCareerPanel: React.FC<Props> = ({
  save,
  mode,
  onUpdateSave,
  onOpenDossier,
  onSearchProfile,
}) => {
  const [clubSearch, setClubSearch] = useState("");
  const [clubPage, setClubPage] = useState(24);
  const [contactFilter, setContactFilter] = useState<string>("ALL");
  const [inspectedClubName, setInspectedClubName] = useState<string | null>(null);

  const filteredClubs = useMemo(() => {
    const q = clubSearch.trim().toLowerCase();
    return Object.values(save.clubProfiles)
      .filter((c) => {
        if (!q) return true;
        return (
          c.clubName.toLowerCase().includes(q) ||
          c.league.toLowerCase().includes(q) ||
          c.sportingDirector.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.reputation - a.reputation);
  }, [save.clubProfiles, clubSearch]);

  const filteredContacts = useMemo(() => {
    return save.contacts
      .filter((c) => contactFilter === "ALL" || c.role === contactFilter)
      .sort((a, b) => b.relationship - a.relationship);
  }, [save.contacts, contactFilter]);

  if (mode === "CAREER") {
    const currentRankIdx = getScoutRankIndex(save.profile.rank);
    const pendingOffers = save.jobOffers.filter((o) => o.status === "PENDING");
    const sharedWorldEvents = getSharedWorldEvents({ limit: 8 });

    return (
      <div className="space-y-6">
        {/* Current Contract & Career Standing */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 border border-[var(--border-color)] bg-[var(--bg-primary)] overflow-hidden flex items-center justify-center shrink-0">
                  <PlayerAvatar
                    playerName={save.profile.name}
                    avatarOpts={{ ...DEFAULT_AVATAR, ...(save.profile.avatarConfig || {}) }}
                    age={save.profile.age}
                    size={56}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                    <span>{save.profile.name}</span>
                    <span>·</span>
                    <span>{save.profile.age}y · {save.profile.nationality}</span>
                    {save.profile.background && SCOUT_BACKGROUND_PRESETS[save.profile.background] && (
                      <>
                        <span>·</span>
                        <span>{SCOUT_BACKGROUND_PRESETS[save.profile.background].label}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-xl font-bold truncate">
                    {SCOUT_RANK_META[save.profile.rank].label}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    {save.employment.clubName && (
                      <ClubLogo
                        clubName={save.employment.clubName}
                        className="w-4 h-4 object-contain shrink-0"
                      />
                    )}
                    <span className="truncate">
                      {save.employment.status === "EMPLOYED"
                        ? `${save.employment.clubName} (${save.employment.league}) · €${save.employment.monthlySalary.toLocaleString()}/mo`
                        : save.employment.status === "UNEMPLOYED"
                          ? "Unemployed · Actively Seeking Club Employment"
                          : "Independent Football Scout · Freelance Portfolio"}
                    </span>
                  </div>
                </div>
              </div>
              {save.employment.status === "EMPLOYED" ? (
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    onUpdateSave(resignFromCurrentClub(save));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] text-red-600 dark:text-red-400 hover:border-red-500 whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Resign
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    onUpdateSave(toggleAnalyticsSubscription(save));
                  }}
                  className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border whitespace-nowrap shrink-0 ${
                    save.profile.hasAnalyticsSubscription
                      ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]"
                  }`}
                >
                  Analytics Feed (€350/mo): {save.profile.hasAnalyticsSubscription ? "ON" : "OFF"}
                </button>
              )}
            </div>

            {save.profile.biography && (
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-color)] pt-3">
                {save.profile.biography}
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[var(--border-color)] font-mono tabular-nums">
              <div>
                <div className="text-[10px] uppercase text-[var(--text-secondary)]">Reputation</div>
                <div className="text-lg font-bold text-[var(--accent-primary)]">
                  {save.profile.reputation}/100
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-[var(--text-secondary)]">Accuracy</div>
                <div className="text-lg font-bold">{save.profile.accuracyScore}%</div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-[var(--text-secondary)]">Board Trust</div>
                <div className="text-lg font-bold">
                  {save.employment.status === "EMPLOYED" ? `${save.employment.boardTrust}%` : "N/A"}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-[var(--text-secondary)]">Career XP</div>
                <div className="text-lg font-bold">{save.profile.careerXp.toLocaleString()}</div>
              </div>
            </div>

            {save.employment.status === "EMPLOYED" && (
              <div className="text-xs text-[var(--text-secondary)] flex flex-wrap gap-x-4 gap-y-1 pt-2 border-t border-[var(--border-color)]">
                {save.employment.supervisorName && (
                  <span>
                    Supervisor:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {save.employment.supervisorName}
                    </strong>{" "}
                    ({save.employment.supervisorRole || "Head of Recruitment"})
                  </span>
                )}
                {save.employment.assignedTerritory && (
                  <span>
                    Territory:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {save.employment.assignedTerritory}
                    </strong>
                  </span>
                )}
                {save.employment.contractEndDate && (
                  <span>Contract Expires: {formatScoutDate(save.employment.contractEndDate)}</span>
                )}
                <span>Assignments Completed: {save.employment.assignmentsCompletedAtClub}</span>
                <span>Personal Earnings: €{save.profile.personalFunds.toLocaleString()}</span>
              </div>
            )}
            {save.employment.status === "EMPLOYED" && save.employment.clubExpectations && (
              <div className="text-xs text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">Club Expectations: </span>
                {save.employment.clubExpectations}
              </div>
            )}
          </div>

          {/* Pending Job Offers & Interviews */}
          <div className="lg:col-span-5 p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-2">
              <UserCheck className="w-4 h-4" />
              Active Job Offers & Interviews ({pendingOffers.length})
            </div>
            {pendingOffers.length === 0 ? (
              <div className="text-xs text-[var(--text-secondary)] py-6 text-center">
                No pending proposals right now. Apply to clubs below or advance the calendar as your reputation grows.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <ClubLogo clubName={offer.clubName} className="w-6 h-6 object-contain shrink-0" />
                        <span className="text-xs font-bold truncate">{offer.clubName}</span>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        €{offer.monthlySalary.toLocaleString()}/mo
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      {SCOUT_RANK_META[offer.offeredRole].label} · {offer.contractYears}y · Travel €
                      {offer.travelBudget.toLocaleString()}/mo
                    </div>
                    {offer.pitch && (
                      <div className="text-[11px] text-[var(--text-primary)] leading-snug">{offer.pitch}</div>
                    )}
                    <div className="flex items-center gap-2 pt-1">
                      {offer.requiresInterview && !offer.interviewCompleted ? (
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            onUpdateSave(respondToJobOffer(save, offer.id, "INTERVIEW"));
                          }}
                          className="flex-1 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                        >
                          Attend Interview
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            onUpdateSave(respondToJobOffer(save, offer.id, "ACCEPT"));
                          }}
                          className="flex-1 py-1.5 text-xs font-bold uppercase tracking-wider bg-emerald-500 text-black"
                        >
                          Sign Contract
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          playSound("click");
                          onUpdateSave(respondToJobOffer(save, offer.id, "DECLINE"));
                        }}
                        className="px-3 py-1.5 text-xs border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-red-400"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Phase 3: Setback, Closer Supervision & Career Recovery Arc */}
        {save.scoutRecoveryArc && (
          <div
            className={`p-4 border space-y-2 text-xs ${
              save.scoutRecoveryArc.status === "RECOVERED"
                ? "border-emerald-500/40 bg-emerald-500/8"
                : "border-amber-500/50 bg-amber-500/8"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Career Standing &amp; Recovery Path · {save.scoutRecoveryArc.status.replace(/_/g, " ")}
              </span>
              <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                Target Accuracy {save.scoutRecoveryArc.targetAccuracy}% · Target Trust {save.scoutRecoveryArc.targetTrust}/100
              </span>
            </div>
            <p className="text-[var(--text-primary)]">{save.scoutRecoveryArc.reason}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--text-secondary)]">
              {save.scoutRecoveryArc.guidanceNotes.map((g, i) => (
                <span key={i}>· {g}</span>
              ))}
            </div>
          </div>
        )}

        {/* Latest Formal Performance Review Summary */}
        {(save.performanceReviews || []).length > 0 && (
          <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Latest Club Performance Review ({save.performanceReviews![0].periodLabel})
              </span>
              <span className="font-mono font-bold text-[var(--accent-primary)]">
                Grade {save.performanceReviews![0].overallGrade} · Outcome {save.performanceReviews![0].outcome.replace(/_/g, " ")}
              </span>
            </div>
            <p className="text-[var(--text-primary)]">{save.performanceReviews![0].summary}</p>
          </div>
        )}

        {/* Career Rank Ladder (10-Tier Non-Automatic Progression) */}
        <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
              <Award className="w-4 h-4 text-[var(--accent-primary)]" />
              Scouting Career Progression Ladder (10 Tiers)
            </div>
            <span className="text-[11px] text-[var(--text-secondary)]">
              Promotions require club performance reviews, board trust &amp; vacancy capacity (or external offers)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {SCOUT_RANK_ORDER.map((r, idx) => {
              const m = SCOUT_RANK_META[r];
              const achieved = idx <= currentRankIdx;
              const isCurrent = idx === currentRankIdx;
              const isNext = idx === currentRankIdx + 1;
              const gate = isNext ? isScoutPromotionEligibleAtClub(save, r) : null;
              return (
                <div
                  key={r}
                  className={`p-3 border ${
                    isCurrent
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                      : achieved
                        ? "border-emerald-500/40 bg-[var(--bg-primary)]"
                        : "border-[var(--border-color)] bg-[var(--bg-primary)] opacity-80"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                      Tier {idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {m.unlocksDepartment && (
                        <span className="text-[10px] font-bold uppercase text-[var(--accent-primary)]">
                          Dept. Head
                        </span>
                      )}
                      {achieved && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </div>
                  </div>
                  <div className="text-xs font-bold mt-1">{m.label}</div>
                  <div className="text-[10px] font-mono text-[var(--text-secondary)] mt-1">
                    REP {m.minRep}+ · XP {m.minXp.toLocaleString()}
                  </div>
                  {gate && (
                    <div
                      className={`text-[10px] mt-1.5 leading-snug ${
                        gate.eligible
                          ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                          : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {gate.eligible ? "Ready for club review promotion" : gate.reason}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 8 Individual Scout Attributes + Specializations & Performance Review */}
        {(() => {
          const skills = getEffectiveScoutAttributes(save.profile);
          const skillList: Array<{ label: string; val: number }> = [
            { label: "Technical Assessment", val: skills.technicalAssessment },
            { label: "Mental Assessment", val: skills.mentalAssessment },
            { label: "Physical Assessment", val: skills.physicalAssessment },
            { label: "Potential Judgment", val: skills.potentialJudgment },
            { label: "Tactical Knowledge", val: skills.tacticalKnowledge },
            { label: "Player Knowledge", val: skills.playerKnowledge },
            { label: "Regional Knowledge", val: skills.regionalKnowledge },
            { label: "Experience", val: skills.experienceRating },
          ];

          const achievements = [
            {
              title: "First Live Report",
              detail: "Attend a scheduled fixture and file a dossier",
              unlocked: save.stats.matchesAttended >= 1,
            },
            {
              title: "Wonderkid Spotter",
              detail: "Discover 3+ U21 high-potential talents",
              unlocked: save.stats.wonderkidsFound >= 3,
            },
            {
              title: "Trusted Recommender",
              detail: "Have a recommended player signed by your club",
              unlocked: save.stats.recommendedSigningsCompleted >= 1,
            },
            {
              title: "Sharp Evaluator",
              detail: "Maintain 75%+ scouting accuracy",
              unlocked: save.profile.accuracyScore >= 75,
            },
            {
              title: "Brief Specialist",
              detail: "Complete 3+ club recruitment assignments",
              unlocked: save.stats.assignmentsCompleted >= 3,
            },
            {
              title: "Department Director",
              detail: "Reach Chief Scout or Head of Recruitment",
              unlocked: save.department.unlocked,
            },
          ];

          const notableDiscoveries = Object.values(save.knowledge)
            .map((k) => ({ k, p: save.players[k.playerId] }))
            .filter((x) => Boolean(x.p))
            .sort((a, b) => b.k.estPotMax - a.k.estPotMax || b.k.knowledgeStage - a.k.knowledgeStage)
            .slice(0, 6);

          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Scout Attributes & Specializations */}
              <div className="lg:col-span-6 p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Individual Scout Attributes (Evolves via Match Scouting)
                  </div>
                  <span className="text-[11px] font-mono text-[var(--accent-primary)]">
                    {save.profile.specializations.map((s) => SPECIALIZATION_META[s].short).join(" · ")}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono tabular-nums">
                  {skillList.map((sk) => (
                    <div key={sk.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-sans text-[var(--text-secondary)]">{sk.label}</span>
                        <span className="font-bold">{sk.val}</span>
                      </div>
                      <div className="h-1.5 w-full bg-[var(--bg-primary)] border border-[var(--border-color)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--accent-primary)]"
                          style={{ width: `${sk.val}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                {save.employment.status === "EMPLOYED" && (
                  <div className="pt-3 border-t border-[var(--border-color)] grid grid-cols-3 gap-3 text-xs font-mono tabular-nums">
                    <div>
                      <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">
                        Board Trust
                      </div>
                      <div className="font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">
                        {save.employment.boardTrust}/100
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">
                        Manager Trust
                      </div>
                      <div className="font-bold mt-0.5">{save.employment.managerTrust}/100</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">
                        Club Record
                      </div>
                      <div className="font-bold mt-0.5">
                        {save.employment.assignmentsCompletedAtClub} Done · {save.employment.failedDeadlinesAtClub} Missed
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Career Achievements & Notable Discoveries */}
              <div className="lg:col-span-6 space-y-5">
                <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Career Achievements ({achievements.filter((a) => a.unlocked).length}/{achievements.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {achievements.map((ach) => (
                      <div
                        key={ach.title}
                        className={`p-2.5 border text-xs ${
                          ach.unlocked
                            ? "border-emerald-500/40 bg-[var(--bg-primary)]"
                            : "border-[var(--border-color)] bg-[var(--bg-primary)] opacity-60"
                        }`}
                      >
                        <div className="font-bold flex items-center justify-between gap-2">
                          <span>{ach.title}</span>
                          <span
                            className={`text-[10px] font-mono uppercase ${
                              ach.unlocked
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-[var(--text-secondary)]"
                            }`}
                          >
                            {ach.unlocked ? "Unlocked" : "Locked"}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                          {ach.detail}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {notableDiscoveries.length > 0 && (
                  <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-2.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Most Notable Discoveries
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {notableDiscoveries.map(({ k, p }) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onOpenDossier && onOpenDossier(p.id)}
                          className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] text-left transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-bold">
                            <span className="truncate">{p.name}</span>
                            <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 shrink-0">
                              POT {k.estPotMin}–{k.estPotMax}
                            </span>
                          </div>
                          <div className="text-[10px] text-[var(--text-secondary)] truncate mt-0.5">
                            {p.position} · {p.age}y · {p.club} · Stage {k.knowledgeStage}/4
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Employment History */}
        {save.employmentHistory.length > 0 && (
          <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
              Employment History
            </div>
            <div className="divide-y divide-[var(--border-color)]">
              {save.employmentHistory.map((h, i) => (
                <div key={i} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2.5">
                    <ClubLogo clubName={h.clubName} className="w-6 h-6 object-contain" />
                    <div>
                      <span className="font-bold">{h.clubName}</span>{" "}
                      <span className="text-[var(--text-secondary)]">
                        · {SCOUT_RANK_META[h.role].label} ({h.league})
                      </span>
                    </div>
                  </div>
                  <div className="font-mono text-[var(--text-secondary)]">
                    {formatScoutDate(h.startDate)} — {h.endDate ? formatScoutDate(h.endDate) : "Present"} ({h.outcome})
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Phase 4: Industry Honours & Global Football Wire */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <span>Industry Honours &amp; Awards</span>
              <span className="font-mono text-[var(--accent-primary)]">
                {(save.scoutAwards || []).length} Earned
              </span>
            </div>
            {(save.scoutAwards || []).length === 0 ? (
              <div className="text-xs text-[var(--text-secondary)] py-3">
                No industry awards yet. Earn recognition through wonderkid discoveries, proven signing impact, and executive leadership.
              </div>
            ) : (
              <div className="space-y-2">
                {(save.scoutAwards || []).slice(0, 8).map((aw) => (
                  <div key={aw.id} className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] text-xs space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{aw.title}</span>
                      <span className="font-mono text-[10px] text-[var(--accent-primary)]">
                        {aw.seasonLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{aw.detail}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <span>Global Football Industry Wire</span>
              <span className="font-mono text-[var(--text-secondary)]">Live World Signals</span>
            </div>
            {sharedWorldEvents.length === 0 ? (
              <div className="text-xs text-[var(--text-secondary)] py-3">
                Advance the calendar to observe managerial appointments, budget shifts, and rival transfers across world football.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-color)]">
                {sharedWorldEvents.map((ev) => (
                  <div key={ev.id} className="py-2.5 text-xs space-y-0.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--text-secondary)]">
                      <span className="text-[var(--accent-primary)] font-bold">
                        {ev.type.replace(/_/g, " ")} · {ev.sourceMode}
                      </span>
                      <span>{ev.dateLabel}</span>
                    </div>
                    <div className="font-bold text-[var(--text-primary)]">{ev.headline}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{ev.detail}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (mode === "CLUBS_CONTACTS") {
    return (
      <div className="space-y-6">
        {/* Professional Contacts Network */}
        <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="px-4 py-3 border-b border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-[var(--accent-primary)]" />
              Professional Network & Recruitment Contacts ({filteredContacts.length})
            </span>
            <select
              value={contactFilter}
              onChange={(e) => setContactFilter(e.target.value)}
              className="px-2.5 py-1 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none"
            >
              <option value="ALL">All Roles</option>
              <option value="SPORTING_DIRECTOR">Sporting Directors</option>
              <option value="CHIEF_SCOUT">Chief Scouts</option>
              <option value="RECRUITMENT_ANALYST">Recruitment Analysts</option>
              <option value="PEER_SCOUT">Peer Scouts</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 p-4">
            {filteredContacts.map((c) => (
              <div
                key={c.id}
                className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)] flex flex-col justify-between gap-3 cv-auto"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{c.name}</div>
                    <div className="text-[11px] text-[var(--accent-primary)]">
                      {c.role.replace(/_/g, " ")} · {c.clubName}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                      {c.league} · {REGION_META[c.region].short}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-xs shrink-0">
                    <div className="font-bold">{c.relationship}</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">Rel.</div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-color)]">
                  <span className="text-[10px] text-[var(--text-secondary)] truncate">
                    {c.specialty}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      onUpdateSave(requestContactReferral(save, c.id));
                    }}
                    className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border border-[var(--border-color)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] whitespace-nowrap shrink-0"
                  >
                    Ask For Tip-Off
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Club Recruitment Directory & Job Applications */}
        <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="px-4 py-3 border-b border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[var(--accent-primary)]" />
              Global Clubs & Recruitment Profiles ({filteredClubs.length})
            </span>
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={clubSearch}
                onChange={(e) => {
                  setClubSearch(e.target.value);
                  setClubPage(24);
                }}
                placeholder="Search club, league, director..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 p-4">
            {filteredClubs.slice(0, clubPage).map((club) => {
              const isEmployer = save.employment.clubName === club.clubName;
              const hasPending = save.jobOffers.some(
                (o) => o.clubName === club.clubName && o.status === "PENDING",
              );
              return (
                <div
                  key={club.clubName}
                  className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)] flex flex-col justify-between gap-3 cv-auto"
                >
                  <div className="flex items-start gap-3">
                    <ClubLogo clubName={club.clubName} className="w-9 h-9 object-contain shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">{club.clubName}</div>
                      <div className="text-[11px] text-[var(--text-secondary)] truncate">
                        {club.league} · Tier {club.tier} · REP {club.reputation} · {club.formation}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)] mt-1 truncate">
                        {club.seasonObjectives
                          ? `#${club.seasonObjectives.currentLeaguePos} (${club.seasonObjectives.points}pts) · ${club.seasonObjectives.primaryGoal}`
                          : `SD: ${club.sportingDirector} · Budget €${club.transferBudget}M`}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--accent-primary)] mt-0.5 truncate">
                        Needs: {club.weakPositions.join(", ") || "Depth"} · €{club.transferBudget}M
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-color)] text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setInspectedClubName(club.clubName);
                      }}
                      className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
                    >
                      <Compass className="w-3 h-3" />
                      Tactics & Profiles
                    </button>
                    {isEmployer ? (
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">Current Club</span>
                    ) : hasPending ? (
                      <span className="font-bold text-amber-700 dark:text-amber-400 whitespace-nowrap">Offer Pending</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          playSound("click");
                          onUpdateSave(applyForClubOpportunity(save, club.clubName));
                        }}
                        className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border border-[var(--border-color)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] whitespace-nowrap shrink-0"
                      >
                        Apply for Role
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredClubs.length > clubPage && (
            <div className="px-4 pb-4 text-center">
              <button
                type="button"
                onClick={() => setClubPage((p) => p + 24)}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]"
              >
                Load More Clubs ({filteredClubs.length - clubPage} remaining)
              </button>
            </div>
          )}
        </div>

        {/* Club Tactical Blueprint & Profile Lookup Modal */}
        {inspectedClubName && save.clubProfiles[inspectedClubName] && (() => {
          const club = save.clubProfiles[inspectedClubName];
          const table = save.leagueStandings?.[club.league] || [];
          const entry = table.find((e) => e.clubName === club.clubName);
          return (
            <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
              <div className="scout-theme-shell scout-modal-frame w-full max-w-5xl max-h-[90vh] flex flex-col border border-[var(--border-color)] overflow-hidden">
                <div className="scout-command-header px-5 py-3 flex items-center justify-between gap-3 shrink-0">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                    Club Tactical Blueprint & Recruitment Profile Lookup
                  </span>
                  <button
                    type="button"
                    onClick={() => setInspectedClubName(null)}
                    className="p-1.5 border border-[var(--border-color)] hover:border-[var(--accent-primary)]"
                    aria-label="Close club tactical lookup"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                  <ClubTacticsBlueprintCard
                    club={club}
                    standingEntry={entry}
                    leagueSize={table.length || undefined}
                    isEmployer={save.employment.clubName === club.clubName}
                    clubSquadPlayers={Object.values(save.players).filter(
                      (p) => p.club === club.clubName,
                    )}
                    onInspectPlayer={
                      onOpenDossier
                        ? (pid) => {
                            setInspectedClubName(null);
                            onOpenDossier(pid);
                          }
                        : undefined
                    }
                    onSearchProfile={
                      onSearchProfile
                        ? (pos, maxAge) => {
                            setInspectedClubName(null);
                            onSearchProfile(pos, maxAge, club.clubName);
                          }
                        : undefined
                    }
                  />
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    );
  }

  // STATISTICS VIEW
  const hitRate =
    save.stats.totalAuditedAssessments > 0
      ? Math.round((save.stats.accurateAssessments / save.stats.totalAuditedAssessments) * 100)
      : save.profile.accuracyScore;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
            Matches Attended
          </div>
          <div className="text-2xl font-bold mt-1">{save.stats.matchesAttended}</div>
        </div>
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
            Players Discovered
          </div>
          <div className="text-2xl font-bold mt-1 text-[var(--accent-primary)]">
            {save.stats.playersDiscovered}
          </div>
        </div>
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
            Wonderkids Spotted
          </div>
          <div className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">
            {save.stats.wonderkidsFound}
          </div>
        </div>
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
            Audited Hit Rate
          </div>
          <div className="text-2xl font-bold mt-1">{hitRate}%</div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
            Reports Authored
          </div>
          <div className="text-xl font-bold mt-1">{save.stats.reportsAuthored}</div>
        </div>
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
            Assignments Completed
          </div>
          <div className="text-xl font-bold mt-1">{save.stats.assignmentsCompleted}</div>
        </div>
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
            Signings Completed
          </div>
          <div className="text-xl font-bold mt-1 text-emerald-700 dark:text-emerald-400">
            {save.stats.recommendedSigningsCompleted}
          </div>
        </div>
        <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
            Successful Signings
          </div>
          <div className="text-xl font-bold mt-1">{save.stats.successfulSignings}</div>
        </div>
      </div>

      {/* Reputation & Accuracy Trajectory Chart */}
      <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[var(--accent-primary)]" />
          Reputation & Accuracy Trajectory
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={save.stats.reputationHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="dateLabel" tick={{ fill: "var(--text-secondary)", fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: "var(--text-secondary)", fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-primary)",
                  border: "1px solid var(--border-color)",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="reputation"
                name="Reputation"
                stroke="var(--accent-primary)"
                fill="var(--accent-primary)"
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="accuracy"
                name="Accuracy %"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.12}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Career Milestones */}
      <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
          Career Milestones
        </div>
        <div className="space-y-2.5">
          {save.stats.milestones.map((m, i) => (
            <div
              key={i}
              className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-start justify-between gap-4"
            >
              <div>
                <div className="text-xs font-bold">{m.title}</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">{m.detail}</div>
              </div>
              <span className="text-[11px] font-mono text-[var(--text-secondary)] shrink-0">
                {formatScoutDate(m.date)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
