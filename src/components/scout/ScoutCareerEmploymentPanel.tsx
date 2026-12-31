import React, { useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  History,
  Mail,
  Search,
  Send,
  Target,
} from "lucide-react";
import type { ScoutCareerSave } from "../../types/scoutCareer";
import {
  formatScoutDate,
  SCOUT_RANK_META,
  SCOUT_RANK_ORDER,
} from "../../engine/ScoutCareerEngine";
import { getScoutRankIndex } from "../../engine/ScoutPhase4Engine";
import {
  applyForScoutVacancy,
  browseDatabaseClubsForScout,
  ClubBrowserFilters,
  contactClubSpeculatively,
  generateUnemployedJobMarketOffers,
  runScoutPerformanceReview,
} from "../../engine/ScoutReworkEngine";
import { ClubLogo } from "../ClubLogo";

interface Props {
  save: ScoutCareerSave;
  onUpdateSave: (next: ScoutCareerSave) => void;
  onInspectOffer: (offerId: string) => void;
}

type CoverFocus = "LOWER_LEAGUE_VALUE" | "TACTICAL_FIT" | "YOUTH_PIPELINE" | "EXPERIENCED_NETWORK";

export const ScoutCareerEmploymentPanel: React.FC<Props> = ({
  save,
  onUpdateSave,
  onInspectOffer,
}) => {
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState<ClubBrowserFilters["division"]>("ALL");
  const [availability, setAvailability] = useState<ClubBrowserFilters["availability"]>("ALL");
  const [coverFocus, setCoverFocus] = useState<CoverFocus>(
    save.profile.startingExperience === "BEGINNER" || save.profile.startingExperience === "JUNIOR"
      ? "LOWER_LEAGUE_VALUE"
      : "TACTICAL_FIT",
  );
  const [notice, setNotice] = useState<string | null>(null);

  const pendingOffers = useMemo(
    () => (save.jobOffers || []).filter((o) => o.status === "PENDING"),
    [save.jobOffers],
  );

  const pinnedTargetEntry = useMemo(() => {
    if (!save.targetClubName || save.employment.status === "EMPLOYED") return null;
    const club = save.clubProfiles[save.targetClubName];
    if (!club) return null;
    return (
      browseDatabaseClubsForScout(
        { [club.clubName]: club },
        {},
        save.profile.startingExperience,
        save.profile.reputation,
      )[0] || null
    );
  }, [save.targetClubName, save.employment.status, save.clubProfiles, save.profile.startingExperience, save.profile.reputation]);

  const clubs = useMemo(
    () =>
      browseDatabaseClubsForScout(
        save.clubProfiles,
        { search, division, availability },
        save.profile.startingExperience,
        save.profile.reputation,
      ).slice(0, 60),
    [save.clubProfiles, search, division, availability, save.profile.startingExperience, save.profile.reputation],
  );

  const handleRefreshMarket = () => {
    const fresh = generateUnemployedJobMarketOffers(save);
    if (fresh.length === 0) {
      setNotice("All realistic immediate club openings are already in your inbox.");
      return;
    }
    onUpdateSave({
      ...save,
      jobOffers: [...fresh, ...(save.jobOffers || [])],
    });
    setNotice(`Discovered ${fresh.length} new realistic scouting openings.`);
  };

  const handleApply = (clubName: string) => {
    const res = applyForScoutVacancy(save, clubName, coverFocus);
    onUpdateSave(res.updatedSave);
    setNotice(res.message);
    if (res.offer) {
      onInspectOffer(res.offer.id);
    }
  };

  const handleSpeculativeContact = (clubName: string) => {
    const res = contactClubSpeculatively(save, clubName, coverFocus);
    onUpdateSave(res.updatedSave);
    setNotice(res.message);
    if (res.offer) {
      onInspectOffer(res.offer.id);
    }
  };

  const handleRunReview = () => {
    const res = runScoutPerformanceReview(save);
    onUpdateSave(res.updatedSave);
    setNotice(res.message);
  };

  const currRankIdx = getScoutRankIndex(save.profile.rank);

  return (
    <div className="space-y-6">
      {notice && (
        <div className="p-3.5 border border-[var(--accent-primary)]/45 bg-[var(--accent-primary)]/10 text-xs text-[var(--text-primary)]">
          {notice}
        </div>
      )}

      {/* Pinned Path B Target Club Card (while unemployed) */}
      {pinnedTargetEntry && (
        <div className="p-5 border border-[var(--accent-primary)]/60 bg-[var(--bg-secondary)]/50 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <ClubLogo
                clubName={pinnedTargetEntry.club.clubName}
                year={save.currentDate.year}
                className="w-11 h-11 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] font-bold flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  Chosen Target Club ·{" "}
                  {pinnedTargetEntry.availability === "NO_VACANCY"
                    ? "No Advertised Vacancy (Speculative Inquiry)"
                    : pinnedTargetEntry.availability === "EXPERIENCE_REQUIRED"
                      ? "Stretch Application"
                      : "Published Scouting Vacancy"}
                </div>
                <h3 className="text-base font-bold text-[var(--text-primary)] truncate">
                  {pinnedTargetEntry.club.clubName} · {SCOUT_RANK_META[pinnedTargetEntry.offeredPosition].label}
                </h3>
                <div className="text-xs text-[var(--text-secondary)]">
                  {pinnedTargetEntry.club.league} (Div {pinnedTargetEntry.club.divisionLevel ?? pinnedTargetEntry.club.tier}) · Rep{" "}
                  {pinnedTargetEntry.club.reputation} · Transfer Budget €{pinnedTargetEntry.club.transferBudget}M ·{" "}
                  {pinnedTargetEntry.ambitionLabel}
                </div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">
                  {pinnedTargetEntry.reasonText}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <select
                value={coverFocus}
                onChange={(e) => setCoverFocus(e.target.value as CoverFocus)}
                className="px-2.5 py-2 text-xs border border-[var(--border-color)] bg-[var(--bg-primary)]"
                title="Application Pitch Focus"
              >
                <option value="LOWER_LEAGUE_VALUE">Pitch: Hidden Value &amp; Bargains</option>
                <option value="TACTICAL_FIT">Pitch: Tactical System Fit</option>
                <option value="YOUTH_PIPELINE">Pitch: Youth &amp; U21 Pipeline</option>
                <option value="EXPERIENCED_NETWORK">Pitch: Established Network</option>
              </select>
              {pinnedTargetEntry.availability === "NO_VACANCY" ? (
                <button
                  type="button"
                  onClick={() => handleSpeculativeContact(pinnedTargetEntry.club.clubName)}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Contact Club Speculatively
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleApply(pinnedTargetEntry.club.clubName)}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  Apply &amp; Request Interview
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Current Employment & 8-Rank Career Ladder */}
      <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] font-bold">
              Scouting Career &amp; Employment Status
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {save.employment.clubName
                ? `${SCOUT_RANK_META[save.employment.roleTitle].label} at ${save.employment.clubName}`
                : "Unemployed · Open Scouting Job Market"}
            </h2>
            <div className="text-xs text-[var(--text-secondary)]">
              {save.employment.clubName
                ? `${save.employment.league} · Day ${save.daysEmployedAtCurrentClub || 0} at club · Salary €${save.employment.monthlySalary.toLocaleString()}/mo · Travel €${save.profile.travelBudget.toLocaleString()}/mo`
                : `Qualifications: ${save.profile.qualifications || "Talent Identification"} · Reputation ${save.profile.reputation} · Accuracy ${save.profile.accuracyScore}%`}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {save.employment.status === "EMPLOYED" ? (
              <button
                type="button"
                onClick={handleRunReview}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                Request Performance Review
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRefreshMarket}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Briefcase className="w-4 h-4" />
                Scan Job Market
              </button>
            )}
          </div>
        </div>

        {/* 10-Tier Progression Hierarchy */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
          {SCOUT_RANK_ORDER.map((rk, idx) => {
            const achieved = idx <= currRankIdx;
            const current = idx === currRankIdx;
            return (
              <div
                key={rk}
                className={`p-2.5 border ${
                  current
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] font-bold"
                    : achieved
                      ? "border-emerald-500/40 bg-emerald-500/5 text-[var(--text-primary)]"
                      : "border-[var(--border-color)] text-[var(--text-secondary)] opacity-70"
                }`}
              >
                <div className="text-[10px] font-mono">Tier {idx + 1}</div>
                <div className="truncate font-semibold">{SCOUT_RANK_META[rk].shortLabel}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Job Offers */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[var(--accent-primary)]" />
            Active Club Offers &amp; Interview Invitations ({pendingOffers.length})
          </div>
        </div>
        <div className="divide-y divide-[var(--border-color)]">
          {pendingOffers.map((o) => (
            <div key={o.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <ClubLogo clubName={o.clubName} year={save.currentDate.year} className="w-9 h-9 object-contain shrink-0 mt-0.5" />
                <div className="min-w-0 space-y-1">
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    {o.clubName} · {SCOUT_RANK_META[o.offeredRole].label}
                    <span className="ml-2 text-[11px] font-mono font-normal text-[var(--accent-primary)]">
                      {o.inquiryType === "SPECULATIVE_INQUIRY" ? "Speculative Inquiry" : "Published Vacancy"}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                    {o.league} (Div {o.divisionLevel ?? o.clubTier}) · €{o.monthlySalary.toLocaleString()}/mo ·{" "}
                    {o.contractYears}y · Travel €{o.travelBudget.toLocaleString()}/mo
                    {o.requiresInterview && !o.interviewPassed ? " · Interview Required" : " · Ready to Sign"}
                  </div>
                  {(o.recruitmentNeedsSummary || o.financialPosition || o.experienceRequirement) && (
                    <div className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                      {o.recruitmentNeedsSummary && <span>{o.recruitmentNeedsSummary}</span>}
                      {o.financialPosition && <span> · {o.financialPosition}</span>}
                      {o.experienceRequirement && <span> · {o.experienceRequirement}</span>}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onInspectOffer(o.id)}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer shrink-0 whitespace-nowrap"
              >
                Review / Interview / Negotiate
              </button>
            </div>
          ))}
          {pendingOffers.length === 0 && (
            <div className="py-6 text-center text-xs text-[var(--text-secondary)]">
              No active club offers right now. Apply to an open club vacancy below, contact a club speculatively, or scan the job market.
            </div>
          )}
        </div>
      </div>

      {/* Performance Review History */}
      {(save.performanceReviews || []).length > 0 && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-[var(--accent-primary)]" />
            Club Performance Reviews ({save.performanceReviews?.length})
          </div>
          <div className="divide-y divide-[var(--border-color)] text-xs">
            {(save.performanceReviews || []).map((rev) => (
              <div key={rev.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="font-bold text-[var(--text-primary)]">
                    {rev.periodLabel} · {rev.clubName} · Grade{" "}
                    <span className="text-[var(--accent-primary)] font-mono">{rev.overallGrade}</span>
                  </div>
                  <div className="text-[var(--text-secondary)]">{rev.summary}</div>
                  <div className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
                    Accuracy {rev.reportAccuracyScore}% · Tactical {rev.tacticalAlignmentScore}% · Quality{" "}
                    {rev.reportQualityScore ?? rev.riskDetectionScore}% · Relationships{" "}
                    {rev.relationshipDevelopmentScore ?? 65}%
                  </div>
                </div>
                <span className="font-mono text-[11px] font-bold text-[var(--text-primary)]">
                  {rev.outcome.replace(/_/g, " ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Database Club Vacancy Board */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[var(--accent-primary)]" />
            Global Club Scouting Job Board (All Divisions)
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Club, league, country..."
                className="pl-7 pr-2.5 py-1 border border-[var(--border-color)] bg-[var(--bg-primary)]"
              />
            </div>
            <select
              value={division}
              onChange={(e) => setDivision(e.target.value as any)}
              className="px-2.5 py-1 border border-[var(--border-color)] bg-[var(--bg-primary)]"
            >
              <option value="ALL">All Divisions</option>
              <option value="1">Tier 1 (Top Flight)</option>
              <option value="2">Tier 2</option>
              <option value="3">Tier 3</option>
              <option value="4+">Tier 4+ (Lower/Regional)</option>
            </select>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value as any)}
              className="px-2.5 py-1 border border-[var(--border-color)] bg-[var(--bg-primary)]"
            >
              <option value="ALL">All Statuses</option>
              <option value="DIRECT_HIRE">Published Vacancy · Open</option>
              <option value="APPLY_AND_INTERVIEW">Published Vacancy · Interview</option>
              <option value="NO_VACANCY">No Vacancy (Speculative)</option>
              <option value="EXPERIENCE_REQUIRED">Needs More Experience</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-[var(--border-color)] max-h-[420px] overflow-y-auto">
          {clubs.map((entry) => (
            <div key={entry.club.clubName} className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3 min-w-0">
                <ClubLogo
                  clubName={entry.club.clubName}
                  year={save.currentDate.year}
                  className="w-7 h-7 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-[var(--text-primary)] truncate">
                    {entry.club.clubName}{" "}
                    <span className="font-mono text-[11px] text-[var(--text-secondary)] font-normal">
                      · {entry.club.league} (Div {entry.club.divisionLevel ?? entry.club.tier})
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    Role: <strong>{SCOUT_RANK_META[entry.offeredPosition].shortLabel}</strong> · Rep {entry.club.reputation} · Budget €
                    {entry.club.transferBudget}M · Dept {entry.scoutingDeptSize} · {entry.reasonText}
                  </div>
                </div>
              </div>

              {entry.availability === "EXPERIENCE_REQUIRED" ? (
                <button
                  type="button"
                  onClick={() => handleApply(entry.club.clubName)}
                  className="px-3 py-1.5 text-[11px] font-semibold border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3 h-3" />
                  Apply (Stretch)
                </button>
              ) : entry.availability === "NO_VACANCY" ? (
                <button
                  type="button"
                  onClick={() => handleSpeculativeContact(entry.club.clubName)}
                  className="px-3 py-1.5 text-[11px] font-semibold border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Mail className="w-3 h-3" />
                  Contact Club
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleApply(entry.club.clubName)}
                  className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-foreground)] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  {entry.availability === "DIRECT_HIRE" ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Apply for Vacancy
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Apply &amp; Interview
                    </>
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Past Applications Log */}
      {(save.clubJobApplications || []).length > 0 && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold uppercase tracking-wider">
            Recent Applications &amp; Speculative Inquiries ({save.clubJobApplications?.length})
          </div>
          <div className="divide-y divide-[var(--border-color)] text-xs">
            {(save.clubJobApplications || []).slice(0, 8).map((a) => (
              <div key={a.id} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold">{a.clubName}</span> ({a.league})
                  {a.inquiryType === "SPECULATIVE_INQUIRY" && (
                    <span className="ml-1.5 font-mono text-[10px] text-[var(--accent-primary)]">
                      [Speculative]
                    </span>
                  )}{" "}
                  — {a.responseNote}
                </div>
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  {formatScoutDate(a.appliedDate)} · {a.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Persistent Scout Career History */}
      {(save.careerHistoryLog || []).length > 0 && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <History className="w-4 h-4 text-[var(--accent-primary)]" />
            Scout Career History &amp; Activity Log ({save.careerHistoryLog?.length})
          </div>
          <div className="divide-y divide-[var(--border-color)] max-h-[300px] overflow-y-auto text-xs">
            {(save.careerHistoryLog || []).slice(0, 25).map((entry) => (
              <div key={entry.id} className="px-4 py-2.5 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <div className="font-semibold text-[var(--text-primary)]">{entry.title}</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">{entry.detail}</div>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-secondary)] shrink-0">
                  {formatScoutDate(entry.date)} · {entry.category.replace(/_/g, " ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
