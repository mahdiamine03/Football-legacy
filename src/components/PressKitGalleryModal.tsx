import React, { useEffect, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AnimatePresence, motion } from "motion/react";
import { Download, Maximize2, X, Check, Loader2, Eye, Layers, FileText, Copy } from "lucide-react";
import { PlayerAvatar, type AvatarOptions } from "./PlayerAvatar";

interface PressKitGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AssetCategory = "all" | "steam_library" | "store_capsules" | "screenshots" | "live_preview" | "store_notes";

interface CalloutStat {
  value: string;
  label: string;
}

interface AssetSpec {
  id: string;
  category: "steam_library" | "store_capsules" | "screenshots";
  title: string;
  platformSpec: string;
  dimensionsLabel: string;
  exportWidth: number;
  exportHeight: number;
  filename: string;
  usage: string;
  kind:
    | "library_capsule"
    | "library_hero"
    | "library_logo"
    | "wide_capsule"
    | "main_capsule"
    | "vertical_capsule"
    | "small_capsule"
    | "itch_cover"
    | "collector_poster"
    | "crest_icon"
    | "modes_mosaic"
    | "era_collage"
    | "dual_feature_collage"
    | "screenshot_wide"
    | "screenshot_split";
  src: string;
  backdropSrc?: string;
  secondarySrc?: string;
  transparent?: boolean;
  kicker?: string;
  headline?: string;
  subline?: string;
  slideIndex?: string;
  totalSlides?: string;
  accent?: string;
  tilt?: "left" | "right" | "none";
  stats?: CalloutStat[];
}

// Brand tokens matching FootballLegacyLogo.tsx & index.css Vintage Paper / Midnight Scholar themes
const BRAND = {
  ink: "#171410",
  inkDeep: "#120f0c",
  inkSurface: "#1f1a14",
  cream: "#f6f0e3",
  creamMuted: "#d8ceb9",
  creamDim: "#a99c87",
  amber: "#d97706",
  amberBright: "#ea9423",
  amberDeep: "#b45309",
  emerald: "#164e3f",
  emeraldBright: "#10b981",
  rule: "rgba(216, 206, 185, 0.24)",
  ruleStrong: "rgba(216, 206, 185, 0.38)",
};

const TOTAL_SLIDES = "05";

const PRESS_KIT_ASSETS: AssetSpec[] = [
  // ──────────────────────────
  // 1. STEAM LIBRARY ASSETS
  // ──────────────────────────
  {
    id: "steam-library-capsule",
    category: "steam_library",
    title: "Library Capsule",
    platformSpec: "Steam Grid Portrait · 2:3",
    dimensionsLabel: "600 × 900",
    exportWidth: 600,
    exportHeight: 900,
    filename: "football-legacy-library-capsule-600x900.png",
    usage: "Primary vertical box art for Steam Library, Playnite & LaunchBox",
    kind: "library_capsule",
    src: "/assets/presskit/editorial_cover_vertical.jpg",
  },
  {
    id: "steam-library-hero",
    category: "steam_library",
    title: "Library Hero Background",
    platformSpec: "Steam Hero · 31:10 Textless",
    dimensionsLabel: "1920 × 620",
    exportWidth: 1920,
    exportHeight: 620,
    filename: "football-legacy-library-hero-1920x620.png",
    usage: "Top panorama banner behind the transparent Library Logo",
    kind: "library_hero",
    src: "/assets/presskit/editorial_hero_wide.jpg",
  },
  {
    id: "steam-library-logo",
    category: "steam_library",
    title: "Library Logo (Transparent)",
    platformSpec: "Steam Logo · Alpha PNG",
    dimensionsLabel: "1280 × 720",
    exportWidth: 1280,
    exportHeight: 720,
    filename: "football-legacy-library-logo-1280x720.png",
    usage: "Auto-fitted Football Legacy crest + crisp Oswald wordmark on transparent alpha",
    kind: "library_logo",
    src: "",
    transparent: true,
  },
  {
    id: "steam-header-capsule",
    category: "steam_library",
    title: "Header Capsule / Wide Grid",
    platformSpec: "Steam Header · 460:215",
    dimensionsLabel: "920 × 430",
    exportWidth: 920,
    exportHeight: 430,
    filename: "football-legacy-header-capsule-920x430.png",
    usage: "Steam store header, recent games grid & horizontal shelf card",
    kind: "wide_capsule",
    src: "/assets/presskit/editorial_hero_wide.jpg",
  },

  // ──────────────────────────
  // 2. STORE & WEB CAPSULES
  // ──────────────────────────
  {
    id: "steam-main-capsule",
    category: "store_capsules",
    title: "Store Main Capsule",
    platformSpec: "Steamworks Main Capsule",
    dimensionsLabel: "1232 × 706",
    exportWidth: 1232,
    exportHeight: 706,
    filename: "football-legacy-main-capsule-1232x706.png",
    usage: "Featured store carousel & desktop web library hero",
    kind: "main_capsule",
    src: "/assets/presskit/editorial_hero_wide.jpg",
  },
  {
    id: "steam-vertical-capsule",
    category: "store_capsules",
    title: "Store Vertical Capsule",
    platformSpec: "Steamworks Vertical",
    dimensionsLabel: "748 × 896",
    exportWidth: 748,
    exportHeight: 896,
    filename: "football-legacy-vertical-capsule-748x896.png",
    usage: "Store shelves, discovery queues & seasonal showcase slots",
    kind: "vertical_capsule",
    src: "/assets/presskit/editorial_cover_vertical.jpg",
  },
  {
    id: "steam-small-capsule",
    category: "store_capsules",
    title: "Store Small Capsule",
    platformSpec: "Steamworks Search / List",
    dimensionsLabel: "462 × 174",
    exportWidth: 462,
    exportHeight: 174,
    filename: "football-legacy-small-capsule-462x174.png",
    usage: "High-contrast condensed masthead tuned for compact search rows",
    kind: "small_capsule",
    src: "/assets/presskit/editorial_hero_wide.jpg",
  },
  {
    id: "itch-cover",
    category: "store_capsules",
    title: "itch.io Cover Image",
    platformSpec: "itch.io Recommended · 63:50",
    dimensionsLabel: "630 × 500",
    exportWidth: 630,
    exportHeight: 500,
    filename: "football-legacy-itch-cover-630x500.png",
    usage: "Primary game thumbnail on itch.io directory & browse pages",
    kind: "itch_cover",
    src: "/assets/presskit/editorial_hero_wide.jpg",
  },
  {
    id: "crest-icon",
    category: "store_capsules",
    title: "Official Crest Icon & Avatar",
    platformSpec: "Vector Stamp · 1:1",
    dimensionsLabel: "1024 × 1024",
    exportWidth: 1024,
    exportHeight: 1024,
    filename: "football-legacy-icon-1024x1024.png",
    usage: "Exact in-game heraldic crest on espresso archival stamp (Discord, favicon, launcher)",
    kind: "crest_icon",
    src: "",
  },
  {
    id: "collector-poster",
    category: "store_capsules",
    title: "Matchday Programme Poster",
    platformSpec: "Editorial Print · 3:4",
    dimensionsLabel: "896 × 1200",
    exportWidth: 896,
    exportHeight: 1200,
    filename: "football-legacy-programme-poster-896x1200.png",
    usage: "Full cream-bordered collectible programme cover with masthead",
    kind: "collector_poster",
    src: "/assets/presskit/editorial_cover_vertical_full.jpg",
  },

  // ──────────────────────────
  // 3. STEAM LIBRARY CAROUSEL — EXACTLY 5 IMAGES (1920 × 1080)
  //    1 Modes Slide + 4 Feature Slides (incl. Clean Upgraded Lifestyle)
  // ──────────────────────────
  {
    id: "shot-modes-mosaic",
    category: "screenshots",
    slideIndex: "01",
    totalSlides: TOTAL_SLIDES,
    title: "All 7 Game Modes Collage",
    platformSpec: "Steam Slide #1 · Modes",
    dimensionsLabel: "1920 × 1080",
    exportWidth: 1920,
    exportHeight: 1080,
    filename: "football-legacy-01-all-modes.png",
    usage: "Combined poster presenting all 7 playable modes using official in-game artwork",
    kind: "modes_mosaic",
    src: "/assets/presskit/modes/career.jpg",
    backdropSrc: "/assets/presskit/editorial_dossier_backdrop.jpg",
    kicker: "SEVEN COMPLETE WAYS TO PLAY",
    headline: "EVERY ROLE. EVERY ERA.",
    subline: "Switch seamlessly between player careers, agency empires, global scouting, time travel, drafts, sandboxes & trivia.",
    accent: "#ea9423",
  },
  {
    id: "shot-era-collage",
    category: "screenshots",
    slideIndex: "02",
    totalSlides: TOTAL_SLIDES,
    title: "Time Traveler & Historical Paradoxes",
    platformSpec: "Steam Slide #2 · Feature",
    dimensionsLabel: "1920 × 1080",
    exportWidth: 1920,
    exportHeight: 1080,
    filename: "football-legacy-02-time-travel-paradox.png",
    usage: "Dual collage pairing verified Historical Paradox Cards (Beckenbauer, Maradona, Zico) with the dark Temporal Nexus (Pelé at Real Madrid, Di Stéfano at Barcelona)",
    kind: "era_collage",
    src: "/assets/presskit/shot_paradox.png",
    secondarySrc: "/assets/presskit/shot_temporal_dark.png",
    kicker: "TIME TRAVELER & PARADOXES",
    headline: "REWRITE FOOTBALL HISTORY",
    subline: "Drop 723 legends & modern stars into any club from 1950 to 2026, or launch 93 curated what-if scenarios.",
    accent: "#ea9423",
    stats: [
      { value: "1950–2026", label: "Era Rules & Formats" },
      { value: "723", label: "Legends & Stars" },
      { value: "93", label: "Paradox Timelines" },
    ],
  },
  {
    id: "shot-portrait",
    category: "screenshots",
    slideIndex: "03",
    totalSlides: TOTAL_SLIDES,
    title: "Career Identity & 5-Stage Season Roadmap",
    platformSpec: "Steam Slide #3 · Feature",
    dimensionsLabel: "1920 × 1080",
    exportWidth: 1920,
    exportHeight: 1080,
    filename: "football-legacy-03-career-identity.png",
    usage: "Showcases 5 diverse in-game Matchday Portrait avatars (skin tones, hair, facial hair, kits, aging) paired with the 5-stage Season Tactical Roadmap",
    kind: "screenshot_wide",
    src: "/assets/presskit/shot_tactical_roadmap.png",
    kicker: "CAREER JOURNEY MODE",
    headline: "FORGE YOUR IDENTITY",
    subline: "Craft your own matchday portrait from endless looks & aging stages, grow 35 attributes & guide every season across 5 tactical stages.",
    accent: "#10b981",
    tilt: "none",
    stats: [
      { value: "35", label: "Tracked Attributes" },
      { value: "5 STAGES", label: "Season Roadmap" },
      { value: "115", label: "Achievements" },
    ],
  },
  {
    id: "shot-scouting-simlab",
    category: "screenshots",
    slideIndex: "04",
    totalSlides: TOTAL_SLIDES,
    title: "Live Tactical Scouting & Simulation Lab",
    platformSpec: "Steam Slide #4 · Feature",
    dimensionsLabel: "1920 × 1080",
    exportWidth: 1920,
    exportHeight: 1080,
    filename: "football-legacy-04-scouting-simlab.png",
    usage: "Pairs the dark live Scout Observation Lens pitch (PSV vs Ajax) with the 50× Monte Carlo Simulation Lab",
    kind: "dual_feature_collage",
    src: "/assets/presskit/shot_scout_pitch.png",
    secondarySrc: "/assets/presskit/shot_simlab.png",
    kicker: "SCOUTING & SIMULATION ENGINE",
    headline: "SCOUT. SIMULATE. DOMINATE.",
    subline: "Track live match prospects on the tactical pitch and stress-test realistic career arcs in a 50× Monte Carlo engine.",
    accent: "#10b981",
    stats: [
      { value: "720+", label: "Tracked Prospects" },
      { value: "50×", label: "Monte Carlo Batch" },
      { value: "ZERO-SUM", label: "League Tables" },
    ],
  },
  {
    id: "shot-lifestyle-social",
    category: "screenshots",
    slideIndex: "05",
    totalSlides: TOTAL_SLIDES,
    title: "Off-Pitch Life, Media & Social Feed",
    platformSpec: "Steam Slide #5 · Feature",
    dimensionsLabel: "1920 × 1080",
    exportWidth: 1920,
    exportHeight: 1080,
    filename: "football-legacy-05-offpitch-lifestyle.png",
    usage: "Live Social Chatter & Breaking Transfer Headlines (Fabrizio Romano) plus lifestyle world: retreats, luxury assets, dating & 26 themes",
    kind: "screenshot_split",
    src: "/assets/presskit/shot_social_media.png",
    kicker: "MEDIA, SOCIAL & LIFESTYLE",
    headline: "LIFE BEYOND THE PITCH",
    subline: "React to breaking transfer buzz & fan chatter, take 8 global recovery retreats with Injury Shield perks, buy era-authentic luxury assets, build relationships & switch across 26 themes.",
    accent: "#ea9423",
    tilt: "none",
    stats: [
      { value: "8 RETREATS", label: "Summer Recovery Trips" },
      { value: "LIFESTYLE", label: "Assets, Dating & Media" },
      { value: "26", label: "Selectable Themes" },
    ],
  },
];

// ──────────────────────────
// FONT & IMAGE LOADERS
// ──────────────────────────
const imageCache = new Map<string, Promise<HTMLImageElement>>();
let fontsWarmPromise: Promise<void> | null = null;

function ensureBrandFonts(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) {
    return Promise.resolve();
  }
  if (!fontsWarmPromise) {
    fontsWarmPromise = Promise.allSettled([
      document.fonts.load('700 64px "Oswald"'),
      document.fonts.load('600 64px "Oswald"'),
      document.fonts.load('700 24px "Plus Jakarta Sans"'),
      document.fonts.load('500 24px "Plus Jakarta Sans"'),
      document.fonts.load('700 24px "JetBrains Mono"'),
      document.fonts.load('500 24px "JetBrains Mono"'),
    ]).then(() => document.fonts.ready.then(() => undefined));
  }
  return fontsWarmPromise;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing) return existing;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("data:")) {
      img.crossOrigin = "anonymous";
      img.referrerPolicy = "no-referrer";
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
  imageCache.set(src, p);
  return p;
}

interface ShowcaseAvatarProfile {
  name: string;
  club: string;
  nation: string;
  rating: number;
  position: string;
  age: number;
  badge: string;
  badgeColor: string;
  opts: Partial<AvatarOptions>;
}

const SHOWCASE_AVATARS: ShowcaseAvatarProfile[] = [
  {
    name: "MATEO SILVA",
    club: "FC Barcelona",
    nation: "Brazil",
    rating: 92,
    position: "ST",
    age: 24,
    badge: "MATCHDAY PORTRAIT",
    badgeColor: "#10b981",
    opts: {
      skin: "tanned",
      faceShape: "oval",
      hairStyle: "curly-fade",
      hairColor: "dark-espresso",
      eyeColor: "hazel",
      eyebrows: "thick",
      facialHair: "designer-stubble",
      mouth: "smirk",
      studioBackdrop: "stadium-night",
      collarStyle: "v-neck",
      bodyShape: "athletic",
    },
  },
  {
    name: "NOAH KOWALSKI",
    club: "Bayern Munich",
    nation: "Poland",
    rating: 89,
    position: "CM",
    age: 28,
    badge: "PRIME CAPTAIN",
    badgeColor: "#ea9423",
    opts: {
      skin: "pale",
      faceShape: "chiseled",
      hairStyle: "swept-quiff",
      hairColor: "dirty-blonde",
      eyeColor: "ice-blue",
      eyebrows: "straight",
      facialHair: "short-boxed",
      mouth: "focused",
      studioBackdrop: "club-tint",
      collarStyle: "polo",
      bodyShape: "broad",
      kitExtras: "captain-band",
    },
  },
  {
    name: "AMADOU DIALLO",
    club: "AC Milan",
    nation: "Senegal",
    rating: 94,
    position: "RW",
    age: 21,
    badge: "WONDERKID PRO",
    badgeColor: "#10b981",
    opts: {
      skin: "dark-brown",
      faceShape: "diamond",
      hairStyle: "dreadlocks",
      hairColor: "black",
      eyeColor: "brown",
      eyebrows: "angled",
      facialHair: "goatee",
      mouth: "grin",
      studioBackdrop: "golden-hour",
      collarStyle: "modern-tech",
      bodyShape: "lean",
    },
  },
  {
    name: "KENJI TAKAHASHI",
    club: "Ajax",
    nation: "Japan",
    rating: 88,
    position: "CAM",
    age: 23,
    badge: "ERA CLASSIC",
    badgeColor: "#38bdf8",
    opts: {
      skin: "olive",
      faceShape: "oval",
      hairStyle: "curtains-90s",
      hairColor: "black",
      eyeColor: "dark-obsidian",
      eyebrows: "normal",
      facialHair: "none",
      mouth: "smile",
      studioBackdrop: "pitch-daylight",
      collarStyle: "retro-lace",
      bodyShape: "athletic",
    },
  },
  {
    name: "CARLO MORETTI",
    club: "Real Madrid",
    nation: "Italy",
    rating: 95,
    position: "CB",
    age: 35,
    badge: "VETERAN ICON",
    badgeColor: "#cfb382",
    opts: {
      skin: "fair",
      faceShape: "square",
      hairStyle: "slicked-back",
      hairColor: "ash-brown",
      grayIntensity: 62,
      wrinkleLevel: 52,
      eyeColor: "green",
      eyebrows: "bushy",
      facialHair: "full-beard",
      mouth: "stoic",
      studioBackdrop: "tunnel",
      collarStyle: "athletic-notch",
      bodyShape: "muscular",
    },
  },
];

const avatarImageCache = new Map<string, Promise<HTMLImageElement>>();

function renderShowcaseAvatarImage(profile: ShowcaseAvatarProfile): Promise<HTMLImageElement> {
  const key = `${profile.name}|${profile.club}|${profile.age}|${profile.opts.hairStyle}`;
  const cached = avatarImageCache.get(key);
  if (cached) return cached;

  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    try {
      let markup = renderToStaticMarkup(
        <PlayerAvatar
          avatarOpts={profile.opts}
          clubName={profile.club}
          nationName={profile.nation}
          age={profile.age}
          size={512}
          frameShape="portrait"
        />
      );
      if (!markup.includes('xmlns="http://www.w3.org/2000/svg"')) {
        markup = markup.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
      }
      const dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = dataUri;
    } catch (err) {
      reject(err);
    }
  });
  avatarImageCache.set(key, p);
  return p;
}

function drawMatchdayPortraitCard(
  ctx: CanvasRenderingContext2D,
  avatarImg: HTMLImageElement,
  profile: ShowcaseAvatarProfile,
  x: number,
  y: number,
  w: number,
  h: number,
  scale: number
) {
  ctx.save();

  // Soft studio drop shadow
  ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
  ctx.shadowBlur = 34 * scale;
  ctx.shadowOffsetY = 16 * scale;

  // Card dark metallic body matching PlayerCardBase
  const cardGrad = ctx.createLinearGradient(x, y, x, y + h);
  cardGrad.addColorStop(0, "#1d2533");
  cardGrad.addColorStop(0.55, "#131922");
  cardGrad.addColorStop(1, "#0b0f16");
  ctx.fillStyle = cardGrad;
  drawRoundedRect(ctx, x, y, w, h, 18 * scale);
  ctx.fill();

  ctx.shadowColor = "transparent";

  // Champagne outer border
  drawRoundedRect(ctx, x, y, w, h, 18 * scale);
  ctx.strokeStyle = "rgba(207, 179, 130, 0.50)";
  ctx.lineWidth = Math.max(1, 1.8 * scale);
  ctx.stroke();

  // Subtle top foil hairline accent
  const foilGrad = ctx.createLinearGradient(x + 20 * scale, y, x + w - 20 * scale, y);
  foilGrad.addColorStop(0, "rgba(229, 204, 155, 0)");
  foilGrad.addColorStop(0.5, "rgba(229, 204, 155, 0.85)");
  foilGrad.addColorStop(1, "rgba(229, 204, 155, 0)");
  ctx.fillStyle = foilGrad;
  ctx.fillRect(x + 24 * scale, y + 1 * scale, w - 48 * scale, 2 * scale);

  // Header strip: live dot + badge left, OVR + POS right
  const padSide = 16 * scale;
  const headerY = y + 23 * scale;
  ctx.beginPath();
  ctx.arc(x + padSide + 4 * scale, headerY, 3.6 * scale, 0, Math.PI * 2);
  ctx.fillStyle = profile.badgeColor;
  ctx.fill();

  drawCrispKicker(ctx, profile.badge, x + padSide + 14 * scale, headerY, 9.5 * scale, "#e5cc9b", {
    tracking: 0.14,
  });

  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${Math.round(12 * scale)}px "JetBrains Mono", monospace`;
  setSpacing(ctx, "0.6px");
  ctx.fillStyle = "#cfb382";
  const posW = ctx.measureText(profile.position).width;
  ctx.fillText(profile.position, x + w - padSide, headerY + 1 * scale);

  ctx.font = `700 ${Math.round(20 * scale)}px "Oswald", sans-serif`;
  setSpacing(ctx, "0.5px");
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(profile.rating), x + w - padSide - posW - 6 * scale, headerY);

  // Full-bleed crisp broadcast portrait stage (square)
  const stageSize = w - padSide * 2;
  const stageX = x + padSide;
  const stageY = y + 40 * scale;

  ctx.save();
  drawRoundedRect(ctx, stageX, stageY, stageSize, stageSize, 13 * scale);
  ctx.clip();
  ctx.fillStyle = "#0e141d";
  ctx.fillRect(stageX, stageY, stageSize, stageSize);
  ctx.drawImage(avatarImg, stageX, stageY, stageSize, stageSize);

  // Bottom vignette blend into collector nameplate
  const vign = ctx.createLinearGradient(0, stageY + stageSize * 0.72, 0, stageY + stageSize);
  vign.addColorStop(0, "rgba(12, 16, 23, 0)");
  vign.addColorStop(1, "rgba(12, 16, 23, 0.80)");
  ctx.fillStyle = vign;
  ctx.fillRect(stageX, stageY, stageSize, stageSize);
  ctx.restore();

  drawRoundedRect(ctx, stageX, stageY, stageSize, stageSize, 13 * scale);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = Math.max(1, 1.2 * scale);
  ctx.stroke();

  // Collector nameplate footer
  const nameY = stageY + stageSize + 24 * scale;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${Math.round(19 * scale)}px "Oswald", sans-serif`;
  setSpacing(ctx, `${Math.round(1.6 * scale)}px`);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(profile.name, x + w / 2, nameY, w - padSide * 2);

  ctx.font = `600 ${Math.round(10.5 * scale)}px "JetBrains Mono", monospace`;
  setSpacing(ctx, `${Math.round(0.9 * scale)}px`);
  ctx.fillStyle = "rgba(203, 213, 225, 0.82)";
  ctx.fillText(
    `${profile.club.toUpperCase()} · ${profile.nation.toUpperCase()}`,
    x + w / 2,
    nameY + 21 * scale,
    w - padSide * 2
  );

  ctx.restore();
}

function setSpacing(ctx: CanvasRenderingContext2D, value: string) {
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = value;
  }
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  focusX = 0.5,
  focusY = 0.5
) {
  const ir = img.naturalWidth / img.naturalHeight;
  const dr = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (ir > dr) {
    sw = img.naturalHeight * dr;
    sx = (img.naturalWidth - sw) * focusX;
  } else {
    sh = img.naturalWidth / dr;
    sy = (img.naturalHeight - sh) * focusY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(" ");
  let line = "";
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  return cy;
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/**
 * Refined, razor-sharp vector FootballLegacyLogo.tsx heraldic crest.
 * Crisp solid strokes (no fuzzy dashed arcs), sharp pentagon football medallion, EST. 1950 ribbon.
 */
function drawAuthenticLegacyCrest(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  opts?: { showRibbon?: boolean; shieldFill?: string; accent?: string }
) {
  const showRibbon = opts?.showRibbon ?? true;
  const shieldFill = opts?.shieldFill ?? BRAND.inkSurface;
  const accent = opts?.accent ?? BRAND.amberBright;

  ctx.save();
  const s = size / 76;
  ctx.translate(x, y);
  ctx.scale(s, s);

  // Three Championship Stars
  drawStar(ctx, 25, 10.2, 4.1, 1.75, accent);
  drawStar(ctx, 38, 6.8, 5.4, 2.35, accent);
  drawStar(ctx, 51, 10.2, 4.1, 1.75, accent);

  // Crisp continuous laurel wreath arcs (sharper at every resolution)
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.65;
  ctx.lineCap = "round";
  ctx.globalAlpha = 0.92;

  ctx.beginPath();
  ctx.moveTo(12.5, 25);
  ctx.bezierCurveTo(7, 35, 8.2, 49.5, 16.5, 59.5);
  ctx.quadraticCurveTo(23, 66.5, 35.5, 70);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(63.5, 25);
  ctx.bezierCurveTo(69, 35, 67.8, 49.5, 59.5, 59.5);
  ctx.quadraticCurveTo(53, 66.5, 40.5, 70);
  ctx.stroke();
  ctx.restore();

  // Symmetrical laurel leaves
  ctx.fillStyle = accent;
  const leaves: Array<[number, number, number]> = [
    [9.2, 28, -0.52],
    [7.4, 38.5, -0.64],
    [11, 49.5, -0.92],
    [17, 59.2, -1.16],
    [66.8, 28, 0.52],
    [68.6, 38.5, 0.64],
    [65, 49.5, 0.92],
    [59, 59.2, 1.16],
  ];
  for (const [lx, ly, rot] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.0, 4.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Outer Heraldic Escutcheon Shield
  ctx.beginPath();
  ctx.moveTo(16, 16);
  ctx.lineTo(60, 16);
  ctx.lineTo(60, 37);
  ctx.quadraticCurveTo(58, 53.5, 38, 66.5);
  ctx.quadraticCurveTo(18, 53.5, 16, 37);
  ctx.closePath();
  ctx.fillStyle = shieldFill;
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = accent;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Quartered subtle amber tint + clean cross division
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(19.5, 19.5);
  ctx.lineTo(56.5, 19.5);
  ctx.lineTo(56.5, 36.5);
  ctx.quadraticCurveTo(54.5, 50.5, 38, 62.2);
  ctx.quadraticCurveTo(21.5, 50.5, 19.5, 36.5);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = "rgba(234, 148, 35, 0.22)";
  ctx.fillRect(19, 19, 19, 19);
  ctx.fillRect(38, 38, 19, 25);

  ctx.strokeStyle = "rgba(246, 240, 227, 0.34)";
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(38, 19);
  ctx.lineTo(38, 63);
  ctx.moveTo(19, 38);
  ctx.lineTo(57, 38);
  ctx.stroke();
  ctx.restore();

  // Inner shield border
  ctx.beginPath();
  ctx.moveTo(19.5, 19.5);
  ctx.lineTo(56.5, 19.5);
  ctx.lineTo(56.5, 36.5);
  ctx.quadraticCurveTo(54.5, 50.5, 38, 62.2);
  ctx.quadraticCurveTo(21.5, 50.5, 19.5, 36.5);
  ctx.closePath();
  ctx.strokeStyle = "rgba(246, 240, 227, 0.48)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Central Football Medallion
  ctx.beginPath();
  ctx.arc(38, 38.5, 11.4, 0, Math.PI * 2);
  ctx.fillStyle = BRAND.ink;
  ctx.fill();
  ctx.lineWidth = 2.05;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Classic Pentagon Core + clean ivory seam spokes
  ctx.beginPath();
  const pentPts: Array<[number, number]> = [];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const px = 38 + Math.cos(a) * 5.7;
    const py = 38.5 + Math.sin(a) * 5.7;
    pentPts.push([px, py]);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.strokeStyle = BRAND.cream;
  ctx.lineWidth = 1.3;
  ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.moveTo(pentPts[i][0], pentPts[i][1]);
    ctx.lineTo(38 + Math.cos(a) * 11, 38.5 + Math.sin(a) * 11);
    ctx.stroke();
  }

  // Lower Scroll Ribbon (EST. 1950)
  if (showRibbon) {
    ctx.beginPath();
    ctx.moveTo(21.5, 67.2);
    ctx.lineTo(54.5, 67.2);
    ctx.lineTo(51.8, 73.6);
    ctx.lineTo(24.2, 73.6);
    ctx.closePath();
    ctx.fillStyle = BRAND.inkDeep;
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.font = `700 4.5px "JetBrains Mono", monospace`;
    ctx.fillStyle = BRAND.cream;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    setSpacing(ctx, "0.5px");
    ctx.fillText("EST. 1950", 38, 70.6);
  }

  ctx.restore();
}

/**
 * Sharp editorial kicker using crisp JetBrains Mono (fixes blurry Special Elite rendering).
 */
function drawCrispKicker(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  color: string,
  opts?: { withBar?: boolean; maxWidth?: number; align?: "left" | "right" | "center"; tracking?: number }
) {
  const align = opts?.align ?? "left";
  const tracking = opts?.tracking ?? 0.16;
  ctx.save();
  ctx.font = `700 ${Math.round(fontSize)}px "JetBrains Mono", "Plus Jakarta Sans", monospace`;
  setSpacing(ctx, `${(fontSize * tracking).toFixed(1)}px`);
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.textAlign = align;

  let textX = x;
  if (opts?.withBar && align === "left") {
    const barW = Math.round(fontSize * 1.45);
    const barH = Math.max(2, Math.round(fontSize * 0.19));
    ctx.fillRect(x, y - barH / 2, barW, barH);
    textX = x + barW + Math.round(fontSize * 0.65);
  }

  if (opts?.maxWidth) {
    ctx.fillText(text, textX, y, opts.maxWidth);
  } else {
    ctx.fillText(text, textX, y);
  }
  ctx.restore();
}

/**
 * Auto-measured Horizontal Football Legacy Brand Lockup.
 * Guarantees ZERO right-edge clipping inside `maxWidth`.
 */
function drawHorizontalBrandLockup(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  height: number,
  opts?: {
    showKicker?: boolean;
    kickerText?: string;
    showCrest?: boolean;
    tight?: boolean;
    shadow?: boolean;
    maxWidth?: number;
    centerInBox?: { width: number };
  }
) {
  const showKicker = opts?.showKicker ?? true;
  const kickerText = opts?.kickerText ?? "HISTORICAL ARCHIVE & SIM";
  const showCrest = opts?.showCrest ?? true;
  const tight = opts?.tight ?? false;
  const shadow = opts?.shadow ?? false;

  // Measure lockup natural width first so we can auto-fit & center cleanly
  const crestSize = showCrest ? height * 0.94 : 0;
  const gap = showCrest ? height * 0.22 : 0;

  const f1 = Math.round(height * (tight ? 0.52 : 0.46));
  const f2 = Math.round(height * (tight ? 0.44 : 0.39));
  const kSize = Math.max(10, Math.round(height * 0.095));

  ctx.save();
  ctx.font = `700 ${f1}px "Oswald", sans-serif`;
  setSpacing(ctx, `${(f1 * (tight ? 0.04 : 0.065)).toFixed(1)}px`);
  const footballW = ctx.measureText("FOOTBALL").width;

  ctx.font = `700 ${f2}px "Oswald", sans-serif`;
  setSpacing(ctx, `${(f2 * (tight ? 0.14 : 0.19)).toFixed(1)}px`);
  const legacyW = ctx.measureText("LEGACY").width;

  let kickerW = 0;
  if (showKicker) {
    ctx.font = `700 ${kSize}px "JetBrains Mono", monospace`;
    setSpacing(ctx, `${(kSize * 0.14).toFixed(1)}px`);
    kickerW = ctx.measureText(kickerText).width;
  }

  const textColW = Math.max(footballW, legacyW + height * 0.45, kickerW);
  const naturalTotalW = crestSize + gap + textColW;

  let drawScale = 1;
  if (opts?.maxWidth && naturalTotalW > opts.maxWidth) {
    drawScale = opts.maxWidth / naturalTotalW;
  }

  const finalW = naturalTotalW * drawScale;
  const startX = opts?.centerInBox
    ? x + (opts.centerInBox.width - finalW) / 2
    : x;
  const startY = y + (height - height * drawScale) / 2;

  ctx.translate(startX, startY);
  ctx.scale(drawScale, drawScale);

  if (shadow) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = Math.max(10, height * 0.14);
    ctx.shadowOffsetY = Math.max(3, height * 0.035);
  }

  if (showCrest) {
    drawAuthenticLegacyCrest(ctx, 0, height * 0.03, crestSize);
  }

  const textX = crestSize + gap;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  if (showKicker) {
    ctx.font = `700 ${kSize}px "JetBrains Mono", monospace`;
    setSpacing(ctx, `${(kSize * 0.14).toFixed(1)}px`);
    ctx.fillStyle = BRAND.creamMuted;
    ctx.fillText(kickerText, textX, height * 0.145);

    const lineStart = textX + kickerW + height * 0.08;
    const lineEnd = textColW + textX;
    if (lineEnd > lineStart + height * 0.14) {
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = BRAND.ruleStrong;
      ctx.lineWidth = Math.max(1.2, height * 0.011);
      ctx.beginPath();
      ctx.moveTo(lineStart, height * 0.11);
      ctx.lineTo(lineEnd, height * 0.11);
      ctx.stroke();
      if (shadow) {
        ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
        ctx.shadowBlur = Math.max(10, height * 0.14);
        ctx.shadowOffsetY = Math.max(3, height * 0.035);
      }
    }
  }

  // Line 1: FOOTBALL
  ctx.font = `700 ${f1}px "Oswald", sans-serif`;
  setSpacing(ctx, `${(f1 * (tight ? 0.04 : 0.065)).toFixed(1)}px`);
  ctx.fillStyle = BRAND.cream;
  ctx.fillText("FOOTBALL", textX, height * (tight ? 0.46 : 0.56));

  // Line 2: LEGACY
  ctx.font = `700 ${f2}px "Oswald", sans-serif`;
  setSpacing(ctx, `${(f2 * (tight ? 0.14 : 0.19)).toFixed(1)}px`);
  ctx.fillStyle = BRAND.amberBright;
  const legacyY = height * (tight ? 0.90 : 0.94);
  ctx.fillText("LEGACY", textX, legacyY);

  // Signature architectural rule + terminal dot
  const ruleStart = textX + legacyW + height * 0.08;
  const ruleEnd = Math.max(ruleStart + height * 0.25, textX + footballW);
  const ruleY = legacyY - f2 * 0.31;

  ctx.shadowColor = "transparent";
  ctx.strokeStyle = BRAND.amberBright;
  ctx.lineWidth = Math.max(1.8, height * 0.025);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ruleStart, ruleY);
  ctx.lineTo(ruleEnd, ruleY);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(ruleEnd, ruleY, Math.max(2.2, height * 0.032), 0, Math.PI * 2);
  ctx.fillStyle = BRAND.amberBright;
  ctx.fill();

  ctx.restore();
}

/** Masthead Lockup tuned for solid espresso header bands on vertical covers. */
function drawProgrammeMasthead(
  ctx: CanvasRenderingContext2D,
  W: number,
  bandHeight: number,
  scale: number,
  opts?: { sidePad?: number; eyebrow?: string }
) {
  const pad = opts?.sidePad ?? Math.round(W * 0.068);
  const eyebrow = opts?.eyebrow ?? "ARCHIVE & SIM · 1950–2026";
  const innerW = W - pad * 2;

  ctx.save();
  const lineYTop = Math.round(bandHeight * 0.14);
  const lineYBot = Math.round(bandHeight * 0.90);

  ctx.strokeStyle = BRAND.ruleStrong;
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.beginPath();
  ctx.moveTo(pad, lineYTop);
  ctx.lineTo(W - pad, lineYTop);
  ctx.moveTo(pad, lineYBot);
  ctx.lineTo(W - pad, lineYBot);
  ctx.stroke();

  const kFont = Math.max(9, Math.round(bandHeight * 0.064));
  drawCrispKicker(ctx, eyebrow, pad, lineYTop + bandHeight * 0.088, kFont, BRAND.creamMuted, {
    align: "left",
    tracking: 0.14,
  });
  drawCrispKicker(ctx, "EST. 1950", W - pad, lineYTop + bandHeight * 0.088, kFont, BRAND.amberBright, {
    align: "right",
    tracking: 0.14,
  });

  const crestSize = Math.round(bandHeight * 0.56);
  const crestY = Math.round(lineYTop + bandHeight * 0.16);
  drawAuthenticLegacyCrest(ctx, pad, crestY, crestSize);

  const textX = pad + crestSize + Math.round(innerW * 0.045);
  const availW = W - pad - textX;

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  const title1 = Math.round(bandHeight * 0.34);
  ctx.font = `700 ${title1}px "Oswald", sans-serif`;
  setSpacing(ctx, `${(title1 * 0.045).toFixed(1)}px`);
  ctx.fillStyle = BRAND.cream;
  ctx.fillText("FOOTBALL", textX, crestY + crestSize * 0.48, availW);

  const title2 = Math.round(bandHeight * 0.30);
  ctx.font = `700 ${title2}px "Oswald", sans-serif`;
  setSpacing(ctx, `${(title2 * 0.16).toFixed(1)}px`);
  ctx.fillStyle = BRAND.amberBright;
  const ly = crestY + crestSize * 0.92;
  ctx.fillText("LEGACY", textX, ly);

  const lw = ctx.measureText("LEGACY").width;
  const rStart = textX + lw + innerW * 0.03;
  const rEnd = W - pad - 4 * scale;
  if (rEnd > rStart + 16 * scale) {
    const ry = ly - title2 * 0.31;
    ctx.strokeStyle = BRAND.amberBright;
    ctx.lineWidth = Math.max(1.5, 2.6 * scale);
    ctx.beginPath();
    ctx.moveTo(rStart, ry);
    ctx.lineTo(rEnd, ry);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(rEnd, ry, Math.max(2, 3.4 * scale), 0, Math.PI * 2);
    ctx.fillStyle = BRAND.amberBright;
    ctx.fill();
  }

  ctx.restore();
}

/** Crisp footer stats strip matching editorial dossier styling */
function drawDossierFooterStats(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  padX: number,
  stats: CalloutStat[],
  accent: string,
  slideIndex: string,
  totalSlides: string,
  scale: number
) {
  const footY = H - 68 * scale;
  ctx.save();

  ctx.strokeStyle = BRAND.rule;
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.beginPath();
  ctx.moveTo(padX, footY - 22 * scale);
  ctx.lineTo(W - padX, footY - 22 * scale);
  ctx.stroke();

  let curX = padX;
  stats.forEach((st, idx) => {
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${Math.round(30 * scale)}px "Oswald", sans-serif`;
    setSpacing(ctx, `${Math.round(1.2 * scale)}px`);
    ctx.fillStyle = accent;
    const valW = ctx.measureText(st.value).width;
    ctx.fillText(st.value, curX, footY + 12 * scale);

    ctx.font = `600 ${Math.round(16 * scale)}px "Plus Jakarta Sans", sans-serif`;
    setSpacing(ctx, `${Math.round(0.4 * scale)}px`);
    ctx.fillStyle = BRAND.creamMuted;
    const labelW = ctx.measureText(st.label).width;
    ctx.fillText(st.label, curX + valW + 14 * scale, footY + 13 * scale);

    curX += valW + labelW + 46 * scale;
    if (idx < stats.length - 1) {
      ctx.fillStyle = BRAND.ruleStrong;
      ctx.fillRect(curX - 24 * scale, footY + 2 * scale, 1.5 * scale, 20 * scale);
    }
  });

  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${Math.round(15 * scale)}px "JetBrains Mono", monospace`;
  setSpacing(ctx, `${Math.round(2 * scale)}px`);
  ctx.fillStyle = BRAND.creamDim;
  ctx.fillText(`PLATE ${slideIndex} / ${totalSlides}`, W - padX, footY + 12 * scale);
  ctx.restore();
}

/** Shared crisp top header for 1920x1080 store slides */
function drawSlideHeader(
  ctx: CanvasRenderingContext2D,
  W: number,
  padX: number,
  topY: number,
  spec: AssetSpec,
  scale: number
) {
  const accent = spec.accent || BRAND.amberBright;
  drawCrispKicker(ctx, spec.kicker || "", padX, topY + 10 * scale, 16 * scale, accent, {
    withBar: true,
    tracking: 0.16,
  });

  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = `700 ${Math.round(62 * scale)}px "Oswald", sans-serif`;
  setSpacing(ctx, `${Math.round(1.2 * scale)}px`);
  ctx.fillStyle = BRAND.cream;
  ctx.fillText(spec.headline || spec.title, padX, topY + 28 * scale);

  if (spec.subline) {
    ctx.font = `500 ${Math.round(22 * scale)}px "Plus Jakarta Sans", sans-serif`;
    setSpacing(ctx, "0px");
    ctx.fillStyle = BRAND.creamMuted;
    ctx.fillText(spec.subline, padX, topY + 102 * scale);
  }

  // Right compact authentic crest + crisp brand wordmark
  drawAuthenticLegacyCrest(ctx, W - padX - 248 * scale, topY + 4 * scale, 54 * scale, {
    showRibbon: false,
  });
  ctx.textAlign = "left";
  ctx.font = `700 ${Math.round(24 * scale)}px "Oswald", sans-serif`;
  setSpacing(ctx, `${Math.round(2.4 * scale)}px`);
  ctx.fillStyle = BRAND.cream;
  ctx.fillText("FOOTBALL LEGACY", W - padX - 184 * scale, topY + 6 * scale);
  drawCrispKicker(ctx, "EST. 1950 — 2026", W - padX - 184 * scale, topY + 44 * scale, 12 * scale, BRAND.amberBright, {
    tracking: 0.16,
  });
  ctx.restore();
}

/** Framed photo tile helper for creative multi-mode collage slides */
function drawModeTile(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  indexLabel: string,
  title: string,
  subtitle: string,
  scale: number,
  focusY = 0.45
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 8 * scale);
  ctx.clip();

  drawCoverImage(ctx, img, x, y, w, h, 0.5, focusY);

  // Clean bottom scrim for crisp white/amber text
  const grad = ctx.createLinearGradient(0, y + h * 0.32, 0, y + h);
  grad.addColorStop(0, "rgba(18, 15, 12, 0)");
  grad.addColorStop(0.55, "rgba(18, 15, 12, 0.58)");
  grad.addColorStop(1, "rgba(18, 15, 12, 0.94)");
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Top-left crisp index number
  drawCrispKicker(ctx, indexLabel, x + 20 * scale, y + 24 * scale, 13 * scale, BRAND.cream, {
    tracking: 0.18,
  });

  // Bottom title + 1-line descriptor
  const titleSize = Math.round((w > 500 * scale ? 34 : 26) * scale);
  ctx.textAlign = "left";
  ctx.textBaseline = "bottom";
  ctx.font = `700 ${titleSize}px "Oswald", sans-serif`;
  setSpacing(ctx, `${Math.round(1.2 * scale)}px`);
  ctx.fillStyle = BRAND.cream;
  ctx.fillText(title, x + 20 * scale, y + h - 38 * scale);

  ctx.font = `500 ${Math.round((w > 500 * scale ? 16 : 14) * scale)}px "Plus Jakarta Sans", sans-serif`;
  setSpacing(ctx, "0px");
  ctx.fillStyle = BRAND.creamMuted;
  ctx.fillText(subtitle, x + 20 * scale, y + h - 16 * scale, w - 38 * scale);

  ctx.restore();

  // Crisp outer cream-amber hairline frame
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 8 * scale);
  ctx.strokeStyle = BRAND.ruleStrong;
  ctx.lineWidth = Math.max(1, 1.8 * scale);
  ctx.stroke();
  ctx.restore();
}

async function renderAssetToCanvas(
  canvas: HTMLCanvasElement,
  spec: AssetSpec,
  scale = 1
): Promise<void> {
  await ensureBrandFonts();

  const W = Math.round(spec.exportWidth * scale);
  const H = Math.round(spec.exportHeight * scale);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // ── 1. STEAM LIBRARY LOGO (TRUE TRANSPARENT ALPHA PNG — ZERO CLIPPING!) ──
  if (spec.kind === "library_logo") {
    const padX = Math.round(W * 0.065);
    const maxW = W - padX * 2;
    drawHorizontalBrandLockup(ctx, padX, Math.round(H * 0.25), Math.round(H * 0.50), {
      showKicker: true,
      kickerText: "ARCHIVE & SIM · 1950–2026",
      showCrest: true,
      shadow: true,
      maxWidth: maxW,
      centerInBox: { width: maxW },
    });
    return;
  }

  // ── 2. OFFICIAL CREST ICON & AVATAR (1024 × 1024 VECTOR STAMP) ──
  if (spec.kind === "crest_icon") {
    ctx.fillStyle = BRAND.ink;
    ctx.fillRect(0, 0, W, H);

    const vg = ctx.createRadialGradient(W * 0.5, H * 0.46, W * 0.14, W * 0.5, H * 0.5, W * 0.62);
    vg.addColorStop(0, "rgba(217, 119, 6, 0.12)");
    vg.addColorStop(0.55, "rgba(22, 78, 63, 0.09)");
    vg.addColorStop(1, "rgba(0, 0, 0, 0.35)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    const m1 = Math.round(W * 0.055);
    const m2 = Math.round(W * 0.072);
    ctx.strokeStyle = BRAND.amberBright;
    ctx.lineWidth = Math.max(2, 5 * scale);
    ctx.strokeRect(m1, m1, W - m1 * 2, H - m1 * 2);

    ctx.strokeStyle = BRAND.rule;
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.strokeRect(m2, m2, W - m2 * 2, H - m2 * 2);

    const crestSize = Math.round(W * 0.70);
    drawAuthenticLegacyCrest(ctx, (W - crestSize) / 2, Math.round(H * 0.12), crestSize, {
      showRibbon: true,
      shieldFill: "#201b15",
    });

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${Math.round(W * 0.044)}px "Oswald", sans-serif`;
    setSpacing(ctx, `${Math.round(W * 0.012)}px`);
    ctx.fillStyle = BRAND.cream;
    ctx.fillText("FOOTBALL LEGACY", W * 0.5, H * 0.878);
    ctx.restore();
    return;
  }

  // ── 3. STEAM LIBRARY CAPSULE (600 × 900) ──
  if (spec.kind === "library_capsule") {
    const img = await loadImage(spec.src);
    const bandH = Math.round(H * 0.285);
    ctx.fillStyle = BRAND.ink;
    ctx.fillRect(0, 0, W, H);
    drawCoverImage(ctx, img, 0, Math.round(bandH * 0.18), W, H - Math.round(bandH * 0.18), 0.5, 0.94);

    ctx.fillStyle = "#191610";
    ctx.fillRect(0, 0, W, bandH);
    ctx.fillStyle = BRAND.cream;
    ctx.fillRect(0, bandH, W, Math.max(2, 4 * scale));

    drawProgrammeMasthead(ctx, W, bandH, scale, {
      eyebrow: "ARCHIVE & SIM · 1950–2026",
    });
    return;
  }

  // ── 4. STORE VERTICAL CAPSULE (748 × 896) ──
  if (spec.kind === "vertical_capsule") {
    const img = await loadImage(spec.src);
    const bandH = Math.round(H * 0.305);
    ctx.fillStyle = BRAND.ink;
    ctx.fillRect(0, 0, W, H);
    drawCoverImage(ctx, img, 0, bandH - Math.round(H * 0.20), W, H - (bandH - Math.round(H * 0.20)), 0.5, 0.95);

    ctx.fillStyle = "#191610";
    ctx.fillRect(0, 0, W, bandH);
    ctx.fillStyle = BRAND.cream;
    ctx.fillRect(0, bandH, W, Math.max(2, 4 * scale));

    drawProgrammeMasthead(ctx, W, bandH, scale, {
      eyebrow: "MATCHDAY ARCHIVE · 1950–2026",
    });
    return;
  }

  // ── 5. MATCHDAY PROGRAMME COLLECTOR POSTER (896 × 1200) ──
  if (spec.kind === "collector_poster") {
    const img = await loadImage(spec.src);
    drawCoverImage(ctx, img, 0, 0, W, H, 0.5, 0.5);

    const padX = Math.round(W * 0.088);
    const bandTop = Math.round(H * 0.035);
    const bandH = Math.round(H * 0.215);

    ctx.save();
    ctx.translate(0, bandTop);
    drawProgrammeMasthead(ctx, W, bandH, scale, {
      sidePad: padX,
      eyebrow: "COLLECTOR EDITION · 1950–2026",
    });
    ctx.restore();

    drawCrispKicker(
      ctx,
      "7 MODES  ·  62 LEAGUES  ·  665 CLUBS  ·  723 LEGENDS  ·  93 PARADOX TIMELINES",
      W * 0.5,
      H * 0.985,
      11.5 * scale,
      "#3a3026",
      { align: "center", tracking: 0.12 }
    );
    return;
  }

  // ── 6. STEAM LIBRARY HERO (1920 × 620 TEXTLESS) ──
  if (spec.kind === "library_hero") {
    const img = await loadImage(spec.src);
    ctx.fillStyle = "#191610";
    ctx.fillRect(0, 0, W, H);
    drawCoverImage(ctx, img, 0, 0, W, H, 0.72, 0.34);

    const leftMatch = ctx.createLinearGradient(0, 0, W * 0.44, 0);
    leftMatch.addColorStop(0, "#191610");
    leftMatch.addColorStop(0.75, "rgba(25, 22, 16, 0.96)");
    leftMatch.addColorStop(1, "rgba(25, 22, 16, 0)");
    ctx.fillStyle = leftMatch;
    ctx.fillRect(0, 0, W * 0.44, H);

    const botFade = ctx.createLinearGradient(0, H * 0.80, 0, H);
    botFade.addColorStop(0, "rgba(18, 15, 12, 0)");
    botFade.addColorStop(1, "rgba(18, 15, 12, 0.55)");
    ctx.fillStyle = botFade;
    ctx.fillRect(0, H * 0.80, W, H * 0.20);
    return;
  }

  // ── 7. HEADER CAPSULE / WIDE GRID (920 × 430) ──
  if (spec.kind === "wide_capsule") {
    const img = await loadImage(spec.src);
    ctx.fillStyle = "#191610";
    ctx.fillRect(0, 0, W, H);
    drawCoverImage(ctx, img, 0, 0, W, H, 0.65, 0.46);

    const leftFill = ctx.createLinearGradient(0, 0, W * 0.54, 0);
    leftFill.addColorStop(0, "#191610");
    leftFill.addColorStop(0.84, "rgba(25, 22, 16, 0.96)");
    leftFill.addColorStop(1, "rgba(25, 22, 16, 0)");
    ctx.fillStyle = leftFill;
    ctx.fillRect(0, 0, W * 0.54, H);

    ctx.strokeStyle = "rgba(246, 240, 227, 0.22)";
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.strokeRect(12 * scale, 12 * scale, W - 24 * scale, H - 24 * scale);

    drawHorizontalBrandLockup(ctx, 36 * scale, 108 * scale, 168 * scale, {
      showKicker: true,
      kickerText: "1950–2026 ERA SIM",
      showCrest: true,
      maxWidth: W * 0.47,
    });

    drawCrispKicker(
      ctx,
      "7 MODES · 62 LEAGUES · 723 LEGENDS",
      38 * scale,
      H - 42 * scale,
      11.5 * scale,
      BRAND.creamMuted,
      { tracking: 0.14 }
    );
    return;
  }

  // ── 8. MAIN STORE CAPSULE (1232 × 706) ──
  if (spec.kind === "main_capsule") {
    const img = await loadImage(spec.src);
    ctx.fillStyle = "#191610";
    ctx.fillRect(0, 0, W, H);
    drawCoverImage(ctx, img, 0, 0, W, H, 0.56, 0.50);

    const leftFill = ctx.createLinearGradient(0, 0, W * 0.53, 0);
    leftFill.addColorStop(0, "#191610");
    leftFill.addColorStop(0.84, "rgba(25, 22, 16, 0.96)");
    leftFill.addColorStop(1, "rgba(25, 22, 16, 0)");
    ctx.fillStyle = leftFill;
    ctx.fillRect(0, 0, W * 0.53, H);

    ctx.strokeStyle = "rgba(246, 240, 227, 0.24)";
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.strokeRect(20 * scale, 20 * scale, W - 40 * scale, H - 40 * scale);

    drawCrispKicker(
      ctx,
      "EST. 1950 · 7 PLAYABLE MODES",
      58 * scale,
      74 * scale,
      14 * scale,
      BRAND.amberBright,
      { withBar: true, tracking: 0.16 }
    );

    drawHorizontalBrandLockup(ctx, 56 * scale, 186 * scale, 228 * scale, {
      showKicker: false,
      showCrest: true,
      maxWidth: W * 0.45,
    });

    ctx.save();
    ctx.strokeStyle = BRAND.rule;
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.beginPath();
    ctx.moveTo(58 * scale, H - 154 * scale);
    ctx.lineTo(525 * scale, H - 154 * scale);
    ctx.stroke();

    ctx.font = `600 ${Math.round(24 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = BRAND.cream;
    ctx.fillText("Rewrite 76 Years of Football History", 58 * scale, H - 104 * scale);
    ctx.restore();

    drawCrispKicker(
      ctx,
      "62 LEAGUES · 665 CLUBS · 723 LEGENDS · 93 SCENARIOS",
      58 * scale,
      H - 60 * scale,
      13 * scale,
      BRAND.creamMuted,
      { tracking: 0.12 }
    );
    return;
  }

  // ── 9. SMALL STORE CAPSULE (462 × 174) ──
  if (spec.kind === "small_capsule") {
    const img = await loadImage(spec.src);
    ctx.fillStyle = "#191610";
    ctx.fillRect(0, 0, W, H);
    drawCoverImage(ctx, img, 0, 0, W, H, 0.82, 0.34);

    const leftFill = ctx.createLinearGradient(0, 0, W * 0.66, 0);
    leftFill.addColorStop(0, "#191610");
    leftFill.addColorStop(0.84, "rgba(25, 22, 16, 0.96)");
    leftFill.addColorStop(1, "rgba(25, 22, 16, 0)");
    ctx.fillStyle = leftFill;
    ctx.fillRect(0, 0, W * 0.66, H);

    drawHorizontalBrandLockup(ctx, 20 * scale, 22 * scale, 128 * scale, {
      showKicker: false,
      showCrest: false,
      tight: true,
      maxWidth: W * 0.56,
    });
    return;
  }

  // ── 10. ITCH.IO COVER (630 × 500) ──
  if (spec.kind === "itch_cover") {
    const img = await loadImage(spec.src);
    ctx.fillStyle = "#191610";
    ctx.fillRect(0, 0, W, H);
    drawCoverImage(ctx, img, 0, 0, W, H, 0.72, 0.44);

    const leftFill = ctx.createLinearGradient(0, 0, W * 0.64, 0);
    leftFill.addColorStop(0, "#191610");
    leftFill.addColorStop(0.76, "rgba(25, 22, 16, 0.94)");
    leftFill.addColorStop(1, "rgba(25, 22, 16, 0)");
    ctx.fillStyle = leftFill;
    ctx.fillRect(0, 0, W * 0.64, H);

    ctx.strokeStyle = "rgba(246, 240, 227, 0.24)";
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.strokeRect(14 * scale, 14 * scale, W - 28 * scale, H - 28 * scale);

    drawAuthenticLegacyCrest(ctx, 36 * scale, 46 * scale, 108 * scale);
    drawHorizontalBrandLockup(ctx, 36 * scale, 184 * scale, 186 * scale, {
      showKicker: true,
      kickerText: "EST. 1950–2026",
      showCrest: false,
      tight: true,
      maxWidth: W * 0.50,
    });

    drawCrispKicker(ctx, "7 MODES · 723 LEGENDS", 38 * scale, H - 40 * scale, 11.5 * scale, BRAND.creamMuted, {
      tracking: 0.14,
    });
    return;
  }

  // ── 11. COMBINED SLIDE 01: ALL 7 MODES EDITORIAL MOSAIC (1920 × 1080) ──
  if (spec.kind === "modes_mosaic") {
    const [bg, mCareer, mAgent, mScout, mTime, mDraft, mSandbox, mQuiz] = await Promise.all([
      loadImage("/assets/presskit/editorial_dossier_backdrop.jpg"),
      loadImage("/assets/presskit/modes/career.jpg"),
      loadImage("/assets/presskit/modes/agent.jpg"),
      loadImage("/assets/presskit/modes/scout.jpg"),
      loadImage("/assets/presskit/modes/timetravel.jpg"),
      loadImage("/assets/presskit/modes/draft.jpg"),
      loadImage("/assets/presskit/modes/sandbox.jpg"),
      loadImage("/assets/presskit/modes/quiz.jpg"),
    ]);

    ctx.fillStyle = BRAND.ink;
    ctx.fillRect(0, 0, W, H);
    drawCoverImage(ctx, bg, 0, 0, W, H, 0.5, 0.5);

    ctx.fillStyle = "rgba(18, 15, 12, 0.56)";
    ctx.fillRect(0, 0, W, H);

    const padX = 80 * scale;
    drawSlideHeader(ctx, W, padX, 46 * scale, spec, scale);

    const gap = 22 * scale;
    const gridW = W - padX * 2;
    const topRowY = 204 * scale;
    const topRowH = 408 * scale;
    const w3 = (gridW - gap * 2) / 3;

    // Top row: 3 signature career modes
    drawModeTile(ctx, mCareer, padX, topRowY, w3, topRowH, "01 · CAREER", "CAREER JOURNEY", "Rise from prospect to GOAT across club & country", scale, 0.48);
    drawModeTile(ctx, mAgent, padX + w3 + gap, topRowY, w3, topRowH, "02 · AGENCY", "AGENT CAREER", "Negotiate deals, build an empire & manage stars", scale, 0.36);
    drawModeTile(ctx, mScout, padX + (w3 + gap) * 2, topRowY, w3, topRowH, "03 · SCOUTING", "SCOUT CAREER", "Uncover hidden gems & lead recruitment departments", scale, 0.32);

    // Bottom row: 4 historical, draft, sandbox & quiz modes
    const botRowY = topRowY + topRowH + gap;
    const botRowH = 340 * scale;
    const w4 = (gridW - gap * 3) / 4;

    drawModeTile(ctx, mTime, padX, botRowY, w4, botRowH, "04 · 1950–2026", "TIME TRAVELER", "93 curated historical paradoxes", scale, 0.58);
    drawModeTile(ctx, mDraft, padX + w4 + gap, botRowY, w4, botRowH, "05 · BUILDER", "LEGEND DRAFT", "Draft attributes from icons", scale, 0.45);
    drawModeTile(ctx, mSandbox, padX + (w4 + gap) * 2, botRowY, w4, botRowH, "06 · CUSTOM", "WHAT-IF SANDBOX", "Create custom eras & timelines", scale, 0.50);
    drawModeTile(ctx, mQuiz, padX + (w4 + gap) * 3, botRowY, w4, botRowH, "07 · TRIVIA", "QUIZ ARENA", "Gauntlet, Millionaire & mastery", scale, 0.36);

    drawDossierFooterStats(
      ctx,
      W,
      H,
      padX,
      [
        { value: "7", label: "Playable Modes" },
        { value: "62", label: "Leagues · 39 Countries" },
        { value: "665", label: "Historical Clubs" },
        { value: "723", label: "Legends & Stars" },
      ],
      spec.accent || BRAND.amberBright,
      spec.slideIndex || "01",
      spec.totalSlides || TOTAL_SLIDES,
      scale
    );
    return;
  }

  // ── 12. SLIDE 04: LIVE TACTICAL SCOUTING & SIMULATION LAB (1920 × 1080) ──
  if (spec.kind === "dual_feature_collage") {
    const [scoutUI, simUI] = await Promise.all([
      loadImage(spec.src),
      loadImage(spec.secondarySrc || "/assets/presskit/shot_simlab.png"),
    ]);

    // Unique deep obsidian-emerald tactical blueprint backdrop (zero repeated photo)
    const bg = ctx.createRadialGradient(W * 0.35, H * 0.38, 120 * scale, W * 0.5, H * 0.5, W * 0.78);
    bg.addColorStop(0, "#102821");
    bg.addColorStop(0.55, "#0d1a16");
    bg.addColorStop(1, "#0b0e0d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle crisp pitch-line vector geometry
    ctx.save();
    ctx.strokeStyle = "rgba(16, 185, 129, 0.08)";
    ctx.lineWidth = Math.max(1, 1.8 * scale);
    ctx.strokeRect(56 * scale, 186 * scale, W - 112 * scale, H - 270 * scale);
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 186 * scale);
    ctx.lineTo(W * 0.5, H - 84 * scale);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W * 0.5, 570 * scale, 118 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const padX = 88 * scale;
    drawSlideHeader(ctx, W, padX, 46 * scale, spec, scale);

    // Top-left plate: Live Scout Observation Lens Tactical Pitch (straight 0°)
    const sW = 1020 * scale;
    const sH = Math.round(sW * (scoutUI.naturalHeight / scoutUI.naturalWidth));
    const sX = padX;
    const sY = 232 * scale;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
    ctx.shadowBlur = 46 * scale;
    ctx.shadowOffsetY = 20 * scale;
    ctx.fillStyle = "#e6ece8";
    drawRoundedRect(ctx, sX - 7 * scale, sY - 7 * scale, sW + 14 * scale, sH + 14 * scale, 8 * scale);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save();
    drawRoundedRect(ctx, sX, sY, sW, sH, 4 * scale);
    ctx.clip();
    ctx.drawImage(scoutUI, sX, sY, sW, sH);
    ctx.restore();

    ctx.fillStyle = BRAND.emeraldBright;
    ctx.fillRect(sX, sY - 34 * scale, 310 * scale, 26 * scale);
    drawCrispKicker(ctx, "LIVE TACTICAL SCOUTING LENS", sX + 12 * scale, sY - 21 * scale, 11.5 * scale, BRAND.inkDeep, {
      tracking: 0.14,
    });
    ctx.restore();

    // Bottom-right plate: 50× Monte Carlo & League Lab (only overlaps empty dark margin on far right of pitch!)
    const lW = 802 * scale;
    const lH = Math.round(lW * (simUI.naturalHeight / simUI.naturalWidth));
    const lX = W - padX - lW;
    const lY = H - 122 * scale - lH;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.90)";
    ctx.shadowBlur = 52 * scale;
    ctx.shadowOffsetY = 22 * scale;
    ctx.fillStyle = "#ebe2cf";
    drawRoundedRect(ctx, lX - 7 * scale, lY - 7 * scale, lW + 14 * scale, lH + 14 * scale, 8 * scale);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save();
    drawRoundedRect(ctx, lX, lY, lW, lH, 4 * scale);
    ctx.clip();
    ctx.drawImage(simUI, lX, lY, lW, lH);
    ctx.restore();

    const chipW = 304 * scale;
    ctx.fillStyle = BRAND.amber;
    ctx.fillRect(lX + lW - chipW, lY - 34 * scale, chipW, 26 * scale);
    drawCrispKicker(ctx, "50× MONTE CARLO & LEAGUE LAB", lX + lW - chipW + 12 * scale, lY - 21 * scale, 11.5 * scale, BRAND.inkDeep, {
      tracking: 0.14,
    });
    ctx.restore();

    if (spec.stats) {
      drawDossierFooterStats(ctx, W, H, padX, spec.stats, spec.accent || BRAND.emeraldBright, spec.slideIndex || "04", TOTAL_SLIDES, scale);
    }
    return;
  }

  // ── 13. SLIDE 02: TIME TRAVELER & PARADOX DUAL COLLAGE (1920 × 1080) ──
  if (spec.kind === "era_collage") {
    const [ttUI, paradoxUI] = await Promise.all([
      loadImage(spec.src),
      loadImage(spec.secondarySrc || "/assets/presskit/shot_temporal_dark.png"),
    ]);

    // Unique warm midnight amber archival backdrop (no repeated timetravel.jpg)
    const bg = ctx.createRadialGradient(W * 0.72, H * 0.62, 100 * scale, W * 0.5, H * 0.5, W * 0.80);
    bg.addColorStop(0, "#2d1d10");
    bg.addColorStop(0.55, "#19130e");
    bg.addColorStop(1, "#0f0c09");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle vintage timeline ticks along top rule
    ctx.save();
    ctx.strokeStyle = "rgba(234, 148, 35, 0.12)";
    ctx.lineWidth = Math.max(1, 1.2 * scale);
    ctx.beginPath();
    ctx.moveTo(88 * scale, 186 * scale);
    ctx.lineTo(W - 88 * scale, 186 * scale);
    ctx.stroke();
    for (let x = 88; x <= W / scale - 88; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x * scale, 180 * scale);
      ctx.lineTo(x * scale, 192 * scale);
      ctx.stroke();
    }
    ctx.restore();

    const padX = 88 * scale;
    drawSlideHeader(ctx, W, padX, 48 * scale, spec, scale);

    // Left main Historical Paradox Cards UI plate (verified accurate photos: Beckenbauer, Maradona, Zico)
    const p1W = 1090 * scale;
    const p1H = Math.round(p1W * (ttUI.naturalHeight / ttUI.naturalWidth));
    const p1X = padX;
    const p1Y = 224 * scale;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.82)";
    ctx.shadowBlur = 46 * scale;
    ctx.shadowOffsetY = 20 * scale;
    ctx.fillStyle = "#ebe2cf";
    drawRoundedRect(ctx, p1X - 7 * scale, p1Y - 7 * scale, p1W + 14 * scale, p1H + 14 * scale, 8 * scale);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save();
    drawRoundedRect(ctx, p1X, p1Y, p1W, p1H, 4 * scale);
    ctx.clip();
    ctx.drawImage(ttUI, p1X, p1Y, p1W, p1H);
    ctx.restore();
    ctx.restore();

    // Overlapping Right-Bottom Dark-Mode Temporal Nexus UI plate (tucked cleanly into empty cream space below LAUNCH button)
    const p2W = 790 * scale;
    const p2H = Math.round(p2W * (paradoxUI.naturalHeight / paradoxUI.naturalWidth));
    const p2X = W - padX - p2W;
    const p2Y = H - 118 * scale - p2H;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = 52 * scale;
    ctx.shadowOffsetY = 24 * scale;
    ctx.fillStyle = "#d8ceb9";
    drawRoundedRect(ctx, p2X - 7 * scale, p2Y - 7 * scale, p2W + 14 * scale, p2H + 14 * scale, 8 * scale);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save();
    drawRoundedRect(ctx, p2X, p2Y, p2W, p2H, 4 * scale);
    ctx.clip();
    ctx.drawImage(paradoxUI, p2X, p2Y, p2W, p2H);
    ctx.restore();
    ctx.restore();

    const tagX = p2X + 14 * scale;
    const tagY = p2Y - 34 * scale;
    ctx.save();
    ctx.fillStyle = BRAND.amber;
    ctx.fillRect(tagX, tagY, 260 * scale, 26 * scale);
    drawCrispKicker(ctx, "93 CURATED PARADOXES", tagX + 14 * scale, tagY + 13 * scale, 11.5 * scale, BRAND.inkDeep, {
      tracking: 0.14,
    });
    ctx.restore();

    if (spec.stats) {
      drawDossierFooterStats(ctx, W, H, padX, spec.stats, spec.accent || BRAND.amberBright, spec.slideIndex || "02", TOTAL_SLIDES, scale);
    }
    return;
  }

  // ── 15. SLIDE 03: MULTIPLE MATCHDAY PORTRAITS + 5-STAGE SEASON ROADMAP (1920 × 1080) ──
  if (spec.kind === "screenshot_wide") {
    const [roadmapImg, ...avatarImgs] = await Promise.all([
      loadImage(spec.src),
      ...SHOWCASE_AVATARS.map((profile) => renderShowcaseAvatarImage(profile)),
    ]);

    // Unique deep slate-charcoal studio canvas (no repeated dossier desk backdrop)
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.34, 100 * scale, W * 0.5, H * 0.5, W * 0.85);
    bg.addColorStop(0, "#1f2933");
    bg.addColorStop(0.58, "#13171b");
    bg.addColorStop(1, "#0d0f12");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle crisp architectural dot grid
    ctx.save();
    ctx.fillStyle = "rgba(246, 240, 227, 0.055)";
    for (let x = 64; x < W / scale - 40; x += 48) {
      for (let y = 180; y < H / scale - 80; y += 48) {
        ctx.fillRect(x * scale, y * scale, 2 * scale, 2 * scale);
      }
    }
    ctx.restore();

    const padX = 88 * scale;
    drawSlideHeader(ctx, W, padX, 44 * scale, spec, scale);

    // Showcase row: 5 distinct real in-game Matchday Portrait cards spanning edge-to-edge
    const cardGap = 26 * scale;
    const availW = W - padX * 2;
    const cardW = (availW - cardGap * 4) / 5; // 328px at 1920w
    const cardH = 398 * scale;
    const rowBaseY = 210 * scale;

    SHOWCASE_AVATARS.forEach((profile, idx) => {
      const cx = padX + idx * (cardW + cardGap);
      // Subtle architectural wave elevation (center card slightly proud)
      const lift = idx === 2 ? -10 * scale : idx === 1 || idx === 3 ? -4 * scale : 0;
      drawMatchdayPortraitCard(ctx, avatarImgs[idx], profile, cx, rowBaseY + lift, cardW, cardH, scale);
    });

    // Bottom split band: left customization highlights + right 5-Stage Season Tactical Roadmap
    const bandTop = 646 * scale;
    const bandBot = 964 * scale;
    const bandH = bandBot - bandTop;

    // Right plate: crisp 5-Stage Season Tactical Roadmap
    const roadmapRatio = roadmapImg.naturalWidth / roadmapImg.naturalHeight;
    let rH = bandH;
    let rW = Math.round(rH * roadmapRatio);
    if (rW > 1020 * scale) {
      rW = 1020 * scale;
      rH = Math.round(rW / roadmapRatio);
    }
    const rX = W - padX - rW;
    const rY = bandTop + (bandH - rH) / 2;

    // Left architectural customization highlights
    const leftW = rX - padX - 58 * scale;
    const features = [
      { accent: BRAND.emeraldBright, kicker: "FACE, HAIR & BEARDS", title: "ENDLESS PORTRAIT COMBINATIONS", desc: "10 skin tones, 25+ hairstyles, clean beards, face shapes & expressions." },
      { accent: BRAND.amberBright, kicker: "AUTHENTIC DETAILS", title: "CLUB KITS, BUILDS & AGING", desc: "Live club & national jerseys, captain bands & gray-hair progression." },
      { accent: "#cfb382", kicker: "CAREER PROGRESSION", title: "35 ATTRIBUTES & 5 STAGES", desc: "Shape every campaign from early blitz to continental peak." },
    ];
    const rowStep = (bandH + 8 * scale) / 3;
    features.forEach((item, idx) => {
      const fy = bandTop + idx * rowStep + 4 * scale;
      ctx.save();
      ctx.strokeStyle = BRAND.rule;
      ctx.lineWidth = Math.max(1, 1.2 * scale);
      ctx.beginPath();
      ctx.moveTo(padX, fy);
      ctx.lineTo(padX + leftW, fy);
      ctx.stroke();

      ctx.fillStyle = item.accent;
      ctx.fillRect(padX, fy - 1 * scale, 34 * scale, 3 * scale);

      drawCrispKicker(ctx, item.kicker, padX, fy + 20 * scale, 11 * scale, item.accent, { tracking: 0.16 });
      ctx.font = `700 ${Math.round(21 * scale)}px "Oswald", sans-serif`;
      setSpacing(ctx, `${Math.round(1.0 * scale)}px`);
      ctx.fillStyle = BRAND.cream;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(item.title, padX, fy + 38 * scale, leftW);

      ctx.font = `500 ${Math.round(15 * scale)}px "Plus Jakarta Sans", sans-serif`;
      setSpacing(ctx, "0px");
      ctx.fillStyle = BRAND.creamMuted;
      ctx.fillText(item.desc, padX, fy + 68 * scale, leftW);
      ctx.restore();
    });

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
    ctx.shadowBlur = 46 * scale;
    ctx.shadowOffsetY = 20 * scale;
    ctx.fillStyle = "#ebe2cf";
    drawRoundedRect(ctx, rX - 7 * scale, rY - 7 * scale, rW + 14 * scale, rH + 14 * scale, 8 * scale);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save();
    drawRoundedRect(ctx, rX, rY, rW, rH, 4 * scale);
    ctx.clip();
    ctx.drawImage(roadmapImg, rX, rY, rW, rH);
    ctx.restore();

    const chipW = 286 * scale;
    ctx.fillStyle = BRAND.emeraldBright;
    ctx.fillRect(rX + rW - chipW, rY - 32 * scale, chipW, 25 * scale);
    drawCrispKicker(ctx, "5-STAGE SEASON ROADMAP", rX + rW - chipW + 12 * scale, rY - 19.5 * scale, 11 * scale, BRAND.inkDeep, {
      tracking: 0.14,
    });
    ctx.restore();

    if (spec.stats && spec.stats.length > 0) {
      drawDossierFooterStats(
        ctx,
        W,
        H,
        padX,
        spec.stats,
        spec.accent || BRAND.amberBright,
        spec.slideIndex || "03",
        spec.totalSlides || TOTAL_SLIDES,
        scale
      );
    }
    return;
  }

  // ── 16. SLIDE 05: OFF-PITCH LIFE, MEDIA & SOCIAL WORLD (1920 × 1080) ──
  if (spec.kind === "screenshot_split") {
    const shotImg = await loadImage(spec.src);

    // Unique deep burgundy-espresso editorial magazine canvas (no repeated desk photo)
    const bg = ctx.createRadialGradient(W * 0.78, H * 0.36, 120 * scale, W * 0.5, H * 0.5, W * 0.85);
    bg.addColorStop(0, "#2c1b1d");
    bg.addColorStop(0.55, "#191314");
    bg.addColorStop(1, "#100c0d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle crisp magazine frame border
    ctx.save();
    ctx.strokeStyle = "rgba(246, 240, 227, 0.14)";
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.strokeRect(42 * scale, 42 * scale, W - 84 * scale, H - 84 * scale);
    ctx.restore();

    const padX = 96 * scale;
    const accent = spec.accent || BRAND.amberBright;

    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    drawAuthenticLegacyCrest(ctx, padX, 74 * scale, 84 * scale);
    drawCrispKicker(ctx, spec.kicker || "", padX, 224 * scale, 15 * scale, accent, {
      withBar: true,
      tracking: 0.16,
    });

    ctx.font = `700 ${Math.round(74 * scale)}px "Oswald", sans-serif`;
    setSpacing(ctx, `${Math.round(1.4 * scale)}px`);
    ctx.fillStyle = BRAND.cream;
    const words = (spec.headline || spec.title).split(" ");
    const line1 = words.slice(0, 2).join(" ");
    const line2 = words.slice(2).join(" ");
    ctx.fillText(line1, padX, 256 * scale);
    if (line2) ctx.fillText(line2, padX, 338 * scale);

    ctx.font = `500 ${Math.round(23 * scale)}px "Plus Jakarta Sans", sans-serif`;
    setSpacing(ctx, "0px");
    ctx.fillStyle = BRAND.creamMuted;
    drawWrappedText(ctx, spec.subline || "", padX, 448 * scale, 530 * scale, 35 * scale);

    if (spec.stats) {
      let sy = 640 * scale;
      for (const st of spec.stats) {
        ctx.strokeStyle = BRAND.rule;
        ctx.lineWidth = Math.max(1, 1.2 * scale);
        ctx.beginPath();
        ctx.moveTo(padX, sy - 12 * scale);
        ctx.lineTo(padX + 460 * scale, sy - 12 * scale);
        ctx.stroke();

        ctx.font = `700 ${Math.round(32 * scale)}px "Oswald", sans-serif`;
        setSpacing(ctx, `${Math.round(1.4 * scale)}px`);
        ctx.fillStyle = accent;
        ctx.fillText(st.value, padX, sy);

        ctx.font = `600 ${Math.round(17 * scale)}px "Plus Jakarta Sans", sans-serif`;
        setSpacing(ctx, "0px");
        ctx.fillStyle = BRAND.creamMuted;
        ctx.fillText(st.label, padX + 190 * scale, sy + 9 * scale);
        sy += 64 * scale;
      }
    }

    drawCrispKicker(
      ctx,
      `FOOTBALL LEGACY · PLATE ${spec.slideIndex || "05"} / ${TOTAL_SLIDES}`,
      padX,
      H - 64 * scale,
      14 * scale,
      BRAND.creamDim,
      { tracking: 0.16 }
    );
    ctx.restore();

    // Right column: Clean 0°-straight Live Social Chatter & Breaking Transfer Feed + 3-column Lifestyle World highlights underneath
    const rightColW = 1070 * scale;
    const rightColX = W - padX - rightColW;
    const shotMaxH = 668 * scale;
    const rImg = shotImg.naturalWidth / shotImg.naturalHeight;
    let drawW = rightColW;
    let drawH = drawW / rImg;
    if (drawH > shotMaxH) {
      drawH = shotMaxH;
      drawW = drawH * rImg;
    }

    const bx = rightColX + (rightColW - drawW) / 2;
    const by = 96 * scale;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.82)";
    ctx.shadowBlur = 50 * scale;
    ctx.shadowOffsetY = 22 * scale;
    ctx.fillStyle = "#ebe2cf";
    drawRoundedRect(ctx, bx - 9 * scale, by - 9 * scale, drawW + 18 * scale, drawH + 18 * scale, 10 * scale);
    ctx.fill();
    ctx.shadowColor = "transparent";

    ctx.save();
    drawRoundedRect(ctx, bx, by, drawW, drawH, 4 * scale);
    ctx.clip();
    ctx.drawImage(shotImg, bx, by, drawW, drawH);
    ctx.restore();
    ctx.restore();

    // Crisp 3-column architectural Lifestyle World strip underneath the social feed screenshot
    const stripY = by + drawH + 54 * scale;
    const stripGap = 28 * scale;
    const colW = (drawW - stripGap * 2) / 3;
    const extras = [
      { kicker: "SUMMER RETREATS", title: "8 GLOBAL DESTINATIONS", desc: "Off-season recovery trips, morale boosts & Injury Shield perks." },
      { kicker: "LUXURY & ROMANCE", title: "ASSETS, DATING & WEDDINGS", desc: "Era-authentic cars, watches, villas, endorsements & relationships." },
      { kicker: "26 THEMES", title: "CUSTOM VISUAL STYLE", desc: "Vintage Paper, Midnight Scholar, Floodlight Navy & Carbon OLED." },
    ];
    extras.forEach((item, idx) => {
      const fx = bx + idx * (colW + stripGap);
      ctx.save();
      ctx.strokeStyle = BRAND.ruleStrong;
      ctx.lineWidth = Math.max(1, 1.4 * scale);
      ctx.beginPath();
      ctx.moveTo(fx, stripY);
      ctx.lineTo(fx + colW, stripY);
      ctx.stroke();

      ctx.fillStyle = idx === 1 ? BRAND.emeraldBright : BRAND.amberBright;
      ctx.fillRect(fx, stripY - 1 * scale, 36 * scale, 3 * scale);

      drawCrispKicker(ctx, item.kicker, fx, stripY + 22 * scale, 11.5 * scale, idx === 1 ? BRAND.emeraldBright : BRAND.amberBright, {
        tracking: 0.16,
      });
      ctx.font = `700 ${Math.round(22 * scale)}px "Oswald", sans-serif`;
      setSpacing(ctx, `${Math.round(1.1 * scale)}px`);
      ctx.fillStyle = BRAND.cream;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(item.title, fx, stripY + 42 * scale);

      ctx.font = `500 ${Math.round(15 * scale)}px "Plus Jakarta Sans", sans-serif`;
      setSpacing(ctx, "0px");
      ctx.fillStyle = BRAND.creamMuted;
      drawWrappedText(ctx, item.desc, fx, stripY + 74 * scale, colW, 22 * scale);
      ctx.restore();
    });
  }
}

async function exportCanvasAsPng(spec: AssetSpec): Promise<void> {
  const offscreen = document.createElement("canvas");
  await renderAssetToCanvas(offscreen, spec, 1);
  return new Promise((resolve, reject) => {
    offscreen.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not generate PNG"));
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = spec.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      resolve();
    }, "image/png");
  });
}

const CHECKER_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg, #252019 25%, transparent 25%), linear-gradient(-45deg, #252019 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #252019 75%), linear-gradient(-45deg, transparent 75%, #252019 75%)",
  backgroundSize: "18px 18px",
  backgroundPosition: "0 0, 0 9px, 9px -9px, -9px 0px",
  backgroundColor: "#171410",
};

const AssetPreviewCanvas: React.FC<{
  spec: AssetSpec;
  previewScale: number;
  className?: string;
}> = React.memo(({ spec, previewScale, className }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderAssetToCanvas(canvas, spec, previewScale)
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [spec, previewScale]);

  return (
    <div
      style={spec.transparent ? CHECKER_STYLE : undefined}
      className={`relative overflow-hidden ${spec.transparent ? "" : "bg-[#171410]"} ${className || ""}`}
    >
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#171410]/85 text-[#8a7864]">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={`block w-full h-full ${
          spec.transparent ? "object-contain p-2" : "object-cover"
        } transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
});
AssetPreviewCanvas.displayName = "AssetPreviewCanvas";

const STORE_NOTES_SECTIONS = {
  shortDescription:
    "Rewrite 76 years of football history from 1950 to 2026. Switch across 7 playable modes—Player Career, Agent, Scout, Time Traveler, Legend Draft, Sandbox & Quiz—with 62 leagues, 665 clubs, 723 legends, 93 paradox timelines, realistic stats, and rich off-pitch lifestyle systems.",
  aboutMarkdown: `Football Legacy is a deep historical football simulation and interactive archive spanning 1950 to 2026. Built for fans who love realistic career arcs, authentic league histories, and bold "what-if" storytelling, every competition, cup format, supercup, club strength, and era rule shifts as time moves forward.

SEVEN COMPLETE WAYS TO PLAY
1. Career Journey — Customize your matchday portrait card, train 35 tracked attributes, fight for starting XI minutes, win domestic & international honors, and chase GOAT immortality.
2. Agent Career — Sign rising talent, negotiate blockbuster transfers, handle player happiness and contracts, and grow a global agency across six continents.
3. Scout Career — Establish regional academy hubs, track teenage wonderkids across 720+ prospects, file scouting dossiers, and lead club recruitment.
4. Time Traveler (Temporal Nexus) — Drop any of 723 legends or modern stars into any club from 1950 to 2026, or launch 93 curated historical & paradox scenarios.
5. Legend Draft — Draft attributes and traits from all-time greats to forge a bespoke prodigy before simulating their career.
6. What-If Sandbox — Craft alternate football timelines, tweak destinations and starting ages, and see how history unfolds.
7. Quiz Arena — Test your football memory across Gauntlet, Millionaire, and era-specific trivia challenges.

BUILT FOR FOOTBALL OBSESSIVES
• Authentic Era Rules & Brackets (1950–2026): 62 leagues, 39 countries, 665+ historical clubs with accurate point eras, domestic cups, supercups, and continental knockout brackets.
• Realistic Zero-Sum Simulation Engine: Accurate Team XI averages, balanced league tables, rare legendary seasons driven by player impact, and a 50× Monte Carlo Simulation Lab.
• Life Beyond the Pitch: Off-season summer retreats across 8 global destinations with Injury Shield perks, era-authentic luxury assets (cars, watches, homes), dating & relationships, endorsements, and media/social headlines.
• Deep Archive & Customization: 115 achievements, multi-slot career archive, Hall of Fame records, and 26 visual themes (Vintage Paper, Midnight Scholar, Floodlight Navy, Carbon OLED).`,
  steamBbcode: `[h2]Rewrite 76 Years of Football History (1950–2026)[/h2]
[b]Football Legacy[/b] is a deep historical football simulation and interactive archive spanning eight decades of the beautiful game. Every league size, point system, domestic cup, supercup, and continental bracket adapts to the real era you play in.

[h2]Seven Complete Game Modes[/h2]
[list]
[*] [b]Career Journey:[/b] Customize your matchday portrait, train 35 tracked attributes, fight for club & international honors, and chase GOAT status.
[*] [b]Agent Career:[/b] Sign rising stars, negotiate blockbuster transfers, and build a global talent agency across 6 continents.
[*] [b]Scout Career:[/b] Build regional academy hubs, unearth teenage wonderkids from 720+ prospects, and deliver match dossiers.
[*] [b]Time Traveler (Temporal Nexus):[/b] Place any of 723 legends & modern stars into any club from 1950–2026, or play 93 curated paradox timelines.
[*] [b]Legend Draft:[/b] Draft attributes from iconic greats to build your custom prodigy.
[*] [b]What-If Sandbox:[/b] Design alternate football histories with custom eras, clubs, and starting ages.
[*] [b]Quiz Arena:[/b] Master football trivia across Gauntlet, Millionaire, and era challenges.
[/list]

[h2]Key Features[/h2]
[list]
[*] [b]62 Leagues · 39 Countries · 665+ Historical Clubs[/b] with era-accurate cups, supercups, and knockout brackets.
[*] [b]723 Legends & Modern Stars[/b] with age-curved ratings, peak years, and historical context.
[*] [b]93 Curated Paradox Scenarios[/b] exploring sliding-doors transfers, dynasties, and rival histories.
[*] [b]Realistic Zero-Sum Engine & 50× Monte Carlo Lab[/b] for believable league tables, rare legendary seasons, and accurate Team XI averages.
[*] [b]Off-Season Lifestyle World:[/b] Summer retreats across 8 global destinations, Injury Shield perks, era-authentic luxury assets, relationships, endorsements, and media headlines.
[*] [b]115 Achievements, Multi-Slot Career Archive & 26 Visual Themes[/b] including Vintage Paper, Midnight Scholar, Floodlight Navy, and Carbon OLED.
[/list]`,
  systemRequirements: `WEB BROWSER EDITION
Minimum: Chrome 100+ / Edge 100+ / Firefox 100+ / Safari 15.4+ · Dual-core 2.0 GHz · 4 GB RAM · 1280×720 display · ~50 MB local storage
Recommended: Latest 64-bit Chrome/Edge/Firefox · Quad-core 2.5 GHz+ · 8 GB RAM · 1920×1080 display

WINDOWS DESKTOP EDITION (Portable Electron Build)
Minimum: Windows 10 (64-bit) · Dual-core 2.0 GHz · 4 GB RAM · Integrated GPU (Chromium hardware accel) · 300 MB disk space
Recommended: Windows 10/11 (64-bit) · Quad-core 2.8 GHz+ · 8 GB RAM · Dedicated or modern integrated GPU · 500 MB SSD`,
  tags: "Football (Soccer), Sports, Simulation, Management, Historical, Singleplayer, 2D, Text-Based, Alternate History, Sandbox, Trivia, Strategy, Replay Value, Indie, Stat-Heavy",
};

function StoreNotesPanel() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    }
  };

  const handleDownloadNotes = async () => {
    try {
      const res = await fetch("/assets/presskit/STEAM_STORE_NOTES.md");
      if (!res.ok) throw new Error("fetch failed");
      const text = await res.text();
      const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "STEAM_STORE_NOTES.md";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch {
      const fallback = `# Football Legacy — Steam & Web Library Store Notes\n\n## Short Description\n${STORE_NOTES_SECTIONS.shortDescription}\n\n## About This Game\n${STORE_NOTES_SECTIONS.aboutMarkdown}\n\n## Steam BBCode\n${STORE_NOTES_SECTIONS.steamBbcode}\n\n## System Requirements\n${STORE_NOTES_SECTIONS.systemRequirements}\n\n## Steam Tags\n${STORE_NOTES_SECTIONS.tags}\n`;
      const blob = new Blob([fallback], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "STEAM_STORE_NOTES.md";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
  };

  const CopyBtn = ({ id, text }: { id: string; text: string }) => {
    const done = copiedKey === id;
    return (
      <button
        type="button"
        onClick={() => handleCopy(id, text)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#c9bba4]/25 hover:bg-[#d97706] hover:text-[#171410] hover:border-[#d97706] text-xs font-medium text-[#d5cbb6] transition-colors cursor-pointer"
      >
        {done ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{done ? "Copied" : "Copy"}</span>
      </button>
    );
  };

  const screenshotSlides = PRESS_KIT_ASSETS.filter((a) => a.category === "screenshots");

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bg-[#1b1712] border border-[#c9bba4]/20">
        <div>
          <h3 className="text-base font-bold text-[#f5efe2] font-['Oswald',sans-serif] uppercase tracking-wide">
            STEAM_STORE_NOTES.md — Ready to Paste
          </h3>
          <p className="mt-1 text-xs text-[#a89a84]">
            Saved in your project root and presskit folder. Copy any section below or download the complete Markdown file.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadNotes}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#d97706] hover:bg-[#ea9423] text-[#171410] text-xs font-bold transition-colors cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Download STEAM_STORE_NOTES.md</span>
        </button>
      </div>

      {/* Short Description */}
      <section className="p-5 rounded-xl bg-[#1b1712] border border-[#c9bba4]/15 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold text-[#f5efe2]">Short Description (Steamworks)</h4>
            <p className="text-xs font-mono text-[#ea9423] tabular-nums">
              {STORE_NOTES_SECTIONS.shortDescription.length} / 300 characters
            </p>
          </div>
          <CopyBtn id="short" text={STORE_NOTES_SECTIONS.shortDescription} />
        </div>
        <p className="text-sm text-[#e7decb] leading-relaxed bg-[#14110e] p-4 rounded-lg border border-[#c9bba4]/10">
          {STORE_NOTES_SECTIONS.shortDescription}
        </p>
      </section>

      {/* Full Description */}
      <section className="p-5 rounded-xl bg-[#1b1712] border border-[#c9bba4]/15 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold text-[#f5efe2]">Full Description — About This Game</h4>
            <p className="text-xs text-[#a89a84]">Plain text / itch.io / Playnite &amp; web library ready</p>
          </div>
          <CopyBtn id="about" text={STORE_NOTES_SECTIONS.aboutMarkdown} />
        </div>
        <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-[#d8ceb9] leading-relaxed bg-[#14110e] p-4 rounded-lg border border-[#c9bba4]/10 max-h-72 overflow-y-auto">
          {STORE_NOTES_SECTIONS.aboutMarkdown}
        </pre>
      </section>

      {/* Steam BBCode */}
      <section className="p-5 rounded-xl bg-[#1b1712] border border-[#c9bba4]/15 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold text-[#f5efe2]">Steamworks BBCode Format</h4>
            <p className="text-xs text-[#a89a84]">Paste straight into Steamworks &ldquo;About This Game&rdquo;</p>
          </div>
          <CopyBtn id="bbcode" text={STORE_NOTES_SECTIONS.steamBbcode} />
        </div>
        <pre className="whitespace-pre-wrap font-mono text-xs text-[#c9bba4] leading-relaxed bg-[#14110e] p-4 rounded-lg border border-[#c9bba4]/10 max-h-60 overflow-y-auto">
          {STORE_NOTES_SECTIONS.steamBbcode}
        </pre>
      </section>

      {/* Requirements & Tags */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-5 rounded-xl bg-[#1b1712] border border-[#c9bba4]/15 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-sm font-semibold text-[#f5efe2]">System Requirements</h4>
            <CopyBtn id="reqs" text={STORE_NOTES_SECTIONS.systemRequirements} />
          </div>
          <pre className="whitespace-pre-wrap font-mono text-xs text-[#d8ceb9] leading-relaxed bg-[#14110e] p-4 rounded-lg border border-[#c9bba4]/10">
            {STORE_NOTES_SECTIONS.systemRequirements}
          </pre>
        </section>

        <section className="p-5 rounded-xl bg-[#1b1712] border border-[#c9bba4]/15 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-sm font-semibold text-[#f5efe2]">Suggested Steam Tags (15)</h4>
            <CopyBtn id="tags" text={STORE_NOTES_SECTIONS.tags} />
          </div>
          <p className="text-xs text-[#d8ceb9] leading-relaxed bg-[#14110e] p-3.5 rounded-lg border border-[#c9bba4]/10 font-mono">
            {STORE_NOTES_SECTIONS.tags}
          </p>
          <div className="pt-2 border-t border-[#c9bba4]/12 space-y-1.5 text-xs text-[#a89a84]">
            <div className="font-semibold text-[#f5efe2]">5-Image Steam Library Carousel Plan</div>
            {screenshotSlides.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-[#ea9423]">{s.slideIndex}. {s.title}</span>
                <span className="text-[#8a7864]">1920×1080</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function SteamLibraryMockup() {
  const hero = PRESS_KIT_ASSETS.find((a) => a.id === "steam-library-hero")!;
  const logo = PRESS_KIT_ASSETS.find((a) => a.id === "steam-library-logo")!;
  const capsule = PRESS_KIT_ASSETS.find((a) => a.id === "steam-library-capsule")!;
  const header = PRESS_KIT_ASSETS.find((a) => a.id === "steam-header-capsule")!;
  const small = PRESS_KIT_ASSETS.find((a) => a.id === "steam-small-capsule")!;
  const shots = PRESS_KIT_ASSETS.filter((a) => a.category === "screenshots");
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const featuredShot = shots[activeSlideIdx] || shots[0];

  return (
    <div className="space-y-8">
      <div className="rounded-xl overflow-hidden border border-[#c9bba4]/20 bg-[#120f0c] shadow-2xl">
        <div className="relative w-full aspect-[1920/620] overflow-hidden bg-[#191610]">
          <AssetPreviewCanvas spec={hero} previewScale={0.7} className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#120f0c] via-transparent to-black/15 pointer-events-none" />
          <div className="absolute left-5 sm:left-10 bottom-4 sm:bottom-8 w-[42%] sm:w-[34%] max-w-[430px] pointer-events-none">
            <AssetPreviewCanvas spec={logo} previewScale={0.6} className="w-full aspect-[16/9] !bg-transparent" />
          </div>
        </div>

        <div className="px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#c9bba4]/15 bg-[#1a1612]">
          <div className="flex items-center gap-5">
            <div className="px-7 py-2.5 rounded-md bg-[#d97706] text-[#171410] font-bold text-sm tracking-wide font-['Oswald',sans-serif] uppercase">
              PLAY
            </div>
            <div className="text-xs text-[#d5cbb6] space-y-0.5">
              <div className="text-[#f5efe2] font-semibold">Football Legacy</div>
              <div className="font-mono tabular-nums text-[#a89a84]">7 Modes · 62 Leagues · 665 Clubs · 1950–2026</div>
            </div>
          </div>
          <div className="text-xs text-[#8a7864] font-mono tabular-nums">
            Live preview: Hero (1920×620) + Transparent Logo (1280×720) + 5 Carousel Slides
          </div>
        </div>

        {/* Interactive 5-Slide Steam Carousel Preview */}
        <div className="p-5 sm:p-8 space-y-4 bg-[#120f0c]">
          <div className="rounded-lg overflow-hidden border border-[#c9bba4]/20 shadow-xl">
            <AssetPreviewCanvas spec={featuredShot} previewScale={0.65} className="w-full aspect-[16/9]" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {shots.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSlideIdx(idx)}
                className={`rounded-md overflow-hidden border-2 transition-all cursor-pointer text-left ${
                  idx === activeSlideIdx
                    ? "border-[#ea9423] ring-1 ring-[#ea9423]/50"
                    : "border-[#c9bba4]/15 opacity-75 hover:opacity-100"
                }`}
              >
                <AssetPreviewCanvas spec={s} previewScale={0.28} className="w-full aspect-[16/9]" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-4 rounded-xl border border-[#c9bba4]/20 bg-[#171410] p-5">
          <div className="text-xs font-mono text-[#a89a84] mb-3">
            Library Grid Capsule · 600 × 900
          </div>
          <div className="max-w-[260px] mx-auto rounded-lg overflow-hidden shadow-2xl border border-[#c9bba4]/20">
            <AssetPreviewCanvas spec={capsule} previewScale={0.65} className="w-full aspect-[2/3]" />
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-xl border border-[#c9bba4]/20 bg-[#171410] p-5">
            <div className="text-xs font-mono text-[#a89a84] mb-3">
              Store Header / Wide Grid · 920 × 430
            </div>
            <div className="rounded-lg overflow-hidden shadow-xl border border-[#c9bba4]/20">
              <AssetPreviewCanvas spec={header} previewScale={0.85} className="w-full aspect-[920/430]" />
            </div>
          </div>

          <div className="rounded-xl border border-[#c9bba4]/20 bg-[#171410] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono text-[#a89a84]">
                Search Dropdown Small Capsule · 462 × 174
              </div>
              <p className="text-xs text-[#8a7864] max-w-xs">
                Condensed Oswald masthead stays crisp and unmistakable even in compact store rows.
              </p>
            </div>
            <div className="w-full sm:w-[320px] shrink-0 rounded-md overflow-hidden shadow-lg border border-[#c9bba4]/20">
              <AssetPreviewCanvas spec={small} previewScale={1} className="w-full aspect-[462/174]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PressKitGalleryModal({
  isOpen,
  onClose,
}: PressKitGalleryModalProps) {
  const [activeTab, setActiveTab] = useState<AssetCategory>("all");
  const [previewSpec, setPreviewSpec] = useState<AssetSpec | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(() => new Set());
  const [batchRunning, setBatchRunning] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (previewSpec) setPreviewSpec(null);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, previewSpec]);

  const exportableAssets = useMemo(() => {
    if (activeTab === "all" || activeTab === "live_preview" || activeTab === "store_notes") return PRESS_KIT_ASSETS;
    return PRESS_KIT_ASSETS.filter((a) => a.category === activeTab);
  }, [activeTab]);

  const libraryAssets = useMemo(
    () => PRESS_KIT_ASSETS.filter((a) => a.category === "steam_library"),
    []
  );
  const capsuleAssets = useMemo(
    () => PRESS_KIT_ASSETS.filter((a) => a.category === "store_capsules"),
    []
  );
  const screenshotAssets = useMemo(
    () => PRESS_KIT_ASSETS.filter((a) => a.category === "screenshots"),
    []
  );

  const handleDownload = async (spec: AssetSpec) => {
    if (downloadingId) return;
    setDownloadingId(spec.id);
    try {
      await exportCanvasAsPng(spec);
      setDownloadedIds((prev) => {
        const next = new Set(prev);
        next.add(spec.id);
        return next;
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadAll = async () => {
    if (batchRunning) return;
    setBatchRunning(true);
    try {
      for (const spec of exportableAssets) {
        setDownloadingId(spec.id);
        await exportCanvasAsPng(spec);
        setDownloadedIds((prev) => {
          const next = new Set(prev);
          next.add(spec.id);
          return next;
        });
        await new Promise((r) => window.setTimeout(r, 240));
      }
    } finally {
      setDownloadingId(null);
      setBatchRunning(false);
    }
  };

  const renderCard = (spec: AssetSpec, spanClass = "") => {
    const isDone = downloadedIds.has(spec.id);
    const isBusy = downloadingId === spec.id;
    const aspectStyle: React.CSSProperties = {
      aspectRatio: `${spec.exportWidth} / ${spec.exportHeight}`,
    };

    return (
      <article
        key={spec.id}
        className={`group flex flex-col bg-[#1b1712] border border-[#c9bba4]/15 rounded-xl overflow-hidden transition-colors hover:border-[#d97706]/60 ${spanClass}`}
      >
        <button
          type="button"
          onClick={() => setPreviewSpec(spec)}
          style={aspectStyle}
          className="relative w-full text-left cursor-zoom-in overflow-hidden bg-[#171410]"
        >
          {/* Higher preview render scale for razor-sharp typography */}
          <AssetPreviewCanvas
            spec={spec}
            previewScale={spec.exportWidth >= 1800 ? 0.65 : spec.exportWidth >= 1000 ? 0.75 : 1}
            className="w-full h-full"
          />
          <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-3 top-3 inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#120f0c]/85 text-[#f5efe2] border border-[#c9bba4]/25">
            <Maximize2 className="w-3.5 h-3.5" />
          </span>
        </button>

        <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
          <div>
            <h4 className="text-sm font-semibold text-[#f5efe2]">{spec.title}</h4>
            <p className="mt-0.5 text-xs text-[#ea9423] font-mono tabular-nums">
              {spec.platformSpec} · {spec.dimensionsLabel} px
            </p>
            <p className="mt-1.5 text-xs text-[#a89a84] leading-relaxed">
              {spec.usage}
            </p>
          </div>
          <div className="flex items-center gap-2 pt-2.5 border-t border-[#c9bba4]/12">
            <button
              type="button"
              onClick={() => handleDownload(spec)}
              disabled={isBusy}
              className="inline-flex items-center justify-center gap-1.5 flex-1 px-3 py-2 rounded-md bg-[#26201a] hover:bg-[#d97706] hover:text-[#171410] text-xs font-semibold text-[#f5efe2] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isBusy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isDone ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{isBusy ? "Exporting..." : isDone ? "Downloaded" : "Download PNG"}</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewSpec(spec)}
              className="px-3 py-2 rounded-md border border-[#c9bba4]/20 hover:bg-[#26201a] text-xs font-medium text-[#d5cbb6] transition-colors cursor-pointer"
            >
              Preview
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="press-kit-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/82 backdrop-blur-sm p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[1320px] max-h-[92vh] flex flex-col rounded-xl bg-[#14110e] text-[#f5efe2] border border-[#c9bba4]/20 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-7 py-5 border-b border-[#c9bba4]/15 bg-[#191511]">
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold tracking-wide text-[#f5efe2] font-['Oswald',sans-serif] uppercase">
                  Football Legacy — Steam &amp; Web Library Kit
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#a89a84]">
                  15 high-resolution PNG exports · 5-image Steam carousel (1 modes + 4 features) · Ready-to-paste store notes
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={handleDownloadAll}
                  disabled={batchRunning}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#d97706] hover:bg-[#ea9423] disabled:opacity-60 text-[#171410] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  {batchRunning ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>
                    {batchRunning
                      ? "Exporting PNGs..."
                      : `Download Pack (${exportableAssets.length})`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Steam & Web Library Kit"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#c9bba4]/20 hover:bg-[#26201a] text-[#d5cbb6] hover:text-[#f5efe2] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-3 border-b border-[#c9bba4]/12 bg-[#14110e] overflow-x-auto">
              <div className="inline-flex items-center gap-1 p-1 rounded-md bg-[#1f1a14] border border-[#c9bba4]/12 shrink-0">
                {(
                  [
                    { id: "all", label: "All Assets (15)" },
                    { id: "steam_library", label: "Steam Library" },
                    { id: "store_capsules", label: "Store Capsules" },
                    { id: "screenshots", label: "Screenshots (5)" },
                    { id: "live_preview", label: "Live Steam Preview" },
                    { id: "store_notes", label: "Store Notes" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === tab.id
                        ? "bg-[#d97706] text-[#171410] font-semibold"
                        : "text-[#a89a84] hover:text-[#f5efe2]"
                    }`}
                  >
                    {tab.id === "live_preview" && <Eye className="w-3.5 h-3.5" />}
                    {tab.id === "steam_library" && <Layers className="w-3.5 h-3.5" />}
                    {tab.id === "store_notes" && <FileText className="w-3.5 h-3.5" />}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
              <span className="hidden lg:inline text-xs text-[#8a7864] font-mono tabular-nums shrink-0">
                Oswald · JetBrains Mono · Plus Jakarta Sans
              </span>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-10">
              {activeTab === "live_preview" && <SteamLibraryMockup />}
              {activeTab === "store_notes" && <StoreNotesPanel />}

              {(activeTab === "all" || activeTab === "steam_library") && (
                <section>
                  <div className="flex items-baseline justify-between mb-4">
                    <h3 className="text-sm font-semibold text-[#f5efe2] tracking-wide font-['Oswald',sans-serif] uppercase">
                      Steam Library Assets
                    </h3>
                    <span className="text-xs text-[#8a7864] font-mono tabular-nums">
                      Grid Capsule · Hero 31:10 · Transparent Logo · Header
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-4">
                      {renderCard(libraryAssets[0])}
                    </div>
                    <div className="lg:col-span-8 space-y-6">
                      {renderCard(libraryAssets[1])}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {renderCard(libraryAssets[2])}
                        {renderCard(libraryAssets[3])}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {(activeTab === "all" || activeTab === "store_capsules") && (
                <section>
                  <div className="flex items-baseline justify-between mb-4">
                    <h3 className="text-sm font-semibold text-[#f5efe2] tracking-wide font-['Oswald',sans-serif] uppercase">
                      Store &amp; Website Capsules
                    </h3>
                    <span className="text-xs text-[#8a7864] font-mono tabular-nums">
                      Steamworks 2024+ · itch.io · Vector Icon · Poster
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {renderCard(capsuleAssets[0], "md:col-span-2")}
                    {renderCard(capsuleAssets[1])}
                    {renderCard(capsuleAssets[2])}
                    {renderCard(capsuleAssets[3])}
                    {renderCard(capsuleAssets[4])}
                    {renderCard(capsuleAssets[5])}
                  </div>
                </section>
              )}

              {(activeTab === "all" || activeTab === "screenshots") && (
                <section>
                  <div className="flex items-baseline justify-between mb-4">
                    <h3 className="text-sm font-semibold text-[#f5efe2] tracking-wide font-['Oswald',sans-serif] uppercase">
                      Steam Library Carousel (5 Images)
                    </h3>
                    <span className="text-xs text-[#8a7864] font-mono tabular-nums">
                      1920 × 1080 · 1 Modes Collage + 4 Feature Plates
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {screenshotAssets.map((spec) => renderCard(spec))}
                  </div>
                </section>
              )}
            </div>
          </motion.div>

          {/* Full-screen lightbox preview */}
          <AnimatePresence>
            {previewSpec && (
              <motion.div
                key="press-kit-lightbox"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[130] flex flex-col items-center justify-center bg-black/92 backdrop-blur-md p-4 sm:p-8"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewSpec(null);
                }}
              >
                <div
                  className="w-full max-w-[1200px] flex items-center justify-between gap-4 mb-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div>
                    <h3 className="text-base font-semibold text-[#f5efe2]">
                      {previewSpec.title}
                    </h3>
                    <p className="text-xs text-[#ea9423] font-mono tabular-nums">
                      {previewSpec.platformSpec} · {previewSpec.dimensionsLabel} px
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownload(previewSpec)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#d97706] hover:bg-[#ea9423] text-[#171410] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Full Resolution</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewSpec(null)}
                      aria-label="Close preview"
                      className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#c9bba4]/25 hover:bg-[#26201a] text-[#f5efe2] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div
                  className="max-w-[92vw] max-h-[82vh] flex items-center justify-center rounded-xl overflow-hidden border border-[#c9bba4]/25 shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div
                    style={{
                      aspectRatio: `${previewSpec.exportWidth} / ${previewSpec.exportHeight}`,
                      width:
                        previewSpec.exportWidth > previewSpec.exportHeight
                          ? "min(90vw, 1200px)"
                          : "auto",
                      height:
                        previewSpec.exportWidth <= previewSpec.exportHeight
                          ? "min(80vh, 900px)"
                          : "auto",
                    }}
                    className="overflow-hidden"
                  >
                    <AssetPreviewCanvas
                      spec={previewSpec}
                      previewScale={1}
                      className="w-full h-full"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
