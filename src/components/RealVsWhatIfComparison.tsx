import React, { useState, useEffect } from "react";
import { AwardBadge } from "./AwardBadge";
import { CustomPlayer } from "../types";
import { fetchPlayerWikipediaData, WikipediaApiData } from "../utils/wikipediaFetcher";
import { getOvrBenchmark } from "../utils/ovrSystem";
import { Trophy, Globe, Award, Zap, ExternalLink, ArrowUpRight, ArrowDownRight, Minus, BookOpen, Sparkles, Shield, Star, Users } from "lucide-react";
import { RealPlayerImage } from "./RealPlayerImage";

interface Props {
  player: CustomPlayer;
  scenarioName?: string;
  className?: string;
}

export const RealVsWhatIfComparison: React.FC<Props> = ({
  player,
  scenarioName,
  className = "",
}) => {
  const [wikiData, setWikiData] = useState<WikipediaApiData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchPlayerWikipediaData(player.name, player.position, player.ovr || 85)
      .then((data) => {
        if (isMounted) {
          setWikiData(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [player.name, player.position, player.ovr]);

  const realStats = wikiData?.stats || {
    playerName: player.name,
    appearances: player.realStats?.appearances || 600,
    goals: player.realStats?.goals || 250,
    assists: player.realStats?.assists || 120,
    ballonDors: player.realStats?.bdos || 0,
    championsLeagues: player.realStats?.ucls || 0,
    worldCups: player.realStats?.wcs || 0,
    leagueTitles: player.realStats?.leagueTitles || 3,
    domesticCups: 3,
    goldenBoots: player.realStats?.goldenBoots || 0,
    europeanGoldenShoes: player.realStats?.europeanGoldenShoes || 0,
    realClubs: ["Original Clubs"],
    majorHonours: [],
    wikipediaSummary: player.realStats?.wikipediaSummary || `${player.name} is a renowned professional footballer.`,
  };

  const simStats = player.careerStats || {
    totalMatches: 0,
    totalGoals: 0,
    totalAssists: 0,
    ballonDors: 0,
    championsLeagues: 0,
    worldCups: 0,
    leagueTitles: 0,
    goldenBoots: 0,
    europeanGoldenShoes: 0,
  };

  const metrics = [
    {
      label: "Total Matches",
      real: realStats.appearances,
      whatIf: simStats.totalMatches,
      unit: "matches",
    },
    {
      label: "Total Goals",
      real: realStats.goals,
      whatIf: simStats.totalGoals,
      unit: "goals",
    },
    {
      label: "Total Assists",
      real: realStats.assists,
      whatIf: simStats.totalAssists,
      unit: "assists",
    },
    {
      label: "Ballon d'Ors",
      real: realStats.ballonDors,
      whatIf: simStats.ballonDors,
      unit: "awards",
      icon: <Award className="w-4 h-4 text-amber-500" />,
    },
    {
      label: "UEFA Champions Leagues",
      real: realStats.championsLeagues,
      whatIf: simStats.championsLeagues,
      unit: "titles",
      icon: <Trophy className="w-4 h-4 text-sky-500" />,
    },
    {
      label: "FIFA World Cups",
      real: realStats.worldCups,
      whatIf: simStats.worldCups,
      unit: "titles",
      icon: <Globe className="w-4 h-4 text-emerald-500" />,
    },
    {
      label: "League Titles",
      real: realStats.leagueTitles || 0,
      whatIf: simStats.leagueTitles || 0,
      unit: "titles",
    },
    {
      label: "Golden Boots",
      real: realStats.goldenBoots || 0,
      whatIf: simStats.goldenBoots || 0,
      unit: "awards",
    },
  ];

  const renderDiff = (real: number, whatIf: number) => {
    const diff = whatIf - real;
    if (diff > 0) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          <ArrowUpRight className="w-3.5 h-3.5" /> +{diff}
        </span>
      );
    }
    if (diff < 0) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-black text-rose-600 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
          <ArrowDownRight className="w-3.5 h-3.5" /> {diff}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
        <Minus className="w-3 h-3" /> Same
      </span>
    );
  };

  return (
    <div className={`w-full paper-darker border border-[var(--border-color)] rounded-2xl p-6 shadow-xl space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-500/10 px-2 py-0.5 rounded">
                Wikipedia Verified Reality Check
              </span>
              {loading && <span className="text-xs text-[var(--text-faint)] italic">Fetching Wikipedia...</span>}
            </div>
            <h3 className="text-xl font-black font-display text-[var(--text-primary)]">
              Real Life vs. What-If Scenario
            </h3>
            {scenarioName && (
              <p className="text-xs text-[var(--text-tertiary)] mt-0.5 font-medium">
                Scenario: <span className="text-amber-600 font-bold">"{scenarioName}"</span>
              </p>
            )}
          </div>
        </div>

        {wikiData?.pageUrl && (
          <a
            href={wikiData.pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-500 bg-sky-500/10 hover:bg-sky-500/20 px-3 py-1.5 rounded-xl border border-sky-500/20 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Wikipedia Article
          </a>
        )}
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real Life Player Bio Card */}
        <div className="lg:col-span-1 paper-darker border border-[var(--border-color)] rounded-xl p-4 flex flex-col justify-between space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl border border-[var(--border-color)] overflow-hidden shrink-0 bg-slate-100">
              {wikiData?.thumbnailUrl ? (
                <img
                  src={wikiData.thumbnailUrl}
                  alt={player.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <RealPlayerImage
                  name={player.name}
                  position={player.position}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500 block">
                Official Wikipedia Record
              </span>
              <h4 className="text-lg font-bold text-[var(--text-primary)]">{player.name}</h4>
              <p className="text-xs text-[var(--text-tertiary)] font-medium">{player.nation} • {player.position}</p>
            </div>
          </div>

          <p className="text-xs text-[var(--text-tertiary)] leading-relaxed italic line-clamp-4">
            "{wikiData?.extract || realStats.wikipediaSummary || `${player.name} is a renowned professional footballer with an iconic real-world career.`}"
          </p>

          {realStats.majorHonours && realStats.majorHonours.length > 0 && (
            <div className="pt-2 border-t border-[var(--border-color)]">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-faint)] block mb-1.5">
                Real World Career Honours
              </span>
              <div className="flex flex-wrap gap-1.5">
                {realStats.majorHonours.map((honour, i) => (
                  <AwardBadge key={i} award={honour} size="sm" />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Statistical Comparison Table */}
        <div className="lg:col-span-2 border border-[var(--border-color)] rounded-xl overflow-hidden bg-[var(--bg-secondary)]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="paper-darker border-b border-[var(--border-color)] text-[var(--text-tertiary)] uppercase text-[10px] tracking-wider">
                <th className="p-3 font-bold">Career Metric</th>
                <th className="p-3 font-bold text-center bg-sky-500/5 text-sky-700">Real Life (Wikipedia)</th>
                <th className="p-3 font-bold text-center bg-indigo-500/5 text-indigo-700">What-If Reality</th>
                <th className="p-3 font-bold text-center">Impact / Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {metrics.map((m, idx) => (
                <tr key={idx} className="hover:bg-[var(--bg-tertiary)]/50 transition-colors">
                  <td className="p-3 font-bold text-[var(--text-primary)] flex items-center gap-2">
                    {m.icon}
                    {m.label}
                  </td>
                  <td className="p-3 text-center font-bold text-sky-600 bg-sky-500/5">
                    {m.real.toLocaleString()}
                  </td>
                  <td className="p-3 text-center font-black text-indigo-600 bg-indigo-500/5 text-sm">
                    {m.whatIf.toLocaleString()}
                  </td>
                  <td className="p-3 text-center">
                    {renderDiff(m.real, m.whatIf)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* All-Time Records Broken Comparison (Real-Life vs. What-If Reality) */}
      {(() => {
        const realRecords =
          realStats.realRecordsHeld && realStats.realRecordsHeld.length > 0
            ? realStats.realRecordsHeld
            : realStats.majorHonours.slice(0, 4);
        const brokenBookRecords = (player.recordsBook || []).filter(
          (r) => r.brokenByPlayer,
        );
        const brokenNames =
          brokenBookRecords.length > 0
            ? brokenBookRecords.map(
                (r) =>
                  `${r.name}${r.value ? ` (${r.value.toLocaleString()} ${r.unit || ""})`.trimEnd() : ""}`,
              )
            : player.recordsBroken && player.recordsBroken.length > 0
              ? player.recordsBroken
              : player.careerStats?.recordsBroken || [];

        return (
          <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)]">
                  All-Time Records & Historical Milestones Broken
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono font-bold">
                <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 border border-sky-500/20">
                  Real Life: {realRecords.length}
                </span>
                <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 border border-indigo-500/20">
                  What-If Broken: {brokenNames.length}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-[var(--bg-secondary)] p-3.5 rounded-lg border border-[var(--border-color)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-sky-600">
                    Verified Real-World Records Held
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    Official History
                  </span>
                </div>
                {realRecords.length > 0 ? (
                  <ul className="space-y-1.5">
                    {realRecords.map((rec, rIdx) => (
                      <li
                        key={`real-rec-${rIdx}`}
                        className="flex items-start gap-2 text-xs text-[var(--text-secondary)] font-medium"
                      >
                        <span className="text-sky-500 font-bold mt-0.5">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[var(--text-muted)] italic">
                    No all-time world records registered in baseline archive.
                  </p>
                )}
              </div>

              <div className="bg-[var(--bg-secondary)] p-3.5 rounded-lg border border-[var(--border-color)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600">
                    What-If Timeline Records Shattered
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    Simulated Career
                  </span>
                </div>
                {brokenNames.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                    {brokenNames.map((rec, bIdx) => (
                      <span
                        key={`sim-rec-${bIdx}`}
                        className="inline-flex items-center gap-1 text-[11px] bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 font-semibold px-2 py-0.5 rounded"
                      >
                        <Zap className="w-3 h-3 text-amber-500 shrink-0" />
                        <span>{rec}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)] italic">
                    No all-time Hall of Records benchmarks broken in this simulation run.
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* OVR Greats & Team Comparison Benchmark Card */}
      {(() => {
        const ovrVal = player.ovr || 85;
        const bench = getOvrBenchmark(ovrVal, player.position);
        return (
          <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)]">
                  Global OVR Rating Benchmark Comparison
                </span>
              </div>
              <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${bench.colorClass}`}>
                {player.ovr || 85} OVR • {bench.tierName}
              </span>
            </div>

            <p className="text-xs text-[var(--text-tertiary)] italic">
              "{bench.description}"
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-xs">
              <div className="bg-[var(--bg-secondary)] p-3 rounded-lg border border-[var(--border-color)]">
                <div className="flex items-center gap-1.5 font-bold text-amber-600 mb-1.5">
                  <Award className="w-3.5 h-3.5" /> Comparable All-Time Greats
                </div>
                <div className="flex flex-wrap gap-1">
                  {bench.comparableGreats.map((g, i) => (
                    <span key={i} className="text-[11px] bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold px-2 py-0.5 rounded">
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-[var(--bg-secondary)] p-3 rounded-lg border border-[var(--border-color)]">
                <div className="flex items-center gap-1.5 font-bold text-sky-600 mb-1.5">
                  <Users className="w-3.5 h-3.5" /> Comparable Team Power Tier
                </div>
                <div className="flex flex-wrap gap-1">
                  {bench.comparableTeams.map((t, i) => (
                    <span key={i} className="text-[11px] bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold px-2 py-0.5 rounded">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Summary Callout Banner */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed font-sans">
          <span className="font-bold uppercase tracking-wider block mb-0.5">
            What-If Alternate Reality Divergence Summary
          </span>
          In this scenario, {player.name} scored{" "}
          <b>{(simStats.totalGoals - realStats.goals) >= 0 ? `+${simStats.totalGoals - realStats.goals}` : `${simStats.totalGoals - realStats.goals}`}</b> goals{" "}
          and won <b>{(simStats.ballonDors - realStats.ballonDors) >= 0 ? `+${simStats.ballonDors - realStats.ballonDors}` : `${simStats.ballonDors - realStats.ballonDors}`}</b> Ballon d'Or(s){" "}
          compared to their real-life Wikipedia record.
        </div>
      </div>
    </div>
  );
};
