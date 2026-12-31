import React from "react";
import { AgentCalendarEvent, AgentCareerSave } from "../../types/agentCareer";
import { Calendar as CalendarIcon, FastForward, Play, Clock, AlertTriangle, Gift, FileText, Trophy, Zap } from "lucide-react";

interface Props {
  saveState: AgentCareerSave;
  onAdvanceDays: (days: number) => void;
  isSimulating: boolean;
}

export const AgentCalendarView: React.FC<Props> = ({
  saveState,
  onAdvanceDays,
  isSimulating,
}) => {
  const currentDateStr = saveState.dateString || `1 July ${saveState.currentYear}`;
  const events = saveState.calendarEvents || [];

  const getEventIcon = (type: AgentCalendarEvent["type"]) => {
    switch (type) {
      case "TRANSFER_WINDOW":
        return <Zap className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
      case "CONTRACT_EXPIRY":
        return <AlertTriangle className="w-4 h-4 text-rose-500 dark:text-rose-400" />;
      case "MATCH":
        return <Play className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />;
      case "BIRTHDAY":
        return <Gift className="w-4 h-4 text-purple-500 dark:text-purple-400" />;
      case "SCOUT_REPORT":
        return <FileText className="w-4 h-4 text-sky-500 dark:text-sky-400" />;
      case "AWARDS":
        return <Trophy className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />;
      default:
        return <Clock className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />;
    }
  };

  const getImportanceBadge = (importance: AgentCalendarEvent["importance"]) => {
    if (importance === "CRITICAL") return "bg-rose-500/20 text-rose-700 dark:text-rose-400 border-rose-500/30";
    if (importance === "HIGH") return "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30";
    return "bg-slate-500/20 text-slate-700 dark:text-slate-300 border-slate-500/30";
  };

  return (
    <div id="agent-calendar-view" className="space-y-6">
      {/* Date Header & Simulation Controls */}
      <div className="paper-darker rounded-2xl p-4 sm:p-6 border border-[var(--border-color)] shadow-xl flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-amber-500 flex items-center justify-center text-slate-950 shadow-lg shadow-indigo-500/20 shrink-0">
            <CalendarIcon className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div>
            <span className="text-xs uppercase font-bold text-[var(--text-muted)] tracking-wider">Current Date</span>
            <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] tracking-tight font-mono">{currentDateStr}</h2>
            <p className="text-xs text-amber-700 dark:text-amber-400 font-semibold mt-0.5">
              Season {saveState.currentYear} / {String(saveState.currentYear + 1).slice(-2)} • Window Phase: {saveState.transferWindowPhase ? saveState.transferWindowPhase.replace("_", " ") : "PRE WINDOW"}
            </p>
          </div>
        </div>

        {/* Time Advance Controls */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <button
            id="btn-advance-1-day"
            onClick={() => onAdvanceDays(1)}
            disabled={isSimulating}
            className="flex-1 md:flex-none px-3.5 sm:px-4 py-2.5 rounded-xl paper-dark hover:paper-bg disabled:opacity-50 text-[var(--text-primary)] text-xs font-bold border border-[var(--border-color)] hover:border-amber-500 flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <Play className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
            +1 Day
          </button>
          <button
            id="btn-advance-7-days"
            onClick={() => onAdvanceDays(7)}
            disabled={isSimulating}
            className="flex-1 md:flex-none px-3.5 sm:px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all"
          >
            <FastForward className="w-3.5 h-3.5" />
            +1 Week (7 Days)
          </button>
          <button
            id="btn-advance-30-days"
            onClick={() => onAdvanceDays(30)}
            disabled={isSimulating}
            className="flex-1 md:flex-none px-3.5 sm:px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all"
          >
            <Zap className="w-3.5 h-3.5" />
            +1 Month (30 Days)
          </button>
        </div>
      </div>

      {/* Calendar Timeline / Events List */}
      <div className="paper-darker rounded-2xl p-4 sm:p-6 border border-[var(--border-color)] shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-[var(--text-primary)] flex items-center gap-2">
            📅 Upcoming Key Calendar Events
          </h3>
          <span className="text-xs text-[var(--text-muted)] font-medium">
            {events.length} Events Scheduled
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="paper-dark rounded-xl p-4 border border-[var(--border-color)] hover:border-amber-500/50 transition-all space-y-2 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg paper-darker border border-[var(--border-color)]">
                    {getEventIcon(evt.type)}
                  </div>
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-400 font-mono">{evt.date}</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getImportanceBadge(evt.importance)}`}>
                  {evt.importance}
                </span>
              </div>
              <h4 className="text-sm font-bold text-[var(--text-primary)]">{evt.title}</h4>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">{evt.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
