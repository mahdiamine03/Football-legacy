import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Trophy,
  Sparkles,
  ChevronRight,
  X,
} from "lucide-react";
import { FrivolityItem } from "../types/frivolities";

interface Props {
  item: FrivolityItem | null;
  remainingCount?: number;
  onClose: () => void;
  onOpenExplorer?: () => void;
  onOpenMuseum?: () => void;
  onOpenLegacyBook?: () => void;
}

export function NewRecordNotificationModal({
  item,
  remainingCount = 0,
  onClose,
  onOpenExplorer,
}: Props) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[140] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => e.stopPropagation()}
          className="paper-bg border-2 border-amber-500/70 rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90dvh] overflow-y-auto pb-safe text-[var(--text-primary)] shadow-[0_0_50px_rgba(245,158,11,0.25)] relative text-center"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification"
            className="absolute right-4 top-4 min-w-[44px] min-h-[44px] p-2 rounded-full bg-[var(--bg-primary)] border border-[var(--border-color)] hover:opacity-80 text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Icon Header */}
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 p-0.5 shadow-xl mb-4 flex items-center justify-center">
            <div className="w-full h-full bg-[var(--bg-primary)] rounded-[14px] flex items-center justify-center">
              <Trophy className="w-8 h-8 text-amber-600 dark:text-amber-400" />
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-mono font-black tracking-widest uppercase text-amber-700 dark:text-amber-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Football Legacy Record</span>
            {remainingCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">+{remainingCount} more</span>
              </>
            )}
          </div>

          <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight text-balance">
            {item.title}
          </h2>

          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
            {item.explanation}
          </p>

          {/* Record Comparison Box */}
          <div className="my-6 p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-around gap-3">
            {item.previousHolder && (
              <div className="text-center opacity-80">
                <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                  Previous Record
                </div>
                <div className="text-lg font-bold font-mono tabular-nums text-[var(--text-secondary)]">
                  {item.previousHolder.value}
                </div>
                <div className="text-[10px] text-[var(--text-muted)] truncate max-w-[130px]">
                  {item.previousHolder.playerName} ({item.previousHolder.seasonYear})
                </div>
              </div>
            )}

            {item.previousHolder && (
              <div className="text-amber-700 dark:text-amber-400 font-black text-lg">→</div>
            )}

            <div className="text-center">
              <div className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                New Record Holder
              </div>
              <div className="text-2xl font-black font-mono tabular-nums text-amber-700 dark:text-amber-300">
                {item.value} {item.unit}
              </div>
              <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 truncate max-w-[150px]">
                {item.playerName} ({item.seasonYear})
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 mt-6">
            {onOpenExplorer && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenExplorer();
                }}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                View in Frivolity Explorer
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl paper-darker hover:opacity-90 border border-[var(--border-color)] text-[var(--text-primary)] font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              {remainingCount > 0 ? "Next Record" : "Continue Career"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
