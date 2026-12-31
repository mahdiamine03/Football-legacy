import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Palette,
  X,
  Check,
  Type,
  MousePointer2,
  Search,
  Star,
  RotateCcw,
  Sun,
  Moon,
} from "lucide-react";
import { ThemePaletteIcon } from "./TacticalIcons";
import { APP_THEMES, getThemeById, isLightTheme, ThemeDefinition } from "../data/themes";
import { getGameStorage } from "../utils/storage";
import { playSound } from "../utils/audio";
import {
  CursorStyleMode,
  getSavedCursorStyle,
  setSavedCursorStyle,
} from "./CustomCursor";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const FAVORITE_THEMES_KEY = "favorite_themes";

const loadFavoriteThemes = (): string[] => {
  try {
    const raw = getGameStorage().getItem(FAVORITE_THEMES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return ["paper", "floodlight-navy", "carbon-oled"];
};

const renderSwatchPattern = (
  motif: ThemeDefinition["headerMotif"],
  accent: string,
  border: string,
) => {
  switch (motif) {
    case "tactical-grid":
      return (
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: `linear-gradient(to right, ${accent}33 1px, transparent 1px), linear-gradient(to bottom, ${accent}33 1px, transparent 1px)`,
            backgroundSize: "14px 14px",
          }}
        />
      );
    case "broadsheet-press":
      return (
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage: `radial-gradient(${border} 1px, transparent 1px)`,
            backgroundSize: "6px 6px",
          }}
        />
      );
    case "turf-chalk":
    case "pitch-daylight":
      return (
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 12px, ${accent}22 12px, ${accent}22 24px)`,
          }}
        />
      );
    case "carbon-oled":
    case "midnight-forest":
    case "alabaster-studio":
    case "chalk-minimal":
    case "nordic-mist":
      return null;
    case "stadium-sky":
    case "sunlit-matchday":
      return (
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage: `linear-gradient(135deg, ${accent}1c 0%, transparent 55%)`,
          }}
        />
      );
    case "academy-sage":
      return (
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 14px, ${accent}1f 14px, ${accent}1f 28px)`,
          }}
        />
      );
    case "pavilion-claret":
      return (
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `repeating-linear-gradient(-45deg, transparent, transparent 10px, ${accent}1c 10px, ${accent}1c 12px)`,
          }}
        />
      );
    case "sepia-ledger":
    case "dossier-ledger":
    case "linen-daylight":
      return (
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 11px, ${border}55 11px, ${border}55 12px)`,
          }}
        />
      );
    case "clubroom-ribbon":
      return (
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage: `repeating-linear-gradient(-45deg, transparent, transparent 8px, ${accent}22 8px, ${accent}22 10px)`,
          }}
        />
      );
    case "pixel-cartridge":
      return (
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: `linear-gradient(0deg, ${accent}22 1px, transparent 1px), linear-gradient(90deg, ${accent}22 1px, transparent 1px)`,
            backgroundSize: "6px 6px",
          }}
        />
      );
    case "gala-double-gold":
    case "brass-manuscript":
      return (
        <div
          className="absolute inset-1.5 pointer-events-none border"
          style={{ borderColor: `${accent}44` }}
        />
      );
    default:
      return (
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `radial-gradient(${accent} 0.75px, transparent 0.75px)`,
            backgroundSize: "10px 10px",
          }}
        />
      );
  }
};

export const ThemeSwitcherModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [currentTheme, setCurrentTheme] = useState(
    () => getGameStorage().getItem("app_theme") || "paper",
  );
  const [hoveredThemeId, setHoveredThemeId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => loadFavoriteThemes());
  const [cursorStyle, setCursorStyle] = useState<CursorStyleMode>(() =>
    getSavedCursorStyle(),
  );
  const [activeCategory, setActiveCategory] = useState<
    | "all"
    | "favorites"
    | "light"
    | "dark-all"
    | "club"
    | "oled"
    | "vintage"
    | "modern"
    | "retro"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setCurrentTheme(getGameStorage().getItem("app_theme") || "paper");
    setHoveredThemeId(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSelectTheme = (themeId: string) => {
    setCurrentTheme(themeId);
    getGameStorage().setItem("app_theme", themeId);
    document.documentElement.setAttribute("data-theme", themeId);
    playSound("click");
  };

  const toggleFavorite = (themeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(themeId)
        ? prev.filter((id) => id !== themeId)
        : [...prev, themeId];
      getGameStorage().setItem(FAVORITE_THEMES_KEY, JSON.stringify(next));
      return next;
    });
    playSound("click");
  };

  const handleQuickToneToggle = () => {
    const currentlyLight = isLightTheme(currentTheme);
    const favOpposite = favorites.find((id) => isLightTheme(id) !== currentlyLight);
    const target = favOpposite || (currentlyLight ? "floodlight-navy" : "paper");
    handleSelectTheme(target);
  };

  const handleSelectCursor = (mode: CursorStyleMode) => {
    setCursorStyle(mode);
    setSavedCursorStyle(mode);
    playSound("click");
  };

  const activeDef = getThemeById(currentTheme);
  const previewDef = useMemo(
    () => getThemeById(hoveredThemeId || currentTheme),
    [hoveredThemeId, currentTheme],
  );
  const lightCount = APP_THEMES.filter((t) => isLightTheme(t.id)).length;
  const darkCount = APP_THEMES.length - lightCount;

  const filteredThemes = useMemo(() => {
    return APP_THEMES.filter((t) => {
      const matchesCategory =
        activeCategory === "all"
          ? true
          : activeCategory === "favorites"
            ? favorites.includes(t.id)
            : activeCategory === "light"
              ? isLightTheme(t.id)
              : activeCategory === "dark-all"
                ? !isLightTheme(t.id)
                : activeCategory === "modern"
                  ? t.category === "modern" || t.category === "dark"
                  : t.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === "" ||
        t.name.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.fontPairing.toLowerCase().includes(q) ||
        t.surfaceTextureName.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, favorites, searchQuery]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="theme-workshop-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Themes and Pointer Design"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-2.5 sm:p-5 bg-black/74 overflow-hidden"
        >
          <motion.div
            key="theme-workshop-dialog"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.15, ease: [0.2, 0.9, 0.2, 1] }}
            className="w-full max-w-5xl max-h-[90dvh] flex flex-col paper-bg border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between gap-4 bg-[var(--bg-secondary)] shrink-0">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="fl-icon-chip fl-icon-chip-lg w-10 h-10 text-[var(--text-primary)] shrink-0">
                  <ThemePaletteIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                    Visual Studio · {APP_THEMES.length} Curated Editions
                  </div>
                  <h2 className="font-display font-black text-xl sm:text-2xl uppercase tracking-tight text-[var(--text-primary)] leading-tight truncate">
                    Themes &amp; Pointer Design
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleQuickToneToggle}
                  className="hidden sm:inline-flex fl-btn fl-btn-compact"
                  title="Quick toggle between Light and Dark theme"
                >
                  {isLightTheme(currentTheme) ? (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                      <span>Switch Dark</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      <span>Switch Light</span>
                    </>
                  )}
                </button>
                {currentTheme !== "paper" && (
                  <button
                    type="button"
                    onClick={() => handleSelectTheme("paper")}
                    className="hidden sm:inline-flex fl-btn fl-btn-compact text-[var(--text-muted)]"
                    title="Reset to Vintage Paper default"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Default</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="fl-btn-icon w-9 h-9"
                  aria-label="Close theme studio"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Live Edition Inspector & Cursor Strip */}
            <div className="px-5 sm:px-6 py-3 bg-[var(--bg-primary)] border-b border-[var(--border-color)] flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="flex items-center -space-x-1 shrink-0">
                  <span
                    className="w-4 h-4 rounded-full border border-black/15"
                    style={{ backgroundColor: previewDef.bgPreview }}
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-black/15"
                    style={{ backgroundColor: previewDef.cardPreview }}
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-black/15"
                    style={{ backgroundColor: previewDef.accentPreview }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] shrink-0">
                      {hoveredThemeId && hoveredThemeId !== currentTheme ? "Inspecting:" : "Active:"}
                    </span>
                    <span className="font-bold text-[var(--text-primary)] truncate">
                      {previewDef.name}
                    </span>
                    <span className="text-[var(--text-faint)] hidden sm:inline">·</span>
                    <span className="text-[var(--text-muted)] truncate hidden sm:inline">
                      {previewDef.fontPairing} · {previewDef.surfaceTextureName}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] truncate hidden md:block">
                    {previewDef.description}
                  </p>
                </div>
              </div>

              {/* Mouse Cursor Style Control */}
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] mr-0.5">
                  <MousePointer2 className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                  Cursor
                </span>
                <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                  {(
                    [
                      { id: "fm", label: "FM Hand" },
                      { id: "tactical", label: "Tactical Pointer" },
                      { id: "system", label: "System" },
                    ] as const
                  ).map((opt) => {
                    const active = cursorStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectCursor(opt.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Category Filter & Search */}
            <div className="px-5 sm:px-6 py-3 border-b border-[var(--border-color)] flex flex-col sm:flex-row gap-2.5 sm:gap-4 items-stretch sm:items-center justify-between bg-[var(--bg-secondary)]/60 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 tab-scrollbar">
                {[
                  { id: "all", label: `All (${APP_THEMES.length})` },
                  { id: "favorites", label: `Pinned (${favorites.length})` },
                  { id: "light", label: `Light (${lightCount})` },
                  { id: "dark-all", label: `Dark (${darkCount})` },
                  { id: "club", label: "Club" },
                  { id: "vintage", label: "Editorial" },
                  { id: "modern", label: "Modern" },
                  { id: "oled", label: "OLED" },
                  { id: "retro", label: "Retro" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveCategory(tab.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border cursor-pointer shrink-0 ${
                      activeCategory === tab.id
                        ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                        : "bg-[var(--bg-primary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border-[var(--border-color)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative shrink-0">
                <Search className="w-3.5 h-3.5 text-[var(--text-faint)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search themes, fonts, textures..."
                  className="w-full sm:w-56 pl-8 pr-7 py-1.5 rounded-lg text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--theme-accent)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Theme Grid */}
            <div
              className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 custom-scrollbar overscroll-contain touch-pan-y"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {filteredThemes.length === 0 ? (
                <div className="py-12 text-center text-sm text-[var(--text-muted)]">
                  {activeCategory === "favorites"
                    ? "No themes pinned yet. Click the star on any theme card to pin it here."
                    : `No themes match "${searchQuery}".`}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredThemes.map((item) => {
                    const isSelected = currentTheme === item.id;
                    const isFav = favorites.includes(item.id);
                    const isPixelBox = item.id === "pixel";
                    const isGazette = item.id === "gazette";

                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSelectTheme(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleSelectTheme(item.id);
                          }
                        }}
                        onMouseEnter={() => setHoveredThemeId(item.id)}
                        onMouseLeave={() => setHoveredThemeId(null)}
                        className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between relative overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)] ${
                          isSelected
                            ? "bg-[var(--bg-secondary)] border-[var(--theme-accent)] ring-2 ring-[var(--theme-accent)]/70 shadow-md"
                            : "bg-[var(--bg-primary)] border-[var(--border-color)] hover:border-[var(--text-muted)] hover:shadow-sm"
                        }`}
                      >
                        {/* Live Mini-App Specimen */}
                        <div
                          className="w-full h-24 flex flex-col justify-between p-2.5 relative overflow-hidden mb-3"
                          style={{
                            backgroundColor: item.bgPreview,
                            borderColor: item.borderPreview,
                            borderRadius: isPixelBox || isGazette ? "0px" : "8px",
                            borderWidth: isPixelBox ? "2px" : "1px",
                            borderStyle: "solid",
                            boxShadow: isPixelBox
                              ? `3px 3px 0px ${item.borderPreview}`
                              : isGazette
                                ? "2px 2px 0px rgba(0,0,0,0.18)"
                                : "inset 0 1px 0 rgba(255,255,255,0.08)",
                          }}
                        >
                          {renderSwatchPattern(
                            item.headerMotif,
                            item.accentPreview,
                            item.borderPreview,
                          )}

                          {/* Mini header row */}
                          <div className="relative z-10 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: item.accentPreview }}
                              />
                              <span
                                className="text-[10px] font-bold tracking-tight truncate"
                                style={{ color: item.textColorPreview }}
                              >
                                Matchday Hub
                              </span>
                            </div>
                            <span
                              className="px-2 py-0.5 text-[8px] font-mono font-bold uppercase tracking-wider shrink-0"
                              style={{
                                backgroundColor: item.accentPreview,
                                color: item.bgPreview,
                                borderRadius: isPixelBox || isGazette ? "0px" : "4px",
                              }}
                            >
                              Play
                            </span>
                          </div>

                          {/* Mini elevated surface card inside specimen */}
                          <div
                            className="relative z-10 px-2 py-1.5 border flex items-center justify-between gap-2"
                            style={{
                              backgroundColor: item.cardPreview,
                              borderColor: item.borderPreview,
                              borderRadius: isPixelBox || isGazette ? "0px" : "5px",
                            }}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="text-[11px] font-mono font-black tabular-nums"
                                style={{ color: item.accentPreview }}
                              >
                                94
                              </span>
                              <div className="min-w-0">
                                <div
                                  className="h-1.5 w-14 rounded-full opacity-80 mb-1"
                                  style={{ backgroundColor: item.textColorPreview }}
                                />
                                <div
                                  className="h-1 w-9 rounded-full opacity-35"
                                  style={{ backgroundColor: item.textColorPreview }}
                                />
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: item.bgPreview }}
                              />
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: item.accentPreview }}
                              />
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: item.accentSecondaryPreview }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Title, Pin & Selection Indicator */}
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-display font-bold text-sm uppercase tracking-wide text-[var(--text-primary)] truncate">
                                {item.name}
                              </span>
                              {item.tag && (
                                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] shrink-0">
                                  · {item.tag}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[var(--text-muted)] block truncate">
                              {item.subtitle}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => toggleFavorite(item.id, e)}
                              aria-label={isFav ? `Unpin ${item.name}` : `Pin ${item.name}`}
                              className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                                isFav
                                  ? "text-amber-500"
                                  : "text-[var(--text-faint)] hover:text-amber-500"
                              }`}
                            >
                              <Star className={`w-3.5 h-3.5 ${isFav ? "fill-amber-500" : ""}`} />
                            </button>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? "text-[var(--bg-primary)]"
                                  : "border border-[var(--border-color)]"
                              }`}
                              style={
                                isSelected
                                  ? { backgroundColor: item.accentPreview, color: item.bgPreview }
                                  : undefined
                              }
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                          </div>
                        </div>

                        {/* Clean hairline typography & corner readout */}
                        <div className="pt-2 mt-1 border-t border-[var(--border-color)]/60 flex items-center justify-between gap-2 text-[10px] font-mono text-[var(--text-muted)]">
                          <span className="inline-flex items-center gap-1 truncate">
                            <Type className="w-3 h-3 text-[var(--theme-accent)] shrink-0" />
                            <span className="truncate">{item.fontPairing}</span>
                          </span>
                          <span className="shrink-0 text-[var(--text-faint)]">
                            {isLightTheme(item.id) ? "Light" : "Dark"} · {item.cardRadius}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-color)] flex items-center justify-between gap-3 bg-[var(--bg-secondary)] shrink-0">
              <span className="text-xs text-[var(--text-muted)] truncate">
                Active: <strong className="text-[var(--text-primary)]">{activeDef.name}</strong> · Changes apply instantly across all modes.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="fl-btn-primary !px-5 uppercase tracking-wider"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
