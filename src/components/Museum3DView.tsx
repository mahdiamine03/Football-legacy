import React, { useState, useMemo, useEffect } from "react";
import {
  Trophy,
  Award,
  ChevronLeft,
  ChevronRight,
  Play,
  Sparkles,
  Shirt,
  Shield,
  Crown,
  Palette,
  Footprints,
  CircleDot,
  BookmarkCheck,
  Clock,
  BarChart3,
  Users,
  Camera,
  Building2,
  Star,
  Circle,
  CheckCircle2,
  Search,
  X,
} from "lucide-react";
import { CustomPlayer } from "../types";
import { MuseumCustomization, WingId } from "../types/museum";
import { generateMuseumData, CompleteMuseumData } from "./museum/museumDataGenerator";
import { MuseumCustomizationModal } from "./museum/MuseumCustomizationModal";
import { MuseumAchievementsModal } from "./museum/MuseumAchievementsModal";
import { PhysicalTrophy } from "./TrophyRoom";
import { getGameStorage } from "../utils/storage";
import { playSound } from "../utils/audio";
import { checkMuseumAndRecordsAchievements } from "../data/achievements";

interface Props {
  player: CustomPlayer;
  onClose: () => void;
}

const WALL_STYLE_LABELS: Record<MuseumCustomization["wallStyle"], string> = {
  mahogany: "Mahogany Trim",
  obsidian: "Obsidian Gallery",
  royal_gold: "Royal Gold Finish",
  white_marble: "Carrara Marble",
  vintage_wood: "Heritage Oak",
};

const LIGHTING_ACCENT_GRADIENTS: Record<MuseumCustomization["lightingTheme"], string> = {
  warm_gold: "radial-gradient(circle at 50% 0%, rgba(217, 119, 6, 0.12), transparent 62%)",
  cool_cyan: "radial-gradient(circle at 50% 0%, rgba(14, 165, 233, 0.12), transparent 62%)",
  neon_showcase: "radial-gradient(circle at 50% 0%, rgba(192, 132, 252, 0.12), transparent 62%)",
  gallery_classic: "radial-gradient(circle at 50% 0%, rgba(148, 163, 184, 0.08), transparent 62%)",
};

function loadSavedMuseumCustom(playerName: string): Partial<MuseumCustomization> {
  try {
    const raw = getGameStorage().getItem(`museum_custom_${playerName}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function Museum3DView({ player, onClose }: Props) {
  const storageKey = `museum_custom_${player.name}`;
  const [customOverrides, setCustomOverrides] = useState<Partial<MuseumCustomization>>(() =>
    loadSavedMuseumCustom(player.name)
  );
  const [exhibitQuery, setExhibitQuery] = useState<string>("");

  useEffect(() => {
    setCustomOverrides(loadSavedMuseumCustom(player.name));
  }, [player.name]);

  // Generated complete dataset for all 13 wings
  const museumData: CompleteMuseumData = useMemo(() => {
    return generateMuseumData(player, customOverrides);
  }, [player, customOverrides]);

  const [activeWingId, setActiveWingId] = useState<WingId>("trophy_hall");
  const [showCustomization, setShowCustomization] = useState<boolean>(false);
  const [showAchievements, setShowAchievements] = useState<boolean>(false);
  const [selectedTimelineSeasonIdx, setSelectedTimelineSeasonIdx] = useState<number>(0);
  const [theaterActiveMomentId, setTheaterActiveMomentId] = useState<string>(
    museumData.theaterMoments[0]?.id || ""
  );

  // Trigger global museum & records achievements
  useEffect(() => {
    const brokenRecordsCount = museumData.records.filter((r) => r.brokenByPlayer).length;
    checkMuseumAndRecordsAchievements({
      visitedMuseum: true,
      unlockedWingsCount: museumData.stats.unlockedWingsCount,
      brokenRecordsCount,
    });
  }, [museumData.stats.unlockedWingsCount, museumData.records]);

  const saveCustomization = (updated: MuseumCustomization) => {
    setCustomOverrides(updated);
    try {
      getGameStorage().setItem(storageKey, JSON.stringify(updated));
    } catch {}
    if (updated.bgMusicEnabled) playSound("click");
  };

  const resetCustomization = () => {
    setCustomOverrides({});
    try {
      getGameStorage().removeItem(storageKey);
    } catch {}
    if (museumData.customization.bgMusicEnabled) playSound("click");
  };

  const navigateWing = (wingId: WingId) => {
    setActiveWingId(wingId);
    if (museumData.customization.bgMusicEnabled) {
      playSound("click");
    }
  };

  const activeWingIndex = Math.max(
    0,
    museumData.wings.findIndex((w) => w.id === activeWingId)
  );
  const activeWing = museumData.wings[activeWingIndex] || museumData.wings[0];
  const prevWing = activeWingIndex > 0 ? museumData.wings[activeWingIndex - 1] : null;
  const nextWing =
    activeWingIndex < museumData.wings.length - 1 ? museumData.wings[activeWingIndex + 1] : null;
  const activeTheaterMoment =
    museumData.theaterMoments.find((m) => m.id === theaterActiveMomentId) ||
    museumData.theaterMoments[0];

  // Cross-wing Exhibit Search Index
  const searchResults = useMemo(() => {
    const q = exhibitQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { wingId: WingId; wingName: string; title: string; subtitle: string }[] = [];

    museumData.trophies.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.club.toLowerCase().includes(q)) {
        results.push({ wingId: "trophy_hall", wingName: "Trophy Hall", title: t.title, subtitle: `${t.club} · ${t.season}` });
      }
    });
    museumData.awards.forEach((a) => {
      if (a.title.toLowerCase().includes(q) || a.reason.toLowerCase().includes(q)) {
        results.push({ wingId: "awards_gallery", wingName: "Awards Gallery", title: a.title, subtitle: `${a.year} Season` });
      }
    });
    museumData.jerseys.forEach((j) => {
      if (j.club.toLowerCase().includes(q) || String(j.number).includes(q)) {
        results.push({ wingId: "jersey_gallery", wingName: "Jersey Gallery", title: `${j.club} #${j.number}`, subtitle: j.yearsRange });
      }
    });
    museumData.boots.forEach((b) => {
      if (b.name.toLowerCase().includes(q) || b.sponsor.toLowerCase().includes(q)) {
        results.push({ wingId: "boot_collection", wingName: "Boot Collection", title: b.name, subtitle: `${b.sponsor} · ${b.goalsScored}G` });
      }
    });
    museumData.matchBalls.forEach((b) => {
      if (b.title.toLowerCase().includes(q) || b.match.toLowerCase().includes(q)) {
        results.push({ wingId: "match_ball_collection", wingName: "Match Balls", title: b.title, subtitle: `${b.match} · ${b.date}` });
      }
    });
    museumData.records.forEach((r) => {
      if (r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)) {
        results.push({ wingId: "records_gallery", wingName: "Records Gallery", title: r.name, subtitle: `${r.value} ${r.unit}` });
      }
    });
    museumData.memorabilia.forEach((m) => {
      if (m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)) {
        results.push({ wingId: "memorabilia_room", wingName: "Memorabilia Room", title: m.title, subtitle: `${m.year}` });
      }
    });
    museumData.photos.forEach((p) => {
      if (p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) {
        results.push({ wingId: "photo_gallery", wingName: "Photo Gallery", title: p.title, subtitle: `${p.category} · ${p.date}` });
      }
    });

    return results.slice(0, 12);
  }, [exhibitQuery, museumData]);

  const getWingIcon = (id: string, active = false) => {
    const iconStyle = { color: active ? "var(--bg-primary)" : "var(--theme-accent)" };
    switch (id) {
      case "trophy_hall":
        return <Trophy className="w-4 h-4" style={iconStyle} />;
      case "awards_gallery":
        return <Award className="w-4 h-4" style={iconStyle} />;
      case "jersey_gallery":
        return <Shirt className="w-4 h-4" style={iconStyle} />;
      case "boot_collection":
        return <Footprints className="w-4 h-4" style={iconStyle} />;
      case "match_ball_collection":
        return <CircleDot className="w-4 h-4" style={iconStyle} />;
      case "records_gallery":
        return <BookmarkCheck className="w-4 h-4" style={iconStyle} />;
      case "hall_of_fame":
        return <Crown className="w-4 h-4" style={iconStyle} />;
      case "legacy_wall":
        return <Clock className="w-4 h-4" style={iconStyle} />;
      case "memorabilia_room":
        return <Sparkles className="w-4 h-4" style={iconStyle} />;
      case "match_theater":
        return <Play className="w-4 h-4" style={iconStyle} />;
      case "statistics_center":
        return <BarChart3 className="w-4 h-4" style={iconStyle} />;
      case "family_legacy":
        return <Users className="w-4 h-4" style={iconStyle} />;
      case "photo_gallery":
        return <Camera className="w-4 h-4" style={iconStyle} />;
      default:
        return <Building2 className="w-4 h-4" style={iconStyle} />;
    }
  };

  const getLogoIcon = () => {
    const cls = "w-6 h-6";
    const style = { color: "var(--theme-accent)" };
    switch (museumData.customization.museumLogo) {
      case "shield":
        return <Shield className={cls} style={style} />;
      case "star":
        return <Star className={cls} style={style} />;
      case "ball":
        return <Circle className={cls} style={style} />;
      default:
        return <Crown className={cls} style={style} />;
    }
  };

  const spotlightOverlay =
    LIGHTING_ACCENT_GRADIENTS[museumData.customization.lightingTheme] ||
    LIGHTING_ACCENT_GRADIENTS.warm_gold;
  const wallLabel =
    WALL_STYLE_LABELS[museumData.customization.wallStyle] || "Curated Archive";

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden select-none"
      style={{
        backgroundColor: "var(--bg-primary)",
        backgroundImage: `${spotlightOverlay}, var(--paper-texture)`,
        color: "var(--text-primary)",
        fontFamily: "var(--font-theme-sans)",
      }}
    >
      {/* Editorial Architectural Masthead */}
      <header
        className="px-4 py-4 sm:px-6 sm:py-5 border-b flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 shrink-0"
        style={{
          backgroundColor: "var(--bg-secondary)",
          borderColor: "var(--border-color)",
          backgroundImage: "var(--paper-texture)",
        }}
      >
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-3.5 py-2.5 border transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: "var(--bg-tertiary)",
              borderColor: "var(--border-color)",
              color: "var(--text-primary)",
              borderRadius: "var(--btn-radius)",
            }}
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Return</span>
          </button>

          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="p-3 border shrink-0 hidden sm:flex items-center justify-center"
              style={{
                backgroundColor: "var(--bg-tertiary)",
                borderColor: "var(--border-color)",
                borderRadius: "var(--card-radius)",
              }}
            >
              {getLogoIcon()}
            </div>
            <div className="min-w-0">
              <div
                className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-mono uppercase tracking-widest tabular-nums"
                style={{ color: "var(--text-muted)" }}
              >
                <span style={{ color: "var(--theme-accent)" }} className="font-bold">
                  Official Museum Archives
                </span>
                <span aria-hidden="true">·</span>
                <span>{wallLabel}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {museumData.stats.visitorsPerDay.toLocaleString()} Daily Visitors
                </span>
              </div>
              <h1
                className="text-xl sm:text-2xl font-black uppercase tracking-tight font-display leading-tight mt-0.5 truncate"
                style={{ color: "var(--text-primary)", textWrap: "balance" }}
              >
                {museumData.customization.museumName}
              </h1>
              <p
                className="text-xs mt-0.5 truncate"
                style={{ color: "var(--text-secondary)" }}
              >
                Honoring{" "}
                <span className="font-bold" style={{ color: "var(--theme-accent)" }}>
                  {player.name}
                </span>{" "}
                <span aria-hidden="true">·</span>{" "}
                <span className="font-mono tabular-nums">
                  {museumData.stats.unlockedWingsCount}/13
                </span>{" "}
                Wings Open
              </p>
            </div>
          </div>
        </div>

        {/* Hairline-Divided Exhibition Summary & Curatorial Controls */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
          <div
            className="flex items-center border px-3.5 py-2 text-xs font-mono tabular-nums"
            style={{
              backgroundColor: "var(--bg-primary)",
              borderColor: "var(--border-color)",
              borderRadius: "var(--btn-radius)",
            }}
          >
            <div className="pr-3">
              <span
                className="text-[9px] uppercase block font-bold tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Trophies
              </span>
              <span className="text-sm font-black" style={{ color: "var(--theme-accent)" }}>
                {museumData.stats.totalTrophies}
              </span>
            </div>
            <div
              className="w-px h-6 shrink-0"
              style={{ backgroundColor: "var(--border-color)" }}
            />
            <div className="px-3">
              <span
                className="text-[9px] uppercase block font-bold tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Goals
              </span>
              <span className="text-sm font-black" style={{ color: "var(--text-primary)" }}>
                {museumData.stats.totalGoals.toLocaleString()}
              </span>
            </div>
            <div
              className="w-px h-6 shrink-0"
              style={{ backgroundColor: "var(--border-color)" }}
            />
            <div className="pl-3">
              <span
                className="text-[9px] uppercase block font-bold tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Prestige
              </span>
              <span
                className="text-sm font-black"
                style={{ color: "var(--theme-accent-secondary)" }}
              >
                {museumData.stats.museumPrestigeScore.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCustomization(true)}
              className="min-h-[44px] px-3.5 py-2.5 border text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-tertiary)",
                borderColor: "var(--border-color)",
                color: "var(--text-primary)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              <Palette className="w-4 h-4" style={{ color: "var(--theme-accent)" }} />
              <span>Design Hall</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAchievements(true)}
              className="min-h-[44px] px-3.5 py-2.5 border text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--theme-accent)",
                borderColor: "var(--theme-accent)",
                color: "var(--bg-primary)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              <Trophy className="w-4 h-4" />
              <span>Milestones</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Gallery Body: Architectural Wing Index + Curated Exhibit Hall */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
        {/* Sidebar: 13 Exhibition Wings Directory */}
        <aside
          className="w-full md:w-72 border-b md:border-b-0 md:border-r p-3 sm:p-4 overflow-x-auto md:overflow-y-auto scrollbar-none md:custom-scrollbar flex md:flex-col gap-2 shrink-0"
          style={{
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-color)",
            backgroundImage: "var(--paper-texture)",
          }}
        >
          <span
            className="hidden md:block text-[10px] font-mono font-bold uppercase tracking-widest px-1.5 pb-1 border-b"
            style={{
              color: "var(--text-muted)",
              borderColor: "var(--border-color)",
            }}
          >
            Exhibition Directory · 13 Wings
          </span>

          {museumData.wings.map((wing, idx) => {
            const isSelected = activeWingId === wing.id;
            const wingNum = String(idx + 1).padStart(2, "0");
            return (
              <button
                key={wing.id}
                type="button"
                onClick={() => navigateWing(wing.id)}
                className="min-h-[44px] px-3 py-2.5 border text-left flex items-center gap-3 transition-colors shrink-0 md:shrink cursor-pointer"
                style={{
                  backgroundColor: isSelected ? "var(--bg-tertiary)" : "var(--bg-primary)",
                  borderColor: isSelected ? "var(--theme-accent)" : "var(--border-color)",
                  color: isSelected ? "var(--text-primary)" : "var(--text-secondary)",
                  borderRadius: "var(--card-radius)",
                }}
              >
                <div
                  className="w-8 h-8 border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isSelected ? "var(--theme-accent)" : "var(--bg-secondary)",
                    borderColor: isSelected ? "var(--theme-accent)" : "var(--border-color)",
                    borderRadius: "var(--btn-radius)",
                  }}
                >
                  {getWingIcon(wing.id, isSelected)}
                </div>
                <div className="min-w-0 flex-1 pr-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-[10px] font-mono font-bold tabular-nums"
                      style={{ color: "var(--theme-accent)" }}
                    >
                      {wingNum}
                    </span>
                    <h3 className="text-xs font-black uppercase truncate">{wing.name}</h3>
                  </div>
                  <span
                    className="text-[10px] font-mono block truncate tabular-nums"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {wing.itemCount} {wing.itemCount === 1 ? "Exhibit" : "Exhibits"}
                  </span>
                </div>
                {isSelected && (
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 hidden md:block"
                    style={{ color: "var(--theme-accent)" }}
                  />
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Exhibit Hall */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto custom-scrollbar space-y-6">
          {/* Quick Cross-Wing Exhibit Search */}
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="text"
              value={exhibitQuery}
              onChange={(e) => setExhibitQuery(e.target.value)}
              placeholder="Search any trophy, jersey, boot, record, or photo across all 13 wings..."
              className="w-full pl-10 pr-9 py-2.5 border text-xs sm:text-sm font-medium outline-none transition-colors"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-color)",
                color: "var(--text-primary)",
                borderRadius: "var(--btn-radius)",
              }}
            />
            {exhibitQuery && (
              <button
                type="button"
                onClick={() => setExhibitQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
                style={{ color: "var(--text-muted)" }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {exhibitQuery.trim().length > 0 && (
            <section
              className="border p-4 space-y-2.5"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--theme-accent)",
                borderRadius: "var(--card-radius)",
              }}
            >
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider">
                <span style={{ color: "var(--theme-accent)" }} className="font-bold">
                  Archive Search Results ({searchResults.length})
                </span>
                <span style={{ color: "var(--text-muted)" }}>Click to visit wing</span>
              </div>
              {searchResults.length === 0 ? (
                <p className="text-xs py-2" style={{ color: "var(--text-muted)" }}>
                  No exhibits matched &ldquo;{exhibitQuery}&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {searchResults.map((res, idx) => (
                    <button
                      key={`${res.wingId}-${idx}`}
                      type="button"
                      onClick={() => {
                        navigateWing(res.wingId);
                        setExhibitQuery("");
                      }}
                      className="p-2.5 border text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor: "var(--bg-primary)",
                        borderColor: "var(--border-color)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <span
                        className="text-[9px] font-mono font-bold uppercase block"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {res.wingName}
                      </span>
                      <span className="text-xs font-bold block truncate">{res.title}</span>
                      <span className="text-[10px] block truncate" style={{ color: "var(--text-muted)" }}>
                        {res.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Active Wing Architectural Gallery Header */}
          <section className="paper-bg p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div
                className="p-3 border shrink-0"
                style={{
                  backgroundColor: "var(--bg-tertiary)",
                  borderColor: "var(--border-color)",
                  borderRadius: "var(--btn-radius)",
                }}
              >
                {getWingIcon(activeWing.id, false)}
              </div>
              <div className="min-w-0">
                <div
                  className="flex flex-wrap items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-widest tabular-nums"
                  style={{ color: "var(--theme-accent)" }}
                >
                  <span>Wing {String(activeWingIndex + 1).padStart(2, "0")} of 13</span>
                  <span aria-hidden="true" style={{ color: "var(--text-faint)" }}>
                    ·
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>
                    ACC. {player.careerSeasons?.[0]?.year || 2024}.{String(activeWingIndex + 1).padStart(2, "0")}
                  </span>
                  <span aria-hidden="true" style={{ color: "var(--text-faint)" }}>
                    ·
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>Permanent Collection</span>
                </div>
                <h2
                  className="text-xl sm:text-2xl font-black uppercase font-display mt-0.5"
                  style={{ color: "var(--text-primary)", textWrap: "balance" }}
                >
                  {activeWing.name}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  {activeWing.description}
                </p>
              </div>
            </div>

            <div
              className="border px-3.5 py-2 shrink-0 text-right font-mono tabular-nums"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-color)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              <span
                className="text-[9px] uppercase block font-bold tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Catalogued
              </span>
              <span className="text-sm font-black" style={{ color: "var(--theme-accent)" }}>
                {activeWing.itemCount} Artifacts
              </span>
            </div>
          </section>

          {/* Wing 1: Trophy Hall */}
          {activeWingId === "trophy_hall" && (
            <>
              {museumData.trophies.length === 0 ? (
                <div className="paper-darker p-8 text-center space-y-2">
                  <Trophy
                    className="w-9 h-9 mx-auto"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <h3 className="text-sm font-black uppercase font-display">
                    No Major Trophies Won Yet
                  </h3>
                  <p className="text-xs max-w-md mx-auto" style={{ color: "var(--text-muted)" }}>
                    Win league championships, domestic cups, continental titles, or international
                    honors in your career to display them in this hall.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {museumData.trophies.map((trophy) => (
                    <article
                      key={trophy.id}
                      className="paper-bg p-5 flex gap-4 items-center transition-colors group"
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
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase tabular-nums">
                          <span style={{ color: "var(--theme-accent)" }}>
                            {trophy.count > 1 ? `${trophy.count}× Champion` : "Trophy Winner"}
                          </span>
                          <span style={{ color: "var(--text-muted)" }}>{trophy.rarity}</span>
                        </div>
                        <h3 className="text-base font-black uppercase truncate font-display mt-0.5">
                          {trophy.title}
                        </h3>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                          {trophy.club} · {trophy.season}
                        </p>
                        <div
                          className="mt-2.5 text-[11px] p-2.5 border grid grid-cols-2 gap-3"
                          style={{
                            backgroundColor: "var(--bg-secondary)",
                            borderColor: "var(--border-color)",
                            borderRadius: "var(--btn-radius)",
                          }}
                        >
                          <div className="min-w-0">
                            <span
                              className="text-[9px] uppercase block font-bold"
                              style={{ color: "var(--text-muted)" }}
                            >
                              Decisive Result
                            </span>
                            <span
                              className="font-bold font-mono tabular-nums"
                              style={{ color: "var(--theme-accent)" }}
                            >
                              {trophy.matchDetails.score}
                            </span>{" "}
                            <span className="truncate" style={{ color: "var(--text-secondary)" }}>
                              vs {trophy.matchDetails.opponent}
                            </span>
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
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Wing 2: Awards Gallery */}
          {activeWingId === "awards_gallery" && (
            <>
              {museumData.awards.length === 0 ? (
                <div className="paper-darker p-8 text-center space-y-2">
                  <Award className="w-9 h-9 mx-auto" style={{ color: "var(--text-muted)" }} />
                  <h3 className="text-sm font-black uppercase font-display">
                    No Individual Accolades Yet
                  </h3>
                  <p className="text-xs max-w-md mx-auto" style={{ color: "var(--text-muted)" }}>
                    Capture Golden Boots, Player of the Season trophies, or the Ballon d&apos;Or
                    to induct individual silverware into the gallery.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {museumData.awards.map((award) => (
                    <article key={award.id} className="paper-bg p-5 space-y-3">
                      <div className="flex items-start gap-4">
                        <div
                          className="w-16 h-16 shrink-0 border flex items-center justify-center p-2"
                          style={{
                            backgroundColor: "var(--bg-tertiary)",
                            borderColor: "var(--border-color)",
                            borderRadius: "var(--btn-radius)",
                          }}
                        >
                          <PhysicalTrophy type={award.key || "bdor"} className="w-12 h-12" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase tabular-nums">
                            <span style={{ color: "var(--theme-accent)" }}>
                              {award.year} Season
                            </span>
                            <span className="truncate" style={{ color: "var(--text-muted)" }}>
                              {award.category}
                            </span>
                          </div>
                          <h3 className="text-base sm:text-lg font-black uppercase font-display mt-0.5 leading-snug">
                            {award.title}
                          </h3>
                        </div>
                      </div>

                      <p
                        className="text-xs italic p-3 border"
                        style={{
                          backgroundColor: "var(--bg-secondary)",
                          borderColor: "var(--border-color)",
                          color: "var(--text-secondary)",
                          borderRadius: "var(--btn-radius)",
                        }}
                      >
                        &ldquo;{award.reason}&rdquo;
                      </p>

                      {award.seasonStats && (
                        <div
                          className="grid grid-cols-3 gap-2 text-center p-2.5 border text-xs font-mono tabular-nums"
                          style={{
                            backgroundColor: "var(--bg-tertiary)",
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
                            <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                              {award.seasonStats.assists}
                            </span>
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
                      )}
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Wing 3: Jersey Collection */}
          {activeWingId === "jersey_gallery" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {museumData.jerseys.map((jersey) => (
                <article key={jersey.id} className="paper-bg p-5 space-y-4">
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
                      <span className="text-[8px] uppercase font-sans font-bold tracking-wider px-1 truncate max-w-full">
                        {jersey.club.split(" ")[0]}
                      </span>
                      #{jersey.number}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-black uppercase font-display truncate">
                        {jersey.club}
                      </h3>
                      <p
                        className="text-xs font-mono font-bold tabular-nums"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {jersey.yearsRange} ({jersey.seasons} Seasons)
                      </p>
                      {jersey.isCaptain && (
                        <p
                          className="text-[10px] font-mono font-bold uppercase tracking-wider mt-1"
                          style={{ color: "var(--theme-accent-secondary)" }}
                        >
                          ★ Club Captain Armband
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    className="grid grid-cols-3 gap-2 text-center p-3 border text-xs font-mono tabular-nums"
                    style={{
                      backgroundColor: "var(--bg-secondary)",
                      borderColor: "var(--border-color)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    <div>
                      <span
                        className="text-[9px] uppercase block font-bold"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Apps
                      </span>
                      <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                        {jersey.stats.appearances}
                      </span>
                    </div>
                    <div>
                      <span
                        className="text-[9px] uppercase block font-bold"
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
                        className="text-[9px] uppercase block font-bold"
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
                </article>
              ))}
            </div>
          )}

          {/* Wing 4: Boot Collection */}
          {activeWingId === "boot_collection" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {museumData.boots.map((boot) => (
                <article
                  key={boot.id}
                  className="paper-bg p-5 space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="p-3 border flex items-center justify-between mb-3"
                      style={{
                        backgroundColor: "var(--bg-secondary)",
                        borderColor: "var(--border-color)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <Footprints className="w-7 h-7" style={{ color: "var(--theme-accent)" }} />
                      <span
                        className="text-xs font-mono font-bold uppercase"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {boot.sponsor}
                      </span>
                    </div>
                    <h3 className="text-base font-black uppercase font-display">{boot.name}</h3>
                    <p className="text-xs font-mono mt-0.5" style={{ color: "var(--text-muted)" }}>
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
                    <span className="font-black" style={{ color: "var(--theme-accent)" }}>
                      {boot.goalsScored} Goals
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Wing 5: Match Ball Collection */}
          {activeWingId === "match_ball_collection" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {museumData.matchBalls.map((ball) => (
                <article key={ball.id} className="paper-bg p-5 space-y-3">
                  <div
                    className="p-3 border flex items-center justify-between"
                    style={{
                      backgroundColor: "var(--bg-secondary)",
                      borderColor: "var(--border-color)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    <CircleDot className="w-7 h-7" style={{ color: "var(--theme-accent)" }} />
                    <span
                      className="text-[10px] font-mono font-bold uppercase tracking-wider"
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
                      backgroundColor: "var(--bg-secondary)",
                      borderColor: "var(--border-color)",
                      color: "var(--text-secondary)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    &ldquo;{ball.story}&rdquo;
                  </p>
                </article>
              ))}
            </div>
          )}

          {/* Wing 6: Records Gallery */}
          {activeWingId === "records_gallery" && (
            <>
              {museumData.records.length === 0 ? (
                <div className="paper-darker p-8 text-center space-y-2">
                  <BookmarkCheck
                    className="w-9 h-9 mx-auto"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <h3 className="text-sm font-black uppercase font-display">
                    No Records Broken Yet
                  </h3>
                  <p className="text-xs max-w-md mx-auto" style={{ color: "var(--text-muted)" }}>
                    Break club, league, or continental scoring and appearance benchmarks to etch
                    your name into the archival ledger.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {museumData.records.map((rec) => (
                    <article key={rec.id} className="paper-bg p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase tabular-nums">
                        <span style={{ color: "var(--theme-accent-secondary)" }}>
                          {rec.category}
                        </span>
                        <span style={{ color: "var(--text-muted)" }}>
                          {rec.brokenYear || "Historic"}
                        </span>
                      </div>
                      <h3 className="text-base font-black uppercase font-display">{rec.name}</h3>
                      <p
                        className="text-sm font-mono font-black tabular-nums"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {rec.value} {rec.unit}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        {rec.description}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Wing 7: Hall of Fame Statues */}
          {activeWingId === "hall_of_fame" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {museumData.statues.map((statue) => (
                <article
                  key={statue.id}
                  className="paper-bg p-5 space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="p-4 border flex items-center justify-between mb-3"
                      style={{
                        backgroundColor: "var(--bg-secondary)",
                        borderColor: "var(--border-color)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <Crown className="w-9 h-9" style={{ color: "var(--theme-accent)" }} />
                      <span
                        className="text-[10px] font-mono font-bold uppercase tracking-wider"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {statue.statueMaterial} Statue
                      </span>
                    </div>
                    <h3 className="text-base font-black uppercase font-display">{statue.title}</h3>
                    <p
                      className="text-xs italic p-3 border mt-2"
                      style={{
                        backgroundColor: "var(--bg-secondary)",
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
                    ✓ Unveiled in Rotunda
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Wing 8: Legacy Wall Timeline */}
          {activeWingId === "legacy_wall" && (
            <div className="space-y-4">
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                {museumData.timeline.map((event, idx) => {
                  const isActive = selectedTimelineSeasonIdx === idx;
                  return (
                    <button
                      key={`${event.year}-${idx}`}
                      type="button"
                      onClick={() => setSelectedTimelineSeasonIdx(idx)}
                      className="min-h-[44px] shrink-0 px-4 py-2.5 border text-left transition-colors tabular-nums cursor-pointer"
                      style={{
                        backgroundColor: isActive ? "var(--theme-accent)" : "var(--bg-secondary)",
                        borderColor: isActive ? "var(--theme-accent)" : "var(--border-color)",
                        color: isActive ? "var(--bg-primary)" : "var(--text-primary)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      <span className="text-[10px] uppercase block font-mono opacity-80">
                        Age {event.age}
                      </span>
                      <span className="text-xs font-bold uppercase whitespace-nowrap">
                        {event.year} Season
                      </span>
                    </button>
                  );
                })}
              </div>

              {museumData.timeline[selectedTimelineSeasonIdx] && (
                <article className="paper-bg p-6 space-y-4">
                  <div
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3"
                    style={{ borderColor: "var(--border-color)" }}
                  >
                    <div>
                      <span
                        className="text-xs font-mono font-bold uppercase"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        {museumData.timeline[selectedTimelineSeasonIdx].club}
                      </span>
                      <h3 className="text-xl font-black uppercase font-display mt-0.5">
                        {museumData.timeline[selectedTimelineSeasonIdx].title}
                      </h3>
                    </div>
                    <span
                      className="text-xs sm:text-sm font-black font-mono px-3 py-1.5 border tabular-nums self-start sm:self-auto"
                      style={{
                        backgroundColor: "var(--bg-secondary)",
                        borderColor: "var(--border-color)",
                        color: "var(--theme-accent)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      {museumData.timeline[selectedTimelineSeasonIdx].statsSummary}
                    </span>
                  </div>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {museumData.timeline[selectedTimelineSeasonIdx].details}
                  </p>
                </article>
              )}
            </div>
          )}

          {/* Wing 9: Memorabilia Room */}
          {activeWingId === "memorabilia_room" && (
            <>
              {museumData.memorabilia.length === 0 ? (
                <div className="paper-darker p-8 text-center space-y-2">
                  <Sparkles
                    className="w-9 h-9 mx-auto"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <h3 className="text-sm font-black uppercase font-display">
                    No Memorabilia Archived Yet
                  </h3>
                  <p className="text-xs max-w-md mx-auto" style={{ color: "var(--text-muted)" }}>
                    Collect signed shirts, historic match armbands, and milestone artifacts
                    during your career.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {museumData.memorabilia.map((item) => (
                    <article key={item.id} className="paper-bg p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase tabular-nums">
                        <span style={{ color: "var(--theme-accent-secondary)" }}>
                          {item.type.replace(/_/g, " ")}
                        </span>
                        <span style={{ color: "var(--theme-accent)" }}>{item.year}</span>
                      </div>
                      <h3 className="text-base font-black uppercase font-display">{item.title}</h3>
                      <p
                        className="text-xs p-3 border italic"
                        style={{
                          backgroundColor: "var(--bg-secondary)",
                          borderColor: "var(--border-color)",
                          color: "var(--text-secondary)",
                          borderRadius: "var(--btn-radius)",
                        }}
                      >
                        &ldquo;{item.description}&rdquo;
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Wing 10: Match Theater */}
          {activeWingId === "match_theater" && activeTheaterMoment && (
            <div className="space-y-4">
              <div className="paper-bg p-6 space-y-4 text-center">
                <div
                  className="h-48 sm:h-60 flex flex-col items-center justify-center p-6 border relative overflow-hidden"
                  style={{
                    backgroundColor: "var(--bg-secondary)",
                    backgroundImage: `${spotlightOverlay}, var(--paper-texture)`,
                    borderColor: "var(--border-color)",
                    borderRadius: "var(--btn-radius)",
                  }}
                >
                  <div
                    className="w-14 h-14 border flex items-center justify-center mb-3 relative z-10"
                    style={{
                      backgroundColor: "var(--bg-tertiary)",
                      borderColor: "var(--theme-accent)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    <Play className="w-7 h-7" style={{ color: "var(--theme-accent)" }} />
                  </div>
                  <span
                    className="text-xs font-mono font-bold uppercase tracking-widest relative z-10 tabular-nums"
                    style={{ color: "var(--theme-accent)" }}
                  >
                    {activeTheaterMoment.competition} · {activeTheaterMoment.crowdAtmosphere}{" "}
                    Atmosphere
                  </span>
                  <h3
                    className="text-lg sm:text-2xl font-black uppercase font-display mt-1 relative z-10"
                    style={{ color: "var(--text-primary)", textWrap: "balance" }}
                  >
                    {activeTheaterMoment.title}
                  </h3>
                </div>

                <p
                  className="text-sm italic max-w-2xl mx-auto p-4 border"
                  style={{
                    backgroundColor: "var(--bg-secondary)",
                    borderColor: "var(--border-color)",
                    color: "var(--text-secondary)",
                    fontFamily: "var(--font-theme-serif)",
                    borderRadius: "var(--btn-radius)",
                  }}
                >
                  &ldquo;{activeTheaterMoment.commentaryText}&rdquo;
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {museumData.theaterMoments.map((moment) => {
                  const isActive = theaterActiveMomentId === moment.id;
                  return (
                    <button
                      key={moment.id}
                      type="button"
                      onClick={() => setTheaterActiveMomentId(moment.id)}
                      className="p-3.5 border text-left transition-colors"
                      style={{
                        backgroundColor: isActive ? "var(--bg-tertiary)" : "var(--bg-secondary)",
                        borderColor: isActive ? "var(--theme-accent)" : "var(--border-color)",
                        color: "var(--text-primary)",
                        borderRadius: "var(--card-radius)",
                      }}
                    >
                      <span
                        className="text-[10px] uppercase font-mono block tabular-nums"
                        style={{ color: isActive ? "var(--theme-accent)" : "var(--text-muted)" }}
                      >
                        {moment.year}
                      </span>
                      <h4 className="text-xs font-black uppercase truncate mt-0.5">
                        {moment.title}
                      </h4>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Wing 11: Statistics Center */}
          {activeWingId === "statistics_center" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="paper-bg p-4 text-center">
                  <span
                    className="text-[10px] uppercase font-mono font-bold block"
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
                <div className="paper-bg p-4 text-center">
                  <span
                    className="text-[10px] uppercase font-mono font-bold block"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Total Assists
                  </span>
                  <p
                    className="text-2xl font-black font-mono mt-1 tabular-nums"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {museumData.stats.totalAssists.toLocaleString()}
                  </p>
                </div>
                <div className="paper-bg p-4 text-center">
                  <span
                    className="text-[10px] uppercase font-mono font-bold block"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Total Matches
                  </span>
                  <p
                    className="text-2xl font-black font-mono mt-1 tabular-nums"
                    style={{ color: "var(--theme-accent-secondary)" }}
                  >
                    {museumData.stats.totalMatches.toLocaleString()}
                  </p>
                </div>
                <div className="paper-bg p-4 text-center">
                  <span
                    className="text-[10px] uppercase font-mono font-bold block"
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

              {/* Goalscoring Progression Bar Visualizer */}
              <div className="paper-bg p-5 space-y-3">
                <h3
                  className="text-xs font-bold uppercase font-mono flex items-center gap-2"
                  style={{ color: "var(--theme-accent)" }}
                >
                  <BarChart3 className="w-4 h-4" /> Career Goalscoring Trajectory
                </h3>
                {(player.careerSeasons || []).length === 0 ? (
                  <p className="text-xs py-6 text-center" style={{ color: "var(--text-muted)" }}>
                    Season-by-season telemetry unlocks once competitive seasons are played.
                  </p>
                ) : (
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
                          className="flex-1 h-full flex flex-col items-center justify-end gap-1 group relative"
                        >
                          <div
                            className="text-[9px] font-mono font-bold tabular-nums"
                            style={{ color: "var(--theme-accent)" }}
                          >
                            {s.goals}G
                          </div>
                          <div
                            className="w-full transition-all"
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
                )}
              </div>
            </div>
          )}

          {/* Wing 12: Family Legacy */}
          {activeWingId === "family_legacy" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {museumData.familyMembers.map((member) => (
                <article key={member.id} className="paper-bg p-5 space-y-3">
                  <div className="flex justify-between items-center text-xs font-mono font-bold tabular-nums">
                    <span
                      className="uppercase tracking-wider"
                      style={{ color: "var(--theme-accent-secondary)" }}
                    >
                      {member.relation}
                    </span>
                    <span style={{ color: "var(--theme-accent)" }}>
                      Peak OVR {member.highestOvr}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-black uppercase font-display">{member.name}</h4>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {member.position}
                    </p>
                  </div>

                  <div
                    className="grid grid-cols-3 gap-2 text-center p-3 border text-xs font-mono tabular-nums"
                    style={{
                      backgroundColor: "var(--bg-secondary)",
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
                      <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                        {member.trophies}
                      </span>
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
                </article>
              ))}
            </div>
          )}

          {/* Wing 13: Photo Gallery */}
          {activeWingId === "photo_gallery" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {museumData.photos.map((photo) => (
                <article key={photo.id} className="paper-bg p-5 space-y-3">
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
                </article>
              ))}
            </div>
          )}
          {/* Prev / Next Architectural Wing Navigation Footer */}
          <nav
            aria-label="Wing tour navigation"
            className="pt-6 border-t flex items-center justify-between gap-3"
            style={{ borderColor: "var(--border-color)" }}
          >
            {prevWing ? (
              <button
                type="button"
                onClick={() => navigateWing(prevWing.id)}
                className="min-h-[44px] px-4 py-2.5 border flex items-center gap-2 text-left transition-colors cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-color)",
                  color: "var(--text-primary)",
                  borderRadius: "var(--btn-radius)",
                }}
              >
                <ChevronLeft className="w-4 h-4 shrink-0" style={{ color: "var(--theme-accent)" }} />
                <div>
                  <span
                    className="text-[9px] font-mono uppercase block"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Previous Wing
                  </span>
                  <span className="text-xs font-black uppercase">{prevWing.name}</span>
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextWing && (
              <button
                type="button"
                onClick={() => navigateWing(nextWing.id)}
                className="min-h-[44px] px-4 py-2.5 border flex items-center gap-2 text-right transition-colors cursor-pointer ml-auto"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-color)",
                  color: "var(--text-primary)",
                  borderRadius: "var(--btn-radius)",
                }}
              >
                <div>
                  <span
                    className="text-[9px] font-mono uppercase block"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Next Wing
                  </span>
                  <span className="text-xs font-black uppercase">{nextWing.name}</span>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: "var(--theme-accent)" }} />
              </button>
            )}
          </nav>
        </main>
      </div>

      {/* Architecture Customization Modal */}
      {showCustomization && (
        <MuseumCustomizationModal
          customization={museumData.customization}
          onSave={saveCustomization}
          onReset={resetCustomization}
          onClose={() => setShowCustomization(false)}
        />
      )}

      {/* Achievements Modal */}
      {showAchievements && (
        <MuseumAchievementsModal
          achievements={museumData.achievements}
          onClose={() => setShowAchievements(false)}
        />
      )}
    </div>
  );
}
