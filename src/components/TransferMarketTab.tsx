import { formatMoneyRaw } from "../utils/contractFormatter";
import { getCurrency } from "../utils/currency";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { JourneyState, CustomPlayer, ContractNegotiationOffer } from "../types";
import { ClubLogo } from "./ClubLogo";
import { NATION_CODES, getNationFlagUrl } from "../utils/logos";
import {
  getPotentialValue,
  getPotentialTier,
  getLeagueAndClubStandard,
  evaluatePlayerSquadRole,
  calculateEraCalibratedMarketValue,
} from "../utils/ovrSystem";
import { formatSalaryYearly, formatSalaryWeekly, formatBonus } from "../utils/contractFormatter";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { 
  Building2, 
  MapPin, 
  Calendar, 
  TrendingUp, 
  Award,
  Euro,
  User,
  Activity,
  ChevronRight,
  Shield,
  Briefcase,
  FileText,
  Clock,
  Sparkles,
  DollarSign,
  Lock,
  Eye,
  X
} from "lucide-react";
import { ContractNegotiationModal } from "./ContractNegotiationModal";
import { RealisticContractPaper } from "./RealisticContractPaper";
import { isContractLockoutActive } from "../utils/generateInterestedTeams";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  setState?: React.Dispatch<React.SetStateAction<JourneyState>>;
  showToast?: (msg: string, type?: "success" | "warning" | "info" | "error") => void;
  playSound?: (sound: string) => void;
}

export const TransferMarketTab: React.FC<Props> = ({ player, state, setState, showToast, playSound }) => {
  const [negotiationOffer, setNegotiationOffer] = useState<ContractNegotiationOffer | null>(null);
  const [showContractDocument, setShowContractDocument] = useState<boolean>(false);
  const playerPotential = getPotentialValue(player);

  const computeValue = (
    ovr: number,
    age: number,
    year: number,
    opts?: {
      leagueName?: string;
      clubTier?: number;
      contractYears?: number;
      formFactor?: number;
      recentGoals?: number;
      recentAssists?: number;
      wonBallonDor?: boolean;
    }
  ) => {
    const valInMillions = calculateEraCalibratedMarketValue({
      ovr,
      age,
      year,
      position: player.position || "ST",
      potential: playerPotential,
      contractYears: opts?.contractYears ?? Math.max(1, state.contractYearsLeft ?? 2),
      clubTier: opts?.clubTier ?? state.club?.tier ?? 1,
      leagueName: opts?.leagueName ?? state.club?.league ?? "La Liga",
      formFactor: opts?.formFactor ?? 1.0,
      recentGoals: opts?.recentGoals ?? 0,
      recentAssists: opts?.recentAssists ?? 0,
      wonBallonDor: opts?.wonBallonDor ?? false,
    });
    return Math.max(10000, Math.round(valInMillions * 1_000_000));
  };

  const calculateMarketValue = () => {
    const lastSeason =
      state.careerSeasons && state.careerSeasons.length > 0
        ? state.careerSeasons[state.careerSeasons.length - 1]
        : null;
    const formFactor = lastSeason
      ? Math.max(0.85, Math.min(1.2, (lastSeason.averageRating || 7.1) / 7.15))
      : 1.0;
    return computeValue(state.ovr || 65, state.age, state.year, {
      leagueName: state.club?.league,
      clubTier: state.club?.tier,
      contractYears: Math.max(1, state.contractYearsLeft ?? 2),
      formFactor,
      recentGoals: lastSeason?.goals || 0,
      recentAssists: lastSeason?.assists || 0,
      wonBallonDor: Boolean(lastSeason?.individualAwards?.includes("Ballon d'Or")),
    });
  };

  const marketValueHistory = React.useMemo(() => {
    if (!state.careerSeasons || state.careerSeasons.length === 0) return [];

    // Aggregate data points so there's only one per year
    const aggregatedData: Record<number, any> = {};

    state.careerSeasons.forEach((season) => {
      const seasonValue =
        typeof season.marketValue === "number" && season.marketValue > 0
          ? Math.max(10000, Math.round(season.marketValue * 1_000_000))
          : computeValue(season.ovr || 65, season.age, season.year, {
              leagueName: season.league || state.club?.league,
              clubTier: state.club?.tier ?? 1,
              contractYears: 3,
              formFactor: Math.max(0.85, Math.min(1.2, (season.averageRating || 7.1) / 7.15)),
              recentGoals: season.goals || 0,
              recentAssists: season.assists || 0,
              wonBallonDor: Boolean(season.individualAwards?.includes("Ballon d'Or")),
            });

      aggregatedData[season.year] = {
        year: season.year,
        shortYear: "'" + (season.year % 100).toString().padStart(2, '0'),
        value: seasonValue,
      };
    });

    const data = Object.values(aggregatedData);

    // Only add if it's a new year or replace the last one
    const currentPoint = {
      year: state.year,
      shortYear: "'" + (state.year % 100).toString().padStart(2, '0'),
      value: calculateMarketValue(),
    };

    if (data.length > 0 && data[data.length - 1].year === state.year) {
      data[data.length - 1] = currentPoint;
    } else {
      data.push(currentPoint);
    }

    return data;
  }, [state.careerSeasons, state.ovr, state.age, state.year, state.club, state.contractYearsLeft, playerPotential]);

  const marketValue = calculateMarketValue();
  const highestMarketValue = React.useMemo(() => {
    const historyPeak = marketValueHistory.reduce(
      (max, pt) => Math.max(max, pt.value || 0),
      0
    );
    return Math.max(marketValue, historyPeak);
  }, [marketValue, marketValueHistory]);

  const formatCurrency = (val: number) => {
    return formatMoneyRaw(val);
  };

  return (
    <div className="paper-bg rounded-xl border border-[var(--border-color)] overflow-hidden shadow-xs font-sans animate-slideUp text-[var(--text-primary)]">
      {/* TM Header */}
      <div className="bg-[var(--bg-secondary)] px-4 sm:px-5 py-3 flex items-center justify-between border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg flex items-center justify-center font-black text-[var(--text-primary)] text-base tracking-tighter">
            TM
          </div>
          <div>
            <h2 className="text-[var(--text-primary)] font-bold text-lg tracking-tight leading-tight">transfermarkt</h2>
            <span className="text-[10px] uppercase font-mono tracking-widest text-[var(--text-muted)] block">Market Valuation &amp; Contract Registry</span>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Main Player Header */}
        <div className="paper-darker border border-[var(--border-color)] shadow-xs rounded-xl p-4 sm:p-5 relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-5 relative z-10">
            {/* Player Photo */}
            <div className="w-24 h-24 md:w-28 md:h-28 bg-[var(--bg-tertiary)] border border-[var(--border-color)] shadow-xs rounded-xl overflow-hidden shrink-0 flex items-center justify-center relative">
               <User className="w-14 h-14 text-[var(--text-muted)]" />
               <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>
            
            {/* Core Info */}
            <div className="flex-1 text-center md:text-left pb-2">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                <div className="w-6 h-4 bg-[var(--bg-tertiary)] overflow-hidden relative shadow-xs border border-[var(--border-color)] rounded-xs">
                   <img 
                      src={getNationFlagUrl(player.nation)}
                      alt={player.nation}
                      className="w-full h-full object-cover"
                    />
                </div>
                <h1 className="text-3xl md:text-4xl font-black text-[var(--text-primary)] tracking-tight">{player.name}</h1>
              </div>
              <div className="text-[var(--text-secondary)] font-bold text-sm md:text-base opacity-90 mt-1">
                {state.club.name} • {player.position || "ST"}
              </div>
            </div>

            {/* Club Logo */}
            <div className="hidden md:flex flex-col items-center justify-center w-24 shrink-0 pb-2">
              <ClubLogo clubName={state.club.name} year={state.year} className="w-20 h-20 drop-shadow-md" />
            </div>
          </div>
          
          <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-[var(--border-color)]/10 to-transparent pointer-events-none"></div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          
          {/* Left / Center Info */}
          <div className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Player Data Box */}
            <div className="paper-darker border border-[var(--border-color)] shadow-xs rounded-xl overflow-hidden">
              <div className="bg-[var(--bg-tertiary)]/70 px-4 py-2.5 border-b border-[var(--border-color)]">
                <h3 className="text-[var(--text-primary)] font-bold text-sm uppercase tracking-wide">Player Data</h3>
              </div>
              <div className="p-4 space-y-3 text-sm">
                <div className="grid grid-cols-2 border-b border-[var(--border-color)] pb-2">
                  <span className="text-[var(--text-muted)] font-medium">Date of birth/Age:</span>
                  <span className="text-[var(--text-primary)] font-bold">{state.year - state.age} ({state.age})</span>
                </div>
                <div className="grid grid-cols-2 border-b border-[var(--border-color)] pb-2">
                  <span className="text-[var(--text-muted)] font-medium">Citizenship:</span>
                  <span className="text-[var(--text-primary)] font-bold">{player.nation}</span>
                </div>
                <div className="grid grid-cols-2 border-b border-[var(--border-color)] pb-2">
                  <span className="text-[var(--text-muted)] font-medium">Height:</span>
                  <span className="text-[var(--text-primary)] font-bold">{player.height || 180} cm</span>
                </div>
                <div className="grid grid-cols-2 border-b border-[var(--border-color)] pb-2">
                  <span className="text-[var(--text-muted)] font-medium">Foot:</span>
                  <span className="text-[var(--text-primary)] font-bold">{player.preferredFoot || "Right"}</span>
                </div>
                <div className="grid grid-cols-2 border-b border-[var(--border-color)] pb-2">
                  <span className="text-[var(--text-muted)] font-medium">Position:</span>
                  <span className="text-[var(--text-primary)] font-bold">{player.position || "ST"}</span>
                </div>
                <div className="grid grid-cols-2 pb-1 tabular-nums">
                  <span className="text-[var(--text-muted)] font-medium">OVR / Ceiling:</span>
                  <span className="text-[var(--text-primary)] font-bold font-mono">
                    {state.ovr || 65} OVR → <span className="text-amber-700 dark:text-amber-400">{playerPotential} POT</span> ({getPotentialTier(playerPotential).replace(" Potential", "")})
                  </span>
                </div>
              </div>
            </div>

            {/* Club Info Box */}
            <div className="paper-darker border border-[var(--border-color)] shadow-xs rounded-xl overflow-hidden">
              <div className="bg-[var(--bg-tertiary)]/70 px-4 py-2.5 border-b border-[var(--border-color)]">
                <h3 className="text-[var(--text-primary)] font-bold text-sm uppercase tracking-wide">Club & League Standard</h3>
              </div>
              {(() => {
                const leagueStd = getLeagueAndClubStandard(state.club, state.year);
                const roleEval = evaluatePlayerSquadRole(state.ovr || 65, playerPotential, state.age, state.club, state.year);
                return (
                  <div className="p-4 space-y-2.5 text-sm tabular-nums">
                    <div className="grid grid-cols-2 border-b border-[var(--border-color)] pb-2 items-center">
                      <span className="text-[var(--text-muted)] font-medium">Current club:</span>
                      <div className="flex items-center gap-2">
                        <ClubLogo clubName={state.club.name} year={state.year} className="w-5 h-5" />
                        <span className="text-emerald-500 font-bold truncate">{state.club.name}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 border-b border-[var(--border-color)] pb-2">
                      <span className="text-[var(--text-muted)] font-medium">Competition:</span>
                      <span className="text-[var(--text-primary)] font-bold">{leagueStd.leagueName} (Div {leagueStd.divisionLevel})</span>
                    </div>
                    <div className="grid grid-cols-2 border-b border-[var(--border-color)] pb-2">
                      <span className="text-[var(--text-muted)] font-medium">League / Club XI:</span>
                      <span className="text-[var(--text-primary)] font-bold font-mono">
                        {leagueStd.leagueStrength} OVR / {leagueStd.clubExpectedOvr} OVR
                      </span>
                    </div>
                    <div className="grid grid-cols-2 border-b border-[var(--border-color)] pb-2">
                      <span className="text-[var(--text-muted)] font-medium">Contract Salary:</span>
                      <span className="text-[var(--text-primary)] font-bold font-mono">{formatSalaryYearly(state.currentWage || 10)}</span>
                    </div>
                    <div className="grid grid-cols-2 pb-1">
                      <span className="text-[var(--text-muted)] font-medium">Squad Status:</span>
                      <span className="text-[var(--text-primary)] font-bold">
                        {roleEval.roleTitle}{" "}
                        <span className={`font-mono text-xs ${roleEval.ovrDeltaVsClub >= 0 ? "text-emerald-500" : "text-amber-500"}`}>
                          ({roleEval.ovrDeltaVsClub >= 0 ? `+${roleEval.ovrDeltaVsClub}` : roleEval.ovrDeltaVsClub} vs XI)
                        </span>
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Performance Overview */}
            <div className="paper-darker border border-[var(--border-color)] shadow-xs rounded-md md:col-span-2 overflow-hidden">
              <div className="bg-[var(--bg-tertiary)]/70 px-4 py-2.5 border-b border-[var(--border-color)]">
                <h3 className="text-[var(--text-primary)] font-bold text-sm uppercase tracking-wide">Performance Data</h3>
              </div>
              {state.careerSeasons && state.careerSeasons.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left tabular-nums">
                    <thead className="bg-[var(--bg-tertiary)]/50 border-b border-[var(--border-color)] text-[var(--text-muted)] font-mono text-xs uppercase tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Season</th>
                        <th className="py-2.5 px-3 font-semibold">Club</th>
                        <th className="py-2.5 px-3 text-center font-semibold">Apps</th>
                        <th className="py-2.5 px-3 text-center font-semibold">Goals</th>
                        <th className="py-2.5 px-3 text-center font-semibold">Assists</th>
                        <th className="py-2.5 px-3 text-center font-semibold">Rating</th>
                      </tr>
                    </thead>
                    <tbody className="text-[var(--text-primary)]">
                      {(() => {
                        const aggregated: typeof state.careerSeasons = [];
                        state.careerSeasons.forEach(s => {
                          const existing = aggregated.find(a => a.year === s.year && a.club === s.club);
                          if (existing) {
                            existing.matches += s.matches;
                            existing.goals += s.goals;
                            existing.assists += s.assists;
                            existing.averageRating = Number(((existing.averageRating * (existing.matches - s.matches) + s.averageRating * s.matches) / (existing.matches || 1)).toFixed(2));
                          } else {
                            aggregated.push({ ...s });
                          }
                        });
                        return aggregated.slice().reverse().map((season, i) => (
                          <tr key={i} className="border-b border-[var(--border-color)] hover:bg-[var(--bg-primary)]/50 transition-colors">
                            <td className="py-2.5 px-3 font-mono font-medium text-emerald-500">{season.year - 1}/{season.year}</td>
                            <td className="py-2.5 px-3 font-bold flex items-center gap-2">
                              <ClubLogo clubName={season.club} year={season.year} className="w-4 h-4" />
                              {season.club}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono">{season.matches}</td>
                            <td className="py-2.5 px-3 text-center font-mono">{season.goals}</td>
                            <td className="py-2.5 px-3 text-center font-mono">{season.assists}</td>
                            <td className="py-2.5 px-3 text-center font-bold text-emerald-500 font-mono">{season.averageRating.toFixed(2)}</td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-6 text-[var(--text-muted)] text-sm">
                  No career data available yet.
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Market Value & Contract Hub */}
          <div className="md:col-span-4 space-y-4">
             <div className="paper-darker border border-[var(--border-color)] shadow-xs rounded-md relative overflow-hidden">
                <div className="bg-emerald-500 h-1 w-full"></div>
                <div className="p-5">
                  <div className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2 flex items-center gap-2">
                    Market Value <Activity className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-3xl md:text-4xl font-black text-[var(--text-primary)] mb-4 font-mono tabular-nums">
                    {formatCurrency(marketValue)}
                  </div>
                  
                  <div className="space-y-3 pt-3 border-t border-[var(--border-color)]">
                    <div>
                      <div className="text-xs text-[var(--text-muted)] mb-0.5">Highest market value:</div>
                      <div className="font-bold text-[var(--text-primary)] font-mono tabular-nums">{formatCurrency(highestMarketValue)}</div>
                    </div>
                  </div>
                </div>
                
                 {marketValueHistory.length > 0 && (
                   <div className="mt-2 pt-4 px-5 border-t border-[var(--border-color)]">
                     <div className="text-xs font-bold text-[var(--text-muted)] mb-3 uppercase tracking-wider">Market Value Trajectory</div>
                     <div className="h-40 w-full">
                       <ResponsiveContainer width="100%" height={160}>
                         <LineChart data={marketValueHistory} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                           <XAxis dataKey="shortYear" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                           <Tooltip 
                             formatter={(value: number) => formatCurrency(value)}
                             labelFormatter={(label) => `Year: ${label}`}
                             contentStyle={{ 
                               backgroundColor: 'var(--bg-secondary)', 
                               borderColor: 'var(--border-color)', 
                               borderRadius: '4px', 
                               color: 'var(--text-primary)' 
                             }}
                           />
                           <Line 
                             type="monotone" 
                             dataKey="value" 
                             stroke="#10b981" 
                             strokeWidth={2.5} 
                             dot={{ r: 3.5, fill: '#10b981', strokeWidth: 2, stroke: 'var(--bg-primary)' }} 
                             activeDot={{ r: 5 }} 
                           />
                         </LineChart>
                       </ResponsiveContainer>
                     </div>
                   </div>
                 )}
                 
                <div className="bg-[var(--bg-tertiary)]/50 p-3.5 border-t border-[var(--border-color)]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Valuation Registry Date:</span>
                    <span className="font-bold text-[var(--text-primary)] font-mono">Aug 1, {state.year}</span>
                  </div>
                </div>
             </div>

             {/* ENHANCED CONTRACTS PANEL MATCHING ALL THEMES */}
             <div className="paper-darker border border-[var(--border-color)] shadow-xs rounded-md p-5 space-y-4">
                 <div className="flex items-center justify-between pb-3 border-b border-[var(--border-color)]">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-sm bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center text-emerald-500 shadow-2xs">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-[var(--text-primary)]">Contract & Financial Hub</h3>
                        <span className="text-[10px] text-[var(--text-muted)] block font-mono">Official Club Agreement</span>
                      </div>
                    </div>
                    {state.contractDetails?.squadRole && (
                      <span className="px-2 py-0.5 rounded-xs text-[10px] font-mono font-bold uppercase tracking-wider bg-[var(--bg-primary)] text-emerald-500 border border-[var(--border-color)]">
                        {state.contractDetails.squadRole}
                      </span>
                    )}
                 </div>
                 
                 <div className="space-y-3 text-sm">
                    {/* Expiry Warning if <= 1 year */}
                    {(state.contractYearsLeft ?? 0) <= 1 && (
                      <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs flex items-center gap-2 font-medium">
                        <Clock className="w-4 h-4 shrink-0" />
                        <span>
                          {(state.contractYearsLeft ?? 0) <= 0
                            ? "Contract expired! Renew now or negotiate as a Free Agent."
                            : "Final year of contract! Renew now or prepare for Bosman Free Agency."}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center pb-2 border-b border-[var(--border-color)] tabular-nums">
                       <span className="text-[var(--text-muted)] text-xs">Available Bank Balance</span>
                       <span className="font-black text-emerald-600 dark:text-emerald-400 text-base font-mono">{getCurrency()}{(state.money || 0).toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between items-center pb-2 border-b border-[var(--border-color)] tabular-nums">
                       <div>
                         <span className="text-[var(--text-muted)] text-xs block">Contract Salary</span>
                         <span className="text-[10px] text-[var(--text-muted)] block font-mono">{formatSalaryWeekly(state.currentWage || 10)}</span>
                       </div>
                       <span className="font-bold text-[var(--text-primary)] font-mono text-sm">{formatSalaryYearly(state.currentWage || 10)}</span>
                    </div>

                    <div className="flex justify-between items-center text-xs pb-2 border-b border-[var(--border-color)] tabular-nums">
                       <span className="text-[var(--text-muted)]">Duration Remaining</span>
                       <span className={`font-bold font-mono ${(state.contractYearsLeft ?? 0) <= 0 ? "text-rose-600 dark:text-rose-400" : (state.contractYearsLeft ?? 0) === 1 ? "text-amber-700 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                         {(state.contractYearsLeft ?? 0) <= 0
                           ? "Expired (Free Agent)"
                           : `${state.contractYearsLeft} Year${state.contractYearsLeft === 1 ? "" : "s"} (Exp. June ${(state.year || 2024) + (state.contractYearsLeft || 0)})`}
                       </span>
                    </div>

                    <div className="flex justify-between items-center text-xs pb-1 tabular-nums">
                       <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                         <Shield className="w-3.5 h-3.5 text-emerald-500" /> Release Buyout Clause
                       </span>
                       <span className="font-bold text-[var(--text-primary)] font-mono">
                         {state.contractDetails?.releaseClause ? `${getCurrency()}${state.contractDetails.releaseClause}M` : "None (Uncapped)"}
                       </span>
                    </div>

                    {/* Active Bonuses Breakdown */}
                    {(state.contractDetails?.goalBonus || state.contractDetails?.assistBonus || state.contractDetails?.cleanSheetBonus || state.contractDetails?.trophyBonus) && (
                      <div className="paper-bg p-3 rounded-lg border border-[var(--border-color)] text-xs space-y-1.5 mt-2 tabular-nums">
                        <span className="font-bold text-[var(--text-primary)] uppercase tracking-wider text-[10px] flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-emerald-500" /> Active Performance Clauses
                        </span>
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-[var(--text-secondary)] font-mono">
                          {state.contractDetails?.goalBonus !== undefined && state.contractDetails.goalBonus > 0 && (
                            <div>Goal: <span className="font-bold text-[var(--text-primary)]">{formatBonus(state.contractDetails.goalBonus)}</span></div>
                          )}
                          {state.contractDetails?.assistBonus !== undefined && state.contractDetails.assistBonus > 0 && (
                            <div>Assist: <span className="font-bold text-[var(--text-primary)]">{formatBonus(state.contractDetails.assistBonus)}</span></div>
                          )}
                          {state.contractDetails?.cleanSheetBonus !== undefined && state.contractDetails.cleanSheetBonus > 0 && (
                            <div>Clean Sheet: <span className="font-bold text-[var(--text-primary)]">{formatBonus(state.contractDetails.cleanSheetBonus)}</span></div>
                          )}
                          {state.contractDetails?.trophyBonus !== undefined && state.contractDetails.trophyBonus > 0 && (
                            <div>Trophy: <span className="font-bold text-[var(--text-primary)]">{formatBonus(state.contractDetails.trophyBonus)}</span></div>
                          )}
                        </div>
                      </div>
                    )}

                    {setState && (
                      <div className="mt-4 space-y-2 pt-2">
                        <button
                          onClick={() => {
                            setShowContractDocument(true);
                            if (playSound) playSound("paper");
                          }}
                          className="w-full py-2.5 rounded-lg paper-bg hover:opacity-90 text-[var(--text-primary)] font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2 border border-[var(--border-color)]"
                        >
                          <Eye className="w-4 h-4 text-emerald-500" /> View Formal Contract Paper 📄
                        </button>

                        {isContractLockoutActive(state) ? (
                          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-center">
                            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-500 dark:text-amber-400">
                              <Lock className="w-3.5 h-3.5" /> 6-Month Contract Moratorium Active
                            </div>
                            <p className="text-[10px] text-[var(--text-muted)] mt-1">
                              Recently agreed terms with {state.club.name} ({state.contractSignedDate || "Current Window"}). Extension talks locked for 6 months.
                            </p>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                const lastSeason = state.careerSeasons && state.careerSeasons.length > 0
                                  ? state.careerSeasons[state.careerSeasons.length - 1]
                                  : null;
                                const rating = lastSeason ? lastSeason.averageRating : 7.0;
                                const trust = state.managerRel || 50;
                                const ovr = state.ovr || 60;

                                if (trust < 45 && rating < 6.8) {
                                  if (playSound) playSound("error");
                                  if (showToast) showToast(`❌ ${state.club.name} rejected your contract request: "Your recent match ratings (${rating.toFixed(1)}) and development do not justify contract renegotiation."`, "warning");
                                  return;
                                }

                                const proposedWage = Math.round((state.currentWage || 10) * 1.25);
                                setNegotiationOffer({
                                  club: state.club,
                                  manager: state.manager,
                                  fee: 0,
                                  proposedWage,
                                  suggestedYears: 3,
                                  suggestedRole: state.contractDetails?.squadRole || (ovr >= 80 ? "Crucial Starter" : "Key Player"),
                                  signingBonus: Math.round(proposedWage * 3),
                                  goalBonus: state.contractDetails?.goalBonus ?? (player.position === "GK" ? 0 : 5),
                                  assistBonus: state.contractDetails?.assistBonus ?? 3,
                                  cleanSheetBonus: state.contractDetails?.cleanSheetBonus ?? 0,
                                  trophyBonus: state.contractDetails?.trophyBonus ?? 25,
                                  releaseClause: state.contractDetails?.releaseClause ?? Math.round(ovr * 1.8),
                                  isExtension: true,
                                  situationContext: `Contract Renewal: ${state.currentAgent?.name || "Your agent"} arranged a formal boardroom session with ${state.club.name} to negotiate an improved contract.`
                                });
                              }}
                              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
                            >
                              <FileText className="w-4 h-4" /> Enter Contract Extension Talks
                            </button>
                            <p className="text-[10px] text-[var(--text-muted)] text-center italic">
                              *Opens the Boardroom Negotiation Hub to counter-offer weekly wages, contract length, squad role & performance bonuses.
                            </p>
                          </>
                        )}
                      </div>
                    )}
                 </div>
             </div>
          </div>
          
        </div>
      </div>

      {negotiationOffer && (
        <ContractNegotiationModal
          offer={negotiationOffer}
          state={state}
          player={player}
          onComplete={(updatedState) => {
            if (setState) setState(updatedState);
            setNegotiationOffer(null);
          }}
          onCancel={(rejectedClubName) => {
            const clubName = rejectedClubName || negotiationOffer?.club.name;
            setNegotiationOffer(null);
            if (clubName && setState) {
              setState((prev) => ({
                ...prev,
                rejectedOffers: Array.from(new Set([...(prev.rejectedOffers || []), clubName]))
              }));
              if (showToast) showToast(`🚫 Contract talks with ${clubName} ended. Offer withdrawn.`, "info");
            }
          }}
          playSound={playSound}
          showToast={showToast}
        />
      )}

      {showContractDocument &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <div className="relative max-w-2xl w-full sm:my-auto max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl pb-safe">
            <button
              onClick={() => setShowContractDocument(false)}
              aria-label="Close Contract Viewer"
              className="sticky top-2 float-right mr-2 mt-2 z-40 min-w-[44px] min-h-[44px] flex items-center justify-center paper-darker hover:opacity-90 text-[var(--text-primary)] rounded-full border border-[var(--border-color)] shadow-xl transition-all cursor-pointer"
              title="Close Contract Viewer"
            >
              <X className="w-5 h-5" />
            </button>

            <RealisticContractPaper
              clubName={state.club.name}
              clubLeague={state.club.league}
              playerName={player.name}
              playerPosition={player.position}
              contractLengthYears={state.contractYearsLeft || 1}
              roleAtClub={state.contractDetails?.squadRole || state.squadRole || "First Team"}
              weeklyWage={state.currentWage || 10}
              yearlyWage={formatSalaryYearly(state.currentWage || 10)}
              signingOnFee={state.contractDetails?.signingBonus || (state.currentWage || 10) * 3}
              releaseClause={state.contractDetails?.releaseClause}
              appearanceBonus={state.contractDetails?.appearanceBonus}
              goalBonus={state.contractDetails?.goalBonus}
              assistBonus={state.contractDetails?.assistBonus}
              cleanSheetBonus={state.contractDetails?.cleanSheetBonus}
              trophyBonus={state.contractDetails?.trophyBonus}
              uclBonus={state.contractDetails?.uclBonus}
              ballonDorBonus={state.contractDetails?.ballonDorBonus}
              imageRightsPct={state.contractDetails?.imageRightsPercent}
              sellOnPct={state.contractDetails?.sellOnClause}
              agentCommissionPct={state.contractDetails?.agentCommissionPercent}
              agentName={state.currentAgent?.name}
              contractType={state.contractDetails?.isLoan ? "LOAN" : "TRANSFER"}
              effectiveDate={state.contractSignedDate || `Season ${state.year}`}
              seasonYear={state.year}
              isSigned={true}
              savedSignature={player.savedSignature}
              interactive={true}
              showHandsAndDesk={true}
              managerName={state.manager?.name || "Club President & Board"}
              onSign={() => {
                if (playSound) playSound("success");
                if (showToast) showToast("Contract signature updated.", "success");
              }}
            />
          </div>
        </div>,
          document.body,
        )}
    </div>
  );
};

