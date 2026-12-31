import React, { useState } from "react";
import { AgentSeasonReviewData } from "../../types/agentCareer";
import { Trophy, Award, TrendingUp, DollarSign, Sparkles, CheckCircle2, Star, ArrowRight, Globe, Shield, Flame, Medal } from "lucide-react";

interface Props {
  reviewData: AgentSeasonReviewData;
  onProceedToNextSeason: () => void;
}

export const AgentSeasonReviewModal: React.FC<Props> = ({
  reviewData,
  onProceedToNextSeason,
}) => {
  const [activeTab, setActiveTab] = useState<"AWARDS" | "FINANCES" | "CLIENTS">("AWARDS");

  const bDorWinner = reviewData.ballonDorWinner;
  const bDorTop5 = reviewData.ballonDorTop5 || [];
  const goldenBoy = reviewData.goldenBoyWinner;
  const goldenShoe = reviewData.europeanGoldenShoeWinner;

  return (
    <div id="season-review-modal" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-t-3xl sm:rounded-3xl shadow-2xl text-[var(--text-primary)] overflow-hidden flex flex-col max-h-[94vh] pb-safe">
        {/* Banner Header */}
        <div className="p-4 sm:p-6 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] text-center space-y-2 relative">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-500 bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            Official End of Season Gala & Agency Audit
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
            {reviewData.year} Season Review
          </h2>
          <p className="text-xs text-[var(--text-secondary)] max-w-xl mx-auto">
            Annual world awards gala results, client performance recap, silverware honors, and agency financial statement.
          </p>

          {/* Navigation Tabs */}
          <div className="flex items-center justify-start sm:justify-center gap-2 pt-3 overflow-x-auto scrollbar-none">
            <button
              id="tab-awards"
              onClick={() => setActiveTab("AWARDS")}
              className={`px-4 min-h-[44px] py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                activeTab === "AWARDS"
                  ? "bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20"
                  : "bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-color)]"
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              World Awards Gala
            </button>
            <button
              id="tab-clients"
              onClick={() => setActiveTab("CLIENTS")}
              className={`px-4 min-h-[44px] py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                activeTab === "CLIENTS"
                  ? "bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20"
                  : "bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-color)]"
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              Client Highlights
            </button>
            <button
              id="tab-finances"
              onClick={() => setActiveTab("FINANCES")}
              className={`px-4 min-h-[44px] py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                activeTab === "FINANCES"
                  ? "bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20"
                  : "bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-color)]"
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              Agency Financials
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* Key Metric Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-center shadow-sm">
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block tracking-wider">Agency Revenue</span>
              <span className="text-lg sm:text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                €{(reviewData.agencyEarnings / 1000000).toFixed(2)}M
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-center shadow-sm">
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block tracking-wider">Client Goals</span>
              <span className="text-lg sm:text-xl font-black font-mono text-amber-600 dark:text-amber-400">
                {reviewData.totalClientGoals}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-center shadow-sm">
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block tracking-wider">Client Assists</span>
              <span className="text-lg sm:text-xl font-black font-mono text-blue-600 dark:text-blue-400">
                {reviewData.totalClientAssists}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-center shadow-sm">
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block tracking-wider">Trophies Won</span>
              <span className="text-lg sm:text-xl font-black font-mono text-indigo-600 dark:text-indigo-400">
                {reviewData.trophiesWonByClients.length}
              </span>
            </div>
          </div>

          {activeTab === "AWARDS" && (
            <div className="space-y-6">
              {/* Official Ballon d'Or Card */}
              {bDorWinner && (
                <div className={`p-5 rounded-3xl border transition-all ${
                  bDorWinner.isClient
                    ? "bg-amber-500/10 border-amber-500/40 shadow-lg shadow-amber-500/10"
                    : "bg-[var(--bg-secondary)] border-[var(--border-color)]"
                }`}>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[var(--border-color)]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-xl shadow-inner">
                        🏆
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-black text-[var(--text-primary)]">
                            Ballon d'Or {reviewData.year}
                          </h3>
                          {bDorWinner.isClient ? (
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500 text-slate-950">
                              Agency Client Winner 👑
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[var(--bg-primary)] text-[var(--text-muted)] border border-[var(--border-color)]">
                              World Football Winner
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Awarded by France Football to the best player in world football.
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-[var(--text-muted)] block">Official Voting</span>
                      <span className="text-sm font-black font-mono text-amber-500">{bDorWinner.points} pts</span>
                    </div>
                  </div>

                  {/* Winner Spotlight */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center bg-[var(--bg-primary)] p-4 rounded-2xl border border-[var(--border-color)]">
                    <div className="sm:col-span-2 space-y-1">
                      <div className="text-xs font-bold text-amber-500 uppercase tracking-wider">
                        {reviewData.year} Laureate
                      </div>
                      <h4 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                        {bDorWinner.name}
                        <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)]">
                          {bDorWinner.position} • {bDorWinner.ovr} OVR
                        </span>
                      </h4>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {bDorWinner.club}
                      </p>
                      {bDorWinner.trophies && bDorWinner.trophies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1.5">
                          {bDorWinner.trophies.map((t, i) => (
                            <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                              🥇 {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="p-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                        <span className="text-[10px] text-[var(--text-muted)] block font-bold">Goals</span>
                        <span className="text-base font-black font-mono text-[var(--text-primary)]">{bDorWinner.goals}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                        <span className="text-[10px] text-[var(--text-muted)] block font-bold">Assists</span>
                        <span className="text-base font-black font-mono text-[var(--text-primary)]">{bDorWinner.assists}</span>
                      </div>
                    </div>
                  </div>

                  {/* Top 5 Podium Table */}
                  {bDorTop5.length > 1 && (
                    <div className="mt-4 pt-3 border-t border-[var(--border-color)]">
                      <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-2">
                        Official Ballon d'Or Final Standings (Top 5)
                      </span>
                      <div className="space-y-1.5">
                        {bDorTop5.map((entry) => (
                          <div
                            key={entry.rank}
                            className={`px-3 py-2 rounded-xl flex items-center justify-between text-xs border transition-all ${
                              entry.isClient
                                ? "bg-amber-500/10 border-amber-500/30 text-[var(--text-primary)] font-bold"
                                : "bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-secondary)]"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                                entry.rank === 1 ? "bg-amber-500 text-slate-950" :
                                entry.rank === 2 ? "bg-slate-300 text-slate-900" :
                                entry.rank === 3 ? "bg-amber-700 text-amber-100" :
                                "bg-[var(--bg-secondary)] text-[var(--text-muted)]"
                              }`}>
                                {entry.rank}
                              </span>
                              <span className="font-bold text-[var(--text-primary)]">{entry.name}</span>
                              <span className="text-[11px] text-[var(--text-muted)]">({entry.club})</span>
                              {entry.isClient && (
                                <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                                  Client
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 font-mono">
                              <span className="text-[11px] text-[var(--text-muted)]">{entry.goals}G • {entry.assists}A</span>
                              <span className="font-bold text-amber-500">{entry.points} pts</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* World Major Honors: Golden Boy & European Golden Shoe */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {goldenBoy && (
                  <div className={`p-4 rounded-2xl border ${
                    goldenBoy.isClient
                      ? "bg-indigo-500/10 border-indigo-500/30"
                      : "bg-[var(--bg-secondary)] border-[var(--border-color)]"
                  }`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] uppercase font-bold text-indigo-500 tracking-wider flex items-center gap-1">
                        <Medal className="w-3.5 h-3.5" /> Golden Boy Award (U21)
                      </span>
                      {goldenBoy.isClient && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-indigo-500 text-white">
                          Your Client
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-black text-[var(--text-primary)]">{goldenBoy.name}</h4>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {goldenBoy.club} • Age {goldenBoy.age} • OVR {goldenBoy.ovr}
                    </p>
                  </div>
                )}

                {goldenShoe && (
                  <div className={`p-4 rounded-2xl border ${
                    goldenShoe.isClient
                      ? "bg-emerald-500/10 border-emerald-500/30"
                      : "bg-[var(--bg-secondary)] border-[var(--border-color)]"
                  }`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] uppercase font-bold text-emerald-500 tracking-wider flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5" /> European Golden Shoe
                      </span>
                      {goldenShoe.isClient && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-500 text-white">
                          Your Client
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-black text-[var(--text-primary)]">{goldenShoe.name}</h4>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {goldenShoe.club} • <strong className="text-emerald-500 font-mono">{goldenShoe.goals} Goals</strong> ({goldenShoe.league})
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "CLIENTS" && (
            <div className="space-y-6">
              {/* Standouts: MVP & Wonderkid Breakthrough */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* MVP */}
                <div className="p-4 rounded-2xl bg-[var(--bg-secondary)] border border-amber-500/30 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-amber-500 tracking-wider flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> Agency MVP of the Year
                  </span>
                  <h3 className="text-lg font-black text-[var(--text-primary)]">{reviewData.topPerformingClient.name}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {reviewData.topPerformingClient.club} • Rating: <strong className="text-emerald-500 font-mono">{reviewData.topPerformingClient.avgRating?.toFixed(2) ?? "0.00"}</strong>
                  </p>
                  <div className="text-xs font-semibold text-amber-600 dark:text-amber-300 pt-1">
                    {reviewData.topPerformingClient.gPlusA} Goals & Assists Contributed
                  </div>
                </div>

                {/* Breakthrough */}
                {reviewData.biggestBreakthrough && (
                  <div className="p-4 rounded-2xl bg-[var(--bg-secondary)] border border-indigo-500/30 space-y-2">
                    <span className="text-[10px] uppercase font-bold text-indigo-500 tracking-wider flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5" /> Wonderkid Breakthrough
                    </span>
                    <h3 className="text-lg font-black text-[var(--text-primary)]">{reviewData.biggestBreakthrough.name}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {reviewData.biggestBreakthrough.club} • New OVR: <strong className="text-emerald-500 font-mono">{reviewData.biggestBreakthrough.newOvr}</strong>
                    </p>
                    <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-300 pt-1">
                      +{reviewData.biggestBreakthrough.ovrGrowth} Overall Growth this Season!
                    </div>
                  </div>
                )}
              </div>

              {/* Silverware & Awards */}
              {(reviewData.trophiesWonByClients.length > 0 || reviewData.awardsWonByClients.length > 0) && (
                <div className="p-5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] space-y-3">
                  <h3 className="text-xs font-bold text-amber-500 uppercase tracking-wider flex items-center gap-2">
                    <Trophy className="w-4 h-4" /> Silverware & Individual Accolades
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {reviewData.trophiesWonByClients.map((t, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center gap-2.5 text-xs">
                        <span className="text-lg">🏆</span>
                        <div>
                          <span className="font-bold text-[var(--text-primary)] block">{t.trophy}</span>
                          <span className="text-[var(--text-muted)] text-[11px]">{t.clientName} ({t.club})</span>
                        </div>
                      </div>
                    ))}
                    {reviewData.awardsWonByClients.map((a, idx) => (
                      <div key={`award_${idx}`} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2.5 text-xs">
                        <span className="text-lg">⭐</span>
                        <div>
                          <span className="font-bold text-amber-600 dark:text-amber-300 block">{a.award}</span>
                          <span className="text-[var(--text-muted)] text-[11px]">{a.clientName}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "FINANCES" && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] space-y-3">
                <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-wider flex items-center gap-2">
                  <DollarSign className="w-4 h-4" /> Agency Commercial Balance Sheet
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border-color)]">
                    <span className="text-[var(--text-secondary)]">Total Client Contract Commission</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      €{(reviewData.agencyEarnings / 1000000).toFixed(2)}M
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border-color)]">
                    <span className="text-[var(--text-secondary)]">Active Represented Clients</span>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {reviewData.clientMoraleSummary.loyal + reviewData.clientMoraleSummary.content + reviewData.clientMoraleSummary.unhappy}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border-color)]">
                    <span className="text-[var(--text-secondary)]">New Youth Prospects Scouted</span>
                    <span className="font-mono font-bold text-indigo-500">
                      {reviewData.newWonderkidsDiscovered} Wonderkids
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 sm:p-6 bg-[var(--bg-secondary)] border-t border-[var(--border-color)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-[var(--text-muted)] text-center sm:text-left">
            Season recap saved. The pre-season transfer window is now active.
          </span>
          <button
            id="proceed-next-season-btn"
            onClick={onProceedToNextSeason}
            className="w-full sm:w-auto min-h-[44px] px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02]"
          >
            Start Next Football Season <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

