import React from "react";
import { CustomPlayer } from "../types";
import { RealPlayerImage } from "./RealPlayerImage";

export function DynamicNewspaper({ player }: { player: CustomPlayer }) {
  // Determine tone and headline based on career rating / goals / trophies
  const isLegend = player.goatScore > 5000;
  const isGreat = player.goatScore > 2500;

  const headline = isLegend
    ? `THE END OF AN ERA: ${player.name.toUpperCase()} HANGS UP BOOTS`
    : isGreat
      ? `FOOTBALL BIDS FAREWELL TO ${player.name.toUpperCase()}`
      : `${player.name.toUpperCase()} ANNOUNCES RETIREMENT`;

  const quote = isLegend
    ? `"The greatest player of their generation. We may never see their like again." - Football Icon`
    : isGreat
      ? `"A truly spectacular player who left an indelible mark on the game." - Former Manager`
      : `"A player who always gave everything for the badge." - Teammate`;

  const articleCol1 = isLegend
    ? `The football world stands still today as ${player.name} officially calls time on what can only be described as an extraordinary, history-defining career. With ${player.careerStats.totalGoals} goals to their name, the debate is no longer about whether they were the best of their era, but whether they are the greatest of all time.`
    : `After a rollercoaster career spanning across continents and defining eras for multiple top clubs, ${player.name} has announced their retirement from professional football. Finishing with an impressive tally of ${player.careerStats.totalGoals} goals and ${player.careerStats.totalAssists} assists, they bow out of the sport leaving fans with countless memories.`;

  const isDefensive = ["GK", "CB", "LB", "RB", "LWB", "RWB", "CDM"].includes(
    player.position || "",
  );

  const articleCol2 =
    player.careerStats.championsLeagues > 0
      ? `Their European nights will go down in folklore. Winning ${player.careerStats.championsLeagues} Champions League titles is no small feat, and their dominant performances on the biggest stages cemented their legacy. "When the lights were brightest, they were untouchable," a rival manager noted.`
      : `While European glory sometimes eluded them, their consistency at the domestic level and sheer individual brilliance made them ${isDefensive ? "an impenetrable wall at the back" : "a terrifying prospect for any defense"}. Their tactical intelligence and positional awareness set new standards for the ${player.position} role.`;

  const articleCol3 =
    player.careerStats.ballonDors > 0
      ? `The personal accolades speak volumes. Securing ${player.careerStats.ballonDors} Ballon d'Or(s) is the ultimate validation of their sheer individual dominance. They didn't just play the game; they reinvented it. As they step away from the pitch, the void they leave will be nearly impossible to fill.`
      : `A true professional and a stalwart of the game, they leave behind a legacy not just defined by trophies, but by an unwavering commitment to the beautiful game. The sport will certainly miss their unique presence.`;

  const articleCol4 = isLegend
    ? `Looking back, from their early breakthrough to their majestic twilight years, they evolved from a raw, explosive talent into a cerebral maestro who could dictate the tempo of any game. As the curtain falls, we can only say: Thank you for the magic.`
    : `They navigated injuries, managerial changes, and the intense pressure of modern football with grace. Though the boots are now hung up, the highlights of their majestic strikes and visionary passes will live on in football archives forever.`;

  const nonSummarySeasons = (player.careerSeasons || []).filter(
    (s) => s.club !== "Past Career Summary",
  );
  const topClub =
    nonSummarySeasons.length > 0
      ? nonSummarySeasons.reduce(
          (acc, curr) => {
            const clubCount = nonSummarySeasons.filter(
              (s) => s.club === curr.club,
            ).length;
            return clubCount > acc.count
              ? { club: curr.club, count: clubCount }
              : acc;
          },
          { club: nonSummarySeasons[0].club, count: 0 },
        ).club
      : "their career";

  return (
    <div className="w-full max-w-5xl mx-auto mb-20 relative px-4 sm:px-0">
      <div className="absolute inset-0 paper-darker blur-3xl transform rotate-3" />
      <div
        className="relative bg-[#f4f1ea] border-b-[12px] border-r-[12px] border-[#d4cfc5] shadow-2xl p-6 sm:p-12 text-slate-900 font-serif overflow-hidden transform -rotate-1 transition-transform hover:rotate-0 duration-500"
        style={{
          backgroundImage:
            'url("https://www.transparenttextures.com/patterns/cream-paper.png")',
        }}
      >
        {/* Newspaper Header */}
        <div className="border-[var(--border-color)] border-double border-[var(--border-color)] pb-6 mb-6">
          <div className="flex justify-between items-end border-[var(--border-color)] border-[var(--border-color)] pb-2 mb-4">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-700">
              The Daily Pitch
            </span>
            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-700">
              Special Edition • {new Date().getFullYear()}
            </span>
            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-700">
              Cost: Priceless
            </span>
          </div>
          <h2
            className="text-4xl sm:text-6xl md:text-8xl font-black text-center tracking-tighter mb-2"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            THE FOOTBALL TIMES
          </h2>
          <div className="border-t border-b border-[var(--border-color)] py-2 mt-4 text-center">
            <h3 className="text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight text-slate-800 leading-none">
              {headline}
            </h3>
          </div>
        </div>

        {/* Highlight Stats Row */}
        <div className="flex flex-wrap justify-between items-center gap-4 border-[var(--border-color)] border-[var(--border-color)] pb-6 mb-6">
          <div className="flex-1 text-center border-r border-[var(--border-color)] last:border-0 px-2 sm:px-4">
            <span className="block text-4xl sm:text-5xl md:text-6xl font-black mb-1 text-slate-800">
              {player.careerStats.totalGoals}
            </span>
            <span className="block text-xs sm:text-sm uppercase tracking-widest font-bold text-[var(--text-faint)]">
              Career Goals
            </span>
          </div>
          <div className="flex-1 text-center border-r border-[var(--border-color)] last:border-0 px-2 sm:px-4">
            <span className="block text-4xl sm:text-5xl md:text-6xl font-black mb-1 text-slate-800">
              {player.careerStats.ballonDors}
            </span>
            <span className="block text-xs sm:text-sm uppercase tracking-widest font-bold text-[var(--text-faint)]">
              Ballon d'Ors
            </span>
          </div>
          <div className="flex-1 text-center border-r border-[var(--border-color)] last:border-0 px-2 sm:px-4">
            <span className="block text-4xl sm:text-5xl md:text-6xl font-black mb-1 text-slate-800">
              {player.careerStats.championsLeagues}
            </span>
            <span className="block text-xs sm:text-sm uppercase tracking-widest font-bold text-[var(--text-faint)]">
              UCL Titles
            </span>
          </div>
          <div className="flex-1 text-center px-2 sm:px-4">
            <span className="block text-4xl sm:text-5xl md:text-6xl font-black mb-1 text-slate-800">
              {player.careerStats.worldCups}
            </span>
            <span className="block text-xs sm:text-sm uppercase tracking-widest font-bold text-[var(--text-faint)]">
              World Cups
            </span>
          </div>
        </div>

        {/* Content Layout */}
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left Column - Image & Callout */}
          <div className="w-full md:w-1/3 flex flex-col space-y-6">
            <div className="bg-slate-200 border-4 border-[var(--border-color)] flex items-center justify-center p-2 text-center shadow-inner filter grayscale sepia-[.3] relative group">
              <div className="absolute inset-0 paper-darker pointer-events-none group-hover:paper-darker transition-colors"></div>
              <RealPlayerImage
                name={player.name}
                fallbackBg="transparent"
                position={player.position}
                className="w-full aspect-[4/5] object-cover pointer-events-none"
              />
              <div className="absolute bottom-0 left-0 right-0 paper-darker text-[#f4f1ea] p-2 text-xs font-serif italic text-left">
                {player.name} in their prime, a defining figure of {topClub}.
              </div>
            </div>

            <div className="border-[var(--border-color)] border-[var(--border-color)] border-[var(--border-color)] py-4 px-2 paper-darker">
              <p
                className="text-xl sm:text-2xl font-bold italic leading-snug text-center"
                style={{ fontFamily: "Playfair Display, serif" }}
              >
                {quote}
              </p>
            </div>

            <div className="hidden md:block border border-[var(--border-color)] p-4 paper-darker">
              <p className="text-xs font-bold uppercase tracking-widest border-b border-[var(--border-color)] pb-2 mb-2 text-center text-[var(--text-faint)]">
                The Analyst's View
              </p>
              <p className="text-sm font-serif leading-relaxed text-justify">
                "A singular talent. Their intelligence on the pitch often masked
                a fierce, unrelenting competitiveness."
              </p>
            </div>
          </div>

          {/* Main Articles - Multiple Columns */}
          <div className="w-full md:w-2/3">
            <h4
              className="text-3xl sm:text-4xl font-black mb-6 text-center"
              style={{ fontFamily: "Playfair Display, serif" }}
            >
              A Legacy Written in Grass and Mud
            </h4>

            <div
              className="columns-1 sm:columns-2 gap-8 text-sm sm:text-base leading-[1.6] text-slate-800 text-justify font-serif"
              style={{ columnRule: "1px solid #94a3b8" }}
            >
              <p className="mb-4 break-inside-avoid">
                <span className="float-left text-7xl font-black leading-[60px] pr-3 pt-1 pb-2">
                  T
                </span>
                {articleCol1.substring(1)}
              </p>
              <p className="mb-4 break-inside-avoid">{articleCol2}</p>

              {/* Mid-article pull quote */}
              <div className="my-6 border-y border-[var(--border-color)] py-4 text-center break-inside-avoid paper-darker">
                <p className="font-bold text-lg md:text-xl italic px-4">
                  "If you write the history of football without mentioning{" "}
                  {player.name}, you haven't written the history of football."
                </p>
              </div>

              <p className="mb-4 break-inside-avoid">{articleCol3}</p>
              <p className="mb-4 break-inside-avoid">{articleCol4}</p>
              <p className="mb-4 break-inside-avoid">
                The sport moves on, as it always does. New stars will emerge,
                new records will be set. But the memories crafted by{" "}
                {player.name} — those fleeting moments of perfection on a
                Tuesday night in Europe, or a Sunday afternoon in the league —
                those belong to history now.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
