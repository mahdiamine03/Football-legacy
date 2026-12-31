import React from "react";
import {
  Shield,
  Zap,
  Target,
  Sparkles,
  Activity,
  Award,
  BarChart3,
  CheckCircle2,
  TrendingUp,
  Crosshair,
  UserCheck,
} from "lucide-react";
import { SeasonResult } from "../types";

interface Props {
  position: string;
  season: SeasonResult;
  compact?: boolean;
}

export const PositionStatsSpotlight: React.FC<Props> = ({
  position,
  season,
  compact = false,
}) => {
  const pos = (position || "ST").toUpperCase();
  const matches = Math.max(1, season.matches || 38);

  // Derive CDM, CB, Winger, ST, CAM, GK position category
  const isCDM = ["CDM", "DM"].includes(pos);
  const isCB = ["CB"].includes(pos);
  const isFullback = ["RB", "LB", "RWB", "LWB"].includes(pos);
  const isWinger = ["RW", "LW", "RM", "LM", "WING"].includes(pos);
  const isStriker = ["ST", "CF"].includes(pos);
  const isCAM = ["CAM", "AM"].includes(pos);
  const isCM = ["CM"].includes(pos);
  const isGK = pos === "GK";

  // Calculated Rates
  const passAcc = season.passAccuracy || 82;
  const tacklesWon = season.tacklesWon || Math.round((season.tackles || 20) * 0.72);
  const totalTackles = Math.max(1, season.tackles || 20);
  const tackleSuccess = Math.round((tacklesWon / totalTackles) * 100);

  const dribblesComp = season.completedDribbles || Math.round((season.dribbles || 15) * 0.65);
  const totalDribbles = Math.max(1, season.dribbles || 15);
  const dribbleSuccess = Math.round((dribblesComp / totalDribbles) * 100);

  const duelsWon = season.duelsWon || Math.round((season.duels || 50) * 0.55);
  const totalDuels = Math.max(1, season.duels || 50);
  const duelSuccess = Math.round((duelsWon / totalDuels) * 100);

  const shotsOnTarget = season.shotsOnTarget || Math.round((season.shots || 30) * 0.48);
  const totalShots = Math.max(1, season.shots || 30);
  const shotAccuracy = Math.round((shotsOnTarget / totalShots) * 100);
  const conversionRate = season.shotConversionPercent || Math.round((season.goals / totalShots) * 100);

  const recoveries = season.recoveries || Math.round(matches * (isCDM ? 6.2 : isCB ? 4.5 : 2.8));
  const clearances = season.clearances || Math.round(matches * (isCB ? 4.8 : isCDM ? 2.1 : 0.8));
  const interceptions = season.interceptions || Math.round(matches * (isCDM ? 2.2 : isCB ? 2.5 : 1.1));

  const completedCrosses = season.completedCrosses || Math.round((season.crosses || 25) * 0.42);
  const totalCrosses = Math.max(1, season.crosses || 25);
  const crossAccuracy = Math.round((completedCrosses / totalCrosses) * 100);

  const bigChances = season.bigChancesCreated || Math.round((season.keyPasses || 20) * 0.35);

  const saves = season.saves || 0;
  const goalsConceded = season.goalsConceded || Math.max(0, Math.round(matches * 1.1 - season.cleanSheets * 0.9));
  const saveRate = season.savePercentage || (saves > 0 ? Math.round((saves / (saves + goalsConceded)) * 100) : 74);

  // Position specific benchmark comparison & role title
  let roleTitle = "Versatile Footballer";
  let roleDesc = "All-round tactical contributor on matchday.";
  let eliteBenchmark = { name: "World Class Standard", statLabel: "Overall Impact", value: "8.20 Avg" };

  if (isCDM) {
    roleTitle = "Shield & Engine (CDM)";
    roleDesc = "Midfield destruction, ball recoveries, and press resistance.";
    eliteBenchmark = { name: "Rodri (Manchester City 23/24)", statLabel: "Recoveries / Duel Win %", value: `${Math.round(matches * 6.5)} rec / 64%` };
  } else if (isCB) {
    roleTitle = "Defensive Rock (CB)";
    roleDesc = "Aerial domination, critical clearances, and clean sheet leadership.";
    eliteBenchmark = { name: "Virgil van Dijk (Liverpool 18/19)", statLabel: "Clearances / Aerial Win %", value: `${Math.round(matches * 5.2)} clr / 72%` };
  } else if (isFullback) {
    roleTitle = "Overlapping Wingback (RB/LB)";
    roleDesc = "Flank progression, accurate crosses, and defensive recovery.";
    eliteBenchmark = { name: "Trent Alexander-Arnold", statLabel: "Accurate Crosses & xA", value: `${Math.round(matches * 1.8)} crosses/m` };
  } else if (isWinger) {
    roleTitle = "Flank Specialist & Dribbler";
    roleDesc = "1v1 isolation, explosive take-ons, key crosses, and goals.";
    eliteBenchmark = { name: "Vinícius Jr (Real Madrid)", statLabel: "Completed Take-ons", value: "62% Dribble Win" };
  } else if (isStriker) {
    roleTitle = "Lethal Goalscoring Focal Point";
    roleDesc = "Clinical finishing, xG overperformance, and big chance conversion.";
    eliteBenchmark = { name: "Erling Haaland (Man City 22/23)", statLabel: "Shot Conversion Rate", value: "28.5% Conversion" };
  } else if (isCAM || isCM) {
    roleTitle = "Playmaking Architect (CAM/CM)";
    roleDesc = "Chances created, progressive passes, and final-third incision.";
    eliteBenchmark = { name: "Kevin De Bruyne", statLabel: "Big Chances Created", value: `${Math.round(matches * 0.6)} / match` };
  } else if (isGK) {
    roleTitle = "Shot Stopper & Commander (GK)";
    roleDesc = "Shot prevention, aerial claims, and clean sheet protection.";
    eliteBenchmark = { name: "Thibaut Courtois (21/22)", statLabel: "Save Percentage", value: "79.2% Save Rate" };
  }

  // Dynamic Badges
  const badges = [];
  if (isCDM && recoveries >= matches * 5) badges.push("🛡️ Midfield Iron Curtain");
  if ((isCDM || isCB) && duelSuccess >= 60) badges.push("⚔️ Duel Dominator");
  if (isCB && clearances >= matches * 4) badges.push("🏰 Air Wall Clearer");
  if (isWinger && dribblesComp >= 30 && dribbleSuccess >= 55) badges.push("⚡ Take-on Wizard");
  if (isStriker && conversionRate >= 20) badges.push("🎯 Clinical Sniper");
  if ((isCAM || isCM) && season.keyPasses >= 35) badges.push("🪄 Master Architect");
  if (isGK && saveRate >= 75) badges.push("🧤 Golden Glove Guardian");
  if (season.averageRating >= 7.8) badges.push("⭐ World-Class Performance");

  return (
    <div className={`paper-bg border border-[var(--border-color)] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5 ${compact ? "text-xs" : ""}`}>
      {/* Position Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 font-black font-mono text-lg shadow-xs shrink-0">
            {pos}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest bg-amber-500/15 text-amber-600 border border-amber-500/30 font-mono">
                Position Analysis
              </span>
              <span className="text-xs font-bold text-[var(--text-muted)] font-mono">
                {matches} Matches Played
              </span>
            </div>
            <h4 className="text-base sm:text-lg font-black text-[var(--text-primary)] tracking-tight mt-0.5">
              {roleTitle}
            </h4>
          </div>
        </div>

        {/* Elite Benchmark Badge */}
        <div className="px-3 py-2 rounded-xl paper-darker border border-[var(--border-color)] text-left sm:text-right shrink-0">
          <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
            Benchmark Rival
          </div>
          <div className="text-xs font-black text-amber-600 truncate">
            {eliteBenchmark.name}
          </div>
          <div className="text-[10px] text-[var(--text-secondary)] font-mono">
            Target: {eliteBenchmark.value}
          </div>
        </div>
      </div>

      {/* Primary Position Stat Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Metric 1 */}
        {isCDM && (
          <>
            <StatBox label="Ball Recoveries" value={recoveries} sub={`${(recoveries / matches).toFixed(1)} / match`} icon={<Shield className="w-4 h-4 text-emerald-500" />} />
            <StatBox label="Tackles Won %" value={`${tackleSuccess}%`} sub={`${tacklesWon} / ${totalTackles} tackles`} icon={<Activity className="w-4 h-4 text-blue-500" />} />
            <StatBox label="Duel Win Rate" value={`${duelSuccess}%`} sub={`${duelsWon} / ${totalDuels} duels`} icon={<Zap className="w-4 h-4 text-amber-500" />} />
            <StatBox label="Pass Completion" value={`${passAcc}%`} sub={`${season.completedPasses || 0} passes`} icon={<CheckCircle2 className="w-4 h-4 text-indigo-500" />} />
          </>
        )}

        {isCB && (
          <>
            <StatBox label="Clearances" value={clearances} sub={`${(clearances / matches).toFixed(1)} / match`} icon={<Shield className="w-4 h-4 text-emerald-500" />} />
            <StatBox label="Interceptions" value={interceptions} sub={`${(interceptions / matches).toFixed(1)} / match`} icon={<Crosshair className="w-4 h-4 text-blue-500" />} />
            <StatBox label="Aerial & Ground Duels" value={`${duelSuccess}%`} sub={`${duelsWon} duels won`} icon={<Zap className="w-4 h-4 text-amber-500" />} />
            <StatBox label="Clean Sheets" value={season.cleanSheets || 0} sub={`${Math.round(((season.cleanSheets || 0) / matches) * 100)}% ratio`} icon={<Award className="w-4 h-4 text-purple-500" />} />
          </>
        )}

        {isFullback && (
          <>
            <StatBox label="Accurate Crosses" value={completedCrosses} sub={`${crossAccuracy}% accuracy`} icon={<Target className="w-4 h-4 text-indigo-500" />} />
            <StatBox label="Tackles Won" value={tacklesWon} sub={`${tackleSuccess}% success`} icon={<Shield className="w-4 h-4 text-emerald-500" />} />
            <StatBox label="Key Passes / xA" value={season.keyPasses || 0} sub={`xA: ${(season.xA || 0).toFixed(1)}`} icon={<BarChart3 className="w-4 h-4 text-amber-500" />} />
            <StatBox label="Clean Sheets" value={season.cleanSheets || 0} sub={`${season.goalsConceded || 0} conceded`} icon={<Award className="w-4 h-4 text-blue-500" />} />
          </>
        )}

        {isWinger && (
          <>
            <StatBox label="Dribbles Completed" value={dribblesComp} sub={`${dribbleSuccess}% take-on rate`} icon={<Zap className="w-4 h-4 text-amber-500" />} />
            <StatBox label="Key Passes & xA" value={season.keyPasses || 0} sub={`xA: ${(season.xA || 0).toFixed(1)}`} icon={<BarChart3 className="w-4 h-4 text-indigo-500" />} />
            <StatBox label="Shot Conversion" value={`${conversionRate}%`} sub={`${season.goals} goals / ${totalShots} shots`} icon={<Crosshair className="w-4 h-4 text-rose-500" />} />
            <StatBox label="Goal Contributions" value={season.goals + season.assists} sub={`G: ${season.goals} | A: ${season.assists}`} icon={<TrendingUp className="w-4 h-4 text-emerald-500" />} />
          </>
        )}

        {isStriker && (
          <>
            <StatBox label="Shot Conversion %" value={`${conversionRate}%`} sub={`${season.goals} goals`} icon={<Crosshair className="w-4 h-4 text-rose-500" />} />
            <StatBox label="Shots on Target %" value={`${shotAccuracy}%`} sub={`${shotsOnTarget} / ${totalShots} shots`} icon={<Target className="w-4 h-4 text-amber-500" />} />
            <StatBox label="xG Overperformance" value={`${season.goals >= (season.xG || season.goals) ? "+" : ""}${(season.goals - (season.xG || season.goals)).toFixed(1)}`} sub={`xG: ${(season.xG || season.goals).toFixed(1)}`} icon={<TrendingUp className="w-4 h-4 text-emerald-500" />} />
            <StatBox label="Big Chances Scored" value={season.bigChancesScored || Math.round(season.goals * 0.6)} sub={`Created: ${bigChances}`} icon={<Award className="w-4 h-4 text-purple-500" />} />
          </>
        )}

        {(isCAM || isCM) && (
          <>
            <StatBox label="Key Passes" value={season.keyPasses || 0} sub={`${((season.keyPasses || 0) / matches).toFixed(1)} / match`} icon={<Target className="w-4 h-4 text-indigo-500" />} />
            <StatBox label="Big Chances Created" value={bigChances} sub={`xA: ${(season.xA || 0).toFixed(1)}`} icon={<Award className="w-4 h-4 text-amber-500" />} />
            <StatBox label="Pass Completion" value={`${passAcc}%`} sub={`${season.completedPasses || 0} passes`} icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />} />
            <StatBox label="Goals & Assists" value={season.goals + season.assists} sub={`G: ${season.goals} | A: ${season.assists}`} icon={<TrendingUp className="w-4 h-4 text-blue-500" />} />
          </>
        )}

        {isGK && (
          <>
            <StatBox label="Save Percentage" value={`${saveRate}%`} sub={`${saves} total saves`} icon={<Shield className="w-4 h-4 text-emerald-500" />} />
            <StatBox label="Clean Sheets" value={season.cleanSheets || 0} sub={`${Math.round(((season.cleanSheets || 0) / matches) * 100)}% ratio`} icon={<Award className="w-4 h-4 text-amber-500" />} />
            <StatBox label="Goals Conceded" value={goalsConceded} sub={`${(goalsConceded / matches).toFixed(2)} / match`} icon={<Activity className="w-4 h-4 text-rose-500" />} />
            <StatBox label="Saves / Match" value={(saves / matches).toFixed(1)} sub="Shot stopping avg" icon={<UserCheck className="w-4 h-4 text-blue-500" />} />
          </>
        )}
      </div>

      {/* Dynamic Role Badges */}
      {badges.length > 0 && (
        <div className="pt-3 border-t border-[var(--border-color)]">
          <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Position Specialty Honours Unlocked
          </div>
          <div className="flex flex-wrap gap-2">
            {badges.map((badge, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg paper-darker border border-[var(--border-color)] text-amber-700 dark:text-amber-400 text-xs font-bold shadow-2xs flex items-center gap-1.5"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const StatBox: React.FC<{
  label: string;
  value: string | number;
  sub: string;
  icon: React.ReactNode;
}> = ({ label, value, sub, icon }) => (
  <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] flex flex-col justify-between gap-1 shadow-2xs">
    <div className="flex items-center justify-between text-[var(--text-muted)]">
      <span className="text-[10px] font-mono uppercase tracking-wider truncate">
        {label}
      </span>
      {icon}
    </div>
    <div className="text-xl sm:text-2xl font-black font-display tracking-tight text-[var(--text-primary)]">
      {value}
    </div>
    <div className="text-[10px] font-mono text-[var(--text-muted)] truncate">
      {sub}
    </div>
  </div>
);
