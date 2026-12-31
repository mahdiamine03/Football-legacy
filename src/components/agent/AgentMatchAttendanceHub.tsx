import React, { useEffect, useMemo, useState } from "react";
import { AgentCareerSave, AgentMatchFixture } from "../../types/agentCareer";
import {
  Ticket,
  Calendar,
  MapPin,
  CheckCircle2,
  Play,
  Sparkles,
  UserCheck,
  TrendingUp,
  Trophy,
  Search,
} from "lucide-react";
import ClubLogo, { preloadClubLogos } from "../ClubLogo";
import { CompetitionLogo } from "../CompetitionLogo";
import { HorizontalTabStrip } from "./HorizontalTabStrip";
import {
  AgentLiveMatchVIPViewerModal,
  InteractiveMatchOutcome,
} from "./AgentLiveMatchVIPViewerModal";
import { playSound } from "../../utils/audio";
import { hydrateOrBuildAgentWorldSchedule } from "../../engine/AgentCareerEngine";
import {
  getDivisionTierLabel,
  type ScheduledMatchFixture,
} from "../../engine/LeagueScheduleEngine";
import { LeagueScheduleAndStandingsPanel } from "../shared/LeagueScheduleAndStandingsPanel";

const MONTH_NAMES_SHORT = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface Props {
  saveState: AgentCareerSave;
  onAttendMatch: (fixture: AgentMatchFixture) => void;
  onAttendInteractiveMatch?: (
    fixture: AgentMatchFixture,
    result: InteractiveMatchOutcome
  ) => void;
}

export const AgentMatchAttendanceHub: React.FC<Props> = ({
  saveState,
  onAttendMatch,
  onAttendInteractiveMatch,
}) => {
  const [hubMode, setHubMode] = useState<"FIXTURES" | "STANDINGS">("FIXTURES");
  const [viewFilter, setViewFilter] = useState<"UPCOMING" | "COMPLETED" | "ALL">("UPCOMING");
  const [tierFilter, setTierFilter] = useState<"ALL" | "TOP" | "MID" | "NONLEAGUE">("ALL");
  const [fixtureQuery, setFixtureQuery] = useState("");
  const [liveFixture, setLiveFixture] = useState<AgentMatchFixture | null>(null);

  const matches = saveState.upcomingMatches || [];
  const upcomingMatches = useMemo(
    () => matches.filter((m) => !m.attended && !m.matchResult),
    [matches]
  );
  const completedMatches = useMemo(
    () => matches.filter((m) => m.attended || Boolean(m.matchResult)),
    [matches]
  );

  const displayedMatches = useMemo(() => {
    const base =
      viewFilter === "UPCOMING"
        ? upcomingMatches
        : viewFilter === "COMPLETED"
        ? completedMatches
        : matches;
    const q = fixtureQuery.trim().toLowerCase();
    return base.filter((m) => {
      const div = m.divisionLevel ?? 1;
      if (tierFilter === "TOP" && div !== 1) return false;
      if (tierFilter === "MID" && (div < 2 || div > 4)) return false;
      if (tierFilter === "NONLEAGUE" && div < 5) return false;
      if (q) {
        const hay = `${m.homeClubName} ${m.awayClubName} ${m.competition} ${m.featuredClientName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [viewFilter, upcomingMatches, completedMatches, matches, tierFilter, fixtureQuery]);

  useEffect(() => {
    const clubs = displayedMatches.flatMap((m) => [m.homeClubName, m.awayClubName]);
    if (clubs.length > 0) {
      preloadClubLogos(clubs, saveState.currentYear);
    }
  }, [displayedMatches, saveState.currentYear]);

  const remainingAP = saveState.actionPoints ?? 3;
  const attendedCount = matches.filter((m) => m.attended).length;

  const worldSchedule = useMemo(
    () =>
      hydrateOrBuildAgentWorldSchedule(
        saveState.currentYear,
        saveState.currentMonth ?? 8,
        saveState.currentDay ?? 1,
        saveState.worldSchedule
      ),
    [
      saveState.currentYear,
      saveState.currentMonth,
      saveState.currentDay,
      saveState.worldSchedule,
    ]
  );

  const highlightedClubs = useMemo(() => {
    const out: Array<{ clubName: string; tag: string }> = [];
    (saveState.clients || [])
      .filter((c) => c.status === "ACTIVE" && c.club?.name)
      .forEach((c) => {
        const lastName = c.name.trim().split(" ").pop() || "Client";
        out.push({ clubName: c.club.name, tag: lastName });
      });
    return out;
  }, [saveState.clients]);

  const defaultLeague = useMemo(() => {
    const firstClientLeague = (saveState.clients || []).find(
      (c) => c.status === "ACTIVE" && c.club?.league && worldSchedule.standings[c.club.league]
    )?.club?.league;
    return firstClientLeague || "Premier League";
  }, [saveState.clients, worldSchedule.standings]);

  const handleAttendFromSchedule = (sched: ScheduledMatchFixture) => {
    if (remainingAP <= 0) return;
    playSound("click");
    const matchingClient = (saveState.clients || []).find(
      (c) =>
        c.status === "ACTIVE" &&
        (c.club?.name.toLowerCase() === sched.homeClub.toLowerCase() ||
          c.club?.name.toLowerCase() === sched.awayClub.toLowerCase())
    );
    const existing = matches.find((m) => m.scheduleFixtureId === sched.id);
    if (existing && !existing.attended && !existing.matchResult) {
      setLiveFixture(existing);
      return;
    }
    const adHocFixture: AgentMatchFixture = {
      id: `match_sched_direct_${sched.id}`,
      date: `${sched.date.day} ${MONTH_NAMES_SHORT[Math.max(0, Math.min(11, sched.date.month - 1))]} ${sched.date.year}`,
      day: sched.date.day,
      month: sched.date.month,
      year: sched.date.year,
      homeClubName: sched.homeClub,
      awayClubName: sched.awayClub,
      venue: `${sched.homeClub} Ground`,
      homeStrength: sched.homeStrength,
      awayStrength: sched.awayStrength,
      isClientHome: matchingClient
        ? matchingClient.club?.name.toLowerCase() === sched.homeClub.toLowerCase()
        : undefined,
      competition: sched.league,
      matchday: sched.matchday,
      divisionLevel: sched.divisionLevel,
      scheduleFixtureId: sched.id,
      featuredClientId: matchingClient?.id,
      featuredClientName: matchingClient?.name,
      featuredClientPosition: matchingClient?.position,
      importance: sched.divisionLevel === 1 ? "HIGH" : "NORMAL",
      attended: false,
    };
    setLiveFixture(adHocFixture);
  };

  return (
    <div id="agent-match-attendance-hub" className="space-y-4">
      {/* Compact Header Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[var(--border-color)]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Matchday Scouting & Directors' Box
            </span>
            <span aria-hidden="true">·</span>
            <span>Real Tiers 1–7 Round-Robin Schedules, Live Standings & VIP Lobbying</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)] tracking-tight mt-0.5">
            Match Attendance, Lower Divisions & Live Tables
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums shrink-0">
          <div>
            <span className="text-[var(--text-muted)] font-sans mr-1.5">Upcoming</span>
            <strong className="text-sm font-black text-[var(--text-primary)]">{upcomingMatches.length}</strong>
          </div>
          <span className="text-[var(--border-color)]" aria-hidden="true">|</span>
          <div>
            <span className="text-[var(--text-muted)] font-sans mr-1.5">Attended</span>
            <strong className="text-sm font-black text-emerald-600 dark:text-emerald-400">{attendedCount}</strong>
          </div>
          <span className="text-[var(--border-color)]" aria-hidden="true">|</span>
          <div>
            <span className="text-[var(--text-muted)] font-sans mr-1.5">Action Points</span>
            <strong
              className={`text-sm font-black ${
                remainingAP > 0
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {remainingAP} AP
            </strong>
          </div>
        </div>
      </div>

      {/* Primary View Switcher: Client/Featured Fixtures vs Full Tier 1-6 League Tables & Round Schedules */}
      <div
        data-tour="agent-matches-subtabs"
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <div className="inline-flex rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] p-1 gap-1">
          <button
            type="button"
            onClick={() => {
              playSound("click");
              setHubMode("FIXTURES");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              hubMode === "FIXTURES"
                ? "bg-indigo-600 text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Client & Scouting Fixtures ({upcomingMatches.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSound("click");
              setHubMode("STANDINGS");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              hubMode === "STANDINGS"
                ? "bg-indigo-600 text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>League Tables & All Divisions (Tiers 1–7)</span>
          </button>
        </div>
      </div>

      {hubMode === "STANDINGS" ? (
        <div key="standings" className="panel-enter">
          <LeagueScheduleAndStandingsPanel
            schedule={worldSchedule}
            currentDate={{
              year: saveState.currentYear,
              month: saveState.currentMonth ?? 8,
              day: saveState.currentDay ?? 1,
            }}
            defaultLeague={defaultLeague}
            highlightedClubs={highlightedClubs}
            onAttendScheduledFixture={remainingAP > 0 ? handleAttendFromSchedule : undefined}
            attendButtonLabel="VIP Box (1 AP)"
            accentColor="indigo"
          />
        </div>
      ) : (
        <div key="fixtures" className="space-y-4 panel-enter">
      {/* Filter Tabs + Quick Tier & Club Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <HorizontalTabStrip
          items={[
            { id: "UPCOMING", label: "Upcoming Fixtures", count: upcomingMatches.length, icon: Calendar },
            { id: "COMPLETED", label: "Results & Attended", count: completedMatches.length, icon: CheckCircle2 },
            { id: "ALL", label: "All Fixtures", count: matches.length, icon: Ticket },
          ]}
          activeId={viewFilter}
          onChange={(id) => setViewFilter(id as any)}
          ariaLabel="Match schedule filter"
        />

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={fixtureQuery}
              onChange={(e) => setFixtureQuery(e.target.value)}
              placeholder="Search club, league, client..."
              aria-label="Search fixtures"
              className="w-full sm:w-48 pl-8 pr-2.5 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as any)}
            aria-label="Filter by division tier"
            className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Tiers (1–7)</option>
            <option value="TOP">Tier 1 · Top Flight</option>
            <option value="MID">Tiers 2–4 · Lower Pro</option>
            <option value="NONLEAGUE">Tiers 5–7 · Non-League</option>
          </select>
        </div>
      </div>

      {/* Fixture Cards */}
      {displayedMatches.length === 0 ? (
        <div className="p-10 rounded-xl paper-darker border border-[var(--border-color)] text-center space-y-2">
          <Ticket className="w-8 h-8 text-[var(--text-muted)] mx-auto opacity-60" />
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            {viewFilter === "UPCOMING"
              ? "No upcoming fixtures match your filter"
              : "No match reports logged yet"}
          </h3>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
            {viewFilter === "UPCOMING"
              ? "Advance the calendar or open League Tables & All Divisions (Tiers 1–7) to attend any upcoming lower-league or top-flight match."
              : "Attend a client's match in Quick Mode or via the live Directors' Box to build trust and lobby clubs."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {displayedMatches.map((fixture) => {
            const client = saveState.clients.find((c) => c.id === fixture.featuredClientId);
            const isFinished = Boolean(fixture.attended || fixture.matchResult);
            const pos = client?.position || fixture.featuredClientPosition || "CM";

            return (
              <div
                key={fixture.id}
                className="p-4 sm:p-5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-emerald-500/40 card-interactive flex flex-col justify-between gap-4"
              >
                {/* Meta Row */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5 text-[var(--text-muted)] min-w-0">
                      <CompetitionLogo
                        competitionName={fixture.competition}
                        year={saveState.currentYear}
                        className="w-4 h-4 object-contain shrink-0"
                      />
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 truncate">
                        {fixture.competition}
                      </span>
                      {fixture.matchday && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                            MD {fixture.matchday}
                          </span>
                        </>
                      )}
                      {fixture.divisionLevel && fixture.divisionLevel >= 2 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {getDivisionTierLabel(fixture.divisionLevel)}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{fixture.date}</span>
                    </div>
                    <span
                      className={`text-[11px] font-bold shrink-0 ${
                        fixture.importance === "CRITICAL"
                          ? "text-rose-600 dark:text-rose-400"
                          : fixture.importance === "HIGH"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-[var(--text-muted)]"
                      }`}
                    >
                      {fixture.importance === "CRITICAL"
                        ? "High Stakes"
                        : fixture.importance === "HIGH"
                        ? "Key Fixture"
                        : "League Match"}
                    </span>
                  </div>

                  {/* Teams & Scoreboard */}
                  <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)]">
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ClubLogo clubName={fixture.homeClubName} year={saveState.currentYear} className="w-8 h-8 object-contain shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-black text-[var(--text-primary)] truncate">
                            {fixture.homeClubName}
                          </div>
                          {fixture.homeStrength && (
                            <span className="text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
                              STR {fixture.homeStrength}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-center px-2">
                        {fixture.matchResult ? (
                          <div>
                            <div className="text-lg font-black font-mono tabular-nums text-[var(--text-primary)]">
                              {fixture.matchResult.homeScore} – {fixture.matchResult.awayScore}
                            </div>
                            {fixture.matchResult.homeXG !== undefined &&
                              fixture.matchResult.awayXG !== undefined && (
                                <div className="text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
                                  xG {fixture.matchResult.homeXG}–{fixture.matchResult.awayXG}
                                </div>
                              )}
                          </div>
                        ) : (
                          <span className="text-xs font-mono font-bold text-[var(--text-muted)]">VS</span>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-2.5 min-w-0 text-right">
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-black text-[var(--text-primary)] truncate">
                            {fixture.awayClubName}
                          </div>
                          {fixture.awayStrength && (
                            <span className="text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
                              STR {fixture.awayStrength}
                            </span>
                          )}
                        </div>
                        <ClubLogo clubName={fixture.awayClubName} year={saveState.currentYear} className="w-8 h-8 object-contain shrink-0" />
                      </div>
                    </div>

                    {fixture.venue && (
                      <div className="mt-2.5 pt-2 border-t border-[var(--border-color)]/60 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                        <span className="flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0" /> {fixture.venue}
                        </span>
                        {fixture.attended && (
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 shrink-0">
                            <CheckCircle2 className="w-3 h-3" /> Attended
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Featured Client / Match Outcome Block */}
                  {fixture.matchResult ? (
                    <div className="space-y-1.5 text-xs">
                      {fixture.featuredClientName && fixture.matchResult.clientRating !== undefined && (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                            <UserCheck className="w-3.5 h-3.5 text-indigo-500" />
                            <span>
                              {fixture.featuredClientName} ({pos})
                            </span>
                          </span>
                          <div className="flex items-center gap-2 font-mono tabular-nums">
                            <span
                              className={`font-black ${
                                fixture.matchResult.clientRating >= 7.5
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : fixture.matchResult.clientRating >= 6.5
                                  ? "text-amber-600 dark:text-amber-400"
                                  : "text-rose-600 dark:text-rose-400"
                              }`}
                            >
                              {fixture.matchResult.clientRating}/10
                            </span>
                            <span className="text-[var(--text-muted)]">·</span>
                            <span className="text-[var(--text-secondary)]">
                              {pos === "GK"
                                ? `${fixture.matchResult.clientKeyStatValue ?? 0} Saves${
                                    fixture.matchResult.cleanSheet ? " · CS" : ""
                                  }`
                                : `${fixture.matchResult.clientGoals ?? 0}G ${fixture.matchResult.clientAssists ?? 0}A${
                                    fixture.matchResult.clientKeyStatLabel
                                      ? ` · ${fixture.matchResult.clientKeyStatValue ?? 0} ${fixture.matchResult.clientKeyStatLabel}`
                                      : ""
                                  }`}
                            </span>
                          </div>
                        </div>
                      )}
                      {fixture.matchResult.execMeetingOutcome && (
                        <p className="text-[11px] text-indigo-700 dark:text-indigo-300 leading-relaxed">
                          {fixture.matchResult.execMeetingOutcome}
                        </p>
                      )}
                      {fixture.matchResult.scoutInterestTriggered && (
                        <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Visiting scouts added client to transfer shortlist</span>
                        </div>
                      )}
                      {fixture.matchResult.homePossession !== undefined && (
                        <div className="text-[10px] font-mono tabular-nums text-[var(--text-muted)] pt-0.5">
                          Poss {fixture.matchResult.homePossession}%–{fixture.matchResult.awayPossession}% · Shots{" "}
                          {fixture.matchResult.homeShots ?? 0}–{fixture.matchResult.awayShots ?? 0} (On Target{" "}
                          {fixture.matchResult.homeShotsOnTarget ?? 0}–{fixture.matchResult.awayShotsOnTarget ?? 0})
                          {fixture.matchResult.manOfTheMatchName ? ` · MOTM: ${fixture.matchResult.manOfTheMatchName}` : ""}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                      {client ? (
                        <>
                          <span>
                            Client Watching:{" "}
                            <strong className="text-[var(--text-primary)]">{client.name}</strong> ({client.position})
                          </span>
                          <span className="font-mono tabular-nums text-[var(--text-muted)]">
                            {client.ovr} OVR · Trust {client.trustWithAgent}
                          </span>
                        </>
                      ) : (
                        <span className="text-[var(--text-muted)]">
                          Neutral scouting fixture — attend to network with both Sporting Directors.
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Footer */}
                {!isFinished && (
                  <div className="pt-3 border-t border-[var(--border-color)] flex items-center gap-2">
                    <button
                      type="button"
                      disabled={remainingAP <= 0}
                      onClick={() => {
                        playSound("click");
                        setLiveFixture(fixture);
                      }}
                      className="flex-1 py-2.5 px-3 min-h-[40px] rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" />
                      <span>VIP Box Live (1 AP)</span>
                    </button>

                    <button
                      type="button"
                      disabled={remainingAP <= 0}
                      onClick={() => {
                        playSound("click");
                        onAttendMatch(fixture);
                      }}
                      className="py-2.5 px-3.5 min-h-[40px] rounded-lg paper-bg hover:bg-[var(--bg-tertiary)] disabled:opacity-45 text-[var(--text-primary)] border border-[var(--border-color)] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Quick Attend</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
        </div>
      )}

      {/* Live Directors' Box Modal */}
      {liveFixture && (
        <AgentLiveMatchVIPViewerModal
          fixture={liveFixture}
          client={saveState.clients.find((c) => c.id === liveFixture.featuredClientId)}
          allClients={saveState.clients}
          clubProfiles={saveState.clubProfiles || []}
          onClose={() => setLiveFixture(null)}
          onMatchFinished={(result) => {
            if (onAttendInteractiveMatch) {
              onAttendInteractiveMatch(liveFixture, result);
            } else {
              onAttendMatch(liveFixture);
            }
            setLiveFixture(null);
          }}
        />
      )}
    </div>
  );
};
