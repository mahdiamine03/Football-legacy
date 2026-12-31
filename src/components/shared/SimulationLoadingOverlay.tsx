import React, { useEffect, useState } from "react";
import { Compass, Briefcase, Loader2, Check } from "lucide-react";

export interface SimulationLoadingOverlayProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  steps?: string[];
  accent?: "emerald" | "indigo" | "amber";
  mode?: "agent" | "scout";
}

export const SimulationLoadingOverlay: React.FC<SimulationLoadingOverlayProps> = ({
  visible,
  title,
  subtitle,
  steps = [],
  accent = "indigo",
  mode = "agent",
}) => {
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  useEffect(() => {
    if (!visible) {
      setActiveStepIdx(0);
      return;
    }
    if (steps.length <= 1) return;
    const interval = window.setInterval(() => {
      setActiveStepIdx((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 340);
    return () => window.clearInterval(interval);
  }, [visible, steps.length]);

  if (!visible) return null;

  const accentClasses =
    accent === "emerald"
      ? {
          iconBg: "bg-emerald-500/12 border-emerald-500/25 text-emerald-600 dark:text-emerald-400",
          bar: "bg-emerald-500",
          stepDone: "text-emerald-600 dark:text-emerald-400",
          ring: "border-emerald-500/30",
        }
      : accent === "amber"
        ? {
            iconBg: "bg-amber-500/12 border-amber-500/25 text-amber-600 dark:text-amber-400",
            bar: "bg-amber-500",
            stepDone: "text-amber-600 dark:text-amber-400",
            ring: "border-amber-500/30",
          }
        : {
            iconBg: "bg-indigo-500/12 border-indigo-500/25 text-indigo-600 dark:text-indigo-400",
            bar: "bg-indigo-500",
            stepDone: "text-indigo-600 dark:text-indigo-400",
            ring: "border-indigo-500/30",
          };

  const progressPct =
    steps.length > 0
      ? Math.min(94, Math.round(((activeStepIdx + 0.75) / steps.length) * 100))
      : 68;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-4 sim-overlay-enter"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-2xl overflow-hidden sim-modal-enter">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div
              className={`relative w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${accentClasses.iconBg}`}
            >
              {mode === "scout" ? (
                <Compass className="w-6 h-6" />
              ) : (
                <Briefcase className="w-6 h-6" />
              )}
              <span
                className={`absolute -inset-1 rounded-2xl border ${accentClasses.ring} sim-pulse-ring pointer-events-none`}
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[var(--text-primary)] tracking-tight truncate">
                  {title}
                </h3>
                <Loader2 className="w-4 h-4 animate-spin text-[var(--text-secondary)] shrink-0" />
              </div>
              {subtitle && (
                <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Smooth Progress Bar */}
          <div className="mt-5 h-1.5 w-full rounded-full bg-[var(--bg-tertiary)] overflow-hidden">
            <div
              className={`h-full rounded-full ${accentClasses.bar} progress-smooth relative overflow-hidden`}
              style={{ width: `${progressPct}%` }}
            >
              <div className="absolute inset-0 sim-bar-shimmer" />
            </div>
          </div>

          {/* Multi-stage checklist */}
          {steps.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-[var(--border-color)] pt-3.5">
              {steps.map((step, idx) => {
                const isDone = idx < activeStepIdx;
                const isActive = idx === activeStepIdx;
                return (
                  <div
                    key={step}
                    className={`flex items-center gap-2.5 text-xs transition-opacity duration-200 ${
                      isDone
                        ? "opacity-75 text-[var(--text-secondary)]"
                        : isActive
                          ? "opacity-100 font-semibold text-[var(--text-primary)]"
                          : "opacity-40 text-[var(--text-secondary)]"
                    }`}
                  >
                    <span className="w-4 h-4 flex items-center justify-center shrink-0">
                      {isDone ? (
                        <Check className={`w-3.5 h-3.5 ${accentClasses.stepDone}`} />
                      ) : isActive ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--border-color)]" />
                      )}
                    </span>
                    <span className="truncate">{step}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
