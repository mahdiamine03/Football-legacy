import React, { useState } from "react";
import { motion } from "motion/react";
import {
  X,
  Trophy,
  Award,
  Shirt,
  Footprints,
  CircleDot,
  BookmarkCheck,
  Crown,
  Clock,
  Sparkles,
  Play,
  BarChart3,
  Users,
  Camera,
} from "lucide-react";
import { CustomPlayer } from "../../types";
import { CompleteMuseumData } from "./museumDataGenerator";
import { TheaterMoment } from "../../types/museum";
import { PhysicalTrophy } from "../TrophyRoom";

interface WingViewerProps {
  wingId: string;
  museumData: CompleteMuseumData;
  player: CustomPlayer;
  onClose: () => void;
}

export function WingViewerModal({ wingId, museumData, player, onClose }: WingViewerProps) {
  const [selectedSeasonIdx, setSelectedSeasonIdx] = useState<number>(0);
  const [theaterActiveMoment, setTheaterActiveMoment] = useState<TheaterMoment | null>(
    museumData.theaterMoments[0] || null
  );

  return (
    <div
      className="fixed inset-0 z-50 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.72)" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 16 }}
        className="paper-bg w-full max-w-5xl p-4 sm:p-8 space-y-6 my-auto max-h-[90dvh] rounded-t-3xl sm:rounded-2xl overflow-y-auto pb-safe custom-scrollbar flex flex-col justify-between"
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b pb-4"
          style={{ borderColor: "var(--border-color)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="p-3 border shrink-0"
              style={{
                backgroundColor: "var(--bg-tertiary)",
                borderColor: "var(--border-color)",
                color: "var(--theme-accent)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              {wingId === "trophy_hall" && <Trophy className="w-6 h-6" />}
              {wingId === "awards_gallery" && <Award className="w-6 h-6" />}
              {wingId === "jersey_gallery" && <Shirt className="w-6 h-6" />}
              {wingId === "boot_collection" && <Footprints className="w-6 h-6" />}
              {wingId === "match_ball_collection" && <CircleDot className="w-6 h-6" />}
              {wingId === "records_gallery" && <BookmarkCheck className="w-6 h-6" />}
              {wingId === "hall_of_fame" && <Crown className="w-6 h-6" />}
              {wingId === "legacy_wall" && <Clock className="w-6 h-6" />}
              {wingId === "memorabilia_room" && <Sparkles className="w-6 h-6" />}
              {wingId === "match_theater" && <Play className="w-6 h-6" />}
              {wingId === "statistics_center" && <BarChart3 className="w-6 h-6" />}
              {wingId === "family_legacy" && <Users className="w-6 h-6" />}
              {wingId === "photo_gallery" && <Camera className="w-6 h-6" />}
            </div>
            <div>
              <span
                className="text-[10px] uppercase font-mono font-bold tracking-widest"
                style={{ color: "var(--theme-accent)" }}
              >
                Legacy Museum Wing
              </span>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight font-display">
                {wingId.replace(/_/g, " ")}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 border transition-colors cursor-pointer"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
              borderRadius: "var(--btn-radius)",
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Content by Wing ID */}
        <div className="flex-1 min-h-0 space-y-6">
          {/* 1. TROPHY HALL */}
          {wingId === "trophy_hall" && (
            <div className="space-y-6">
              {museumData.trophies.length === 0 ? (
                <div className="paper-darker text-center py-12 p-6 space-y-2">
                  <Trophy className="w-10 h-10 mx-auto" style={{ color: "var(--text-muted)" }} />
                  <h3 className="text-sm font-bold uppercase">No Major Trophies Won Yet</h3>
                  <p className="text-xs max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>
                    Win league championships, domestic cups, European titles, or international
                    trophies in your career to feature them here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {museumData.trophies.map((trophy) => (
                    <div
                      key={trophy.id}
                      className="paper-darker p-4 sm:p-5 flex gap-4 items-center"
                    >
                      <div
                        className="w-16 h-16 shrink-0 border flex items-center justify-center p-2"
                        style={{
                          backgroundColor: "var(--bg-tertiary)",
                          borderColor: "var(--border-color)",
                          borderRadius: "var(--btn-radius)",
                        }}
                      >
                        <PhysicalTrophy type={trophy.key} className="w-12 h-12" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tabular-nums">
                          <span style={{ color: "var(--theme-accent)" }}>
                            {trophy.count > 1 ? `${trophy.count}× Victor` : "Trophy Champion"}
                          </span>
                          <span style={{ color: "var(--text-muted)" }}>{trophy.rarity}</span>
                        </div>
                        <h3 className="text-base font-black uppercase truncate font-display">
                          {trophy.title}
                        </h3>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                          {trophy.club} · {trophy.season}
                        </p>
                        <div
                          className="mt-2 text-[11px] p-2 border grid grid-cols-2 gap-2"
                          style={{
                            backgroundColor: "var(--bg-primary)",
                            borderColor: "var(--border-color)",
                            borderRadius: "var(--btn-radius)",
                          }}
                        >
                          <div>
                            <span
                              className="text-[9px] uppercase block font-bold"
                              style={{ color: "var(--text-muted)" }}
                            >
                              Final Score
                            </span>
                            <span
                              className="font-bold font-mono tabular-nums"
                              style={{ color: "var(--theme-accent)" }}
                            >
                              {trophy.matchDetails.score}
                            </span>{" "}
                            vs {trophy.matchDetails.opponent}
                          </div>
                          <div>
                            <span
                              className="text-[9px] uppercase block font-bold"
                              style={{ color: "var(--text-muted)" }}
                            >
                              Match Rating
                            </span>
                            <span
                              className="font-bold font-mono tabular-nums"
                              style={{ color: "var(--theme-accent-secondary)" }}
                            >
                              {trophy.matchDetails.playerRating}
                            </span>{" "}
                            ★
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. AWARDS GALLERY */}
          {wingId === "awards_gallery" && (
            <div className="space-y-6">
              {museumData.awards.length === 0 ? (
                <div className="paper-darker text-center py-12 p-6 space-y-2">
                  <Award className="w-10 h-10 mx-auto" style={{ color: "var(--text-muted)" }} />
                  <h3 className="text-sm font-bold uppercase">No Individual Awards Won Yet</h3>
                  <p className="text-xs max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>
                    Win Golden Boots, Player of the Season honors, or the Ballon d&apos;Or in your
                    career to feature them here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {museumData.awards.map((award) => (
                    <div key={award.id} className="paper-darker p-5 space-y-3">
                      <div className="flex items-start gap-4">
                        <div
                          className="w-14 h-14 shrink-0 border flex items-center justify-center p-1.5"
                          style={{
                            backgroundColor: "var(--bg-tertiary)",
                            borderColor: "var(--border-color)",
                            borderRadius: "var(--btn-radius)",
                          }}
                        >
                          <PhysicalTrophy type={award.key || "bdor"} className="w-10 h-10" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between items-center text-[10px] font-mono font-bold uppercase tabular-nums">
                            <span style={{ color: "var(--theme-accent)" }}>{award.year}</span>
                            <span style={{ color: "var(--text-muted)" }}>{award.category}</span>
                          </div>
                          <h3 className="text-lg font-black uppercase font-display">
                            {award.title}
                          </h3>
                        </div>
                      </div>
                      <p className="text-xs italic" style={{ color: "var(--text-secondary)" }}>
                        &ldquo;{award.reason}&rdquo;
                      </p>
                      <div
                        className="grid grid-cols-3 gap-2 text-center p-3 border text-xs font-mono tabular-nums"
                        style={{
                          backgroundColor: "var(--bg-primary)",
                          borderColor: "var(--border-color)",
                          borderRadius: "var(--btn-radius)",
                        }}
                      >
                        <div>
                          <span
                            className="text-[9px] uppercase block font-bold"
                            style={{ color: "var(--text-muted)" }}
                          >
                            Goals
                          </span>
                          <span className="font-bold" style={{ color: "var(--theme-accent)" }}>
                            {award.seasonStats.goals}
                          </span>
                        </div>
                        <div>
                          <span
                            className="text-[9px] uppercase block font-bold"
                            style={{ color: "var(--text-muted)" }}
                          >
                            Assists
                          </span>
                          <span className="font-bold">{award.seasonStats.assists}</span>
                        </div>
                        <div>
                          <span
                            className="text-[9px] uppercase block font-bold"
                            style={{ color: "var(--text-muted)" }}
                          >
                            Avg Rating
                          </span>
                          <span
                            className="font-bold"
                            style={{ color: "var(--theme-accent-secondary)" }}
                          >
                            {award.seasonStats.avgRating} ★
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. JERSEY GALLERY */}
          {wingId === "jersey_gallery" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {museumData.jerseys.map((jersey) => (
                <div key={jersey.id} className="paper-darker p-5 space-y-4">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-16 h-20 flex flex-col items-center justify-center font-black font-mono text-2xl shrink-0 border tabular-nums"
                      style={{
                        backgroundColor: jersey.bgColor,
                        color: jersey.textColor,
                        borderColor: "var(--border-color)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <span className="text-[8px] uppercase font-sans font-bold px-1 truncate max-w-full">
                        {jersey.club.split(" ")[0]}
                      </span>
                      #{jersey.number}
                    </div>
                    <div>
                      <h3 className="text-lg font-black uppercase font-display">{jersey.club}</h3>
                      <p
                        className="text-xs font-mono font-bold tabular-nums"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {jersey.yearsRange} ({jersey.seasons})
                      </p>
                      {jersey.isCaptain && (
                        <p
                          className="text-[10px] font-mono font-bold uppercase mt-1"
                          style={{ color: "var(--theme-accent-secondary)" }}
                        >
                          ★ Team Captain Armband
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    className="grid grid-cols-3 gap-2 text-center p-3 border text-xs font-mono tabular-nums"
                    style={{
                      backgroundColor: "var(--bg-primary)",
                      borderColor: "var(--border-color)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    <div>
                      <span
                        className="text-[9px] uppercase font-bold block"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Apps
                      </span>
                      <span className="font-bold">{jersey.stats.appearances}</span>
                    </div>
                    <div>
                      <span
                        className="text-[9px] uppercase font-bold block"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Goals
                      </span>
                      <span className="font-bold" style={{ color: "var(--theme-accent)" }}>
                        {jersey.stats.goals}
                      </span>
                    </div>
                    <div>
                      <span
                        className="text-[9px] uppercase font-bold block"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Trophies
                      </span>
                      <span
                        className="font-bold"
                        style={{ color: "var(--theme-accent-secondary)" }}
                      >
                        {jersey.stats.trophiesCount}
                      </span>
                    </div>
                  </div>

                  <div
                    className="text-xs space-y-1 p-3 border"
                    style={{
                      backgroundColor: "var(--bg-primary)",
                      borderColor: "var(--border-color)",
                      color: "var(--text-secondary)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    <p>
                      <span className="font-bold" style={{ color: "var(--theme-accent)" }}>
                        Best Manager:
                      </span>{" "}
                      {jersey.bestManager}
                    </p>
                    <p>
                      <span className="font-bold" style={{ color: "var(--text-muted)" }}>
                        Memorable Moment:
                      </span>{" "}
                      &ldquo;{jersey.memorableMoments[0]}&rdquo;
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. BOOT COLLECTION */}
          {wingId === "boot_collection" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {museumData.boots.map((boot) => (
                <div
                  key={boot.id}
                  className="paper-darker p-5 space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="p-3 border flex items-center justify-between mb-3"
                      style={{
                        backgroundColor: "var(--bg-primary)",
                        borderColor: "var(--border-color)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <Footprints className="w-7 h-7" style={{ color: "var(--theme-accent)" }} />
                      <span
                        className="text-xs font-mono font-bold"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {boot.sponsor}
                      </span>
                    </div>
                    <h3 className="text-base font-black uppercase font-display">{boot.name}</h3>
                    <p className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
                      {boot.colorway}
                    </p>
                    <p className="text-xs mt-2 italic" style={{ color: "var(--text-secondary)" }}>
                      &ldquo;{boot.keyMoment}&rdquo;
                    </p>
                  </div>
                  <div
                    className="pt-3 border-t flex justify-between items-center text-xs font-mono tabular-nums"
                    style={{ borderColor: "var(--border-color)" }}
                  >
                    <span style={{ color: "var(--text-muted)" }}>Goals Scored</span>
                    <span className="font-black text-sm" style={{ color: "var(--theme-accent)" }}>
                      {boot.goalsScored} Goals
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 5. MATCH BALL COLLECTION */}
          {wingId === "match_ball_collection" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {museumData.matchBalls.map((ball) => (
                <div key={ball.id} className="paper-darker p-5 space-y-3">
                  <div
                    className="p-3 border flex items-center justify-between"
                    style={{
                      backgroundColor: "var(--bg-primary)",
                      borderColor: "var(--border-color)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    <CircleDot className="w-7 h-7" style={{ color: "var(--theme-accent)" }} />
                    <span
                      className="text-[10px] font-mono font-bold uppercase"
                      style={{ color: "var(--theme-accent)" }}
                    >
                      {ball.rarity}
                    </span>
                  </div>
                  <h3 className="text-base font-black uppercase font-display">{ball.title}</h3>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {ball.match} · {ball.date}
                  </p>
                  <p
                    className="text-xs p-3 border italic"
                    style={{
                      backgroundColor: "var(--bg-primary)",
                      borderColor: "var(--border-color)",
                      color: "var(--text-secondary)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    &ldquo;{ball.story}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* 6. RECORDS GALLERY */}
          {wingId === "records_gallery" && (
            <div className="space-y-4">
              {museumData.records.length === 0 ? (
                <div className="paper-darker text-center py-12 p-6 space-y-2">
                  <BookmarkCheck
                    className="w-10 h-10 mx-auto"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <h3 className="text-sm font-bold uppercase">No Broken Records Yet</h3>
                  <p className="text-xs max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>
                    Shatter club, league, or international records during your career to display
                    them on this wall.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {museumData.records.map((rec) => (
                    <div key={rec.id} className="paper-darker p-5 space-y-2">
                      <span
                        className="text-[10px] font-mono font-bold uppercase"
                        style={{ color: "var(--theme-accent-secondary)" }}
                      >
                        {rec.category}
                      </span>
                      <h3 className="text-base font-black uppercase font-display">{rec.name}</h3>
                      <p
                        className="text-xs font-mono font-bold tabular-nums"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {rec.value} {rec.unit}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 7. LEGACY WALL TIMELINE */}
          {wingId === "legacy_wall" && (
            <div className="space-y-4">
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                {museumData.timeline.map((event, idx) => {
                  const active = selectedSeasonIdx === idx;
                  return (
                    <button
                      key={`${event.year}-${idx}`}
                      type="button"
                      onClick={() => setSelectedSeasonIdx(idx)}
                      className="min-h-[44px] shrink-0 px-4 py-2.5 border text-left transition-colors tabular-nums cursor-pointer"
                      style={{
                        backgroundColor: active ? "var(--theme-accent)" : "var(--bg-secondary)",
                        borderColor: active ? "var(--theme-accent)" : "var(--border-color)",
                        color: active ? "var(--bg-primary)" : "var(--text-primary)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <span className="text-[10px] uppercase block font-mono opacity-80">
                        Age {event.age}
                      </span>
                      <span className="text-xs font-bold uppercase">{event.year} Season</span>
                    </button>
                  );
                })}
              </div>

              {museumData.timeline[selectedSeasonIdx] && (
                <div className="paper-darker p-6 space-y-4">
                  <div
                    className="flex items-center justify-between border-b pb-3"
                    style={{ borderColor: "var(--border-color)" }}
                  >
                    <div>
                      <span
                        className="text-xs font-mono font-bold uppercase"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {museumData.timeline[selectedSeasonIdx].club}
                      </span>
                      <h3 className="text-xl font-black uppercase font-display">
                        {museumData.timeline[selectedSeasonIdx].title}
                      </h3>
                    </div>
                    <span
                      className="text-sm font-black font-mono px-3 py-1 border tabular-nums"
                      style={{
                        backgroundColor: "var(--bg-primary)",
                        borderColor: "var(--border-color)",
                        color: "var(--theme-accent)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      {museumData.timeline[selectedSeasonIdx].statsSummary}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {museumData.timeline[selectedSeasonIdx].details}
                  </p>
                  <div className="space-y-1.5">
                    <span
                      className="text-xs font-bold uppercase font-mono"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Season Highlights
                    </span>
                    {museumData.timeline[selectedSeasonIdx].highlights.map((h, i) => (
                      <p
                        key={i}
                        className="text-xs flex items-center gap-2"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        <span style={{ color: "var(--theme-accent)" }} className="font-bold">
                          ·
                        </span>{" "}
                        {h}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 8. MEMORABILIA ROOM */}
          {wingId === "memorabilia_room" && (
            <div className="space-y-4">
              {museumData.memorabilia.length === 0 ? (
                <div className="paper-darker text-center py-12 p-6 space-y-2">
                  <Sparkles className="w-10 h-10 mx-auto" style={{ color: "var(--text-muted)" }} />
                  <h3 className="text-sm font-bold uppercase">No Memorabilia Artifacts Yet</h3>
                  <p className="text-xs max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>
                    Collect signed shirts, historic match armbands, and special gifts during your
                    career to display here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {museumData.memorabilia.map((item) => (
                    <div key={item.id} className="paper-darker p-5 space-y-2">
                      <span
                        className="text-[10px] font-mono font-bold uppercase tabular-nums"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {item.type} · {item.year}
                      </span>
                      <h3 className="text-base font-black uppercase font-display">{item.title}</h3>
                      <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 9. MATCH THEATER */}
          {wingId === "match_theater" && (
            <div className="space-y-4">
              {theaterActiveMoment && (
                <div className="paper-darker p-6 space-y-4 text-center">
                  <div
                    className="h-48 sm:h-64 flex flex-col items-center justify-center p-6 border relative overflow-hidden"
                    style={{
                      backgroundColor: "var(--bg-primary)",
                      borderColor: "var(--border-color)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    <div
                      className="w-14 h-14 border flex items-center justify-center mb-3"
                      style={{
                        backgroundColor: "var(--bg-tertiary)",
                        borderColor: "var(--theme-accent)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <Play className="w-7 h-7" style={{ color: "var(--theme-accent)" }} />
                    </div>
                    <span
                      className="text-xs font-mono font-bold uppercase tracking-widest"
                      style={{ color: "var(--theme-accent)" }}
                    >
                      {theaterActiveMoment.competition} · {theaterActiveMoment.crowdAtmosphere}{" "}
                      Atmosphere
                    </span>
                    <h3 className="text-lg sm:text-2xl font-black uppercase font-display mt-1">
                      {theaterActiveMoment.title}
                    </h3>
                  </div>

                  <p
                    className="text-sm italic max-w-xl mx-auto p-4 border"
                    style={{
                      backgroundColor: "var(--bg-primary)",
                      borderColor: "var(--border-color)",
                      color: "var(--text-secondary)",
                      fontFamily: "var(--font-theme-serif)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    &ldquo;{theaterActiveMoment.commentaryText}&rdquo;
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {museumData.theaterMoments.map((moment) => {
                  const active = theaterActiveMoment?.id === moment.id;
                  return (
                    <button
                      key={moment.id}
                      type="button"
                      onClick={() => setTheaterActiveMoment(moment)}
                      className="p-3.5 border text-left transition-colors"
                      style={{
                        backgroundColor: active ? "var(--bg-tertiary)" : "var(--bg-secondary)",
                        borderColor: active ? "var(--theme-accent)" : "var(--border-color)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <span
                        className="text-[10px] uppercase font-mono block tabular-nums"
                        style={{ color: active ? "var(--theme-accent)" : "var(--text-muted)" }}
                      >
                        {moment.year}
                      </span>
                      <h4 className="text-xs font-black uppercase truncate">{moment.title}</h4>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 10. INTERACTIVE STATISTICS CENTER */}
          {wingId === "statistics_center" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="paper-darker p-4 text-center">
                  <span
                    className="text-[10px] uppercase font-mono font-bold"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Total Goals
                  </span>
                  <p
                    className="text-2xl font-black font-mono mt-1 tabular-nums"
                    style={{ color: "var(--theme-accent)" }}
                  >
                    {museumData.stats.totalGoals.toLocaleString()}
                  </p>
                </div>
                <div className="paper-darker p-4 text-center">
                  <span
                    className="text-[10px] uppercase font-mono font-bold"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Total Assists
                  </span>
                  <p className="text-2xl font-black font-mono mt-1 tabular-nums">
                    {museumData.stats.totalAssists.toLocaleString()}
                  </p>
                </div>
                <div className="paper-darker p-4 text-center">
                  <span
                    className="text-[10px] uppercase font-mono font-bold"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Total Appearances
                  </span>
                  <p
                    className="text-2xl font-black font-mono mt-1 tabular-nums"
                    style={{ color: "var(--theme-accent-secondary)" }}
                  >
                    {museumData.stats.totalMatches.toLocaleString()}
                  </p>
                </div>
                <div className="paper-darker p-4 text-center">
                  <span
                    className="text-[10px] uppercase font-mono font-bold"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Museum Prestige
                  </span>
                  <p
                    className="text-2xl font-black font-mono mt-1 tabular-nums"
                    style={{ color: "var(--theme-accent)" }}
                  >
                    {museumData.stats.museumPrestigeScore.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="paper-darker p-5 space-y-3">
                <h3
                  className="text-xs font-bold uppercase font-mono flex items-center gap-2"
                  style={{ color: "var(--theme-accent)" }}
                >
                  <BarChart3 className="w-4 h-4" /> Career Goalscoring Trajectory
                </h3>
                <div
                  className="h-44 flex items-end gap-2 pt-6 pb-2 px-2 border-b"
                  style={{ borderColor: "var(--border-color)" }}
                >
                  {(player.careerSeasons || []).slice(-12).map((s, idx) => {
                    const maxG = Math.max(
                      1,
                      ...(player.careerSeasons || []).map((cs) => cs.goals || 0)
                    );
                    const heightPct = Math.max(12, Math.min(100, ((s.goals || 0) / maxG) * 100));
                    return (
                      <div
                        key={idx}
                        className="flex-1 h-full flex flex-col items-center justify-end gap-1"
                      >
                        <div
                          className="text-[9px] font-mono font-bold tabular-nums"
                          style={{ color: "var(--theme-accent)" }}
                        >
                          {s.goals}G
                        </div>
                        <div
                          className="w-full"
                          style={{
                            height: `${heightPct}%`,
                            background:
                              "linear-gradient(to top, var(--theme-accent), var(--theme-accent-secondary))",
                            borderRadius: "var(--btn-radius)",
                          }}
                        />
                        <span
                          className="text-[9px] font-mono truncate w-full text-center tabular-nums"
                          style={{ color: "var(--text-muted)" }}
                        >
                          &apos;{s.year.toString().slice(-2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 11. FAMILY LEGACY WING */}
          {wingId === "family_legacy" && (
            <div className="space-y-4">
              <div className="paper-darker p-4 text-center">
                <span
                  className="text-xs font-mono font-bold uppercase"
                  style={{ color: "var(--theme-accent)" }}
                >
                  Multi-Generational Dynasty
                </span>
                <h3 className="text-lg font-black uppercase font-display mt-0.5">
                  The {player.name.split(" ").slice(-1)[0]} Football Bloodline
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {museumData.familyMembers.map((member) => (
                  <div key={member.id} className="paper-darker p-5 space-y-3">
                    <div className="flex justify-between items-center text-xs font-mono font-bold tabular-nums">
                      <span
                        className="uppercase"
                        style={{ color: "var(--theme-accent-secondary)" }}
                      >
                        {member.relation}
                      </span>
                      <span style={{ color: "var(--theme-accent)" }}>
                        Peak OVR {member.highestOvr}
                      </span>
                    </div>

                    <h4 className="text-base font-black uppercase font-display">{member.name}</h4>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {member.position}
                    </p>

                    <div
                      className="grid grid-cols-3 gap-2 text-center p-3 border text-xs font-mono tabular-nums"
                      style={{
                        backgroundColor: "var(--bg-primary)",
                        borderColor: "var(--border-color)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <div>
                        <span
                          className="text-[9px] uppercase block font-bold"
                          style={{ color: "var(--text-muted)" }}
                        >
                          Goals
                        </span>
                        <span className="font-bold" style={{ color: "var(--theme-accent)" }}>
                          {member.goals}
                        </span>
                      </div>
                      <div>
                        <span
                          className="text-[9px] uppercase block font-bold"
                          style={{ color: "var(--text-muted)" }}
                        >
                          Trophies
                        </span>
                        <span className="font-bold">{member.trophies}</span>
                      </div>
                      <div>
                        <span
                          className="text-[9px] uppercase block font-bold"
                          style={{ color: "var(--text-muted)" }}
                        >
                          Ballon d&apos;Or
                        </span>
                        <span
                          className="font-bold"
                          style={{ color: "var(--theme-accent-secondary)" }}
                        >
                          {member.ballonDors}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 12. HALL OF FAME STATUES */}
          {wingId === "hall_of_fame" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {museumData.statues.map((statue) => (
                <div
                  key={statue.id}
                  className="paper-darker p-5 space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="p-4 border flex items-center justify-between mb-3"
                      style={{
                        backgroundColor: "var(--bg-primary)",
                        borderColor: "var(--border-color)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <Crown className="w-9 h-9" style={{ color: "var(--theme-accent)" }} />
                      <span
                        className="text-[10px] font-mono font-bold uppercase"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {statue.statueMaterial} Statue
                      </span>
                    </div>
                    <h3 className="text-base font-black uppercase font-display">{statue.title}</h3>
                    <p
                      className="text-xs italic p-3 border mt-2"
                      style={{
                        backgroundColor: "var(--bg-primary)",
                        borderColor: "var(--border-color)",
                        color: "var(--text-secondary)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      &ldquo;{statue.engravedInscription}&rdquo;
                    </p>
                  </div>
                  <div
                    className="pt-3 border-t text-[10px] font-mono uppercase font-bold"
                    style={{
                      borderColor: "var(--border-color)",
                      color: "var(--theme-accent-secondary)",
                    }}
                  >
                    ✓ Unveiled in Hall
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 13. PHOTO GALLERY */}
          {wingId === "photo_gallery" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {museumData.photos.map((photo) => (
                <div key={photo.id} className="paper-darker p-5 space-y-3">
                  <div
                    className={`h-36 bg-gradient-to-br ${photo.bgGradient} p-4 flex flex-col justify-end border relative overflow-hidden`}
                    style={{
                      borderColor: "var(--border-color)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <span className="text-[10px] font-mono font-bold uppercase text-white/85 relative z-10 tabular-nums">
                      {photo.category} · {photo.date}
                    </span>
                    <h4 className="text-base font-black uppercase text-white font-display leading-tight relative z-10">
                      {photo.title}
                    </h4>
                  </div>
                  <p className="text-xs leading-relaxed italic" style={{ color: "var(--text-secondary)" }}>
                    &ldquo;{photo.description}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="pt-4 border-t flex justify-end"
          style={{ borderColor: "var(--border-color)" }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 border font-black text-xs uppercase tracking-wider whitespace-nowrap shrink-0"
            style={{
              backgroundColor: "var(--theme-accent)",
              borderColor: "var(--theme-accent)",
              color: "var(--bg-primary)",
              borderRadius: "var(--btn-radius)",
            }}
          >
            Return to Legacy Museum
          </button>
        </div>
      </motion.div>
    </div>
  );
}
