import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CustomPlayer, MagazineIssue } from "../types";
import { BookOpen, Star, Crown, ChevronRight, Bookmark } from "lucide-react";

interface Props {
  player: CustomPlayer;
}

const RARITY_BADGE_STYLE = {
  Common: "bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]",
  Rare: "paper-darker text-cyan-600 border border-[var(--border-color)]",
  Elite: "paper-darker text-fuchsia-600 border border-[var(--border-color)]",
  Epic: "paper-darker text-rose-600 border border-[var(--border-color)]",
  Legendary: "paper-darker text-amber-600 border border-[var(--border-color)]",
  Mythic: "paper-darker text-teal-600 border border-[var(--border-color)]",
  Immortal:
    "bg-[var(--text-primary)]/80 text-[var(--text-primary)] border border-[var(--border-color)] shadow-[0_0_10px_rgba(168,85,247,0.5)]",
};

const MagazineCover: React.FC<{
  mag: MagazineIssue;
  onClick: () => void;
  isSelected: boolean;
}> = ({ mag, onClick, isSelected }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative cursor-pointer select-none rounded border-4 transition-all aspect-[3/4] flex flex-col p-4 overflow-hidden shadow-2xl ${isSelected ? "border-[var(--border-color)] scale-105 z-10" : "border-[var(--border-color)] hover:border-[var(--border-color)]"}`}
      style={{
        backgroundColor: mag.backgroundColor,
        color: mag.textColor,
      }}
    >
      {/* Texture / Noise Overlay */}
      <div
        className="absolute inset-0 opacity-10 mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage:
            'url("https://www.transparenttextures.com/patterns/paper-fibers.png")',
        }}
      />

      {/* Magazine Brand Title - Fixed Top */}
      <div className="relative z-10 text-center mb-6">
        <h2
          className="font-display font-black text-3xl uppercase tracking-tighter"
          style={{ color: mag.accentColor }}
        >
          {mag.magazineName}
        </h2>
        <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-widest mt-1 opacity-70 border-y border-current py-0.5">
          <span>
            {mag.month || "Jan"} {mag.year}
          </span>
          <span>Vol. {Math.floor(Math.random() * 50) + 1}</span>
        </div>
      </div>

      {/* Main Headline - Centered, Large */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-1">
        <h1 className="font-black text-3xl sm:text-4xl uppercase leading-[0.9] drop-shadow-md pb-4 text-balance font-serif">
          {mag.coverHeadline}
        </h1>
      </div>

      {/* Rarity & Subheadlines - Bottom */}
      <div className="relative z-10 mt-auto border-[var(--border-color)] border-current pt-2 space-y-2">
        {mag.subHeadlines.slice(0, 2).map((sub, i) => (
          <div
            key={i}
            className="flex items-start gap-1.5 bg-[var(--text-primary)]/80 p-1.5 rounded-sm "
          >
            <ChevronRight
              className="w-3 h-3 mt-0.5 shrink-0"
              style={{ color: mag.accentColor }}
            />
            <p className="text-[10px] sm:text-xs font-bold leading-tight uppercase font-sans tracking-tight">
              {sub}
            </p>
          </div>
        ))}
        <div className="absolute bottom-6 right-1 opacity-20 pointer-events-none">
          {mag.rarity === "Immortal" ? (
            <Crown className="w-16 h-16" />
          ) : (
            <Star className="w-16 h-16" />
          )}
        </div>
      </div>

      {/* Barcode and price */}
      <div className="relative z-10 mt-4 pt-2 flex justify-between items-end opacity-80">
        <div className="text-[6px] font-mono tracking-widest uppercase text-left leading-tight">
          PRICE £3.99
          <br />
          {mag.rarity} EDITION
        </div>
        <div className="h-6 w-16 bg-[var(--bg-tertiary)] flex justify-between px-1 py-0.5 items-end rounded-sm">
          <div className="w-[1px] h-full bg-[var(--text-primary)]/80"></div>
          <div className="w-[2px] h-[80%] bg-[var(--text-primary)]/80"></div>
          <div className="w-[1px] h-full bg-[var(--text-primary)]/80"></div>
          <div className="w-[3px] h-[90%] bg-[var(--text-primary)]/80"></div>
          <div className="w-[1px] h-full bg-[var(--text-primary)]/80"></div>
          <div className="w-[2px] h-[60%] bg-[var(--text-primary)]/80"></div>
          <div className="w-[1px] h-[90%] bg-[var(--text-primary)]/80"></div>
          <div className="w-[3px] h-full bg-[var(--text-primary)]/80"></div>
        </div>
      </div>
    </motion.div>
  );
};

export const MagazineArchiveTab: React.FC<Props> = ({ player }) => {
  const [selectedMagId, setSelectedMagId] = useState<string | null>(
    player.magazines && player.magazines.length > 0
      ? player.magazines[0].id
      : null,
  );

  const magazines = player.magazines || [];

  const selectedMag = magazines.find((m) => m.id === selectedMagId);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-6xl mx-auto relative z-10 pb-20"
    >
      <div className="absolute inset-0 pointer-events-none z-[-1] overflow-hidden rounded-[2rem]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent"></div>
      </div>

      <div className="text-center max-w-md mx-auto mb-8 pt-6">
        <h3 className="text-2xl font-black text-fuchsia-600 uppercase tracking-tight font-display flex items-center justify-center gap-2">
          <BookOpen className="w-6 h-6" /> Magazine Archive
        </h3>
        <p className="text-[var(--text-muted)] text-xs mt-1">
          A permanent collection of publications documenting their legacy over
          the years.
        </p>
      </div>

      {magazines.length === 0 ? (
        <div className="text-center text-[var(--text-faint)] p-10 paper-darker rounded-2xl border border-[var(--border-color)] border-dashed mb-10">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm font-bold uppercase">No Publications Found</p>
          <p className="text-xs">
            This player hasn't generated any major headlines yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8 pb-20">
          {/* Scrollable Gallery */}
          <div className="w-full lg:w-1/3 flex lg:flex-col overflow-x-auto lg:overflow-y-auto lg:max-h-[800px] gap-4 p-2 custom-scrollbar">
            {magazines.map((mag) => (
              <div key={mag.id} className="min-w-[180px] lg:min-w-0">
                <MagazineCover
                  mag={mag}
                  isSelected={selectedMagId === mag.id}
                  onClick={() => setSelectedMagId(mag.id)}
                />
                <div className="text-center mt-2">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${RARITY_BADGE_STYLE[mag.rarity]}`}
                  >
                    {mag.rarity} Issue
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Reading Reader View */}
          <div className="w-full lg:w-2/3 paper-darker border border-[var(--border-color)] rounded-2xl p-6 shadow-2xl relative min-h-[500px]">
            {selectedMag ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedMag.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <div className="border-b border-[var(--border-color)] pb-4 mb-6">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-black uppercase text-[var(--text-faint)] tracking-widest flex items-center gap-1.5">
                        <Bookmark className="w-3 h-3" /> Published{" "}
                        {selectedMag.year}
                      </span>
                      <span
                        className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${RARITY_BADGE_STYLE[selectedMag.rarity]}`}
                      >
                        {selectedMag.rarity}
                      </span>
                    </div>
                    <h2 className="text-3xl font-black text-[var(--text-primary)] font-serif">
                      {selectedMag.coverHeadline}
                    </h2>
                  </div>

                  <div className="space-y-10">
                    {selectedMag.articles.map((article, idx) => (
                      <div
                        key={idx}
                        className="paper-darker p-6 rounded-xl border border-[var(--border-color)]"
                      >
                        <h3 className="text-xl font-bold text-[var(--text-secondary)] mb-1">
                          {article.title}
                        </h3>
                        {article.author && (
                          <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-4 border-b border-[var(--border-color)] pb-2 inline-block">
                            By {article.author}
                          </p>
                        )}
                        <div className="text-sm text-[var(--text-tertiary)] leading-relaxed font-serif whitespace-pre-wrap columns-1 md:columns-2 gap-8">
                          {article.content}
                        </div>
                      </div>
                    ))}
                    {selectedMag.articles.length === 0 && (
                      <p className="text-[var(--text-faint)] text-center italic">
                        Article content unavailable in the archives.
                      </p>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            ) : (
              <div className="h-full flex items-center justify-center text-[var(--text-faint)]">
                Select a magazine cover to read the full issue.
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};
