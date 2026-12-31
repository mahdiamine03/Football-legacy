import React, { useState } from "react";
import { CustomPlayer } from "../types";
import { PlayerFUTCard } from "./PlayerFUTCard";
import { motion } from "motion/react";
import { X, Trophy, Medal, Map, User, Hash } from "lucide-react";

interface Props {
  hallOfFame: CustomPlayer[];
  onClose: () => void;
}

export const HallOfFameModal: React.FC<Props> = ({ hallOfFame, onClose }) => {
  const [selectedPlayer, setSelectedPlayer] = useState<CustomPlayer | null>(null);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-6">
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="paper-bg border border-[var(--border-color)] w-full max-w-6xl h-[92dvh] sm:h-[90dvh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl relative pb-safe"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[var(--border-color)] paper-darker shrink-0">
          <div>
            <h2 className="text-lg sm:text-2xl font-black uppercase tracking-widest text-[var(--text-primary)] font-serif">Hall of Fame</h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-mono">Immortalized Legends ({hallOfFame.length})</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Hall of Fame"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center paper-bg border border-[var(--border-color)] hover:opacity-80 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-[var(--text-muted)]" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {hallOfFame.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <Trophy className="w-20 h-20 text-[var(--text-faint)] mb-6" />
              <h3 className="text-2xl font-black text-[var(--text-muted)]">No Legends Yet</h3>
              <p className="text-[var(--text-faint)] max-w-md mx-auto mt-2">
                Complete a career to immortalize your player in the Hall of Fame.
              </p>
            </div>
          ) : (
            <>
              {/* Left Side - Player Grid */}
              <div className="w-full md:w-2/3 lg:w-3/4 p-4 sm:p-6 overflow-y-auto min-h-0 flex-1 custom-scrollbar overscroll-contain touch-pan-y">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
                  {hallOfFame.map((player, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedPlayer(player)}
                      className={`cursor-pointer transition-transform hover:-translate-y-1.5 ${selectedPlayer?.name === player.name ? 'ring-4 ring-amber-500 rounded-[2rem]' : ''}`}
                    >
                      <PlayerFUTCard player={player} currentOvr={(player as any).careerStats?.highestOvr || 90} size="md" className="mx-auto" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Side / Mobile Details Panel */}
              {selectedPlayer && (
                <div className="w-full md:w-1/3 lg:w-1/4 max-h-[42dvh] md:max-h-none border-t md:border-t-0 md:border-l border-[var(--border-color)] paper-darker flex flex-col overflow-y-auto shrink-0 custom-scrollbar overscroll-contain touch-pan-y">
                  <div className="p-4 sm:p-6">
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div>
                        <h3 className="text-lg sm:text-xl font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest mb-0.5">{selectedPlayer.name}</h3>
                        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-mono">{selectedPlayer.nation}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedPlayer(null)}
                        aria-label="Close legend details"
                        className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-muted)] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-3 font-mono text-xs sm:text-sm">
                      <div className="flex justify-between pb-2 border-b border-[var(--border-color)]">
                        <span className="text-[var(--text-faint)]">GOAT Score</span>
                        <span className="font-black text-amber-700 dark:text-amber-400">{(selectedPlayer as any).goatScore?.toLocaleString() || 0}</span>
                      </div>
                      <div className="flex justify-between pb-2 border-b border-[var(--border-color)]">
                        <span className="text-[var(--text-faint)]">Total Goals</span>
                        <span className="font-bold text-[var(--text-primary)]">{(selectedPlayer as any).careerStats?.totalGoals || 0}</span>
                      </div>
                      <div className="flex justify-between pb-2 border-b border-[var(--border-color)]">
                        <span className="text-[var(--text-faint)]">Total Assists</span>
                        <span className="font-bold text-[var(--text-primary)]">{(selectedPlayer as any).careerStats?.totalAssists || 0}</span>
                      </div>
                      <div className="flex justify-between pb-2 border-b border-[var(--border-color)]">
                        <span className="text-[var(--text-faint)]">Ballon d'Ors</span>
                        <span className="font-bold text-amber-700 dark:text-amber-400">{(selectedPlayer as any).careerStats?.ballonDors || 0}</span>
                      </div>
                      <div className="flex justify-between pb-2 border-b border-[var(--border-color)]">
                        <span className="text-[var(--text-faint)]">Champions Leagues</span>
                        <span className="font-bold text-[var(--text-primary)]">{(selectedPlayer as any).careerStats?.championsLeagues || 0}</span>
                      </div>
                      <div className="flex justify-between pb-2 border-b border-[var(--border-color)]">
                        <span className="text-[var(--text-faint)]">World Cups</span>
                        <span className="font-bold text-amber-600 dark:text-yellow-500">{(selectedPlayer as any).careerStats?.worldCups || 0}</span>
                      </div>
                      <div className="flex justify-between pb-2 border-b border-[var(--border-color)]">
                        <span className="text-[var(--text-faint)]">League Titles</span>
                        <span className="font-bold text-[var(--text-primary)]">{(selectedPlayer as any).careerStats?.leagueTitles || 0}</span>
                      </div>
                      <div className="flex justify-between pb-2 border-b border-[var(--border-color)]">
                        <span className="text-[var(--text-faint)]">Appearances</span>
                        <span className="font-bold text-[var(--text-primary)]">{(selectedPlayer as any).careerStats?.totalMatches || 0}</span>
                      </div>
                    </div>

                    {/* Visual Card on Right Panel (Desktop) */}
                    <div className="hidden md:flex mt-8 justify-center">
                      <PlayerFUTCard player={selectedPlayer} currentOvr={(selectedPlayer as any).careerStats?.highestOvr || 90} size="sm" />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};
