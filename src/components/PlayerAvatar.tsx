import React from "react";
import { REAL_MADRID_2000S_PLAYERS } from "../utils/logos";
import { getFaceFitGeometry, getFaceMeshPath } from "./avatar/avatarGeometry";
import { AvatarFacialHair } from "./avatar/AvatarFacialHair";
import { AvatarTattoos } from "./avatar/AvatarTattoos";
import { AvatarHair } from "./avatar/AvatarHair";
import { AvatarFeatures } from "./avatar/AvatarFeatures";
import { AvatarEyes } from "./avatar/AvatarEyes";

export interface AvatarOptions {
  skin: string;
  faceShape?: string;
  bodyShape?: string;
  noseShape?: string;
  earShape?: string;
  hairStyle: string;
  hairColor: string;
  eyeColor?: string;
  eyebrows: string;
  eyes: string;
  facialHair: string;
  mouth: string;
  tattoo?: string;
  accessory: string;
  // Aging & Growth System
  age?: number;
  ageStage?: "youth" | "young-adult" | "prime" | "veteran" | "legend";
  autoAge?: boolean;
  grayIntensity?: number; // 0 to 100
  wrinkleLevel?: number; // 0 to 100
  collarStyle?: "athletic-notch" | "crew" | "v-neck" | "polo" | "modern-tech" | "retro-lace" | "zip-training" | "snood-collar";
  // Photorealistic Portrait Enhancements (Optional, 100% backwards-compatible)
  hairHighlight?: string;
  complexion?: "clear" | "freckles" | "moles" | "scar-brow" | "scar-cheek" | "rosy" | string;
  studioBackdrop?: "broadcast" | "stadium-night" | "tunnel" | "club-tint" | "classic-dark" | string;
  // Expanded Face & Body Sculpting Customizations (Optional, 100% backwards-compatible)
  jawDefinition?: "soft" | "natural" | "defined" | "razor";
  cheekStructure?: "soft" | "balanced" | "high" | "sculpted";
  browThickness?: "light" | "natural" | "bold" | "heavy";
  lipFullness?: "thin" | "balanced" | "full";
  chestBuild?: "compact" | "athletic" | "broad" | "heavy";
  shoulderWidth?: "narrow" | "standard" | "wide" | "broad";
  neckBuild?: "slender" | "balanced" | "thick" | "power";
  physiqueTone?: "natural" | "defined" | "sculpted" | "vascular";
  jerseyFit?: "slim-pro" | "standard" | "retro-loose";
  sleeveStyle?: "short" | "long" | "base-layer" | "rolled";
  baseLayerColor?: "none" | "black" | "white" | "navy" | "crimson" | "club-trim";
  kitExtras?: "none" | "captain-band" | "champions-badge" | "gold-crest" | "gps-vest" | "training-bib";
}

export const DEFAULT_AVATAR: AvatarOptions = {
  skin: "fair",
  faceShape: "oval",
  bodyShape: "athletic",
  noseShape: "straight",
  earShape: "normal",
  hairStyle: "short-crop",
  hairColor: "brown",
  eyeColor: "brown",
  eyebrows: "normal",
  eyes: "normal",
  facialHair: "none",
  mouth: "smile",
  tattoo: "none",
  accessory: "none",
  age: 21,
  ageStage: "young-adult",
  autoAge: true,
  grayIntensity: 0,
  wrinkleLevel: 0,
  collarStyle: "athletic-notch",
  complexion: "clear",
  studioBackdrop: "broadcast",
  jawDefinition: "natural",
  cheekStructure: "balanced",
  browThickness: "natural",
  lipFullness: "balanced",
  chestBuild: "athletic",
  shoulderWidth: "standard",
  neckBuild: "balanced",
  physiqueTone: "defined",
  jerseyFit: "standard",
  sleeveStyle: "short",
  baseLayerColor: "none",
  kitExtras: "none",
};

interface PlayerAvatarProps {
  playerName?: string;
  avatarOpts?: Partial<AvatarOptions>;
  clubName?: string;
  nationName?: string;
  isNationalJersey?: boolean;
  holdingAward?: "none" | "ballondor" | "trophy" | "ballon_dor";
  size?: number | string;
  retired?: boolean;
  sponsorBrand?: string;
  className?: string;
  asCard?: boolean;
  cardBadge?: string;
  position?: string;
  rating?: number;
  age?: number;
  frameShape?: "circle" | "portrait";
}

// Natural Studio-Calibrated Human Skin Tone Profiles (warm subsurface bounce + realistic core shadow hue shift)
const SKIN_PROFILES: Record<string, { base: string; shadow: string; deepShadow: string; highlight: string; lip: string; blush: string; earBlush: string }> = {
  fair: { base: "#ecc2a8", shadow: "#cc9376", deepShadow: "#9f644b", highlight: "#fbe5d6", lip: "#b96a61", blush: "#dc7e72", earBlush: "#e27b6e" },
  pale: { base: "#f3d5c3", shadow: "#d6a48e", deepShadow: "#aa7460", highlight: "#fff1e8", lip: "#c1766e", blush: "#e89f95", earBlush: "#ec998e" },
  tanned: { base: "#d6925e", shadow: "#aa6738", deepShadow: "#7f441d", highlight: "#f2c9a3", lip: "#a4584a", blush: "#c96643", earBlush: "#ce633e" },
  olive: { base: "#c5986b", shadow: "#966b41", deepShadow: "#6d4825", highlight: "#e4c4a2", lip: "#965448", blush: "#b96a41", earBlush: "#bf673c" },
  "light-brown": { base: "#b47846", shadow: "#854f25", deepShadow: "#5c3112", highlight: "#d8a475", lip: "#854337", blush: "#9e4d29", earBlush: "#a44b24" },
  golden: { base: "#ce9146", shadow: "#9b621f", deepShadow: "#6e410d", highlight: "#f0cc96", lip: "#994e3c", blush: "#be6124", earBlush: "#c45f20" },
  bronzed: { base: "#9f6239", shadow: "#723e1c", deepShadow: "#4c240c", highlight: "#c78e64", lip: "#74352a", blush: "#8d3c1b", earBlush: "#943a16" },
  "dark-brown": { base: "#6e3d1e", shadow: "#48230c", deepShadow: "#2b1204", highlight: "#986440", lip: "#55251c", blush: "#652a12", earBlush: "#6b280f" },
  black: { base: "#472414", shadow: "#2b1207", deepShadow: "#160702", highlight: "#72432c", lip: "#361710", blush: "#41190b", earBlush: "#471808" },
  espresso: { base: "#2f170c", shadow: "#1b0b04", deepShadow: "#0c0401", highlight: "#563120", lip: "#240e09", blush: "#2c1006", earBlush: "#310f05" },
  "blue-avatar": { base: "#38bdf8", shadow: "#0284c7", deepShadow: "#0369a1", highlight: "#bae6fd", lip: "#0284c7", blush: "#0284c7", earBlush: "#0284c7" },
  "alien-green": { base: "#4ade80", shadow: "#16a34a", deepShadow: "#15803d", highlight: "#bbf7d0", lip: "#15803d", blush: "#16a34a", earBlush: "#16a34a" },
};

const HAIR_COLORS: Record<string, { base: string; highlight: string; shadow: string; sheen: string }> = {
  brown: { base: "#3b261c", highlight: "#634334", shadow: "#1e120c", sheen: "#8a634f" },
  "dark-espresso": { base: "#241712", highlight: "#452e25", shadow: "#110a07", sheen: "#66483b" },
  "ash-brown": { base: "#57493f", highlight: "#827063", shadow: "#332a24", sheen: "#a89587" },
  black: { base: "#171616", highlight: "#353332", shadow: "#090909", sheen: "#52504f" },
  "dirty-blonde": { base: "#9b7e48", highlight: "#c7ab72", shadow: "#634e26", sheen: "#e0c896" },
  "honey-blonde": { base: "#be8a36", highlight: "#e5ba6a", shadow: "#7c5519", sheen: "#f5d79b" },
  blonde: { base: "#c89624", highlight: "#ecd078", shadow: "#855b10", sheen: "#f9e7a8" },
  "golden-blonde": { base: "#dca92a", highlight: "#f6df8c", shadow: "#9d6c0e", sheen: "#fcf0be" },
  ginger: { base: "#b44a22", highlight: "#e07d4f", shadow: "#73280c", sheen: "#f2a47e" },
  red: { base: "#9b2b1f", highlight: "#d66454", shadow: "#5d150e", sheen: "#eb8b7b" },
  gray: { base: "#6b6e76", highlight: "#a2a6b0", shadow: "#3a3c42", sheen: "#cdd2dc" },
  white: { base: "#e3e5ea", highlight: "#ffffff", shadow: "#adb2bc", sheen: "#ffffff" },
  platinum: { base: "#bcc7d4", highlight: "#f4f8fc", shadow: "#627182", sheen: "#ffffff" },
  "midnight-blue": { base: "#1b2e4b", highlight: "#3c5d8f", shadow: "#0d1829", sheen: "#6b93c9" },
  "neon-blue": { base: "#0891b2", highlight: "#67e8f9", shadow: "#0e7490", sheen: "#a5f3fc" },
  "neon-green": { base: "#16a34a", highlight: "#86efac", shadow: "#14532d", sheen: "#bbf7d0" },
  "neon-pink": { base: "#db2777", highlight: "#f472b6", shadow: "#9d174d", sheen: "#fbcfe8" },
  "neon-purple": { base: "#9333ea", highlight: "#d8b4fe", shadow: "#6b21a8", sheen: "#e9d5ff" },
  "emerald-green": { base: "#059669", highlight: "#34d399", shadow: "#064e3b", sheen: "#6ee7b7" },
  burgundy: { base: "#73152a", highlight: "#b23450", shadow: "#3d0614", sheen: "#d65270" },
  "rose-gold": { base: "#ae6672", highlight: "#e3a6b0", shadow: "#723640", sheen: "#f2c6ce" },
  silver: { base: "#8896a3", highlight: "#d5dfe8", shadow: "#444f59", sheen: "#eef4f8" },
};

const EYE_COLORS: Record<string, { iris: string; inner: string; outer: string; spec: string }> = {
  brown: { iris: "#4e2a13", inner: "#7b4826", outer: "#241106", spec: "#c78e5d" },
  "dark-obsidian": { iris: "#231712", inner: "#422c23", outer: "#0c0705", spec: "#8a6857" },
  blue: { iris: "#2b639c", inner: "#6ca6dc", outer: "#162c4a", spec: "#b8dcf7" },
  "ice-blue": { iris: "#5594c7", inner: "#98ccf2", outer: "#24496e", spec: "#def2ff" },
  green: { iris: "#2e6b46", inner: "#63ab78", outer: "#123320", spec: "#b3dec0" },
  emerald: { iris: "#1f7a58", inner: "#4ec493", outer: "#0c3b29", spec: "#a7f0d2" },
  hazel: { iris: "#785322", inner: "#b8873a", outer: "#33200a", spec: "#e0be78" },
  gray: { iris: "#596878", inner: "#96a6b8", outer: "#252f3b", spec: "#d3dde8" },
  red: { iris: "#9f2222", inner: "#d95050", outer: "#450c0c", spec: "#f29b9b" },
  purple: { iris: "#6a3099", inner: "#a86cd9", outer: "#2f114a", spec: "#dfb8fa" },
  violet: { iris: "#5a429c", inner: "#967ee0", outer: "#24174a", spec: "#d6c8fc" },
  amber: { iris: "#a86014", inner: "#e09a36", outer: "#4d2705", spec: "#f7d488" },
};

// Realistic Matchday Kit Styles mapping
const getJerseyColors = (clubName?: string, nationName?: string, isNational?: boolean) => {
  const cleanClub = clubName?.trim().toLowerCase() || "";
  const cleanNation = nationName?.trim().toLowerCase() || "";

  if (isNational && cleanNation) {
    if (cleanNation.includes("argentina")) return { primary: "#74acdf", secondary: "#ffffff", pattern: "stripes", trim: "#1e3a8a" };
    if (cleanNation.includes("brazil")) return { primary: "#f5d000", secondary: "#008c3a", pattern: "solid", trim: "#008c3a" };
    if (cleanNation.includes("france")) return { primary: "#172554", secondary: "#ffffff", pattern: "solid", trim: "#dc2626" };
    if (cleanNation.includes("england")) return { primary: "#f4f6f9", secondary: "#172554", pattern: "solid", trim: "#dc2626" };
    if (cleanNation.includes("spain")) return { primary: "#b91c1c", secondary: "#eab308", pattern: "solid", trim: "#1e3a8a" };
    if (cleanNation.includes("germany")) return { primary: "#f8fafc", secondary: "#111827", pattern: "germany", trim: "#dc2626" };
    if (cleanNation.includes("italy")) return { primary: "#1d4ed8", secondary: "#ffffff", pattern: "solid", trim: "#eab308" };
    if (cleanNation.includes("portugal")) return { primary: "#991b1b", secondary: "#15803d", pattern: "solid", trim: "#facc15" };
    if (cleanNation.includes("netherlands")) return { primary: "#ea580c", secondary: "#111827", pattern: "solid", trim: "#ffffff" };
    if (cleanNation.includes("belgium")) return { primary: "#881337", secondary: "#111827", pattern: "solid", trim: "#eab308" };
    if (cleanNation.includes("croatia")) return { primary: "#dc2626", secondary: "#ffffff", pattern: "croatia", trim: "#1d4ed8" };
    if (cleanNation.includes("uruguay")) return { primary: "#38bdf8", secondary: "#ffffff", pattern: "solid", trim: "#111827" };
    if (cleanNation.includes("colombia")) return { primary: "#eab308", secondary: "#1d4ed8", pattern: "solid", trim: "#dc2626" };

    const sum = Array.from(cleanNation).reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return sum % 2 === 0
      ? { primary: "#991b1b", secondary: "#ffffff", pattern: "solid", trim: "#1e293b" }
      : { primary: "#1e40af", secondary: "#ffffff", pattern: "solid", trim: "#facc15" };
  }

  if (cleanClub) {
    if (cleanClub.includes("real madrid")) return { primary: "#f4f6f8", secondary: "#1e3a8a", pattern: "solid", trim: "#c59b38" };
    if (cleanClub.includes("barcelona")) return { primary: "#18337a", secondary: "#9e1c2b", pattern: "stripes", trim: "#eab308" };
    if (cleanClub.includes("bayern")) return { primary: "#c81e2b", secondary: "#ffffff", pattern: "solid", trim: "#ffffff" };
    if (cleanClub.includes("manchester city") || cleanClub.includes("man city")) return { primary: "#6cabdd", secondary: "#ffffff", pattern: "solid", trim: "#1c2c5b" };
    if (cleanClub.includes("liverpool")) return { primary: "#a61c28", secondary: "#f5d061", pattern: "solid", trim: "#ffffff" };
    if (cleanClub.includes("arsenal")) return { primary: "#d11a2a", secondary: "#f8fafc", pattern: "sleeves", trim: "#b89643" };
    if (cleanClub.includes("manchester united") || cleanClub.includes("man united")) return { primary: "#bd1820", secondary: "#111111", pattern: "solid", trim: "#ffffff" };
    if (cleanClub.includes("chelsea")) return { primary: "#1446a0", secondary: "#ffffff", pattern: "solid", trim: "#d4af37" };
    if (cleanClub.includes("juventus")) return { primary: "#f8fafc", secondary: "#14161a", pattern: "stripes", trim: "#d4af37" };
    if (cleanClub.includes("ac milan")) return { primary: "#b91c1c", secondary: "#14161a", pattern: "stripes", trim: "#ffffff" };
    if (cleanClub.includes("inter")) return { primary: "#16429e", secondary: "#111318", pattern: "stripes", trim: "#eab308" };
    if (cleanClub.includes("psg") || cleanClub.includes("paris")) return { primary: "#162447", secondary: "#c81e2b", pattern: "psg", trim: "#ffffff" };
    if (cleanClub.includes("dortmund") || cleanClub.includes("borussia")) return { primary: "#f2c80f", secondary: "#14161a", pattern: "dortmund", trim: "#14161a" };
    if (cleanClub.includes("ajax")) return { primary: "#f8fafc", secondary: "#c81e2b", pattern: "ajax", trim: "#c81e2b" };
    if (cleanClub.includes("köln") || cleanClub.includes("koln") || cleanClub.includes("cologne")) return { primary: "#f8fafc", secondary: "#c81e2b", pattern: "solid", trim: "#c81e2b" };

    const sum = Array.from(cleanClub).reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const colors = [
      { primary: "#1e293b", secondary: "#f8fafc", pattern: "solid", trim: "#38bdf8" },
      { primary: "#b91c1c", secondary: "#ffffff", pattern: "solid", trim: "#111827" },
      { primary: "#111827", secondary: "#eab308", pattern: "solid", trim: "#ffffff" },
      { primary: "#1e3a8a", secondary: "#ffffff", pattern: "solid", trim: "#dc2626" },
      { primary: "#15803d", secondary: "#ffffff", pattern: "solid", trim: "#facc15" },
    ];
    return colors[sum % colors.length];
  }

  return { primary: "#1e293b", secondary: "#334155", pattern: "solid", trim: "#0f172a" };
};

const getClubMonogram = (clubName?: string, nationName?: string, isNational?: boolean) => {
  const source = (isNational ? nationName : clubName) || "FC";
  const words = source
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && !["fc", "sc", "ac", "cf", "as", "1", "de"].includes(w.toLowerCase()));
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return "FC";
};

const PlayerAvatarBase: React.FC<PlayerAvatarProps> = ({
  playerName,
  avatarOpts = {},
  clubName,
  nationName,
  isNationalJersey = false,
  holdingAward = "none",
  size = 200,
  retired = false,
  sponsorBrand,
  className = "",
  asCard = false,
  cardBadge = "LIVE CARD",
  position = "FW",
  rating = 88,
  age,
  frameShape = "circle",
}) => {
  if (asCard) {
    return (
      <PlayerCard
        playerName={playerName}
        avatarOpts={avatarOpts}
        clubName={clubName}
        nationName={nationName}
        isNationalJersey={isNationalJersey}
        holdingAward={holdingAward}
        size={size}
        retired={retired}
        sponsorBrand={sponsorBrand}
        className={className}
        cardBadge={cardBadge}
        position={position}
        rating={rating}
        age={age}
      />
    );
  }

  const opts: AvatarOptions = { ...DEFAULT_AVATAR, ...avatarOpts };

  // Determine Effective Career Age & Life Stage
  const effectiveAge = age ?? opts.age ?? 21;
  const ageStage = opts.ageStage || (
    effectiveAge <= 19 ? "youth" :
    effectiveAge <= 24 ? "young-adult" :
    effectiveAge <= 29 ? "prime" :
    effectiveAge <= 34 ? "veteran" :
    "legend"
  );

  // Dynamic Age Wrinkle Level & Gray Hair Bleed
  const autoWrinkle = (ageStage === "youth" ? 0 : ageStage === "young-adult" ? 8 : ageStage === "prime" ? 24 : ageStage === "veteran" ? 58 : 88);
  const effectiveWrinkles = opts.wrinkleLevel !== undefined && opts.wrinkleLevel > 0 ? opts.wrinkleLevel : autoWrinkle;

  const autoGray = (effectiveAge >= 38 ? 80 : effectiveAge >= 34 ? 45 : effectiveAge >= 31 ? 22 : 0);
  const effectiveGray = opts.grayIntensity !== undefined && opts.grayIntensity > 0 ? opts.grayIntensity : (retired ? 95 : autoGray);

  if (retired) {
    opts.hairColor = opts.hairColor === "blonde" || opts.hairColor === "red" ? "white" : "gray";
  }

  const skin = SKIN_PROFILES[opts.skin] || SKIN_PROFILES.fair;
  const rawHair = HAIR_COLORS[opts.hairColor] || HAIR_COLORS.brown;

  // Apply gradual salt-and-pepper / gray flecks if age > 30
  const hair = effectiveGray > 55
    ? HAIR_COLORS.gray
    : effectiveGray > 22
      ? {
          base: rawHair.base,
          highlight: HAIR_COLORS.silver.highlight,
          shadow: rawHair.shadow,
          sheen: "#cbd5e1",
        }
      : rawHair;

  const eye = EYE_COLORS[opts.eyeColor || "brown"] || EYE_COLORS.brown;
  const faceShape = (opts.faceShape || "oval").toLowerCase();
  const earShape = (opts.earShape || "normal").toLowerCase();

  // Normalize hairStyle string aliases
  const rawHairStyle = (opts.hairStyle || "short-crop").toString().toLowerCase().trim();
  const hairStyle =
    rawHairStyle === "burst-fade" ? "burst-fade" :
    rawHairStyle === "low-taper-mullet" ? "low-taper-mullet" :
    rawHairStyle === "wolf-cut" ? "wolf-cut" :
    rawHairStyle === "curtains-90s" ? "curtains-90s" :
    rawHairStyle === "french-crop-fade" ? "french-crop-fade" :
    rawHairStyle === "edgar-fade" ? "edgar-fade" :
    rawHairStyle === "two-strand-twists" ? "two-strand-twists" :
    rawHairStyle === "high-top-dreads" ? "high-top-dreads" :
    rawHairStyle === "half-up-bun" ? "half-up-bun" :
    rawHairStyle === "swept-quiff" ? "swept-quiff" :
    rawHairStyle === "retro-perm" ? "retro-perm" :
    rawHairStyle === "buzz-lineup" ? "buzz-lineup" :
    rawHairStyle.includes("afro-fade") ? "afro-fade" :
    rawHairStyle.includes("cornrow") ? "cornrows" :
    rawHairStyle.includes("wavy") ? "wavy-medium" :
    rawHairStyle.includes("buzz") ? "buzzcut" :
    rawHairStyle.includes("afro") ? "afro" :
    rawHairStyle.includes("dread") ? "dreadlocks" :
    rawHairStyle.includes("braid") ? "braids" :
    rawHairStyle.includes("mullet") ? "mullet" :
    rawHairStyle.includes("mohawk") ? "mohawk" :
    rawHairStyle.includes("spiky") ? "spiky" :
    rawHairStyle.includes("pompadour") ? "pompadour" :
    rawHairStyle.includes("undercut") ? "undercut" :
    rawHairStyle.includes("slick") ? "slicked-back" :
    rawHairStyle.includes("curly") ? "curly-fade" :
    rawHairStyle.includes("shaved") ? "shaved-sides" :
    rawHairStyle.includes("textured") ? "textured-crop" :
    rawHairStyle.includes("part") ? "classic-part" :
    rawHairStyle.includes("bowl") ? "bowl-cut" :
    rawHairStyle.includes("side-swept") || rawHairStyle.includes("swept") ? "side-swept" :
    (rawHairStyle.includes("long") || rawHairStyle.includes("tied")) ? "long-locks" :
    (rawHairStyle.includes("bun") || rawHairStyle.includes("knot")) ? "topknot" :
    (rawHairStyle.includes("flow") || rawHairStyle.includes("mane") || rawHairStyle.includes("shag") || rawHairStyle.includes("surfer")) ? "surfer-shag" :
    (rawHairStyle.includes("messy") || rawHairStyle.includes("fringe")) ? "messy-fringe" :
    rawHairStyle === "none" || rawHairStyle === "bald" ? "none" :
    "short-crop";

  const rawFacial = (opts.facialHair || "none").toString().toLowerCase().trim();
  const facialHair =
    rawFacial === "van-dyke" ? "van-dyke" :
    rawFacial === "beardstache" ? "beardstache" :
    rawFacial === "short-boxed" ? "short-boxed" :
    rawFacial === "garibaldi" ? "garibaldi" :
    rawFacial === "verdi" ? "verdi" :
    rawFacial === "extended-goatee" ? "extended-goatee" :
    rawFacial === "sideburns" ? "sideburns" :
    rawFacial.includes("chin-strap") || rawFacial.includes("chinstrap") ? "chin-strap" :
    rawFacial.includes("circle") ? "circle-beard" :
    rawFacial.includes("anchor") ? "anchor-beard" :
    rawFacial.includes("imperial") ? "imperial" :
    rawFacial.includes("light-stubble") ? "light-stubble" :
    rawFacial.includes("pencil") ? "pencil-mustache" :
    rawFacial.includes("designer") ? "designer-stubble" :
    (rawFacial.includes("heavy") || rawFacial.includes("viking")) ? "heavy-beard" :
    (rawFacial.includes("full") || rawFacial.includes("thick")) ? "full-beard" :
    rawFacial.includes("french") ? "french-beard" :
    rawFacial.includes("beard") ? "beard" :
    rawFacial.includes("handlebar") ? "handlebar" :
    rawFacial.includes("horseshoe") ? "horseshoe" :
    rawFacial.includes("mutton") || rawFacial.includes("burns") ? "mutton-chops" :
    (rawFacial.includes("chevron") || rawFacial.includes("stache") || rawFacial.includes("mustache")) ? "mustache" :
    rawFacial.includes("goatee") ? "goatee" :
    rawFacial.includes("soul") ? "soul-patch" :
    rawFacial.includes("stubble") ? "stubble" :
    "none";

  const rawBodyShape = (opts.bodyShape || "athletic").toString().toLowerCase().trim();
  const bodyShape: "slim" | "lean" | "athletic" | "broad" | "stocky" | "muscular" | "titan" =
    rawBodyShape === "slim" || rawBodyShape === "skinny"
      ? "slim"
      : rawBodyShape === "lean"
        ? "lean"
        : rawBodyShape === "broad"
          ? "broad"
          : rawBodyShape === "stocky"
            ? "stocky"
            : rawBodyShape === "muscular" || rawBodyShape === "heavy"
              ? "muscular"
              : rawBodyShape === "titan"
                ? "titan"
                : "athletic";
  const faceFitBodyShape =
    bodyShape === "slim" || bodyShape === "lean"
      ? "lean"
      : bodyShape === "muscular" || bodyShape === "titan" || bodyShape === "stocky"
        ? "muscular"
        : "athletic";

  const jawDefinition = opts.jawDefinition || "natural";
  const cheekStructure = opts.cheekStructure || "balanced";
  const chestBuild = opts.chestBuild || "athletic";
  const accessory = (opts.accessory || "none").toString().toLowerCase().trim().replace(/_/g, "-");
  const studioBackdrop = (opts.studioBackdrop || "broadcast").toLowerCase().trim();
  const faceFit = getFaceFitGeometry(faceShape, ageStage, earShape, faceFitBodyShape, opts.noseShape, jawDefinition, cheekStructure);
  const jersey = getJerseyColors(clubName, nationName, isNationalJersey);
  const clubMonogram = getClubMonogram(clubName, nationName, isNationalJersey);

  const matchedRealMadridPlayerImage = playerName ? REAL_MADRID_2000S_PLAYERS[playerName] : null;

  if (matchedRealMadridPlayerImage) {
    const isNumSize = typeof size === "number";
    const pxSize = isNumSize ? `${size}px` : size;
    return (
      <div
        style={{ width: pxSize, height: pxSize }}
        className={`relative rounded-full overflow-hidden border-2 border-amber-400 paper-darker shadow-[0_0_15px_rgba(245,158,11,0.5)] group flex items-center justify-center shrink-0 ${className}`}
      >
        <img
          src={matchedRealMadridPlayerImage}
          alt={playerName}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 via-transparent to-transparent opacity-70 pointer-events-none" />
        <div className="absolute bottom-1 px-1 inset-x-0 text-center pointer-events-none">
          <span className="text-[7px] sm:text-[8px] font-black uppercase tracking-wider bg-slate-950 text-amber-300 py-0.5 px-1.5 rounded-full border border-yellow-300/40 shadow">
            Galáctico
          </span>
        </div>
      </div>
    );
  }

  const uid = React.useId().replace(/:/g, "");
  const facePath = getFaceMeshPath(faceShape, ageStage, jawDefinition, cheekStructure);

  // Parametric Body & Build Geometry (7 Physique Builds × Shoulder Width × Chest Build × Neck Build × Jersey Fit)
  const shoulderDelta =
    opts.shoulderWidth === "narrow"
      ? -6
      : opts.shoulderWidth === "wide"
        ? 5
        : opts.shoulderWidth === "broad"
          ? 10
          : 0;

  const chestDelta =
    chestBuild === "compact"
      ? -4
      : chestBuild === "broad"
        ? 4
        : chestBuild === "heavy"
          ? 8
          : 0;

  const chestShadeBoost =
    chestBuild === "compact"
      ? 0.72
      : chestBuild === "broad"
        ? 1.25
        : chestBuild === "heavy"
          ? 1.5
          : 1.0;

  const fitDelta =
    opts.jerseyFit === "slim-pro" ? -3 : opts.jerseyFit === "retro-loose" ? 6 : 0;

  const bodyPresets: Record<
    string,
    { shoulderSpan: number; shoulderDropY: number; trapLiftY: number; waistSpread: number; trapCurveX: number }
  > = {
    slim: { shoulderSpan: 68, shoulderDropY: 150, trapLiftY: 130, waistSpread: 82, trapCurveX: 48 },
    lean: { shoulderSpan: 72, shoulderDropY: 148, trapLiftY: 128, waistSpread: 88, trapCurveX: 46 },
    athletic: { shoulderSpan: 80, shoulderDropY: 146, trapLiftY: 125, waistSpread: 96, trapCurveX: 44 },
    broad: { shoulderSpan: 88, shoulderDropY: 144, trapLiftY: 124, waistSpread: 100, trapCurveX: 41 },
    stocky: { shoulderSpan: 84, shoulderDropY: 141, trapLiftY: 122, waistSpread: 104, trapCurveX: 39 },
    muscular: { shoulderSpan: 90, shoulderDropY: 142, trapLiftY: 121, waistSpread: 105, trapCurveX: 37 },
    titan: { shoulderSpan: 96, shoulderDropY: 139, trapLiftY: 118, waistSpread: 110, trapCurveX: 34 },
  };

  const baseBody =
    bodyPresets[bodyShape] ||
    (ageStage === "youth" ? bodyPresets.lean : bodyPresets.athletic);

  const sSpan = Math.max(60, Math.min(104, baseBody.shoulderSpan + shoulderDelta + chestDelta * 0.35 + fitDelta * 0.6));
  const wSpread = Math.max(76, Math.min(118, baseBody.waistSpread + shoulderDelta * 0.8 + chestDelta * 0.85 + fitDelta));
  const sLeftX = Number((100 - sSpan).toFixed(1));
  const sRightX = Number((100 + sSpan).toFixed(1));
  const wLeftX = Number((100 - wSpread).toFixed(1));
  const wRightX = Number((100 + wSpread).toFixed(1));
  const trapLeftCtrl = Number((100 - sSpan * 0.68).toFixed(1));
  const trapRightCtrl = Number((100 + sSpan * 0.68).toFixed(1));
  const trapMidLeft = Number((100 - baseBody.trapCurveX * 0.65).toFixed(1));
  const trapMidRight = Number((100 + baseBody.trapCurveX * 0.65).toFixed(1));
  const sDropY = baseBody.shoulderDropY;
  const trapY = baseBody.trapLiftY;

  const torsoPath = `M ${sLeftX} ${sDropY} C ${trapLeftCtrl} ${trapY + 4}, ${trapMidLeft} ${trapY}, 100 ${trapY} C ${trapMidRight} ${trapY}, ${trapRightCtrl} ${trapY + 4}, ${sRightX} ${sDropY} L ${wRightX} 206 L ${wLeftX} 206 Z`;

  const neckBuild = opts.neckBuild || (bodyShape === "muscular" || bodyShape === "titan" ? "power" : bodyShape === "slim" || bodyShape === "lean" ? "slender" : "balanced");
  const neckTopHalf =
    neckBuild === "slender" ? 18 : neckBuild === "thick" ? 24 : neckBuild === "power" ? 26.5 : 21.5;
  const neckBotHalf =
    neckBuild === "slender" ? 25 : neckBuild === "thick" ? 35 : neckBuild === "power" ? 39 : 30.5;
  const neckPath = `M ${(100 - neckTopHalf).toFixed(1)} 106 L ${(100 - neckBotHalf).toFixed(1)} 152 C ${(100 - neckBotHalf + 11).toFixed(1)} 160, ${(100 + neckBotHalf - 11).toFixed(1)} 160, ${(100 + neckBotHalf).toFixed(1)} 152 L ${(100 + neckTopHalf).toFixed(1)} 106 Z`;

  const toneIntensity =
    opts.physiqueTone === "natural"
      ? 0.55
      : opts.physiqueTone === "sculpted"
        ? 1.25
        : opts.physiqueTone === "vascular"
          ? 1.5
          : 1.0;

  const sleeveStyle = opts.sleeveStyle || "short";
  const baseLayerHex = (() => {
    const c = opts.baseLayerColor || (sleeveStyle === "base-layer" ? "black" : "none");
    if (c === "none") return null;
    if (c === "white") return "#f1f5f9";
    if (c === "navy") return "#172554";
    if (c === "crimson") return "#991b1b";
    if (c === "club-trim") return jersey.trim || jersey.secondary || "#e2e8f0";
    return "#111827";
  })();
  const kitExtras = opts.kitExtras || "none";

  // Studio Backdrop palettes
  const backdropTheme =
    studioBackdrop === "stadium-night"
      ? { top: "#1e3a5f", mid: "#0f1e36", edge: "#070c16", halo: "#60a5fa", rim: "#93c5fd" }
      : studioBackdrop === "tunnel"
        ? { top: "#3a2f28", mid: "#1d1816", edge: "#0c0a0a", halo: "#f59e0b", rim: "#fcd34d" }
        : studioBackdrop === "golden-hour"
          ? { top: "#5c3b20", mid: "#2b1c12", edge: "#120c08", halo: "#fb923c", rim: "#fed7aa" }
          : studioBackdrop === "press-room"
            ? { top: "#243b53", mid: "#152638", edge: "#09131e", halo: "#38bdf8", rim: "#bae6fd" }
            : studioBackdrop === "pitch-daylight"
              ? { top: "#1d4d3e", mid: "#112d25", edge: "#081713", halo: "#34d399", rim: "#a7f3d0" }
              : studioBackdrop === "vintage-film"
                ? { top: "#423a32", mid: "#26211c", edge: "#12100e", halo: "#d6c3a5", rim: "#e7d8c1" }
                : studioBackdrop === "club-tint"
                  ? { top: jersey.primary, mid: "#1b2432", edge: "#0b1018", halo: jersey.trim || jersey.secondary, rim: "#e2e8f0" }
                  : studioBackdrop === "classic-dark"
                    ? { top: "#333842", mid: "#1c2026", edge: "#0c0e12", halo: "#94a3b8", rim: "#e2e8f0" }
                    : { top: "#3b4a5e", mid: "#1e2733", edge: "#0c1118", halo: "#7da2ce", rim: "#dbeafe" };

  const isCircle = frameShape === "circle";

  return (
    <svg
      id={`soccer-avatar-svg-${uid}`}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`select-none ${isCircle ? "overflow-visible" : "overflow-hidden"} ${className}`}
    >
      <defs>
        {/* Master Portrait Clipping Frame */}
        <clipPath id={`portrait-frame-clip-${uid}`}>
          {isCircle ? <circle cx="100" cy="100" r="95.2" /> : <rect x="0" y="0" width="200" height="200" />}
        </clipPath>

        {/* Face Mesh Clip (Keeps all facial shading planes & rim lights razor-crisp inside the jawline) */}
        <clipPath id={`head-mesh-clip-${uid}`}>
          <path d={facePath} />
        </clipPath>

        {/* Neck Mesh Clip (Used for exact anatomical jawline cast shadow onto the neck) */}
        <clipPath id={`neck-clip-${uid}`}>
          <path d={neckPath} />
        </clipPath>

        {/* Torso / Jersey Clip */}
        <clipPath id={`torso-clip-${uid}`}>
          <path d={torsoPath} />
        </clipPath>

        {/* Subtle Photographic Skin Grain Filter */}
        <filter id={`skin-grain-${uid}`} x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" result="grain" />
          <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0.045 0" in="grain" result="softGrain" />
          <feComposite in="softGrain" in2="SourceAlpha" operator="in" result="clippedGrain" />
          <feBlend in="SourceGraphic" in2="clippedGrain" mode="multiply" />
        </filter>

        {/* Breathable Matchday Jersey Micro-Mesh Pattern */}
        <pattern id={`jersey-mesh-${uid}`} width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.45" fill="#000000" fillOpacity="0.09" />
          <circle cx="3" cy="3" r="0.45" fill="#ffffff" fillOpacity="0.05" />
        </pattern>

        {/* Carbon-Fiber Weave Pattern for Protective Face Mask */}
        <pattern id={`carbon-weave-${uid}`} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="#18181b" />
          <rect x="0" y="0" width="2" height="2" fill="#27272a" />
          <rect x="2" y="2" width="2" height="2" fill="#27272a" />
        </pattern>

        {/* Studio Portrait Background Radial Vignette */}
        <radialGradient id={`avatar-bg-grad-${uid}`} cx="44%" cy="38%" r="72%">
          <stop offset="0%" stopColor={backdropTheme.top} />
          <stop offset="48%" stopColor={backdropTheme.mid} />
          <stop offset="100%" stopColor={backdropTheme.edge} />
        </radialGradient>

        {/* Soft Volumetric Backlight Halo behind Head & Shoulders */}
        <radialGradient id={`backlight-halo-${uid}`} cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor={backdropTheme.halo} stopOpacity="0.34" />
          <stop offset="55%" stopColor={backdropTheme.halo} stopOpacity="0.1" />
          <stop offset="100%" stopColor={backdropTheme.edge} stopOpacity="0" />
        </radialGradient>

        {/* Champagne Metallic Bevel Ring */}
        <linearGradient id={`gold-ring-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f7ebd2" />
          <stop offset="35%" stopColor="#cfb382" />
          <stop offset="70%" stopColor="#8d7247" />
          <stop offset="100%" stopColor="#f3e3c2" />
        </linearGradient>

        {/* 3-Point Directional Face Skin Shading (Top-Left Key Light, Natural Right-Side Turn Shadow) */}
        <radialGradient id={`head-skin-grad-${uid}`} cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor={skin.highlight} />
          <stop offset="34%" stopColor={skin.base} />
          <stop offset="76%" stopColor={skin.shadow} />
          <stop offset="100%" stopColor={skin.deepShadow} />
        </radialGradient>

        {/* Soft Right-Side Portrait Core Shadow Falloff */}
        <linearGradient id={`face-turn-shadow-${uid}`} x1="18%" y1="22%" x2="96%" y2="78%">
          <stop offset="0%" stopColor={skin.highlight} stopOpacity="0.14" />
          <stop offset="52%" stopColor={skin.base} stopOpacity="0" />
          <stop offset="84%" stopColor={skin.deepShadow} stopOpacity="0.28" />
          <stop offset="100%" stopColor={skin.deepShadow} stopOpacity="0.48" />
        </linearGradient>

        {/* Neck Directional Shading */}
        <linearGradient id={`neck-grad-${uid}`} x1="15%" y1="0%" x2="92%" y2="100%">
          <stop offset="0%" stopColor={skin.base} />
          <stop offset="58%" stopColor={skin.shadow} />
          <stop offset="100%" stopColor={skin.deepShadow} />
        </linearGradient>

        {/* Multi-Layer Photorealistic Iris Gradient */}
        <radialGradient id={`iris-grad-${uid}`} cx="44%" cy="42%" r="58%">
          <stop offset="0%" stopColor={eye.inner} />
          <stop offset="48%" stopColor={eye.iris} />
          <stop offset="86%" stopColor={eye.outer} />
          <stop offset="100%" stopColor="#120b07" />
        </radialGradient>

        {/* Soft Organic Hair Cast Shadow Filter (Hugs exact hairline & tufts with zero detached bars) */}
        <filter id={`hair-soft-shadow-${uid}`} x="-25%" y="-25%" width="150%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.45" />
          <feOffset dx="0.4" dy="1.7" result="offsetblur" />
          <feFlood floodColor="#180a05" floodOpacity="0.28" />
          <feComposite in2="offsetblur" operator="in" />
        </filter>

        {/* Directional Hair Volume Gradient (Top-Left Key Lit -> Rich Natural Depth) */}
        <linearGradient id={`hair-shine-${uid}`} x1="18%" y1="6%" x2="84%" y2="94%">
          <stop offset="0%" stopColor={hair.highlight} />
          <stop offset="22%" stopColor={hair.base} />
          <stop offset="68%" stopColor={hair.base} />
          <stop offset="100%" stopColor={hair.shadow} />
        </linearGradient>

        {/* Soft Sideburn & Temple Skin-Fade Vertical Gradient */}
        <linearGradient id={`hair-fade-grad-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={skin.base} stopOpacity="0" />
          <stop offset="28%" stopColor={hair.shadow} stopOpacity="0.18" />
          <stop offset="58%" stopColor={hair.base} stopOpacity="0.56" />
          <stop offset="84%" stopColor={hair.base} stopOpacity="0.88" />
          <stop offset="100%" stopColor={hair.shadow} stopOpacity="0.98" />
        </linearGradient>

        {/* Athletic Jersey 3D Cylindrical Shading (Left Key Light -> Right Shadow) */}
        <linearGradient id={`jersey-shade-${uid}`} x1="12%" y1="10%" x2="92%" y2="92%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="42%" stopColor="#000000" stopOpacity="0.04" />
          <stop offset="78%" stopColor="#000000" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.52" />
        </linearGradient>

        {/* Metallic Gold Gradient for Chains, Crown & Ballon d'Or */}
        <linearGradient id={`metal-gold-${uid}`} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="35%" stopColor="#eab308" />
          <stop offset="72%" stopColor="#a16207" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>

        {/* Reflective Sunglass / Visor Lens Gradient */}
        <linearGradient id={`lens-dark-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#334155" stopOpacity="0.92" />
          <stop offset="42%" stopColor="#0f172a" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.98" />
        </linearGradient>

        {/* Subtle Inner Edge Vignette for Depth */}
        <radialGradient id={`inner-vignette-${uid}`} cx="50%" cy="50%" r="52%">
          <stop offset="76%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.42" />
        </radialGradient>
      </defs>

      {/* ENTIRE PORTRAIT CLIPPED CLEANLY INSIDE FRAME */}
      <g clipPath={`url(#portrait-frame-clip-${uid})`}>
        {/* 1. STUDIO / BROADCAST BACKDROP */}
        <rect x="0" y="0" width="200" height="200" fill={`url(#avatar-bg-grad-${uid})`} />
        <rect x="0" y="0" width="200" height="200" fill={`url(#backlight-halo-${uid})`} />

        {/* Subtle Depth-of-Field Stadium Floodlight Bokeh & Atmospheric Rays */}
        {studioBackdrop === "stadium-night" && (
          <g opacity="0.24">
            <circle cx="34" cy="40" r="14" fill="#93c5fd" />
            <circle cx="52" cy="28" r="7" fill="#e0f2fe" />
            <circle cx="164" cy="36" r="16" fill="#60a5fa" />
            <circle cx="148" cy="26" r="6" fill="#ffffff" />
            <ellipse cx="100" cy="186" rx="86" ry="20" fill="#15803d" opacity="0.35" />
          </g>
        )}
        {studioBackdrop === "tunnel" && (
          <g opacity="0.2">
            <rect x="18" y="0" width="14" height="200" fill="#fbbf24" opacity="0.25" />
            <rect x="168" y="0" width="14" height="200" fill="#f59e0b" opacity="0.18" />
            <circle cx="100" cy="20" r="32" fill="#fde68a" opacity="0.35" />
          </g>
        )}
        {studioBackdrop === "broadcast" && (
          <g opacity="0.14">
            <path d="M 0 36 L 200 18 L 200 54 L 0 72 Z" fill="#ffffff" />
            <circle cx="32" cy="44" r="18" fill="#bfdbfe" opacity="0.45" />
            <circle cx="172" cy="52" r="22" fill="#93c5fd" opacity="0.32" />
          </g>
        )}

        {/* 2. BACK HAIR LAYER */}
        <AvatarHair
          hairStyle={hairStyle}
          hair={hair}
          skin={skin}
          uid={uid}
          layer="back"
          faceShape={faceShape}
          ageStage={ageStage}
          effectiveGray={effectiveGray}
        />

        {/* 3. ANATOMICAL NECK WITH TRUE JAWLINE CAST SHADOW */}
        <g id="neck-group" filter={`url(#skin-grain-${uid})`}>
          <path d={neckPath} fill={`url(#neck-grad-${uid})`} />

          {/* Exact Anatomical Jawline Cast Shadow Projected onto Neck */}
          <g clipPath={`url(#neck-clip-${uid})`}>
            <path d={facePath} transform="translate(2.5, 7.5)" fill={skin.deepShadow} fillOpacity="0.62" />
            <path d={facePath} transform="translate(1.2, 4.2)" fill="#1d0d08" fillOpacity="0.32" />
          </g>

          {/* Sternocleidomastoid Tendons & Suprasternal Throat Hollow (scaled by physiqueTone & neckBuild) */}
          <path d={`M ${(100 - neckTopHalf + 3).toFixed(1)} 116 Q 87 134 95 148`} stroke={skin.deepShadow} strokeWidth={(1.9 * toneIntensity).toFixed(2)} strokeOpacity={Math.min(0.6, 0.34 * toneIntensity)} fill="none" strokeLinecap="round" />
          <path d={`M ${(100 + neckTopHalf - 3).toFixed(1)} 116 Q 113 134 105 148`} stroke={skin.deepShadow} strokeWidth={(2.1 * toneIntensity).toFixed(2)} strokeOpacity={Math.min(0.65, 0.42 * toneIntensity)} fill="none" strokeLinecap="round" />
          <path d={`M ${(100 - neckTopHalf + 5).toFixed(1)} 118 Q 88 133 94 144`} stroke={skin.highlight} strokeWidth={(1.2 * toneIntensity).toFixed(2)} strokeOpacity={Math.min(0.45, 0.28 * toneIntensity)} fill="none" strokeLinecap="round" />
          {/* Trapezius Ridge Shading for Muscular/Broad/Power builds */}
          {(neckBuild === "thick" || neckBuild === "power" || bodyShape === "muscular" || bodyShape === "titan" || opts.physiqueTone === "vascular") && (
            <>
              <path d={`M ${(100 - neckTopHalf).toFixed(1)} 122 Q ${(100 - neckBotHalf + 4).toFixed(1)} 135 ${(100 - neckBotHalf - 2).toFixed(1)} 146`} stroke={skin.highlight} strokeWidth="1.6" strokeOpacity={0.22 * toneIntensity} fill="none" strokeLinecap="round" />
              <path d={`M ${(100 + neckTopHalf).toFixed(1)} 122 Q ${(100 + neckBotHalf - 4).toFixed(1)} 135 ${(100 + neckBotHalf + 2).toFixed(1)} 146`} stroke={skin.deepShadow} strokeWidth="1.8" strokeOpacity={0.24 * toneIntensity} fill="none" strokeLinecap="round" />
            </>
          )}
          {/* Suprasternal Notch (Throat Dip) */}
          <ellipse cx="100" cy="147.5" rx="4.2" ry="2.2" fill={skin.deepShadow} fillOpacity={Math.min(0.55, 0.36 * toneIntensity)} />
          {/* Clavicle / Collarbone Sculpting */}
          <path d="M 73 147 Q 86 144 96 148.5" stroke={skin.highlight} strokeWidth={(1.5 * toneIntensity).toFixed(2)} strokeOpacity={Math.min(0.5, 0.32 * toneIntensity)} fill="none" strokeLinecap="round" />
          <path d="M 127 147 Q 114 144 104 148.5" stroke={skin.highlight} strokeWidth={(1.2 * toneIntensity).toFixed(2)} strokeOpacity={Math.min(0.4, 0.22 * toneIntensity)} fill="none" strokeLinecap="round" />
          {/* Adam's Apple (Natural Adult Anatomical Detail) */}
          {ageStage !== "youth" && (
            <g>
              <ellipse cx="100" cy="133.5" rx="3.4" ry="2.6" fill={skin.deepShadow} fillOpacity="0.26" />
              <ellipse cx="99.4" cy="132.4" rx="2.1" ry="1.6" fill={skin.highlight} fillOpacity="0.34" />
            </g>
          )}
          {/* Cool Studio Rim Light on Right Neck Edge */}
          <path d={`M ${(100 + neckTopHalf + 1).toFixed(1)} 116 L ${(100 + neckBotHalf - 1).toFixed(1)} 145`} stroke={backdropTheme.rim} strokeWidth="1.2" strokeOpacity="0.24" strokeLinecap="round" fill="none" />
        </g>

        {/* 4. BROADCAST-GRADE MATCHDAY JERSEY & ATHLETIC SHOULDERS */}
        <g id="jersey-group">
          <path d={torsoPath} fill={jersey.primary} />

          {/* Authentic Kit Patterns Clipped to Torso */}
          <g clipPath={`url(#torso-clip-${uid})`}>
            {jersey.pattern === "sleeves" && (
              <>
                <path d="M -5 130 L 66 122 L 46 205 L -10 205 Z" fill={jersey.secondary} />
                <path d="M 205 130 L 134 122 L 154 205 L 210 205 Z" fill={jersey.secondary} />
              </>
            )}

            {jersey.pattern === "stripes" && (
              <>
                <rect x="44" y="118" width="16" height="90" fill={jersey.secondary} />
                <rect x="74" y="118" width="16" height="90" fill={jersey.secondary} />
                <rect x="110" y="118" width="16" height="90" fill={jersey.secondary} />
                <rect x="140" y="118" width="16" height="90" fill={jersey.secondary} />
              </>
            )}

            {jersey.pattern === "psg" && (
              <>
                <rect x="88" y="118" width="24" height="90" fill={jersey.secondary} />
                <rect x="85.5" y="118" width="2.2" height="90" fill="#ffffff" opacity="0.9" />
                <rect x="112.3" y="118" width="2.2" height="90" fill="#ffffff" opacity="0.9" />
              </>
            )}

            {jersey.pattern === "ajax" && <rect x="74" y="118" width="52" height="90" fill={jersey.secondary} />}

            {jersey.pattern === "germany" && (
              <>
                <path d="M 10 156 L 190 156 L 190 163 L 10 163 Z" fill="#111827" />
                <path d="M 10 163 L 190 163 L 190 169 L 10 169 Z" fill="#dc2626" />
                <path d="M 10 169 L 190 169 L 190 174 L 10 174 Z" fill="#facc15" />
              </>
            )}

            {jersey.pattern === "croatia" && (
              <g fill={jersey.secondary}>
                <rect x="52" y="128" width="24" height="24" />
                <rect x="100" y="128" width="24" height="24" />
                <rect x="148" y="128" width="24" height="24" />
                <rect x="28" y="152" width="24" height="24" />
                <rect x="76" y="152" width="24" height="24" />
                <rect x="124" y="152" width="24" height="24" />
                <rect x="52" y="176" width="24" height="24" />
                <rect x="100" y="176" width="24" height="24" />
                <rect x="148" y="176" width="24" height="24" />
              </g>
            )}

            {jersey.pattern === "dortmund" && (
              <>
                <path d="M 20 144 L 70 205 L 54 205 L 12 152 Z" fill={jersey.secondary} opacity="0.9" />
                <path d="M 180 144 L 130 205 L 146 205 L 188 152 Z" fill={jersey.secondary} opacity="0.9" />
              </>
            )}

            {/* Breathable Athletic Mesh Weave */}
            <rect x="0" y="118" width="200" height="90" fill={`url(#jersey-mesh-${uid})`} />

            {/* Tailored Raglan Shoulder Seams & Subtle Piping (fit-aware) */}
            <path d={`M ${(100 - neckBotHalf - 1).toFixed(1)} ${trapY + 3} C ${(sLeftX + 38).toFixed(1)} 148, ${(sLeftX + 28).toFixed(1)} 174, ${(wLeftX + 38).toFixed(1)} 204`} stroke="#000000" strokeWidth={opts.jerseyFit === "slim-pro" ? "1.45" : "1.15"} strokeOpacity={opts.jerseyFit === "slim-pro" ? "0.32" : "0.24"} fill="none" />
            <path d={`M ${(100 - neckBotHalf).toFixed(1)} ${trapY + 3} C ${(sLeftX + 39).toFixed(1)} 148, ${(sLeftX + 29).toFixed(1)} 174, ${(wLeftX + 39).toFixed(1)} 204`} stroke={kitExtras === "gold-crest" ? "#facc15" : "#ffffff"} strokeWidth={kitExtras === "gold-crest" ? "1.3" : "0.7"} strokeOpacity={kitExtras === "gold-crest" ? "0.7" : "0.14"} fill="none" />
            <path d={`M ${(100 + neckBotHalf + 1).toFixed(1)} ${trapY + 3} C ${(sRightX - 38).toFixed(1)} 148, ${(sRightX - 28).toFixed(1)} 174, ${(wRightX - 38).toFixed(1)} 204`} stroke="#000000" strokeWidth={opts.jerseyFit === "slim-pro" ? "1.45" : "1.15"} strokeOpacity={opts.jerseyFit === "slim-pro" ? "0.34" : "0.28"} fill="none" />
            {kitExtras === "gold-crest" && (
              <path d={`M ${(100 + neckBotHalf).toFixed(1)} ${trapY + 3} C ${(sRightX - 39).toFixed(1)} 148, ${(sRightX - 29).toFixed(1)} 174, ${(wRightX - 39).toFixed(1)} 204`} stroke="#facc15" strokeWidth="1.3" strokeOpacity="0.65" fill="none" />
            )}

            {/* Natural Fabric Drape & Pectoral Fold Shadows */}
            <path d="M 48 164 Q 76 174 96 168" stroke="#000000" strokeWidth={opts.jerseyFit === "retro-loose" ? "4.6" : opts.jerseyFit === "slim-pro" ? "2.4" : "3.5"} strokeOpacity={Math.min(0.32, (opts.jerseyFit === "retro-loose" ? 0.2 : 0.14) * chestShadeBoost).toFixed(2)} strokeLinecap="round" fill="none" />
            <path d="M 152 164 Q 124 174 104 168" stroke="#000000" strokeWidth={opts.jerseyFit === "retro-loose" ? "4.6" : opts.jerseyFit === "slim-pro" ? "2.4" : "3.5"} strokeOpacity={Math.min(0.36, (opts.jerseyFit === "retro-loose" ? 0.24 : 0.18) * chestShadeBoost).toFixed(2)} strokeLinecap="round" fill="none" />
            <path d="M 52 156 Q 74 162 92 158" stroke="#ffffff" strokeWidth="1.6" strokeOpacity={Math.min(0.28, (opts.jerseyFit === "slim-pro" ? 0.18 : 0.1) * chestShadeBoost).toFixed(2)} strokeLinecap="round" fill="none" />
            {opts.jerseyFit === "retro-loose" && (
              <>
                <path d="M 62 182 Q 82 192 94 185" stroke="#000000" strokeWidth="2.8" strokeOpacity="0.14" strokeLinecap="round" fill="none" />
                <path d="M 138 182 Q 118 192 106 185" stroke="#000000" strokeWidth="2.8" strokeOpacity="0.16" strokeLinecap="round" fill="none" />
              </>
            )}

            {/* Sleeve Style Details: Long Sleeve Stripes / Rolled Cuffs / Compression Base Layer Sleeves */}
            {sleeveStyle === "long" && (
              <>
                <path d={`M ${sLeftX + 2} ${sDropY + 2} L ${wLeftX + 18} 204`} stroke={jersey.trim || jersey.secondary} strokeWidth="2.8" strokeOpacity="0.6" strokeLinecap="round" />
                <path d={`M ${sRightX - 2} ${sDropY + 2} L ${wRightX - 18} 204`} stroke={jersey.trim || jersey.secondary} strokeWidth="2.8" strokeOpacity="0.6" strokeLinecap="round" />
                <path d={`M ${wLeftX + 2} 194 L ${wLeftX + 34} 190`} stroke={jersey.trim || "#ffffff"} strokeWidth="4.2" strokeOpacity="0.72" strokeLinecap="round" />
                <path d={`M ${wRightX - 2} 194 L ${wRightX - 34} 190`} stroke={jersey.trim || "#ffffff"} strokeWidth="4.2" strokeOpacity="0.72" strokeLinecap="round" />
              </>
            )}
            {sleeveStyle === "rolled" && (
              <>
                <path d={`M ${sLeftX - 2} 174 Q ${sLeftX + 16} 180 ${sLeftX + 32} 172`} stroke="#000000" strokeWidth="3.8" strokeOpacity="0.32" fill="none" strokeLinecap="round" />
                <path d={`M ${sLeftX - 1} 171 Q ${sLeftX + 16} 177 ${sLeftX + 31} 169`} stroke="#ffffff" strokeWidth="1.6" strokeOpacity="0.24" fill="none" strokeLinecap="round" />
                <path d={`M ${sRightX + 2} 174 Q ${sRightX - 16} 180 ${sRightX - 32} 172`} stroke="#000000" strokeWidth="3.8" strokeOpacity="0.36" fill="none" strokeLinecap="round" />
                <path d={`M ${sRightX + 1} 171 Q ${sRightX - 16} 177 ${sRightX - 31} 169`} stroke="#ffffff" strokeWidth="1.6" strokeOpacity="0.2" fill="none" strokeLinecap="round" />
              </>
            )}
            {sleeveStyle === "base-layer" && baseLayerHex && (
              <>
                <path d={`M ${wLeftX - 4} 186 L ${wLeftX + 38} 178 L ${wLeftX + 34} 206 L ${wLeftX - 6} 206 Z`} fill={baseLayerHex} opacity="0.95" />
                <path d={`M ${wRightX + 4} 186 L ${wRightX - 38} 178 L ${wRightX - 34} 206 L ${wRightX + 6} 206 Z`} fill={baseLayerHex} opacity="0.95" />
                <path d={`M ${wLeftX - 2} 186 L ${wLeftX + 38} 178`} stroke="#000000" strokeWidth="1.6" strokeOpacity="0.45" />
                <path d={`M ${wRightX + 2} 186 L ${wRightX - 38} 178`} stroke="#000000" strokeWidth="1.6" strokeOpacity="0.45" />
              </>
            )}

            {/* Kit Extra: Pro GPS Telemetry Vest Outline Under Kit */}
            {kitExtras === "gps-vest" && (
              <g opacity="0.36">
                <path d="M 74 132 L 70 172 L 130 172 L 126 132" stroke="#0f172a" strokeWidth="2.8" fill="none" strokeLinejoin="round" />
                <rect x="92" y="156" width="16" height="10" rx="2" fill="#0f172a" opacity="0.55" />
              </g>
            )}

            {/* Kit Extra: Training Ground Neon Mesh Bib */}
            {kitExtras === "training-bib" && (
              <g>
                <path d="M 52 134 C 72 150, 128 150, 148 134 L 154 206 L 46 206 Z" fill="#a3e635" fillOpacity="0.82" />
                <path d="M 52 134 C 72 150, 128 150, 148 134" stroke="#365314" strokeWidth="2.2" fill="none" />
                <rect x="46" y="134" width="108" height="72" fill={`url(#jersey-mesh-${uid})`} opacity="0.9" />
              </g>
            )}

            {/* Kit Extra: Captain's Armband on Left Sleeve */}
            {kitExtras === "captain-band" && (
              <g transform={`translate(${(sRightX - 18).toFixed(1)}, 179) rotate(12)`}>
                <rect x="-15" y="-5.5" width="30" height="11" rx="1.5" fill="#facc15" stroke="#111827" strokeWidth="0.9" />
                <rect x="-15" y="-1.2" width="30" height="2.4" fill="#111827" opacity="0.22" />
                <text x="0" y="3.2" fill="#111827" fontSize="8.2" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">
                  C
                </text>
              </g>
            )}

            {/* Kit Extra: Champions / World Champion Chest Shield Patch */}
            {(kitExtras === "champions-badge" || kitExtras === "gold-crest") && (
              <g transform="translate(100, 165)">
                <path d="M 0 -7.5 L 6.2 -4.8 L 5.4 3.4 C 4.6 6.2, 2.2 7.8, 0 8.8 C -2.2 7.8, -4.6 6.2, -5.4 3.4 L -6.2 -4.8 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1" />
                <polygon points="0,-4 1.3,-1.2 4.3,-1 2,1 2.7,3.9 0,2.3 -2.7,3.9 -2,1 -4.3,-1 -1.3,-1.2" fill="#fffbeb" />
              </g>
            )}

            {/* Embroidered Club Crest Shield (Left Chest) */}
            <g transform="translate(128, 167)">
              <path d="M 0 -8 L 7.5 -5.5 L 6.8 3.2 C 6.2 6.8, 3.2 8.8, 0 10.2 C -3.2 8.8, -6.2 6.8, -6.8 3.2 L -7.5 -5.5 Z" fill={jersey.secondary} stroke={jersey.trim || "#eab308"} strokeWidth="1.15" />
              <path d="M 0 -6.4 L 5.6 -4.4 L 5.1 2.4 C 4.6 5.2, 2.4 6.8, 0 8 C -2.4 6.8, -4.6 5.2, -5.1 2.4 L -5.6 -4.4 Z" fill={jersey.primary} opacity="0.88" />
              <text x="0" y="2.8" fill={jersey.secondary === jersey.primary ? "#ffffff" : jersey.trim || "#ffffff"} fontSize="5.4" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">
                {clubMonogram}
              </text>
            </g>

            {/* Minimalist Kit Manufacturer Mark (Right Chest) */}
            <g transform="translate(72, 166)" opacity="0.72">
              <path d="M -5 2 L 0 -3.5 L 5 2 L 2.2 2 L 0 -0.5 L -2.2 2 Z" fill={jersey.trim || jersey.secondary} />
            </g>

            {/* Cylindrical Torso Studio Shading */}
            <path d={torsoPath} fill={`url(#jersey-shade-${uid})`} />
          </g>

          {/* Subtle Studio Rim Highlights on Shoulders */}
          <path d={`M ${(sLeftX + 4).toFixed(1)} ${sDropY - 2} C ${(trapLeftCtrl + 4).toFixed(1)} ${trapY + 6}, ${(trapMidLeft - 4).toFixed(1)} ${trapY + 2}, 74 ${trapY + 1}`} stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.22" strokeLinecap="round" fill="none" />
          <path d={`M ${(sRightX - 4).toFixed(1)} ${sDropY - 2} C ${(trapRightCtrl - 4).toFixed(1)} ${trapY + 6}, ${(trapMidRight + 4).toFixed(1)} ${trapY + 2}, 126 ${trapY + 1}`} stroke={backdropTheme.rim} strokeWidth="1.6" strokeOpacity="0.28" strokeLinecap="round" fill="none" />

          {/* Visible Compression Base-Layer Mock Collar Underneath Main Kit Collar */}
          {baseLayerHex && (
            <path
              d="M 74 127 Q 100 147 126 127"
              stroke={baseLayerHex}
              strokeWidth="6.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.96"
            />
          )}

          {/* TAILORED MULTI-LAYERED COLLAR STYLES */}
          {opts.collarStyle === "crew" ? (
            <g id="collar-crew">
              {/* Inner Dark Neckband */}
              <path d="M 73 130 Q 100 156 127 130" stroke="#090d14" strokeWidth="7.5" strokeLinecap="round" fill="none" opacity="0.55" />
              {/* Ribbed Outer Collar */}
              <path d="M 73 131 Q 100 156 127 131" stroke={jersey.trim || jersey.secondary} strokeWidth="5.4" strokeLinecap="round" fill="none" />
              <path d="M 74 131.5 Q 100 155 126 131.5" stroke="#ffffff" strokeWidth="0.9" strokeOpacity="0.25" strokeDasharray="2 2" fill="none" />
            </g>
          ) : opts.collarStyle === "v-neck" ? (
            <g id="collar-vneck">
              <path d="M 73 130 L 100 160 L 127 130" stroke="#090d14" strokeWidth="7.2" strokeLinejoin="round" fill="none" opacity="0.48" />
              <path d="M 73 130 L 100 159 L 127 130" stroke={jersey.trim || jersey.secondary} strokeWidth="5" strokeLinejoin="round" fill="none" />
              <path d="M 75 130 L 100 156 L 125 130" stroke="#ffffff" strokeWidth="0.85" strokeOpacity="0.24" fill="none" />
            </g>
          ) : opts.collarStyle === "polo" ? (
            <g id="collar-polo">
              <path d="M 72 132 L 88 156 L 100 150 L 76 127 Z" fill={jersey.secondary} stroke="#0f172a" strokeWidth="0.8" />
              <path d="M 128 132 L 112 156 L 100 150 L 124 127 Z" fill={jersey.secondary} stroke="#0f172a" strokeWidth="0.8" />
              <path d="M 96 149 L 100 162 L 104 149 Z" fill="#0f172a" fillOpacity="0.7" />
              <circle cx="100" cy="154" r="1.1" fill="#e2e8f0" />
            </g>
          ) : opts.collarStyle === "modern-tech" ? (
            <g id="collar-modern-tech">
              <path d="M 72 130 C 82 146, 92 151, 100 151 C 108 151, 118 146, 128 130" stroke="#0f172a" strokeWidth="7.5" strokeLinecap="round" fill="none" />
              <path d="M 74 131 C 83 145, 92 150, 100 150 C 108 150, 117 145, 126 131" stroke={jersey.trim || "#38bdf8"} strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <path d="M 94 148 L 100 155 L 106 148" stroke={jersey.trim || "#38bdf8"} strokeWidth="1.8" fill="none" strokeLinejoin="round" />
            </g>
          ) : opts.collarStyle === "retro-lace" ? (
            <g id="collar-retro-lace">
              <path d="M 72 131 L 100 156 L 128 131" stroke={jersey.secondary} strokeWidth="5.4" strokeLinejoin="round" fill="none" />
              <path d="M 96 146 L 100 163 L 104 146 Z" fill="#0f172a" fillOpacity="0.65" />
              <path d="M 96 149 L 104 152 M 104 149 L 96 152 M 96.5 154 L 103.5 157 M 103.5 154 L 96.5 157" stroke="#f8fafc" strokeWidth="1.05" strokeLinecap="round" />
            </g>
          ) : opts.collarStyle === "zip-training" ? (
            <g id="collar-zip-training">
              <path d="M 73 128 C 82 141, 92 145, 100 145 C 108 145, 118 141, 127 128 L 124 139 C 116 149, 108 153, 100 153 C 92 153, 84 149, 76 139 Z" fill="#0f172a" stroke={jersey.trim || "#38bdf8"} strokeWidth="1.1" />
              <line x1="100" y1="145" x2="100" y2="167" stroke="#cbd5e1" strokeWidth="1.4" strokeDasharray="1.5 1.2" />
              <rect x="98.2" y="147" width="3.6" height="5.2" rx="1" fill="#e2e8f0" stroke="#334155" strokeWidth="0.6" />
            </g>
          ) : opts.collarStyle === "snood-collar" ? (
            <g id="collar-snood">
              <path d="M 73 124 Q 100 132 127 124 L 130 146 Q 100 157 70 146 Z" fill="#111827" stroke="#334155" strokeWidth="0.9" />
              <path d="M 74 132 Q 100 140 126 132 M 72 140 Q 100 148 128 140" stroke="#334155" strokeWidth="0.85" strokeOpacity="0.6" fill="none" />
            </g>
          ) : (
            /* Athletic Mandarin Notched Collar */
            <g id="mandarin-notch-collar">
              <path d="M 72 131 Q 100 152 128 131" stroke="#0d131d" strokeWidth="7.6" strokeLinecap="round" fill="none" />
              <path d="M 74 131 Q 100 151 126 131" stroke={jersey.trim || "#334155"} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.82" />
              <polygon points="95.5,141 104.5,141 100,152" fill={skin.shadow} stroke="#0d131d" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M 73 129.5 Q 100 149.5 127 129.5" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.18" fill="none" />
            </g>
          )}

          {/* Chest Sponsor Print */}
          {sponsorBrand && (
            <g id="sponsor-chest-logo" transform="translate(100, 184)">
              <rect x="-32" y="-7.5" width="64" height="15" rx="3" fill="#0b111c" fillOpacity="0.72" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="0.7" />
              <text x="0" y="2.6" fill="#f8fafc" fontSize="6.8" fontWeight="800" fontFamily="sans-serif" textAnchor="middle" letterSpacing="0.8">
                {sponsorBrand.toUpperCase().substring(0, 12)}
              </text>
            </g>
          )}
        </g>

        {/* 5. ANATOMICAL EARS (Helix Rim, Antihelix, Concha Depth, Tragus & Earlobe Subsurface Warmth) */}
        <g id="ears-group" filter={`url(#skin-grain-${uid})`}>
          {earShape === "pointed" ? (
            <>
              <g transform={`translate(${faceFit.leftEarX}, ${faceFit.earY}) scale(${faceFit.earScale}) translate(-65, -86)`}>
                <path d="M 65.5 77 C 50 69, 53 96, 65.5 98.5 C 66.8 94, 67.2 87, 65.5 77 Z" fill={skin.base} />
                <path d="M 65.5 77 C 50 69, 53 96, 65.5 98.5 Z" fill={skin.shadow} fillOpacity="0.42" />
                <path d="M 63 80 Q 56.5 83.5 60 93.5" stroke={skin.deepShadow} strokeWidth="1.4" fill="none" strokeLinecap="round" strokeOpacity="0.6" />
              </g>
              <g transform={`translate(${faceFit.rightEarX}, ${faceFit.earY}) scale(${faceFit.earScale}) translate(-135, -86)`}>
                <path d="M 134.5 77 C 150 69, 147 96, 134.5 98.5 C 133.2 94, 132.8 87, 134.5 77 Z" fill={skin.shadow} />
                <path d="M 134.5 77 C 150 69, 147 96, 134.5 98.5 Z" fill={skin.deepShadow} fillOpacity="0.34" />
                <path d="M 137 80 Q 143.5 83.5 140 93.5" stroke={skin.deepShadow} strokeWidth="1.4" fill="none" strokeLinecap="round" strokeOpacity="0.65" />
                <path d="M 146 77 C 147.5 83, 146 91, 142 96" stroke={backdropTheme.rim} strokeWidth="0.9" strokeOpacity="0.38" fill="none" strokeLinecap="round" />
              </g>
            </>
          ) : (
            <>
              {/* Left Ear (Key-lit) */}
              <g transform={`translate(${faceFit.leftEarX}, ${faceFit.earY}) scale(${faceFit.earScale}) translate(-65, -86)`}>
                <path d="M 65.5 77.5 C 53.5 76.5, 53 97.5, 61.5 99.2 C 64.5 99.8, 66.5 96.5, 65.5 77.5 Z" fill={skin.base} />
                <path d="M 65.5 77.5 C 53.5 76.5, 53 97.5, 61.5 99.2 Z" fill={skin.shadow} fillOpacity="0.32" />
                {/* Subsurface Ear Warmth */}
                <ellipse cx="59.5" cy="89" rx="3.4" ry="5.5" fill={skin.earBlush} fillOpacity="0.22" />
                {/* Outer Helix Rim Highlight */}
                <path d="M 63.5 78.8 C 56 78.8, 55.2 88.5, 58.2 95.5" stroke={skin.highlight} strokeWidth="1.15" strokeOpacity="0.45" fill="none" strokeLinecap="round" />
                {/* Inner Antihelix & Concha Bowl Shadow */}
                <path d="M 63.2 81.2 C 58.2 81.5, 57.5 89.2, 61.2 94.2" stroke={skin.deepShadow} strokeWidth="1.45" strokeOpacity="0.58" fill="none" strokeLinecap="round" />
                <ellipse cx="62.2" cy="88.6" rx="1.9" ry="3.0" fill={skin.deepShadow} fillOpacity="0.48" />
                {/* Tragus Bump */}
                <ellipse cx="64.5" cy="89.5" rx="1.2" ry="1.8" fill={skin.base} />
                {earShape === "cauliflower" && (
                  <g fill={skin.shadow} fillOpacity="0.7" stroke={skin.deepShadow} strokeWidth="0.7">
                    <ellipse cx="59" cy="85.5" rx="2.7" ry="2.2" />
                    <ellipse cx="60" cy="90.5" rx="2.4" ry="1.9" />
                  </g>
                )}
              </g>

              {/* Right Ear (Shadow-side + Cool Studio Rim Light) */}
              <g transform={`translate(${faceFit.rightEarX}, ${faceFit.earY}) scale(${faceFit.earScale}) translate(-135, -86)`}>
                <path d="M 134.5 77.5 C 146.5 76.5, 147 97.5, 138.5 99.2 C 135.5 99.8, 133.5 96.5, 134.5 77.5 Z" fill={skin.shadow} />
                <path d="M 134.5 77.5 C 146.5 76.5, 147 97.5, 138.5 99.2 Z" fill={skin.deepShadow} fillOpacity="0.28" />
                <ellipse cx="140.5" cy="89" rx="3.4" ry="5.5" fill={skin.earBlush} fillOpacity="0.18" />
                <path d="M 136.8 81.2 C 141.8 81.5, 142.5 89.2, 138.8 94.2" stroke={skin.deepShadow} strokeWidth="1.5" strokeOpacity="0.65" fill="none" strokeLinecap="round" />
                <ellipse cx="137.8" cy="88.6" rx="1.9" ry="3.0" fill={skin.deepShadow} fillOpacity="0.54" />
                <ellipse cx="135.5" cy="89.5" rx="1.2" ry="1.8" fill={skin.shadow} />
                {/* Cool Rim Light Grazing Outer Helix */}
                <path d="M 138.5 78.2 C 145.2 79, 145.6 88.8, 141.6 96" stroke={backdropTheme.rim} strokeWidth="1.05" strokeOpacity="0.42" fill="none" strokeLinecap="round" />
                {earShape === "cauliflower" && (
                  <g fill={skin.deepShadow} fillOpacity="0.62" stroke={skin.deepShadow} strokeWidth="0.7">
                    <ellipse cx="141" cy="85.5" rx="2.7" ry="2.2" />
                    <ellipse cx="140" cy="90.5" rx="2.4" ry="1.9" />
                  </g>
                )}
              </g>
            </>
          )}
        </g>

        {/* 6. HEAD BASE MESH & FACE-CLIPPED 3D STUDIO ANATOMICAL PLANES */}
        <g id="head-mesh">
          {/* Core Volumetric Skin Mesh */}
          <path d={facePath} fill={`url(#head-skin-grad-${uid})`} filter={`url(#skin-grain-${uid})`} />

          {/* All Facial Sculpting Planes Strictly Clipped Inside Face Silhouette */}
          <g clipPath={`url(#head-mesh-clip-${uid})`}>
            {/* Directional 3/4 Turn Shadow Falloff (Studio Rembrandt Light Ratio) */}
            <path d={facePath} fill={`url(#face-turn-shadow-${uid})`} />

            {/* Forehead & Brow-Ridge Key-Light Plane */}
            <ellipse cx="94" cy={Math.round(faceFit.crownTopY + 21)} rx={Math.round(faceFit.templeHalfWidth * 0.44)} ry="6.8" fill={skin.highlight} fillOpacity="0.26" />
            <ellipse cx="91" cy={Math.round(faceFit.crownTopY + 19.5)} rx="7.8" ry="3.0" fill="#ffffff" fillOpacity="0.08" />

            {/* Temple Planes (Subtle Lateral Cranial Shadow) */}
            <ellipse cx={faceFit.templeLeftX + 4} cy="69" rx="7" ry="11" fill={skin.shadow} fillOpacity="0.22" />
            <ellipse cx={faceFit.templeRightX - 4} cy="69" rx="8" ry="12" fill={skin.deepShadow} fillOpacity="0.34" />

            {/* Zygomatic Cheekbone Light Planes */}
            <ellipse
              cx="78"
              cy={cheekStructure === "high" || cheekStructure === "sculpted" ? 92.8 : 94.5}
              rx={cheekStructure === "sculpted" ? "9.2" : "8.5"}
              ry="5.5"
              fill={skin.highlight}
              fillOpacity={cheekStructure === "soft" ? "0.18" : cheekStructure === "high" ? "0.38" : cheekStructure === "sculpted" ? "0.46" : "0.3"}
              transform="rotate(-14 78 94.5)"
            />
            <ellipse
              cx="122"
              cy={cheekStructure === "high" || cheekStructure === "sculpted" ? 92.8 : 94.5}
              rx={cheekStructure === "sculpted" ? "8.2" : "7.5"}
              ry="5"
              fill={skin.highlight}
              fillOpacity={cheekStructure === "soft" ? "0.1" : cheekStructure === "high" ? "0.22" : cheekStructure === "sculpted" ? "0.28" : "0.16"}
              transform="rotate(14 122 94.5)"
            />

            {/* Athletic Hollow Buccal / Masseter Cheek Sculpting (Below Cheekbones) */}
            <path
              d={`M ${faceFit.cheekLeftX + 3} 98 Q ${faceFit.jawLeftX + 6} 112 ${faceFit.jawLeftX + 10} 123`}
              stroke={skin.shadow}
              strokeWidth={cheekStructure === "sculpted" || jawDefinition === "razor" ? "7.2" : "6.5"}
              strokeOpacity={cheekStructure === "soft" ? "0.14" : cheekStructure === "sculpted" ? "0.38" : jawDefinition === "razor" ? "0.34" : "0.24"}
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={`M ${faceFit.cheekRightX - 3} 98 Q ${faceFit.jawRightX - 6} 112 ${faceFit.jawRightX - 10} 123`}
              stroke={skin.deepShadow}
              strokeWidth={cheekStructure === "sculpted" || jawDefinition === "razor" ? "8.2" : "7.5"}
              strokeOpacity={cheekStructure === "soft" ? "0.18" : cheekStructure === "sculpted" ? "0.46" : jawDefinition === "razor" ? "0.42" : "0.32"}
              strokeLinecap="round"
              fill="none"
            />

            {/* Subtle Healthy Subsurface Cheek Warmth */}
            <ellipse cx="78.5" cy="97.5" rx="9.5" ry="5.2" fill={skin.blush} fillOpacity="0.14" />
            <ellipse cx="121.5" cy="97.5" rx="9.5" ry="5.2" fill={skin.blush} fillOpacity="0.12" />

            {/* Chin Eminence Light & Lower Jaw Core Shadow */}
            <ellipse cx="99" cy={faceFit.chinY - 10.5} rx="6.2" ry="3.6" fill={skin.highlight} fillOpacity="0.3" />
            <ellipse cx="100" cy={faceFit.chinY - 2.5} rx="12" ry="3.5" fill={skin.deepShadow} fillOpacity="0.36" />

            {/* Crisp Cool Stadium/Studio Rim Light Hugging Right Jaw & Cheek */}
            <path
              d={`M ${faceFit.templeRightX - 0.5} 72 C ${faceFit.cheekRightX - 0.5} 92, ${faceFit.jawRightX + 1.5} 116, ${faceFit.jawRightX - 3} ${faceFit.chinY - 6}`}
              stroke={backdropTheme.rim}
              strokeWidth="2.0"
              strokeOpacity="0.34"
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* Subtle Anatomical Jawline Edge Definition */}
          <path
            d={facePath}
            fill="none"
            stroke={skin.deepShadow}
            strokeWidth={jawDefinition === "razor" ? "1.1" : jawDefinition === "defined" ? "0.85" : jawDefinition === "soft" ? "0.4" : "0.65"}
            strokeOpacity={jawDefinition === "razor" ? "0.52" : jawDefinition === "defined" ? "0.42" : jawDefinition === "soft" ? "0.22" : "0.35"}
          />
        </g>

        {/* 7. TATTOOS LAYER (Blended organically onto neck, throat & collarbone) */}
        <AvatarTattoos tattoo={opts.tattoo} bodyShape={bodyShape} faceShape={faceShape} ageStage={ageStage} uid={uid} />

        {/* 8. PHOTOREALISTIC HUMAN EYES (Honors ALL opts.eyes shapes!) */}
        <AvatarEyes
          eyes={opts.eyes}
          eye={eye}
          skin={skin}
          uid={uid}
          effectiveWrinkles={effectiveWrinkles}
        />

        {/* 9. PLANAR NOSE, ORGANIC MULTI-STROKE EYEBROWS, SCULPTED 3D LIPS, COMPLEXION & AGING */}
        <AvatarFeatures
          noseShape={opts.noseShape}
          eyebrows={opts.eyebrows}
          browThickness={opts.browThickness}
          mouth={opts.mouth}
          lipFullness={opts.lipFullness}
          complexion={opts.complexion}
          effectiveWrinkles={effectiveWrinkles}
          skin={skin}
          hair={hair}
          uid={uid}
        />

        {/* 10. DYNAMIC AUTO-FITTED FACIAL HAIR */}
        <AvatarFacialHair
          facialHair={facialHair}
          faceShape={faceShape}
          ageStage={ageStage}
          jawDefinition={jawDefinition}
          cheekStructure={cheekStructure}
          hair={hair}
          effectiveGray={effectiveGray}
          uid={uid}
        />

        {/* 11. VOLUMETRIC REALISTIC HAIRSTYLES (Front Layer) */}
        <AvatarHair
          hairStyle={hairStyle}
          hair={hair}
          hairHighlight={opts.hairHighlight}
          skin={skin}
          uid={uid}
          layer="front"
          faceShape={faceShape}
          ageStage={ageStage}
          effectiveGray={effectiveGray}
        />

        {/* 12. REALISTIC ACCESSORIES & MATCHDAY GEAR (Auto-fitted to faceFit) */}
        <g id="accessories-group">
          {/* Athletic Woven Headband */}
          {(accessory === "headband" || accessory === "hairband") && (
            <g>
              {/* Soft Cast Shadow under Headband */}
              <path
                d={`M ${faceFit.templeLeftX - 1} ${faceFit.templeY + 4} Q 100 ${faceFit.templeY + 0.5} ${faceFit.templeRightX + 1} ${faceFit.templeY + 4}`}
                stroke="#0f172a"
                strokeWidth="2.2"
                strokeOpacity="0.28"
                fill="none"
              />
              <path
                d={`M ${faceFit.templeLeftX - 1.5} ${faceFit.templeY - 5} Q 100 ${faceFit.templeY - 9} ${faceFit.templeRightX + 1.5} ${faceFit.templeY - 5} L ${faceFit.templeRightX + 1.5} ${faceFit.templeY + 3} Q 100 ${faceFit.templeY - 1} ${faceFit.templeLeftX - 1.5} ${faceFit.templeY + 3} Z`}
                fill={opts.hairColor === "white" ? "#1c1917" : "#f8fafc"}
                stroke="#1e293b"
                strokeWidth="0.7"
              />
              <path
                d={`M ${faceFit.templeLeftX - 1} ${faceFit.templeY - 1} Q 100 ${faceFit.templeY - 5} ${faceFit.templeRightX + 1} ${faceFit.templeY - 1}`}
                stroke={jersey.primary}
                strokeWidth="1.2"
                fill="none"
                opacity="0.72"
              />
            </g>
          )}

          {/* Protective Carbon-Fiber Face Mask (Mbappé / Son / Osimhen style) */}
          {(accessory === "face-mask" || accessory === "mask") && (
            <g>
              <path
                d={`M ${faceFit.templeLeftX - 1} ${faceFit.templeY + 9} L ${faceFit.cheekLeftX + 1.5} 80 M ${faceFit.templeRightX + 1} ${faceFit.templeY + 9} L ${faceFit.cheekRightX - 1.5} 80`}
                stroke="#18181b"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d={`M ${faceFit.cheekLeftX + 2} 80 C ${faceFit.cheekLeftX + 2} ${faceFit.templeY + 2}, ${faceFit.cheekRightX - 2} ${faceFit.templeY + 2}, ${faceFit.cheekRightX - 2} 80 C ${faceFit.cheekRightX - 5} 102, 114 107, 100 105 C 86 107, ${faceFit.cheekLeftX + 5} 102, ${faceFit.cheekLeftX + 2} 80 Z`}
                fill={`url(#carbon-weave-${uid})`}
                stroke="#52525b"
                strokeWidth="1.15"
              />
              {/* Anatomical Eye Cutouts revealing realistic eyes underneath */}
              <ellipse cx="81.2" cy="85.6" rx="9.4" ry="5.6" fill="none" stroke="#3f3f46" strokeWidth="1.4" />
              <ellipse cx="118.8" cy="85.6" rx="9.4" ry="5.6" fill="none" stroke="#3f3f46" strokeWidth="1.4" />
              {/* Molded Carbon Nose Bridge */}
              <path d="M 94 82 C 95 77, 105 77, 106 82 L 103 99 Q 100 101 97 99 Z" fill="#27272a" stroke="#52525b" strokeWidth="0.7" />
              <path d="M 98 81 L 98 96" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.24" strokeLinecap="round" />
            </g>
          )}

          {/* Sports Goggles (Edgar Davids Icon Style) */}
          {(accessory === "goggles" || accessory === "sports-goggles") && (
            <g>
              <path
                d={`M ${faceFit.templeLeftX - 2} 84 Q 100 79 ${faceFit.templeRightX + 2} 84`}
                stroke="#0f172a"
                strokeWidth="5.5"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse cx="81.2" cy="85.8" rx="12.2" ry="7.2" fill="#0284c7" fillOpacity="0.62" stroke="#0f172a" strokeWidth="1.8" />
              <ellipse cx="118.8" cy="85.8" rx="12.2" ry="7.2" fill="#0284c7" fillOpacity="0.62" stroke="#0f172a" strokeWidth="1.8" />
              {/* Diagonal Studio Lens Glare */}
              <path d="M 74 82 L 82 90 M 112 82 L 120 90" stroke="#e0f2fe" strokeWidth="2.2" strokeOpacity="0.45" strokeLinecap="round" />
              <line x1="93.4" y1="85.2" x2="106.6" y2="85.2" stroke="#0f172a" strokeWidth="2.2" />
            </g>
          )}

          {/* Aviator Sunglasses with Metallic Gold Frame & Reflective Lenses */}
          {accessory === "aviators" && (
            <g>
              <line x1={faceFit.templeLeftX - 1.5} y1="82" x2="68" y2="83" stroke={`url(#metal-gold-${uid})`} strokeWidth="1.6" strokeLinecap="round" />
              <line x1={faceFit.templeRightX + 1.5} y1="82" x2="132" y2="83" stroke={`url(#metal-gold-${uid})`} strokeWidth="1.6" strokeLinecap="round" />
              <g stroke={`url(#metal-gold-${uid})`} strokeWidth="1.45">
                <path d="M 67.5 81.5 Q 81.2 79 94 82.5 Q 92 95 79.5 95.5 Q 68.5 94.5 67.5 81.5 Z" fill={`url(#lens-dark-${uid})`} />
                <path d="M 106 82.5 Q 118.8 79 132.5 81.5 Q 131.5 94.5 120.5 95.5 Q 108 95 106 82.5 Z" fill={`url(#lens-dark-${uid})`} />
                <line x1="93" y1="81.2" x2="107" y2="81.2" strokeWidth="1.8" />
                <line x1="94" y1="84" x2="106" y2="84" strokeWidth="1.1" />
              </g>
              {/* Crisp Softbox Lens Reflection */}
              <path d="M 71 84 L 78 92 M 110 84 L 117 92" stroke="#ffffff" strokeWidth="1.8" strokeOpacity="0.22" strokeLinecap="round" />
              <path d="M 75 83 L 79 88 M 114 83 L 118 88" stroke="#ffffff" strokeWidth="0.9" strokeOpacity="0.34" strokeLinecap="round" />
            </g>
          )}

          {/* Classic Optical Frames */}
          {accessory === "classic-glasses" && (
            <g>
              <line x1={faceFit.templeLeftX - 1.5} y1="83.5" x2="67" y2="84.5" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
              <line x1={faceFit.templeRightX + 1.5} y1="83.5" x2="133" y2="84.5" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="67.5" y="79.5" width="26.5" height="13.2" rx="3.8" fill="#e0f2fe" fillOpacity="0.16" stroke="#1e293b" strokeWidth="1.8" />
              <rect x="106" y="79.5" width="26.5" height="13.2" rx="3.8" fill="#e0f2fe" fillOpacity="0.16" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 94 84.5 Q 100 82.2 106 84.5" stroke="#1e293b" strokeWidth="1.8" fill="none" />
              <path d="M 71 82.5 L 75 89 M 110 82.5 L 114 89" stroke="#ffffff" strokeWidth="1.4" strokeOpacity="0.28" strokeLinecap="round" />
            </g>
          )}

          {/* Retro Speed Visor */}
          {accessory === "retro-visor" && (
            <g>
              <path
                d={`M ${faceFit.templeLeftX - 2} 82 Q 100 77 ${faceFit.templeRightX + 2} 82 L ${faceFit.cheekRightX - 2} 92.5 Q 100 89 ${faceFit.cheekLeftX + 2} 92.5 Z`}
                fill="#0284c7"
                fillOpacity="0.78"
                stroke="#e0f2fe"
                strokeWidth="1.35"
              />
              <path d={`M ${faceFit.templeLeftX + 7} 83 L ${faceFit.templeLeftX + 18} 90.5`} stroke="#ffffff" strokeWidth="2.2" strokeOpacity="0.48" strokeLinecap="round" />
            </g>
          )}

          {/* Tactical Scouter */}
          {accessory === "scouter" && (
            <g>
              <rect x={faceFit.rightEarX - 3} y={faceFit.earY - 5.5} width="6.5" height="11" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="0.9" />
              <path d={`M ${faceFit.rightEarX - 2} 85 L 132 85`} stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
              <rect x="107" y="79.5" width="25" height="13" rx="3" fill="#22c55e" fillOpacity="0.46" stroke="#86efac" strokeWidth="1.25" />
              <line x1="111" y1="84" x2="127" y2="84" stroke="#bbf7d0" strokeWidth="0.85" opacity="0.85" />
            </g>
          )}

          {/* Pirate Patch */}
          {accessory === "pirate-patch" && (
            <g>
              <path d={`M ${faceFit.templeLeftX - 1.5} ${faceFit.templeY + 4} L 81 86 L ${faceFit.templeRightX} ${faceFit.crownTopY + 12}`} stroke="#1c1917" strokeWidth="2" fill="none" />
              <path d="M 69 81.5 Q 81 79 92 83 C 92 92, 86 95, 80 95 C 72 95, 69 90, 69 81.5 Z" fill="#18181b" stroke="#44403c" strokeWidth="1.1" />
            </g>
          )}

          {/* VR Headset */}
          {accessory === "vr-headset" && (
            <g>
              <path d={`M ${faceFit.templeLeftX - 2} 83 L ${faceFit.leftEarX} 83 M ${faceFit.templeRightX + 2} 83 L ${faceFit.rightEarX} 83`} stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
              <rect x={faceFit.templeLeftX + 1} y="76" width={faceFit.templeHalfWidth * 2 - 2} height="20" rx="5.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
              <path d={`M ${faceFit.templeLeftX + 7} 85.5 Q 100 82.5 ${faceFit.templeRightX - 7} 85.5`} stroke="#38bdf8" strokeWidth="2" fill="none" opacity="0.82" />
            </g>
          )}

          {/* Cyber Implant */}
          {accessory === "cyber-implant" && (
            <g>
              <path d={`M 128 82 L ${faceFit.templeRightX - 2} ${faceFit.templeY + 4} L ${faceFit.cheekRightX - 3} 94`} stroke="#22d3ee" strokeWidth="1.35" fill="none" strokeLinecap="round" />
              <circle cx="118.8" cy="85.6" r="6.8" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
              <circle cx="118.8" cy="85.6" r="4.2" fill="#06b6d4" fillOpacity="0.35" stroke="#22d3ee" strokeWidth="1.1" />
              <circle cx="118.8" cy="85.6" r="1.5" fill="#ecfeff" />
            </g>
          )}

          {/* Matchday Athletic Nose Strip / Tape */}
          {accessory === "bandage" && (
            <g transform={`translate(100, ${faceFit.noseBridgeY + 5.5}) rotate(-7)`}>
              <rect x="-8.5" y="-2.6" width="17" height="5.2" rx="1.8" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.65" />
              <rect x="-3.5" y="-1.8" width="7" height="3.6" rx="0.8" fill="#e2e8f0" />
            </g>
          )}

          {/* Eye-Black Match Strips */}
          {accessory === "face-paint" && (
            <g fill="#111827" fillOpacity="0.84">
              <path d="M 73 93.2 Q 81.2 95.5 89.2 93.2 L 88.2 96.6 Q 81.2 98.8 74 96.6 Z" />
              <path d="M 110.8 93.2 Q 118.8 95.5 127 93.2 L 126 96.6 Q 118.8 98.8 111.8 96.6 Z" />
            </g>
          )}

          {/* Nose Stud / Ring */}
          {accessory === "nose-ring" && (
            <path
              d={`M ${faceFit.noseTip[0] - 2.3} ${faceFit.noseTip[1] + 2.0} A 2.3 2.3 0 1 0 ${faceFit.noseTip[0] + 2.3} ${faceFit.noseTip[1] + 2.0}`}
              fill="none"
              stroke={`url(#metal-gold-${uid})`}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          )}

          {/* Gold Cuban Chain */}
          {(accessory === "gold-chain" || accessory === "gold_chain") && (
            <g>
              <path
                d={`M ${faceFit.neckLeftX + 1.5} 133 C ${faceFit.neckLeftX + 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 1.5} 133`}
                stroke="#0f172a"
                strokeWidth="3.8"
                strokeOpacity="0.32"
                fill="none"
                transform="translate(0, 1.5)"
              />
              <path
                d={`M ${faceFit.neckLeftX + 1.5} 133 C ${faceFit.neckLeftX + 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 1.5} 133`}
                stroke={`url(#metal-gold-${uid})`}
                strokeWidth="3.1"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d={`M ${faceFit.neckLeftX + 1.5} 133 C ${faceFit.neckLeftX + 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 1.5} 133`}
                stroke="#fef9c3"
                strokeWidth="1.05"
                fill="none"
                strokeDasharray="2.5 2"
              />
            </g>
          )}

          {/* Diamond Ear Studs */}
          {accessory === "ear-studs" && (
            <g>
              <circle cx={faceFit.leftEarlobe[0]} cy={faceFit.leftEarlobe[1]} r="2.0" fill="#e0f2fe" stroke="#94a3b8" strokeWidth="0.6" />
              <circle cx={faceFit.leftEarlobe[0] - 0.5} cy={faceFit.leftEarlobe[1] - 0.5} r="0.65" fill="#ffffff" />
              <circle cx={faceFit.rightEarlobe[0]} cy={faceFit.rightEarlobe[1]} r="2.0" fill="#e0f2fe" stroke="#94a3b8" strokeWidth="0.6" />
              <circle cx={faceFit.rightEarlobe[0] - 0.5} cy={faceFit.rightEarlobe[1] - 0.5} r="0.65" fill="#ffffff" />
            </g>
          )}

          {/* Gold Hoop Earrings */}
          {accessory === "earring" && (
            <g fill="none" stroke={`url(#metal-gold-${uid})`} strokeWidth="1.45">
              <circle cx={faceFit.leftEarlobe[0]} cy={faceFit.leftEarlobe[1] + 2.2} r="3.1" />
              <circle cx={faceFit.rightEarlobe[0]} cy={faceFit.rightEarlobe[1] + 2.2} r="3.1" />
            </g>
          )}

          {/* Sideline Athletic Cap */}
          {accessory === "cap" && (
            <g>
              <path
                d={`M ${faceFit.templeLeftX - 2} ${faceFit.templeY - 7} C ${faceFit.templeLeftX - 2} ${faceFit.crownTopY - 21}, ${faceFit.templeRightX + 2} ${faceFit.crownTopY - 21}, ${faceFit.templeRightX + 2} ${faceFit.templeY - 7} Z`}
                fill="#1e293b"
                stroke="#0f172a"
                strokeWidth="1.2"
              />
              <path
                d={`M ${faceFit.templeLeftX - 5} ${faceFit.templeY - 7} Q 100 ${faceFit.templeY - 17} ${faceFit.templeRightX + 5} ${faceFit.templeY - 7} Q 100 ${faceFit.templeY - 1} ${faceFit.templeLeftX - 5} ${faceFit.templeY - 7} Z`}
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="0.9"
              />
              <circle cx="100" cy={faceFit.crownTopY - 11} r="2.8" fill={`url(#metal-gold-${uid})`} />
            </g>
          )}

          {/* Legacy Gold Crown */}
          {accessory === "crown" && (
            <g transform={`translate(100, ${faceFit.crownTopY - 6}) scale(${faceFit.hairScaleX}, 1)`}>
              <path
                d="M -21 6 L -23 -11 L -10 -1.5 L 0 -15 L 10 -1.5 L 23 -11 L 21 6 Z"
                fill={`url(#metal-gold-${uid})`}
                stroke="#92400e"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="-15" r="2.0" fill="#dc2626" />
              <circle cx="-10" cy="1" r="1.5" fill="#38bdf8" />
              <circle cx="10" cy="1" r="1.5" fill="#38bdf8" />
            </g>
          )}

          {/* Winter Knit Beanie (Auto-fitted to crownTopY & temple widths) */}
          {accessory === "beanie" && (
            <g>
              <path
                d={`M ${faceFit.templeLeftX - 2.5} ${faceFit.templeY - 4} C ${faceFit.templeLeftX - 3} ${faceFit.crownTopY - 22}, ${faceFit.templeRightX + 3} ${faceFit.crownTopY - 22}, ${faceFit.templeRightX + 2.5} ${faceFit.templeY - 4} Z`}
                fill="#1e293b"
                stroke="#0f172a"
                strokeWidth="1.2"
              />
              <path
                d={`M ${faceFit.templeLeftX - 3.5} ${faceFit.templeY - 12} Q 100 ${faceFit.templeY - 18} ${faceFit.templeRightX + 3.5} ${faceFit.templeY - 12} L ${faceFit.templeRightX + 3.5} ${faceFit.templeY - 1} Q 100 ${faceFit.templeY - 7} ${faceFit.templeLeftX - 3.5} ${faceFit.templeY - 1} Z`}
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="0.95"
              />
              <path
                d={`M 82 ${faceFit.crownTopY - 11} L 80 ${faceFit.templeY - 12} M 100 ${faceFit.crownTopY - 15} L 100 ${faceFit.templeY - 14} M 118 ${faceFit.crownTopY - 11} L 120 ${faceFit.templeY - 12}`}
                stroke="#334155"
                strokeWidth="0.9"
                strokeOpacity="0.65"
                fill="none"
              />
            </g>
          )}

          {/* Round Designer Wire Glasses */}
          {accessory === "round-glasses" && (
            <g>
              <line x1={faceFit.templeLeftX - 1.5} y1="84" x2="70.5" y2="85.2" stroke={`url(#metal-gold-${uid})`} strokeWidth="1.35" strokeLinecap="round" />
              <line x1={faceFit.templeRightX + 1.5} y1="84" x2="129.5" y2="85.2" stroke={`url(#metal-gold-${uid})`} strokeWidth="1.35" strokeLinecap="round" />
              <circle cx="81.2" cy="85.8" r="10.4" fill="#e0f2fe" fillOpacity="0.14" stroke={`url(#metal-gold-${uid})`} strokeWidth="1.45" />
              <circle cx="118.8" cy="85.8" r="10.4" fill="#e0f2fe" fillOpacity="0.14" stroke={`url(#metal-gold-${uid})`} strokeWidth="1.45" />
              <path d="M 91.6 85.2 Q 100 82.6 108.4 85.2" stroke={`url(#metal-gold-${uid})`} strokeWidth="1.35" fill="none" />
              <path d="M 75 81.5 L 78.5 87.5 M 112.5 81.5 L 116 87.5" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.28" strokeLinecap="round" />
            </g>
          )}

          {/* Thick Acetate Fashion Frames */}
          {accessory === "thick-frames" && (
            <g>
              <line x1={faceFit.templeLeftX - 1.5} y1="83" x2="67" y2="84" stroke="#09090b" strokeWidth="2.6" strokeLinecap="round" />
              <line x1={faceFit.templeRightX + 1.5} y1="83" x2="133" y2="84" stroke="#09090b" strokeWidth="2.6" strokeLinecap="round" />
              <rect x="67" y="78.8" width="27.5" height="14.2" rx="4.2" fill="#e0f2fe" fillOpacity="0.15" stroke="#09090b" strokeWidth="2.6" />
              <rect x="105.5" y="78.8" width="27.5" height="14.2" rx="4.2" fill="#e0f2fe" fillOpacity="0.15" stroke="#09090b" strokeWidth="2.6" />
              <path d="M 94.5 83.8 Q 100 81.8 105.5 83.8" stroke="#09090b" strokeWidth="2.4" fill="none" />
            </g>
          )}

          {/* Wrap-Around Sport Shades */}
          {accessory === "sport-shades" && (
            <g>
              <line x1={faceFit.templeLeftX - 2} y1="82.5" x2="67" y2="83.5" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
              <line x1={faceFit.templeRightX + 2} y1="82.5" x2="133" y2="83.5" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
              <path
                d="M 66.5 81 C 74 78.2, 88 78.5, 96 81.2 L 104 81.2 C 112 78.5, 126 78.2, 133.5 81 C 132 91.5, 123 94.2, 111 92.8 L 103 87.5 L 97 87.5 L 89 92.8 C 77 94.2, 68 91.5, 66.5 81 Z"
                fill={`url(#lens-dark-${uid})`}
                stroke="#334155"
                strokeWidth="1.4"
              />
              <path d="M 73 82 L 82 90 M 114 82 L 123 90" stroke="#38bdf8" strokeWidth="1.8" strokeOpacity="0.35" strokeLinecap="round" />
            </g>
          )}

          {/* Silver Curb Chain */}
          {accessory === "silver-chain" && (
            <g>
              <path
                d={`M ${faceFit.neckLeftX + 1.5} 133 C ${faceFit.neckLeftX + 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 1.5} 133`}
                stroke="#0f172a"
                strokeWidth="3.6"
                strokeOpacity="0.28"
                fill="none"
                transform="translate(0, 1.4)"
              />
              <path
                d={`M ${faceFit.neckLeftX + 1.5} 133 C ${faceFit.neckLeftX + 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 1.5} 133`}
                stroke="#cbd5e1"
                strokeWidth="2.8"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d={`M ${faceFit.neckLeftX + 1.5} 133 C ${faceFit.neckLeftX + 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 6} ${faceFit.chainDropY + 2}, ${faceFit.neckRightX - 1.5} 133`}
                stroke="#ffffff"
                strokeWidth="1.0"
                fill="none"
                strokeDasharray="2.2 2"
              />
            </g>
          )}

          {/* Pearl Necklace */}
          {accessory === "pearl-chain" && (
            <path
              d={`M ${faceFit.neckLeftX + 2} 133 C ${faceFit.neckLeftX + 6} ${faceFit.chainDropY + 1}, ${faceFit.neckRightX - 6} ${faceFit.chainDropY + 1}, ${faceFit.neckRightX - 2} 133`}
              stroke="#f8fafc"
              strokeWidth="3.2"
              strokeDasharray="0.1 4.4"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {/* Double Diamond Ear Studs */}
          {accessory === "double-ear-studs" && (
            <g>
              <circle cx={faceFit.leftEarlobe[0]} cy={faceFit.leftEarlobe[1]} r="2.0" fill="#e0f2fe" stroke="#94a3b8" strokeWidth="0.6" />
              <circle cx={faceFit.leftEarlobe[0] + 1.4} cy={faceFit.leftEarlobe[1] - 3.0} r="1.4" fill="#e0f2fe" stroke="#94a3b8" strokeWidth="0.5" />
              <circle cx={faceFit.rightEarlobe[0]} cy={faceFit.rightEarlobe[1]} r="2.0" fill="#e0f2fe" stroke="#94a3b8" strokeWidth="0.6" />
              <circle cx={faceFit.rightEarlobe[0] - 1.4} cy={faceFit.rightEarlobe[1] - 3.0} r="1.4" fill="#e0f2fe" stroke="#94a3b8" strokeWidth="0.5" />
            </g>
          )}

          {/* Retro Thin Tie Headband (Ronaldinho / Ramos style) */}
          {accessory === "retro-headband" && (
            <g>
              <path
                d={`M ${faceFit.templeLeftX - 1} ${faceFit.templeY - 2} Q 100 ${faceFit.templeY - 8} ${faceFit.templeRightX + 1} ${faceFit.templeY - 2}`}
                stroke={jersey.primary}
                strokeWidth="2.8"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d={`M ${faceFit.templeLeftX - 1} ${faceFit.templeY - 2} Q 100 ${faceFit.templeY - 8} ${faceFit.templeRightX + 1} ${faceFit.templeY - 2}`}
                stroke={jersey.trim || "#ffffff"}
                strokeWidth="0.9"
                strokeDasharray="3 2"
                fill="none"
              />
            </g>
          )}

          {/* Retro Terry Sweatband */}
          {accessory === "sweatband" && (
            <g>
              <path
                d={`M ${faceFit.templeLeftX - 1.5} ${faceFit.templeY - 6} Q 100 ${faceFit.templeY - 10} ${faceFit.templeRightX + 1.5} ${faceFit.templeY - 6} L ${faceFit.templeRightX + 1.5} ${faceFit.templeY + 4} Q 100 ${faceFit.templeY} ${faceFit.templeLeftX - 1.5} ${faceFit.templeY + 4} Z`}
                fill="#f8fafc"
                stroke="#cbd5e1"
                strokeWidth="0.8"
              />
              <path d={`M ${faceFit.templeLeftX - 1} ${faceFit.templeY - 2.5} Q 100 ${faceFit.templeY - 6.5} ${faceFit.templeRightX + 1} ${faceFit.templeY - 2.5}`} stroke={jersey.primary} strokeWidth="2.2" fill="none" />
              <path d={`M ${faceFit.templeLeftX - 1} ${faceFit.templeY + 1} Q 100 ${faceFit.templeY - 3} ${faceFit.templeRightX + 1} ${faceFit.templeY + 1}`} stroke={jersey.trim || "#ef4444"} strokeWidth="1.4" fill="none" />
            </g>
          )}

          {/* Brow Match Tape */}
          {accessory === "eye-tape" && (
            <g transform="translate(120, 74) rotate(-14)">
              <rect x="-6.5" y="-2.2" width="13" height="4.4" rx="1.2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
              <rect x="-2.4" y="-1.5" width="4.8" height="3.0" rx="0.6" fill="#e2e8f0" />
            </g>
          )}

          {/* Cold-Weather Neck Warmer / Snood */}
          {accessory === "neck-warmer" && (
            <g>
              <path
                d={`M ${faceFit.neckLeftX - 4} 123 Q 100 130 ${faceFit.neckRightX + 4} 123 L ${faceFit.neckRightX + 7} 147 Q 100 156 ${faceFit.neckLeftX - 7} 147 Z`}
                fill="#111827"
                stroke="#334155"
                strokeWidth="0.9"
              />
              <path d={`M ${faceFit.neckLeftX - 3} 131 Q 100 138 ${faceFit.neckRightX + 3} 131 M ${faceFit.neckLeftX - 5} 139 Q 100 146 ${faceFit.neckRightX + 5} 139`} stroke="#334155" strokeWidth="0.9" strokeOpacity="0.65" fill="none" />
            </g>
          )}
        </g>

        {/* 13. RETIRED EXECUTIVE TAILORED SUIT & SILK TIE */}
        {retired && (
          <g id="retired-touches">
            <path d="M 18 148 Q 100 124 182 148 L 198 205 L 2 205 Z" fill="#18202c" />
            <path d="M 78 128 L 100 182 L 122 128 Z" fill="#f8fafc" />
            <path d="M 78 128 L 93 144 L 84 134 Z M 122 128 L 107 144 L 116 134 Z" fill="#e2e8f0" />
            <path d="M 96 142 L 104 142 L 105 186 L 100 194 L 95 186 Z" fill="#991b1b" />
            <path d="M 96 142 L 104 142 L 102 150 L 98 150 Z" fill="#7f1d1d" />
            {/* Suit Lapels */}
            <path d="M 78 128 L 96 184 L 58 162 L 66 148 Z" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
            <path d="M 122 128 L 104 184 L 142 162 L 134 148 Z" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
          </g>
        )}

        {/* 14. HOLDING BALLON D'OR / TROPHY OVERLAY */}
        {holdingAward !== "none" && (
          <g id="holding-award-overlay">
            {(holdingAward === "ballondor" || holdingAward === "ballon_dor") && (
              <g transform="translate(68, 122)">
                <path d="M -12 72 Q 16 46, 32 40 Q 48 46, 76 72" stroke={skin.base} strokeWidth="10" strokeLinecap="round" fill="none" />
                <rect x="23" y="52" width="18" height="14" rx="2" fill="#1c1917" stroke="#b45309" strokeWidth="0.7" />
                <polygon points="19,65 45,65 41,72 23,72" fill="#111827" />
                <circle cx="32" cy="34" r="21" fill={`url(#metal-gold-${uid})`} stroke="#a16207" strokeWidth="1.6" />
                <path d="M 22 25 Q 32 19 42 25 M 18 36 Q 32 30 46 36 M 24 46 Q 32 42 40 46" stroke="#92400e" strokeWidth="0.9" strokeOpacity="0.45" fill="none" />
                <ellipse cx="26" cy="26" rx="5" ry="3.2" fill="#ffffff" fillOpacity="0.35" transform="rotate(-25 26 26)" />
                <circle cx="13" cy="45" r="4.5" fill={skin.base} />
                <circle cx="51" cy="45" r="4.5" fill={skin.base} />
              </g>
            )}

            {holdingAward === "trophy" && (
              <g transform="translate(68, 114)">
                <path d="M -12 76 Q 16 50, 32 44 Q 48 50, 76 76" stroke={skin.base} strokeWidth="10" strokeLinecap="round" fill="none" />
                <rect x="21" y="68" width="22" height="12" rx="1.5" fill="#18181b" />
                <path d="M 15 24 C 15 54, 49 54, 49 24 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.8" />
                <path d="M 22 28 C 22 44, 28 48, 30 48" stroke="#ffffff" strokeWidth="2.5" strokeOpacity="0.6" strokeLinecap="round" fill="none" />
                <circle cx="11" cy="40" r="4.5" fill={skin.base} />
                <circle cx="53" cy="40" r="4.5" fill={skin.base} />
              </g>
            )}
          </g>
        )}

        {/* Subtle Photographic Inner Vignette */}
        <rect x="0" y="0" width="200" height="200" fill={`url(#inner-vignette-${uid})`} />
      </g>

      {/* FOREGROUND METALLIC BEVEL RING (Only for circular avatars, drawn crisply on top of clip) */}
      {isCircle && (
        <g pointerEvents="none">
          <circle cx="100" cy="100" r="95.4" stroke={`url(#gold-ring-${uid})`} strokeWidth="1.65" strokeOpacity="0.9" fill="none" />
          <circle cx="100" cy="100" r="96.6" stroke="#000000" strokeWidth="0.9" strokeOpacity="0.38" fill="none" />
        </g>
      )}
    </svg>
  );
};

const PlayerCardBase: React.FC<PlayerAvatarProps> = ({
  playerName = "Player Name",
  avatarOpts = {},
  clubName = "FC Club",
  nationName = "Nation",
  isNationalJersey = false,
  holdingAward = "none",
  size = 320,
  retired = false,
  sponsorBrand,
  className = "",
  cardBadge = "LIVE CARD",
  position,
  rating,
  age,
}) => {
  return (
    <div
      style={{ width: typeof size === "number" ? `${size}px` : size }}
      className={`relative group rounded-[24px] overflow-hidden bg-gradient-to-b from-[#1a222f] via-[#131922] to-[#0c1017] border border-[#cfb382]/45 shadow-[0_22px_48px_rgba(0,0,0,0.42),0_4px_12px_rgba(0,0,0,0.22)] transition-all duration-300 flex flex-col select-none ${className}`}
    >
      {/* Subtle Top Foil Hairline Accent */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#e5cc9b] to-transparent opacity-80 pointer-events-none z-30" />

      {/* Top Broadcast Header Strip */}
      <div className="relative z-20 px-4 pt-3.5 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-[9.5px] font-mono font-bold uppercase tracking-[0.18em] text-[#e5cc9b]">
            {cardBadge}
          </span>
        </div>
        {rating !== undefined && (
          <div className="flex items-baseline gap-1 font-mono">
            <span className="text-base font-black leading-none text-white">{rating}</span>
            {position && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#cfb382]">
                {position}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Full-Bleed Crisp Broadcast Portrait Stage */}
      <div className="relative z-20 mx-3 rounded-[18px] overflow-hidden border border-white/12 shadow-[inset_0_0_24px_rgba(0,0,0,0.5)] aspect-square bg-[#0e141d]">
        <PlayerAvatarBase
          avatarOpts={avatarOpts}
          clubName={clubName}
          nationName={nationName}
          isNationalJersey={isNationalJersey}
          holdingAward={holdingAward}
          size="100%"
          retired={retired}
          sponsorBrand={sponsorBrand}
          className="w-full h-full block"
          age={age}
          frameShape="portrait"
        />
        {/* Subtle bottom portrait gradient blend into nameplate */}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0c1017]/85 via-[#0c1017]/25 to-transparent pointer-events-none" />
      </div>

      {/* Collector Nameplate Footer */}
      <div className="relative z-20 px-4 pt-3 pb-3.5 text-center">
        {playerName && (
          <h4 className="text-sm sm:text-base font-black uppercase tracking-[0.1em] text-white font-display truncate">
            {playerName}
          </h4>
        )}
        <div className="mt-1 flex items-center justify-center gap-2 text-[10px] font-mono font-semibold text-slate-300/80 uppercase tracking-[0.12em]">
          {clubName && <span className="truncate max-w-[140px]">{clubName}</span>}
          {clubName && nationName && <span className="text-[#cfb382]">•</span>}
          {nationName && <span className="truncate max-w-[90px]">{nationName}</span>}
        </div>
      </div>
    </div>
  );
};

export const PlayerAvatar = React.memo(PlayerAvatarBase);
export const PlayerCard = React.memo(PlayerCardBase);
