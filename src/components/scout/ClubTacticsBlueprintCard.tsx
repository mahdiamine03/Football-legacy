import React, { useMemo } from "react";
import { ArrowRight, Compass, Shield, Target, Trophy, Users } from "lucide-react";
import type {
  ClubRecruitmentProfile,
  LeagueTableEntry,
  ScoutWorldPlayer,
} from "../../types/scoutCareer";
import { ClubLogo } from "../ClubLogo";
import { playSound } from "../../utils/audio";

interface Props {
  club: ClubRecruitmentProfile;
  standingEntry?: LeagueTableEntry;
  leagueSize?: number;
  isEmployer?: boolean;
  clubSquadPlayers?: ScoutWorldPlayer[];
  onInspectPlayer?: (playerId: string) => void;
  onSearchProfile?: (position: string, maxAge: number, clubName?: string) => void;
}

const FORMATION_POS_LABELS: Record<string, string[]> = {
  "4-3-3": ["GK", "LB", "CB", "CB", "RB", "CM", "CDM", "CM", "LW", "ST", "RW"],
  "4-2-3-1": ["GK", "LB", "CB", "CB", "RB", "CDM", "CDM", "LW", "CAM", "RW", "ST"],
  "3-5-2": ["GK", "CB", "CB", "CB", "LB", "CM", "CDM", "CM", "RB", "ST", "ST"],
  "4-4-2": ["GK", "LB", "CB", "CB", "RB", "LW", "CM", "CM", "RW", "ST", "ST"],
  "3-4-3": ["GK", "CB", "CB", "CB", "LB", "CM", "CM", "RB", "LW", "ST", "RW"],
  "4-1-4-1": ["GK", "LB", "CB", "CB", "RB", "CDM", "LW", "CM", "CM", "RW", "ST"],
  "5-3-2": ["GK", "LB", "CB", "CB", "CB", "RB", "CM", "CDM", "CM", "ST", "ST"],
};

const MiniFormationDiagram: React.FC<{ formation: string; weakPositions: string[] }> = ({
  formation,
  weakPositions,
}) => {
  const nodes = useMemo(() => {
    const parsed = formation
      .split("-")
      .map((n) => parseInt(n, 10))
      .filter((n) => Number.isFinite(n) && n > 0);
    const lines = parsed.length >= 2 && parsed.reduce((a, b) => a + b, 0) === 10 ? parsed : [4, 3, 3];
    const labels = FORMATION_POS_LABELS[formation] || FORMATION_POS_LABELS["4-3-3"];

    const pts: Array<{ x: number; y: number; label: string; isNeed: boolean }> = [
      { x: 110, y: 238, label: "GK", isNeed: weakPositions.includes("GK") },
    ];

    let idx = 1;
    lines.forEach((count, lineIdx) => {
      const t = lines.length === 1 ? 0.5 : lineIdx / (lines.length - 1);
      // Bottom (defense y=194) to Top (attack y=42)
      const y = 192 - t * 148;
      for (let i = 0; i < count; i++) {
        const x = count === 1 ? 110 : 32 + (i / (count - 1)) * 156;
        const lbl = labels[idx] || "CM";
        idx++;
        pts.push({
          x,
          y,
          label: lbl,
          isNeed: weakPositions.includes(lbl),
        });
      }
    });
    return pts;
  }, [formation, weakPositions]);

  return (
    <div className="border border-[var(--border-color)] bg-[#0b1811] p-2">
      <div className="flex items-center justify-between px-1 pb-1.5 text-[10px] font-mono">
        <span className="font-bold text-[var(--accent-primary)]">{formation} SHAPE</span>
        <span className="text-[var(--text-secondary)]">Amber = Recruitment Priority</span>
      </div>
      <svg
        viewBox="0 0 220 264"
        className="w-full h-auto max-h-[235px] block select-none"
        role="img"
        aria-label={`${formation} tactical diagram`}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={0}
            y={i * 53}
            width={220}
            height={53}
            fill={i % 2 === 0 ? "#0e2217" : "#11281c"}
          />
        ))}
        <rect
          x={8}
          y={8}
          width={204}
          height={248}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={1.2}
        />
        <line
          x1={8}
          y1={132}
          x2={212}
          y2={132}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={1.2}
        />
        <circle
          cx={110}
          cy={132}
          r={24}
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={1.2}
        />
        <rect
          x={58}
          y={8}
          width={104}
          height={34}
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={1.1}
        />
        <rect
          x={58}
          y={222}
          width={104}
          height={34}
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={1.1}
        />

        {nodes.map((n, i) => (
          <g key={`${n.label}-${i}`} transform={`translate(${n.x}, ${n.y})`}>
            <circle
              r={12}
              fill={n.isNeed ? "#291d08" : "#0b1712"}
              stroke={n.isNeed ? "#f59e0b" : "#10b981"}
              strokeWidth={n.isNeed ? 2 : 1.5}
            />
            <text
              y={3.2}
              textAnchor="middle"
              fontSize="8"
              fontWeight="700"
              fontFamily="monospace"
              fill={n.isNeed ? "#fbbf24" : "#e4e4e7"}
            >
              {n.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export const ClubTacticsBlueprintCard: React.FC<Props> = ({
  club,
  standingEntry,
  leagueSize,
  isEmployer,
  clubSquadPlayers,
  onInspectPlayer,
  onSearchProfile,
}) => {
  const bp = club.tacticalBlueprint;
  const obj = club.seasonObjectives;

  const squadGroups = useMemo(() => {
    if (!clubSquadPlayers || clubSquadPlayers.length === 0) return null;
    const groups: Record<"GK" | "DEF" | "MID" | "ATT", ScoutWorldPlayer[]> = {
      GK: [],
      DEF: [],
      MID: [],
      ATT: [],
    };
    const sorted = [...clubSquadPlayers].sort(
      (a, b) =>
        b.seasonApps - a.seasonApps ||
        (b.form ?? b.avgMatchRating) - (a.form ?? a.avgMatchRating) ||
        a.age - b.age,
    );
    sorted.forEach((p) => {
      if (p.position === "GK") groups.GK.push(p);
      else if (["CB", "LB", "RB", "LWB", "RWB"].includes(p.position)) groups.DEF.push(p);
      else if (["CDM", "CM", "CAM", "LM", "RM"].includes(p.position)) groups.MID.push(p);
      else groups.ATT.push(p);
    });
    return groups;
  }, [clubSquadPlayers]);

  const pressureColor =
    obj?.boardPressure === "CRITICAL"
      ? "text-red-600 dark:text-red-400"
      : obj?.boardPressure === "HIGH_PRESSURE"
        ? "text-amber-600 dark:text-amber-400"
        : obj?.boardPressure === "CALM"
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-[var(--text-primary)]";

  return (
    <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 space-y-5">
      {/* Club Identity Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3.5 min-w-0">
          <ClubLogo clubName={club.clubName} className="w-11 h-11 object-contain shrink-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-primary)]">
              <span>{isEmployer ? "Active Employer" : "Club Tactical Dossier"}</span>
              <span>·</span>
              <span>{club.league}</span>
              <span>·</span>
              <span>Tier {club.tier}</span>
              {club.promotionRelegationStatus && club.promotionRelegationStatus !== "STABLE" && (
                <>
                  <span>·</span>
                  <span
                    className={
                      club.promotionRelegationStatus === "RELEGATED"
                        ? "text-red-600 dark:text-red-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }
                  >
                    {club.promotionRelegationStatus}
                  </span>
                </>
              )}
            </div>
            <h3 className="text-lg font-bold truncate mt-0.5">{club.clubName}</h3>
            <div className="text-xs text-[var(--text-secondary)] truncate">
              SD: {club.sportingDirector} · Manager: {club.managerName} ({club.formation}) ·{" "}
              {club.recruitmentPhilosophy.replace(/_/g, " ")}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 text-right font-mono tabular-nums shrink-0">
          <div>
            <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">Budget</div>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">€{club.transferBudget}M</div>
          </div>
          <div>
            <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">Squad OVR</div>
            <div className="text-sm font-bold">{club.squadAvgOvr}</div>
          </div>
          <div>
            <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">Avg Age</div>
            <div className="text-sm font-bold">{club.squadAvgAge}y</div>
          </div>
          <div>
            <div className="text-[10px] font-sans uppercase text-[var(--text-secondary)]">Expiring</div>
            <div className="text-sm font-bold text-amber-600 dark:text-amber-400">{club.expiringContractsCount}</div>
          </div>
        </div>
      </div>

      {/* Season Goals & Live League Standing */}
      {obj && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              Season Board Objectives
            </div>
            <div className="text-xs font-bold mt-1.5">{obj.primaryGoal}</div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
              Secondary: {obj.secondaryGoal}
            </div>
          </div>

          <div className="md:col-span-4 p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono tabular-nums">
            <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Live League Table Status
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-base font-bold text-[var(--accent-primary)]">
                #{obj.currentLeaguePos}
                {leagueSize ? `/${leagueSize}` : obj.leagueSize ? `/${obj.leagueSize}` : ""}
              </span>
              <span className="text-xs font-bold">
                {standingEntry?.points ?? obj.points} pts
              </span>
              {standingEntry && (() => {
                const gd = standingEntry.goalsFor - standingEntry.goalsAgainst;
                return (
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    ({standingEntry.won}W-{standingEntry.drawn}D-{standingEntry.lost}L · GD{" "}
                    {gd >= 0 ? `+${gd}` : gd})
                  </span>
                );
              })()}
            </div>
            {standingEntry && standingEntry.form.length > 0 && (
              <div className="flex items-center gap-1 mt-1.5 text-[10px] font-bold">
                <span className="font-sans text-[var(--text-secondary)] font-normal mr-1">Form:</span>
                {standingEntry.form.map((f, i) => (
                  <span
                    key={i}
                    className={
                      f === "W"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : f === "D"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-red-600 dark:text-red-400"
                    }
                  >
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-3 p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Board Pressure
            </div>
            <div className={`text-sm font-bold uppercase mt-1 ${pressureColor}`}>
              {obj.boardPressure.replace(/_/g, " ")}
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 font-mono">
              Target Finish: Top {obj.targetFinishMax}
            </div>
          </div>
        </div>
      )}

      {/* Tactical Blueprint + Formation Diagram */}
      {bp && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4">
            <MiniFormationDiagram formation={bp.formation} weakPositions={club.weakPositions} />
          </div>

          <div className="lg:col-span-8 border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Tactical System & Game Model
              </span>
              <span className="text-[11px] font-mono text-[var(--accent-primary)] uppercase">
                {bp.managerStyleKey.replace(/_/g, " ")}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Build-Up Style
                </div>
                <div className="font-semibold mt-0.5">{bp.buildUpStyle}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Pressing Intensity
                </div>
                <div className="font-semibold mt-0.5">{bp.pressingIntensity}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Defensive Line
                </div>
                <div className="font-semibold mt-0.5">{bp.defensiveLine}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Width & Channels
                </div>
                <div className="font-semibold mt-0.5">{bp.widthProfile}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Transitions & Ball Recovery
                </div>
                <div className="font-semibold mt-0.5">{bp.transitionStyle}</div>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-color)] text-[11px] text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">Manager Directive: </span>
              {club.tacticalPhilosophy}
            </div>
          </div>
        </div>
      )}

      {/* Positional Player Profile Requirements */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Positional Player Profile Requirements ({club.priorityNeeds.length})
          </div>
          <span className="text-[11px] text-[var(--text-secondary)]">
            Exact tactical traits, attribute floors & per-90 benchmarks required by {club.managerName}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {club.priorityNeeds.map((need) => {
            const roleDemand = bp?.keyRoleDemands.find((r) => r.position === need.position);
            return (
              <div
                key={need.id}
                className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)] flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--accent-primary)]">
                        {need.position}
                      </span>
                      <span className="text-xs font-bold">
                        {roleDemand?.roleTitle || need.roleProfile}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        need.urgency === "CRITICAL"
                          ? "text-red-600 dark:text-red-400"
                          : need.urgency === "HIGH"
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {need.urgency}
                    </span>
                  </div>

                  <div className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
                    Max {need.maxAge}y · Budget ≤ €{need.maxFee}M · Target OVR {need.minOvrTarget}+
                  </div>

                  {roleDemand && (
                    <>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">Traits: </span>
                        {roleDemand.requiredTraits.join(" · ")}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
                        <span className="font-sans font-semibold text-[var(--text-primary)]">Floors: </span>
                        {roleDemand.minAttributes.map((a) => `${a.label} ${a.min}+`).join(" · ")}
                      </div>
                      <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                        Benchmark: {roleDemand.targetMetrics}
                      </div>
                    </>
                  )}

                  <div className="text-[11px] text-[var(--text-secondary)] leading-snug">
                    {need.reason}
                  </div>
                </div>

                {onSearchProfile && (
                  <div className="pt-2 border-t border-[var(--border-color)] flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        onSearchProfile(need.position, need.maxAge, club.clubName);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] hover:underline whitespace-nowrap"
                    >
                      Scout Matching {need.position} Talents
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Current Squad Depth & Starter Audit */}
      {squadGroups && (
        <div className="space-y-2.5 pt-2 border-t border-[var(--border-color)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Current Squad Depth & Starter Audit ({clubSquadPlayers?.length || 0} players)
            </div>
            <span className="text-[11px] text-[var(--text-secondary)]">
              Inspect existing roster depth by line · Click any player to open their dossier
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(
              [
                { key: "GK", title: "Goalkeepers" },
                { key: "DEF", title: "Defenders" },
                { key: "MID", title: "Midfielders" },
                { key: "ATT", title: "Forwards" },
              ] as const
            ).map((unit) => {
              const members = squadGroups[unit.key];
              return (
                <div
                  key={unit.key}
                  className="border border-[var(--border-color)] bg-[var(--bg-primary)] flex flex-col"
                >
                  <div className="px-3 py-2 border-b border-[var(--border-color)] flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                    <span>{unit.title}</span>
                    <span className="font-mono text-[var(--text-secondary)]">{members.length}</span>
                  </div>
                  <div className="divide-y divide-[var(--border-color)]/60 max-h-56 overflow-y-auto">
                    {members.length === 0 ? (
                      <div className="px-3 py-3 text-[11px] text-[var(--text-secondary)]">
                        No tracked players
                      </div>
                    ) : (
                      members.map((p) => {
                        const isWeakSlot = club.weakPositions.includes(p.position);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            disabled={!onInspectPlayer}
                            onClick={() => {
                              if (onInspectPlayer) {
                                playSound("click");
                                onInspectPlayer(p.id);
                              }
                            }}
                            className={`w-full px-3 py-2 text-left transition-colors ${
                              onInspectPlayer
                                ? "hover:bg-[var(--bg-secondary)] cursor-pointer"
                                : "cursor-default"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5 text-xs">
                              <span className="font-semibold truncate flex items-center gap-1.5">
                                <span
                                  className={`font-mono text-[10px] font-bold ${
                                    isWeakSlot
                                      ? "text-amber-600 dark:text-amber-400"
                                      : "text-[var(--accent-primary)]"
                                  }`}
                                >
                                  {p.position}
                                </span>
                                <span className="truncate">{p.name}</span>
                              </span>
                              <span className="font-mono tabular-nums text-[10px] text-[var(--text-secondary)] shrink-0">
                                {p.age}y
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[10px] font-mono tabular-nums text-[var(--text-secondary)] mt-0.5">
                              <span>
                                {p.seasonApps > 0
                                  ? `${p.seasonApps} apps · ${
                                      p.position === "GK"
                                        ? `${p.seasonCleanSheets || 0} CS`
                                        : `${p.seasonGoals}G/${p.seasonAssists}A`
                                    }`
                                  : "0 apps"}
                              </span>
                              <span
                                className={
                                  (p.form ?? p.avgMatchRating) >= 7.2
                                    ? "text-emerald-600 dark:text-emerald-400 font-bold"
                                    : p.contractYearsLeft <= 1
                                      ? "text-amber-600 dark:text-amber-400"
                                      : ""
                                }
                              >
                                {p.seasonApps > 0
                                  ? (p.form ?? p.avgMatchRating).toFixed(1)
                                  : `${p.contractYearsLeft}y deal`}
                              </span>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
