import React from "react";
import { CustomPlayer, JourneyState, RealInjuryRecord } from "../types";
import { calculateInjuryRecurrenceRisk, getSeverityTierColor } from "../utils/injuryEngine";
import { HeartPulse, Activity, AlertTriangle, ShieldCheck, CheckCircle2, History, Stethoscope, Sparkles } from "lucide-react";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  playSound: (sound: string) => void;
}

export const MedicalCenterHub: React.FC<Props> = ({ player, state }) => {
  const activeInjury = state.activeInjury || (player.injuryHistory && player.injuryHistory.length > 0 && (player.injuryHistory[player.injuryHistory.length - 1].daysOut > 0) ? player.injuryHistory[player.injuryHistory.length - 1] : null);
  const injuryHistory = player.injuryHistory || [];
  const totalDaysInjured = injuryHistory.reduce((acc, curr) => acc + (curr.daysOut || 0), 0);
  const totalMatchesMissed = injuryHistory.reduce((acc, curr) => acc + (curr.matchesMissed || 0), 0);

  const recurrenceRisk = calculateInjuryRecurrenceRisk(player);

  return (
    <div className="space-y-4">
      {/* Active Injury Bulletin */}
      {activeInjury ? (
        <div className="p-4 sm:p-5 rounded-xl paper-darker border border-rose-500/40 shadow-xs relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400" /> Active Medical Case
                </span>
                <span className={`text-xs font-black uppercase px-2 py-0.5 rounded border ${getSeverityTierColor(activeInjury.severity)}`}>
                  {activeInjury.severity}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] flex items-center gap-2">
                <Stethoscope className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>{activeInjury.name}</span>
              </h3>

              <p className="text-xs text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                {activeInjury.impactSummary}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-center shrink-0 w-full md:w-auto shadow-inner space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] block">
                Rehab Timeline
              </span>
              <div className="text-xl font-black text-rose-600 dark:text-rose-400 font-mono">
                {activeInjury.daysOut} Days Out
              </div>
              <div className="text-xs font-bold text-[var(--text-muted)]">
                Missed {activeInjury.matchesMissed} Fixtures
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs text-[var(--text-secondary)] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              <strong className="text-[var(--text-primary)]">Medical Recommendation:</strong> {activeInjury.rehabMethod}
            </span>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 rounded-xl paper-darker border border-[var(--border-color)] shadow-xs">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 inline-block mb-1">
                Medical Clearance
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] flex items-center gap-2">
                <HeartPulse className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>100% Fit & Medically Cleared</span>
              </h3>
              <p className="text-xs text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                No active acute injuries or chronic physical limitations reported by club physios. Fitness is optimal for match preparation.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-center shrink-0 w-full md:w-auto shadow-inner">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                Physical Readiness
              </span>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                {state.fitness ?? 80}% <span className="text-xs text-[var(--text-muted)] font-normal">Condition</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recurrence Risk & Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] shadow-xs">
          <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)] block mb-1">
            Injury Recurrence Vulnerability
          </span>
          <div className="flex items-center justify-between mt-2">
            <span
              className={`text-xl font-black font-mono ${
                recurrenceRisk.riskScore > 50
                  ? "text-rose-600 dark:text-rose-400"
                  : recurrenceRisk.riskScore > 30
                  ? "text-amber-700 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {recurrenceRisk.riskScore}% Risk
            </span>
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
              {recurrenceRisk.riskLevel}
            </span>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] mt-2 leading-relaxed">
            {recurrenceRisk.vulnerableAreas.length > 0
              ? `Elevated strain risk on: ${recurrenceRisk.vulnerableAreas.join(", ")}.`
              : "No elevated anatomical structural vulnerabilities detected."}
          </p>
        </div>

        <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block mb-1">
            Career Days Sidelined
          </span>
          <div className="text-2xl font-bold font-mono text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
            {totalDaysInjured} Days
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] mt-1.5">
            Total days spent in medical rehab throughout your career.
          </p>
        </div>

        <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block mb-1">
            Total Fixtures Missed
          </span>
          <div className="text-2xl font-black font-mono text-rose-600 dark:text-rose-400 mt-2">
            {totalMatchesMissed} Matches
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] mt-2">
            Competitive club & national matches missed due to injury.
          </p>
        </div>
      </div>

      {/* Injury History Log */}
      <div className="p-4 sm:p-5 rounded-xl paper-bg border border-[var(--border-color)] shadow-xs space-y-3.5">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <h4 className="font-bold text-sm text-[var(--text-primary)]">Anatomical Medical History</h4>
        </div>

        {injuryHistory.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-center text-xs text-[var(--text-muted)]">
            Ironman record! You have maintained a clean bill of health with zero significant injuries on file.
          </div>
        ) : (
          <div className="space-y-2">
            {injuryHistory.slice().reverse().map((inj, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase shrink-0 ${getSeverityTierColor(inj.severity)}`}>
                    {inj.severity}
                  </span>
                  <div className="min-w-0">
                    <h5 className="font-bold text-[var(--text-primary)] text-sm">{inj.name}</h5>
                    <p className="text-[var(--text-secondary)] text-[11px]">{inj.impactSummary}</p>
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0 font-mono">
                  <div className="font-bold text-rose-600 dark:text-rose-400">{inj.daysOut} Days Out</div>
                  <div className="text-[10px] text-[var(--text-muted)]">Missed {inj.matchesMissed} games ({inj.seasonYear})</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
