import { makeUniqueId } from "../utils/uniqueId";
import React, { useState, useRef, useEffect } from "react";
import { ScrollableTabs } from "./ScrollableTabs";
import {
  scheduleScrollAfterSettle,
  scrollElementIntoAppView,
  scrollElementIntoContainer,
} from "../utils/scroll";
import {
  Sparkles,
  Scissors,
  Check,
  RotateCcw,
  Shirt,
  Award,
  Crown,
  Hourglass,
  Sliders,
  Calendar,
  User,
  Eye,
  SunMedium,
  ZoomIn,
  CreditCard,
  Dumbbell,
} from "lucide-react";
import { CustomPlayer, JourneyState } from "../types";
import { PlayerAvatar, PlayerCard, DEFAULT_AVATAR, AvatarOptions } from "./PlayerAvatar";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  setActivePlayer: React.Dispatch<React.SetStateAction<CustomPlayer>>;
  setState: React.Dispatch<React.SetStateAction<JourneyState>>;
  playSound?: (type: string) => void;
  showToast?: (message: string, type: "success" | "warning" | "info") => void;
}

const HAIR_STYLES = [
  { id: "short-crop", label: "Taper Fade Crop" },
  { id: "burst-fade", label: "Burst Fade Taper" },
  { id: "buzzcut", label: "Clean Buzz Cut" },
  { id: "buzz-lineup", label: "Razor Line-Up Buzz" },
  { id: "french-crop-fade", label: "French Crop Skin Fade" },
  { id: "edgar-fade", label: "Sharp Edgar Fade" },
  { id: "textured-crop", label: "Textured Crop" },
  { id: "curly-fade", label: "Curly High-Top Fade" },
  { id: "pompadour", label: "Slick Pompadour" },
  { id: "swept-quiff", label: "Swept Modern Quiff" },
  { id: "undercut", label: "Sharp Undercut" },
  { id: "slicked-back", label: "Slicked Back" },
  { id: "messy-fringe", label: "Messy Textured Fringe" },
  { id: "side-swept", label: "Side-Swept Flow" },
  { id: "classic-part", label: "Classic Side Part" },
  { id: "curtains-90s", label: "90s Middle-Part Curtains" },
  { id: "spiky", label: "Spiky Striker Cut" },
  { id: "wavy-medium", label: "Wavy Medium Playmaker" },
  { id: "wolf-cut", label: "Layered Wolf Cut" },
  { id: "low-taper-mullet", label: "Low-Taper Mullet" },
  { id: "mullet", label: "Modern Mullet" },
  { id: "surfer-shag", label: "Curtain Flow / Mane" },
  { id: "long-locks", label: "Long Flowing Locks" },
  { id: "half-up-bun", label: "Half-Up Striker Bun" },
  { id: "retro-perm", label: "Retro 80s Curly Perm" },
  { id: "afro", label: "Sculpted Afro" },
  { id: "afro-fade", label: "Afro Taper Fade" },
  { id: "two-strand-twists", label: "Two-Strand Twists" },
  { id: "high-top-dreads", label: "High-Top Fade Dreads" },
  { id: "dreadlocks", label: "Twisted Dreadlocks" },
  { id: "braids", label: "Box Braids" },
  { id: "cornrows", label: "Precision Cornrows" },
  { id: "topknot", label: "Samurai Topknot" },
  { id: "mohawk", label: "Faux-Hawk / Mohawk" },
  { id: "shaved-sides", label: "High-Skin Shaved Sides" },
  { id: "bowl-cut", label: "Classic Bowl Crop" },
  { id: "none", label: "Clean Shaved Bald" },
];

const HAIR_COLORS = [
  { id: "black", label: "Jet Black", hex: "#171616" },
  { id: "dark-espresso", label: "Dark Espresso", hex: "#241712" },
  { id: "brown", label: "Chestnut Brown", hex: "#3b261c" },
  { id: "ash-brown", label: "Ash Brown", hex: "#57493f" },
  { id: "dirty-blonde", label: "Dirty Blonde", hex: "#9b7e48" },
  { id: "honey-blonde", label: "Honey Blonde", hex: "#be8a36" },
  { id: "blonde", label: "Natural Blonde", hex: "#c89624" },
  { id: "golden-blonde", label: "Bleached Gold", hex: "#dca92a" },
  { id: "ginger", label: "Natural Ginger", hex: "#b44a22" },
  { id: "red", label: "Auburn Copper", hex: "#9b2b1f" },
  { id: "gray", label: "Salt & Pepper", hex: "#6b6e76" },
  { id: "silver", label: "Steel Silver", hex: "#8896a3" },
  { id: "platinum", label: "Platinum Frost", hex: "#bcc7d4" },
  { id: "white", label: "Ice White", hex: "#e3e5ea" },
  { id: "midnight-blue", label: "Midnight Blue", hex: "#1b2e4b" },
  { id: "burgundy", label: "Deep Burgundy", hex: "#73152a" },
  { id: "neon-blue", label: "Tournament Cyan", hex: "#0891b2" },
  { id: "neon-pink", label: "Flash Magenta", hex: "#db2777" },
];

const HAIR_HIGHLIGHTS = [
  { id: "none", label: "Natural (None)", hex: "transparent" },
  { id: "frosted-blonde", label: "Frosted Blonde Tips", hex: "#e7c96d" },
  { id: "platinum-tips", label: "Platinum Tips", hex: "#d5e0ec" },
  { id: "caramel", label: "Warm Caramel", hex: "#b87a42" },
  { id: "copper", label: "Burnished Copper", hex: "#c2522d" },
  { id: "silver", label: "Steel Silver Streak", hex: "#9aa6b5" },
  { id: "cyan", label: "Electric Cyan Tips", hex: "#22d3ee" },
];

const EYE_COLORS = [
  { id: "dark-obsidian", label: "Dark Obsidian", hex: "#231712" },
  { id: "brown", label: "Deep Brown", hex: "#4e2a13" },
  { id: "hazel", label: "Warm Hazel", hex: "#785322" },
  { id: "amber", label: "Golden Amber", hex: "#a86014" },
  { id: "green", label: "Forest Green", hex: "#2e6b46" },
  { id: "emerald", label: "Bright Emerald", hex: "#1f7a58" },
  { id: "blue", label: "Steel Blue", hex: "#2b639c" },
  { id: "ice-blue", label: "Ice Blue", hex: "#5594c7" },
  { id: "gray", label: "Storm Gray", hex: "#596878" },
  { id: "violet", label: "Deep Violet", hex: "#5a429c" },
];

const EYE_SHAPES = [
  { id: "normal", label: "Balanced Natural", desc: "Classic composed gaze" },
  { id: "focused", label: "Focused Striker", desc: "Lowered brow intensity" },
  { id: "fierce", label: "Fierce Competitor", desc: "Angled aggressive lock-in" },
  { id: "narrow", label: "Sharp Hunter", desc: "Tight competitive aperture" },
  { id: "almond", label: "Almond", desc: "Subtle lifted outer tilt" },
  { id: "wide", label: "Bright & Open", desc: "Expressive wide gaze" },
  { id: "relaxed", label: "Cool & Relaxed", desc: "Calm effortless composure" },
  { id: "hooded", label: "Hooded Veteran", desc: "Relaxed heavy-lidded look" },
];

const EYEBROW_STYLES = [
  { id: "normal", label: "Natural Athletic" },
  { id: "thick", label: "Full & Bold" },
  { id: "bushy", label: "Heavy Bushy" },
  { id: "straight", label: "Straight Focused" },
  { id: "angled", label: "Sharp Angled" },
  { id: "furrowed", label: "Intense Furrowed" },
  { id: "arched", label: "Clean Arch" },
  { id: "thin", label: "Trimmed Neat" },
  { id: "slit", label: "Single Razor Slit" },
  { id: "double-slit", label: "Double Razor Slit" },
];

const MOUTH_EXPRESSIONS = [
  { id: "smile", label: "Warm Broadcast Smile" },
  { id: "neutral", label: "Composed Neutral" },
  { id: "stoic", label: "Stoic Captain" },
  { id: "focused", label: "Locked-In Match Focus" },
  { id: "determined-grit", label: "Determined Grit" },
  { id: "smirk", label: "Confident Half-Smirk" },
  { id: "grin", label: "Open Celebration Grin" },
  { id: "battle-cry", label: "Matchday Battle Cry" },
];

const FACIAL_HAIR_OPTIONS = [
  { id: "none", label: "Clean Shaved" },
  { id: "stubble", label: "5 O'Clock Stubble" },
  { id: "designer-stubble", label: "Designer Stubble (Lined)" },
  { id: "beardstache", label: "Modern Beardstache" },
  { id: "short-boxed", label: "Short Boxed Beard" },
  { id: "beard", label: "Trimmed Boxed Beard" },
  { id: "full-beard", label: "Full Dense Beard" },
  { id: "garibaldi", label: "Garibaldi Beard" },
  { id: "verdi", label: "Verdi Sculpted Beard" },
  { id: "heavy-beard", label: "Heavy Viking Beard" },
  { id: "goatee", label: "Sculpted Goatee" },
  { id: "extended-goatee", label: "Extended Goatee" },
  { id: "van-dyke", label: "Van Dyke Goatee" },
  { id: "anchor-beard", label: "Anchor / Balbo Beard" },
  { id: "circle-beard", label: "Circle Beard" },
  { id: "chin-strap", label: "Razor Chin Strap" },
  { id: "mutton-chops", label: "Mutton Chops" },
  { id: "sideburns", label: "Clean Tapered Sideburns" },
  { id: "mustache", label: "Classic Mustache" },
  { id: "pencil-mustache", label: "Pencil Mustache" },
  { id: "handlebar", label: "Handlebar Mustache" },
  { id: "horseshoe", label: "Horseshoe Mustache" },
  { id: "soul-patch", label: "Subtle Soul Patch" },
];

const COLLAR_STYLES = [
  { id: "athletic-notch", label: "Mandarin Notch", desc: "Modern pro-fit notched band" },
  { id: "crew", label: "Ribbed Crew", desc: "Classic stitched round collar" },
  { id: "v-neck", label: "Match V-Neck", desc: "Sharp tapered neckline" },
  { id: "polo", label: "Heritage Polo", desc: "Folded retro captain collar" },
  { id: "modern-tech", label: "Aero Tech Collar", desc: "Trimmed contour matchday band" },
  { id: "retro-lace", label: "Retro Lace-Up", desc: "Classic 90s laced neckline" },
  { id: "zip-training", label: "Quarter-Zip Top", desc: "Training ground funnel zip" },
  { id: "snood-collar", label: "Winter Thermal Neck", desc: "Cold-weather high match collar" },
];

const ACCESSORIES = [
  { id: "none", label: "No Accessory" },
  { id: "face-mask", label: "Carbon Fiber Mask (Mbappé / Son)" },
  { id: "headband", label: "Athletic Headband" },
  { id: "retro-headband", label: "Thin Tie Headband (Club Trim)" },
  { id: "sweatband", label: "Retro Terry Sweatband" },
  { id: "sports-goggles", label: "Sports Goggles (Edgar Davids)" },
  { id: "aviators", label: "Aviator Shades" },
  { id: "sport-shades", label: "Wrap-Around Sport Shades" },
  { id: "classic-glasses", label: "Classic Optical Frames" },
  { id: "round-glasses", label: "Round Gold Wire Glasses" },
  { id: "thick-frames", label: "Thick Acetate Frames" },
  { id: "gold-chain", label: "Gold Cuban Chain" },
  { id: "silver-chain", label: "Silver Curb Chain" },
  { id: "pearl-chain", label: "Pearl Strand Necklace" },
  { id: "ear-studs", label: "Diamond Ear Studs" },
  { id: "double-ear-studs", label: "Double Diamond Ear Studs" },
  { id: "earring", label: "Gold Hoop Earrings" },
  { id: "nose-ring", label: "Gold Nose Ring" },
  { id: "bandage", label: "Matchday Nose Strip" },
  { id: "eye-tape", label: "Brow Match Tape" },
  { id: "face-paint", label: "Eye-Black Match Strips" },
  { id: "neck-warmer", label: "Cold-Weather Neck Snood" },
  { id: "beanie", label: "Winter Knit Beanie" },
  { id: "cap", label: "Sideline Flat-Brim Cap" },
  { id: "retro-visor", label: "Retro Speed Visor" },
  { id: "scouter", label: "Tactical Lens Scouter" },
  { id: "crown", label: "Legacy Gold Crown" },
];

const TATTOOS = [
  { id: "none", label: "No Tattoos" },
  { id: "neck-rose", label: "Side-Neck Rose" },
  { id: "neck-wings", label: "Neck Angel Wings" },
  { id: "roman-neck", label: "Roman Numerals Neck" },
  { id: "crown-neck", label: "Side-Neck Crown" },
  { id: "lion-neck", label: "Geometric Neck Lion" },
  { id: "tribal-neck", label: "Geometric Neck Art" },
  { id: "script-neck", label: "Collarbone Script Motto" },
  { id: "swallow-collar", label: "Collarbone Swallows" },
  { id: "throat-mandala", label: "Throat Mandala" },
  { id: "behind-ear", label: "Behind-Ear Stars & Cross" },
  { id: "lightning-ear", label: "Behind-Ear Lightning Bolt" },
  { id: "cheek-star", label: "Subtle Cheekbone Star" },
  { id: "chest-eagle", label: "Collarbone Crest Eagle" },
  { id: "full-sleeve", label: "Upper-Neck & Sleeve Ink" },
];

const SKIN_TONES = [
  { id: "pale", label: "Pale Porcelain", hex: "#f3d5c3" },
  { id: "fair", label: "Fair Natural", hex: "#ecc2a8" },
  { id: "olive", label: "Mediterranean Olive", hex: "#c5986b" },
  { id: "tanned", label: "Sun-Kissed Tan", hex: "#d6925e" },
  { id: "golden", label: "Golden Amber", hex: "#ce9146" },
  { id: "light-brown", label: "Warm Caramel", hex: "#b47846" },
  { id: "bronzed", label: "Deep Bronze", hex: "#9f6239" },
  { id: "dark-brown", label: "Rich Umber", hex: "#6e3d1e" },
  { id: "black", label: "Deep Espresso", hex: "#472414" },
  { id: "espresso", label: "Obsidian Mahogany", hex: "#2f170c" },
];

const COMPLEXION_DETAILS = [
  { id: "clear", label: "Clear Skin", desc: "Natural studio finish" },
  { id: "freckles", label: "Sun Freckles", desc: "Subtle bridge & cheek dusting" },
  { id: "moles", label: "Natural Moles", desc: "Distinctive beauty marks" },
  { id: "dimples", label: "Smile Dimples", desc: "Warm cheek definition" },
  { id: "rosy", label: "Matchday Flush", desc: "Warm pitch-ready cheeks" },
  { id: "sun-kissed", label: "Sun-Kissed Glow", desc: "Summer pre-season warmth" },
  { id: "under-eye-intensity", label: "Under-Eye Intensity", desc: "Sharp late-kickoff focus" },
  { id: "scar-brow", label: "Brow Battle Scar", desc: "Hard-fought aerial duel mark" },
  { id: "nose-scar", label: "Nose Bridge Scar", desc: "Classic center-back mark" },
  { id: "scar-cheek", label: "Cheek Scar", desc: "Rugged veteran detail" },
  { id: "temple-scar", label: "Temple Duel Scar", desc: "High-temple aerial scar" },
  { id: "cheekbone-tan", label: "Pitch Contour Tan", desc: "Warm cheekbone sun shading" },
];

const STUDIO_BACKDROPS = [
  { id: "broadcast", label: "Official Broadcast", desc: "Clean UEFA-style studio key light" },
  { id: "stadium-night", label: "Floodlit Stadium", desc: "Night match bokeh & cool rim" },
  { id: "tunnel", label: "Matchday Tunnel", desc: "Warm golden tunnel backlight" },
  { id: "golden-hour", label: "Golden Hour Kickoff", desc: "Sunset warmth & soft horizon glow" },
  { id: "pitch-daylight", label: "Pitch Daylight", desc: "Crisp afternoon stadium light" },
  { id: "press-room", label: "Press Conference", desc: "Media backdrop & cool key flash" },
  { id: "vintage-film", label: "Vintage 35mm Film", desc: "Warm heritage analog portrait tone" },
  { id: "club-tint", label: "Club Accent Aura", desc: "Synced to your active club colors" },
  { id: "classic-dark", label: "Editorial Charcoal", desc: "Minimal dark monochrome studio" },
];

const FACE_SHAPES = [
  { id: "oval", label: "Oval", desc: "Balanced proportions" },
  { id: "chiseled", label: "Chiseled", desc: "Sharp athletic cheekbones" },
  { id: "athletic-taper", label: "Athletic Taper", desc: "Lean defined V-contour" },
  { id: "square", label: "Square", desc: "Strong angular jaw" },
  { id: "rugged", label: "Rugged", desc: "Heavy commanding jaw & brow" },
  { id: "broad", label: "Broad", desc: "Wide commanding bone structure" },
  { id: "diamond", label: "Diamond", desc: "High cheekbones, narrow chin" },
  { id: "heart", label: "Heart", desc: "Wider brow, tapered chin" },
  { id: "narrow", label: "Narrow", desc: "Lean sculpted facial profile" },
  { id: "triangle", label: "Triangle", desc: "Defined lower jawline taper" },
  { id: "round", label: "Round", desc: "Full softer jawline" },
  { id: "rectangle", label: "Rectangle", desc: "Long structured frame" },
];

const JAW_DEFINITIONS: Array<{ id: NonNullable<AvatarOptions["jawDefinition"]>; label: string; desc: string }> = [
  { id: "soft", label: "Soft", desc: "Rounded gentle mandible" },
  { id: "natural", label: "Natural", desc: "Balanced jawline contour" },
  { id: "defined", label: "Defined", desc: "Sharper mandibular angle" },
  { id: "razor", label: "Razor Sharp", desc: "Chiseled athletic jaw edge" },
];

const CHEEK_STRUCTURES: Array<{ id: NonNullable<AvatarOptions["cheekStructure"]>; label: string; desc: string }> = [
  { id: "soft", label: "Full Soft", desc: "Smooth youthful cheeks" },
  { id: "balanced", label: "Balanced", desc: "Natural facial volume" },
  { id: "high", label: "High Cheekbone", desc: "Lifted zygomatic ridge" },
  { id: "sculpted", label: "Hollow Sculpted", desc: "Deep athletic cheek contour" },
];

const BROW_THICKNESSES: Array<{ id: NonNullable<AvatarOptions["browThickness"]>; label: string }> = [
  { id: "light", label: "Light" },
  { id: "natural", label: "Natural" },
  { id: "bold", label: "Bold" },
  { id: "heavy", label: "Heavy" },
];

const LIP_FULLNESSES: Array<{ id: NonNullable<AvatarOptions["lipFullness"]>; label: string }> = [
  { id: "thin", label: "Slim" },
  { id: "balanced", label: "Balanced" },
  { id: "full", label: "Full" },
];

const EAR_SHAPES = [
  { id: "normal", label: "Standard" },
  { id: "small", label: "Compact" },
  { id: "large", label: "Broad" },
  { id: "pointed", label: "Defined Helix" },
  { id: "cauliflower", label: "Gladiator" },
];

const NOSE_SHAPES = [
  { id: "straight", label: "Straight" },
  { id: "roman", label: "Roman" },
  { id: "aquiline", label: "Aquiline" },
  { id: "upturned", label: "Upturned" },
  { id: "button", label: "Compact" },
  { id: "wide", label: "Broad" },
  { id: "pointed", label: "Sharp" },
];

const BODY_SHAPES = [
  { id: "slim", label: "Featherweight", desc: "Sleek academy agility frame" },
  { id: "lean", label: "Lean Winger", desc: "Streamlined pace shoulders" },
  { id: "athletic", label: "Athletic Pro", desc: "Balanced all-round footballer" },
  { id: "broad", label: "Broad Frame", desc: "Wide commanding V-taper" },
  { id: "stocky", label: "Compact Tank", desc: "Low center of gravity, solid chest" },
  { id: "muscular", label: "Powerhouse", desc: "Pronounced traps & upper body" },
  { id: "titan", label: "Target Titan", desc: "Maximum aerial & physical presence" },
];

const SHOULDER_WIDTHS: Array<{ id: NonNullable<AvatarOptions["shoulderWidth"]>; label: string; desc: string }> = [
  { id: "narrow", label: "Narrow", desc: "Compact streamlined drop" },
  { id: "standard", label: "Standard", desc: "Natural match silhouette" },
  { id: "wide", label: "Wide V-Taper", desc: "Expanded athletic span" },
  { id: "broad", label: "Commanding", desc: "Maximum shoulder breadth" },
];

const NECK_BUILDS: Array<{ id: NonNullable<AvatarOptions["neckBuild"]>; label: string; desc: string }> = [
  { id: "slender", label: "Slender", desc: "Lean youthful neck contour" },
  { id: "balanced", label: "Balanced", desc: "Classic pro proportions" },
  { id: "thick", label: "Thick Athletic", desc: "Strong aerial-duel neck" },
  { id: "power", label: "Power Traps", desc: "Heavy trapezius & neck strength" },
];

const CHEST_BUILDS: Array<{ id: NonNullable<AvatarOptions["chestBuild"]>; label: string; desc: string }> = [
  { id: "compact", label: "Compact", desc: "Streamlined narrow chest" },
  { id: "athletic", label: "Athletic", desc: "Balanced pro chest depth" },
  { id: "broad", label: "Broad Chest", desc: "Expanded upper torso volume" },
  { id: "heavy", label: "Tank Chest", desc: "Maximum upper-body armor" },
];

const PHYSIQUE_TONES: Array<{ id: NonNullable<AvatarOptions["physiqueTone"]>; label: string; desc: string }> = [
  { id: "natural", label: "Natural", desc: "Soft relaxed shading" },
  { id: "defined", label: "Defined", desc: "Crisp athletic clavicle lines" },
  { id: "sculpted", label: "Sculpted Pro", desc: "High-definition tendon tone" },
  { id: "vascular", label: "Peak Cut", desc: "Sharpest match-fit conditioning" },
];

const JERSEY_FITS: Array<{ id: NonNullable<AvatarOptions["jerseyFit"]>; label: string; desc: string }> = [
  { id: "slim-pro", label: "Compression Pro", desc: "Tailored second-skin match fit" },
  { id: "standard", label: "Stadium Standard", desc: "Modern athletic kit cut" },
  { id: "retro-loose", label: "90s Retro Loose", desc: "Classic relaxed drape & folds" },
];

const SLEEVE_STYLES: Array<{ id: NonNullable<AvatarOptions["sleeveStyle"]>; label: string; desc: string }> = [
  { id: "short", label: "Short Sleeve", desc: "Standard matchday cut" },
  { id: "long", label: "Long Sleeve", desc: "Full sleeve with trim cuffs" },
  { id: "base-layer", label: "Thermal Base Layer", desc: "Visible compression undershirt" },
  { id: "rolled", label: "Rolled Cuffs", desc: "Folded match-intensity sleeves" },
];

const BASE_LAYER_COLORS: Array<{ id: NonNullable<AvatarOptions["baseLayerColor"]>; label: string; hex: string }> = [
  { id: "none", label: "None", hex: "transparent" },
  { id: "black", label: "Stealth Black", hex: "#111827" },
  { id: "white", label: "Pure White", hex: "#f1f5f9" },
  { id: "navy", label: "Deep Navy", hex: "#172554" },
  { id: "crimson", label: "Match Crimson", hex: "#991b1b" },
  { id: "club-trim", label: "Club Accent", hex: "#f59e0b" },
];

const KIT_EXTRAS: Array<{ id: NonNullable<AvatarOptions["kitExtras"]>; label: string; desc: string }> = [
  { id: "none", label: "Standard Kit", desc: "Clean official match shirt" },
  { id: "captain-band", label: "Captain's Armband", desc: "Leadership armband on sleeve" },
  { id: "champions-badge", label: "Champions Shield", desc: "Gold trophy crest on chest" },
  { id: "gold-crest", label: "World Champ Gold", desc: "Gold shield & raglan piping" },
  { id: "gps-vest", label: "Pro GPS Vest", desc: "Subtle athlete tracker outline" },
  { id: "training-bib", label: "Training Mesh Bib", desc: "Volt training-ground pinnie" },
];

type StudioCategory = "hair" | "body" | "structure" | "eyes" | "facial" | "accessories" | "skin" | "aging" | "tattoos";

export const AvatarStudioTab: React.FC<Props> = ({
  player,
  state,
  setActivePlayer,
  setState,
  playSound,
  showToast,
}) => {
  const currentCareerAge = state.age || player.age || 21;
  const currentAvatar: AvatarOptions = {
    ...DEFAULT_AVATAR,
    age: currentCareerAge,
    ...(player.avatar || {}),
  };

  const [tempAvatar, setTempAvatar] = useState<AvatarOptions>(currentAvatar);
  const [activeCategory, setActiveCategory] = useState<StudioCategory>("hair");
  const [previewMode, setPreviewMode] = useState<"card" | "closeup">("card");
  const [previewNationalKit, setPreviewNationalKit] = useState(false);

  const previewRef = useRef<HTMLDivElement | null>(null);
  const controlsTopRef = useRef<HTMLDivElement | null>(null);
  const hairListRef = useRef<HTMLDivElement | null>(null);
  const accessoryListRef = useRef<HTMLDivElement | null>(null);
  const prevCategoryRef = useRef(activeCategory);

  const effectiveAge = tempAvatar.age ?? currentCareerAge;
  const getStageBadge = (a: number) => {
    if (a <= 19) return { label: "Wonderkid Prospect", color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30" };
    if (a <= 24) return { label: "Rising Superstar", color: "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/30" };
    if (a <= 29) return { label: "Peak Prime Master", color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30" };
    if (a <= 34) return { label: "Veteran Captain", color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/30" };
    return { label: "Living Legend / Icon", color: "text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/30" };
  };

  const stageBadge = getStageBadge(effectiveAge);

  // Smoothly auto-scroll selected option into view inside nested scrollable grids
  useEffect(() => {
    if (activeCategory === "hair" && hairListRef.current) {
      const selected = hairListRef.current.querySelector<HTMLElement>(
        `[data-hair-id="${tempAvatar.hairStyle}"]`,
      );
      scrollElementIntoContainer(hairListRef.current, selected, {
        block: "nearest",
        behavior: "smooth",
      });
    } else if (activeCategory === "accessories" && accessoryListRef.current) {
      const selected = accessoryListRef.current.querySelector<HTMLElement>(
        `[data-acc-id="${tempAvatar.accessory}"]`,
      );
      scrollElementIntoContainer(accessoryListRef.current, selected, {
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [activeCategory, tempAvatar.hairStyle, tempAvatar.accessory]);

  useEffect(() => {
    if (prevCategoryRef.current === activeCategory) return;
    prevCategoryRef.current = activeCategory;

    return scheduleScrollAfterSettle(() => {
      if (activeCategory === "hair" && hairListRef.current) {
        const selected = hairListRef.current.querySelector<HTMLElement>(
          `[data-hair-id="${tempAvatar.hairStyle}"]`,
        );
        scrollElementIntoContainer(hairListRef.current, selected, {
          block: "center",
          behavior: "smooth",
        });
      }
      if (activeCategory === "accessories" && accessoryListRef.current) {
        const selected = accessoryListRef.current.querySelector<HTMLElement>(
          `[data-acc-id="${tempAvatar.accessory}"]`,
        );
        scrollElementIntoContainer(accessoryListRef.current, selected, {
          block: "center",
          behavior: "smooth",
        });
      }

      const controlsEl = controlsTopRef.current;
      if (!controlsEl) return;
      const rect = controlsEl.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.top < 56 || rect.top > vh - 140) {
        scrollElementIntoAppView(controlsEl, 84, "smooth");
      }
    }, 35);
  }, [activeCategory, tempAvatar.hairStyle, tempAvatar.accessory]);

  const scrollMobilePreviewIntoView = () => {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    const el = previewRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 44 || rect.bottom > (window.innerHeight || 800)) {
      scrollElementIntoAppView(el, 84, "smooth");
    }
  };

  const handleApplyPreset = (preset: Partial<AvatarOptions>, name: string) => {
    setTempAvatar((prev) => ({ ...prev, ...preset }));
    scrollMobilePreviewIntoView();
    if (playSound) playSound("tick");
    if (showToast) showToast(`Applied "${name}" portrait look!`, "info");
  };

  const handleSaveLook = () => {
    setActivePlayer((prev) => ({
      ...prev,
      avatar: tempAvatar,
    }));

    setState((s) => ({
      ...s,
      fans: s.fans + 3500,
      aura: Math.min(100, (s.aura || 50) + 3),
      socialFeed: [
        {
          id: makeUniqueId("look"),
          sender: "Football Style Weekly",
          username: "StyleFooty",
          avatarColor: "#f59e0b",
          content: `[ICONIC LOOK] ${player.name} unveiled an updated official matchday portrait! Supporters are loving the sharp new look.`,
          likes: 54200,
          reposts: 16800,
          comments: [],
          verified: true,
          type: "celebration",
          year: s.year || 2024,
        },
        ...(s.socialFeed || []),
      ],
    }));

    if (playSound) playSound("sparkle");
    if (showToast)
      showToast(
        "Matchday Portrait Saved! +3,500 Fans & +3 Aura gained!",
        "success"
      );
  };

  const handleRandomize = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const naturalColors = HAIR_COLORS.slice(0, 11);
    const subtleGear = [
      "headband",
      "retro-headband",
      "ear-studs",
      "double-ear-studs",
      "bandage",
      "eye-tape",
      "neck-warmer",
      "gold-chain",
      "silver-chain",
    ];
    const pickedAccessory = Math.random() < 0.82 ? "none" : pick(subtleGear);
    const naturalHighlights = ["none", "none", "none", "frosted-blonde", "caramel", "platinum-tips"];

    setTempAvatar((prev) => ({
      ...prev,
      faceShape: pick(FACE_SHAPES).id,
      jawDefinition: pick(JAW_DEFINITIONS).id,
      cheekStructure: pick(CHEEK_STRUCTURES).id,
      browThickness: pick(BROW_THICKNESSES).id,
      lipFullness: pick(LIP_FULLNESSES).id,
      bodyShape: pick(BODY_SHAPES).id,
      chestBuild: pick(CHEST_BUILDS).id,
      shoulderWidth: pick(SHOULDER_WIDTHS).id,
      neckBuild: pick(NECK_BUILDS).id,
      physiqueTone: pick(PHYSIQUE_TONES).id,
      jerseyFit: pick(JERSEY_FITS).id,
      sleeveStyle: pick(SLEEVE_STYLES).id,
      noseShape: pick(NOSE_SHAPES).id,
      hairStyle: pick(HAIR_STYLES).id,
      hairColor: pick(naturalColors).id,
      hairHighlight: pick(naturalHighlights),
      eyeColor: pick(EYE_COLORS).id,
      eyes: pick(EYE_SHAPES).id,
      eyebrows: pick(EYEBROW_STYLES).id,
      mouth: pick(MOUTH_EXPRESSIONS).id,
      facialHair: pick(FACIAL_HAIR_OPTIONS).id,
      complexion: Math.random() < 0.68 ? "clear" : pick(COMPLEXION_DETAILS).id,
      collarStyle: pick(COLLAR_STYLES).id as AvatarOptions["collarStyle"],
      accessory: pickedAccessory,
      tattoo: Math.random() > 0.78 ? pick(TATTOOS).id : "none",
    }));

    scrollMobilePreviewIntoView();
    if (playSound) playSound("tick");
  };

  return (
    <div className="space-y-4 animate-slideUp">
      {/* Header Banner */}
      <div
        data-tour="avatar-header"
        className="paper-bg border border-[var(--border-color)] rounded-xl p-4 shadow-xs relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="relative z-10">
          <div className="flex items-center gap-1.5 mb-1 text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Broadcast Portrait Studio &amp; Aging Engine</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black font-display tracking-tight text-[var(--text-primary)]">
            Design Your Matchday Identity
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 max-w-xl">
            Sculpt facial bone structure, physique, kit fit, fades, skin complexion, studio lighting, and career-long aging.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRandomize}
            className="paper-darker border border-[var(--border-color)] hover:border-amber-400 text-[var(--text-primary)] font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            Randomize
          </button>
          <button
            type="button"
            onClick={handleSaveLook}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider px-4 py-2 rounded-xl transition shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" />
            Save &amp; Publish Look
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Side: Sticky Broadcast Portrait Live Stage */}
        <div
          ref={previewRef}
          data-tour="avatar-preview"
          className="lg:col-span-5 lg:sticky lg:top-2 lg:self-start flex flex-col items-center gap-3.5"
        >
          {/* Preview View Controls */}
          <div className="w-full flex items-center justify-between gap-2 paper-bg border border-[var(--border-color)] rounded-xl p-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPreviewMode("card")}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  previewMode === "card"
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/40"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                Card View
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("closeup")}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  previewMode === "closeup"
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/40"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <ZoomIn className="w-3.5 h-3.5" />
                Close-Up
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPreviewNationalKit((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                previewNationalKit
                  ? "bg-sky-500/15 border-sky-500/40 text-sky-600 dark:text-sky-400"
                  : "paper-darker border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {previewNationalKit ? `${player.nation} Kit` : "Club Kit"}
            </button>
          </div>

          <div className="w-full flex justify-center">
            {previewMode === "card" ? (
              <PlayerCard
                playerName={player.name}
                avatarOpts={tempAvatar}
                clubName={state.club?.name || "FC Club"}
                nationName={player.nation}
                isNationalJersey={previewNationalKit}
                position={player.position}
                rating={player.ovr || 88}
                sponsorBrand={state.activeSponsor?.brand}
                size={316}
                cardBadge={previewNationalKit ? "INTERNATIONAL" : "MATCHDAY PORTRAIT"}
                age={effectiveAge}
              />
            ) : (
              <div className="w-[316px] rounded-[24px] overflow-hidden border border-[#cfb382]/45 shadow-[0_22px_48px_rgba(0,0,0,0.38)] bg-[#0e141d]">
                <PlayerAvatar
                  playerName={player.name}
                  avatarOpts={tempAvatar}
                  clubName={state.club?.name || "FC Club"}
                  nationName={player.nation}
                  isNationalJersey={previewNationalKit}
                  sponsorBrand={state.activeSponsor?.brand}
                  size="100%"
                  age={effectiveAge}
                  frameShape="portrait"
                  className="w-full h-full block"
                />
              </div>
            )}
          </div>

          {/* Life Stage & Age Progress Card */}
          <div className="w-full paper-bg border border-[var(--border-color)] rounded-2xl p-4 shadow-xs flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase font-mono tracking-widest text-[var(--text-muted)] font-black">
                Current Career Age Stage
              </div>
              <div className="text-xs font-bold text-[var(--text-primary)] mt-0.5">
                {stageBadge.label} (Age {effectiveAge})
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${stageBadge.color}`}>
              {effectiveAge <= 19 ? "Youth" : effectiveAge <= 29 ? "Prime" : "Veteran"}
            </span>
          </div>

          {/* Curated Realistic Footballer Presets */}
          <div className="w-full paper-bg border border-[var(--border-color)] rounded-2xl p-4 shadow-xs">
            <h4 className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 flex items-center gap-2 font-mono">
              <Crown className="w-4 h-4 text-amber-500" /> Iconic Player Looks
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  handleApplyPreset(
                    {
                      faceShape: "chiseled",
                      hairStyle: "short-crop",
                      hairColor: "black",
                      eyes: "focused",
                      eyebrows: "straight",
                      mouth: "focused",
                      facialHair: "designer-stubble",
                      collarStyle: "athletic-notch",
                      studioBackdrop: "broadcast",
                      accessory: "none",
                    },
                    "Modern No. 9"
                  )
                }
                className="p-2.5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-amber-400 text-left transition flex flex-col gap-0.5 cursor-pointer"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">Modern No. 9</span>
                <span className="text-[10px] text-[var(--text-muted)]">Taper fade + Designer stubble</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleApplyPreset(
                    {
                      faceShape: "oval",
                      hairStyle: "curly-fade",
                      hairColor: "black",
                      eyes: "almond",
                      eyebrows: "slit",
                      mouth: "smirk",
                      facialHair: "stubble",
                      collarStyle: "modern-tech",
                      studioBackdrop: "stadium-night",
                      accessory: "ear-studs",
                    },
                    "Flair Winger"
                  )
                }
                className="p-2.5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-amber-400 text-left transition flex flex-col gap-0.5 cursor-pointer"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">Flair Winger</span>
                <span className="text-[10px] text-[var(--text-muted)]">Curly fade + Brow slit + Studs</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleApplyPreset(
                    {
                      faceShape: "square",
                      hairStyle: "buzzcut",
                      hairColor: "black",
                      eyes: "narrow",
                      eyebrows: "furrowed",
                      mouth: "focused",
                      facialHair: "beard",
                      collarStyle: "athletic-notch",
                      studioBackdrop: "tunnel",
                      accessory: "face-mask",
                      complexion: "scar-brow",
                    },
                    "Masked Warrior"
                  )
                }
                className="p-2.5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-amber-400 text-left transition flex flex-col gap-0.5 cursor-pointer"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">Masked Warrior</span>
                <span className="text-[10px] text-[var(--text-muted)]">Carbon mask + Brow scar</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleApplyPreset(
                    {
                      faceShape: "oval",
                      hairStyle: "wavy-medium",
                      hairColor: "brown",
                      hairHighlight: "none",
                      eyes: "normal",
                      eyebrows: "thick",
                      mouth: "smile",
                      facialHair: "full-beard",
                      collarStyle: "polo",
                      studioBackdrop: "club-tint",
                      accessory: "none",
                      complexion: "clear",
                    },
                    "Classic Playmaker"
                  )
                }
                className="p-2.5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-amber-400 text-left transition flex flex-col gap-0.5 cursor-pointer"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">Classic Playmaker</span>
                <span className="text-[10px] text-[var(--text-muted)]">Wavy hair + Full beard + Polo</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleApplyPreset(
                    {
                      faceShape: "diamond",
                      hairStyle: "burst-fade",
                      hairColor: "dark-espresso",
                      hairHighlight: "frosted-blonde",
                      eyes: "fierce",
                      eyebrows: "double-slit",
                      mouth: "smirk",
                      facialHair: "beardstache",
                      collarStyle: "modern-tech",
                      studioBackdrop: "golden-hour",
                      accessory: "double-ear-studs",
                      complexion: "sun-kissed",
                    },
                    "Burst Winger"
                  )
                }
                className="p-2.5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-amber-400 text-left transition flex flex-col gap-0.5 cursor-pointer"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">Burst Winger</span>
                <span className="text-[10px] text-[var(--text-muted)]">Burst fade + Frosted tips</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleApplyPreset(
                    {
                      faceShape: "oval",
                      hairStyle: "curtains-90s",
                      hairColor: "dirty-blonde",
                      hairHighlight: "none",
                      eyes: "relaxed",
                      eyebrows: "normal",
                      mouth: "smile",
                      facialHair: "none",
                      collarStyle: "retro-lace",
                      studioBackdrop: "vintage-film",
                      accessory: "none",
                      complexion: "dimples",
                    },
                    "90s Icon"
                  )
                }
                className="p-2.5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-amber-400 text-left transition flex flex-col gap-0.5 cursor-pointer"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">90s Icon</span>
                <span className="text-[10px] text-[var(--text-muted)]">Curtains + Retro lace collar</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleApplyPreset(
                    {
                      faceShape: "broad",
                      hairStyle: "buzz-lineup",
                      hairColor: "black",
                      hairHighlight: "none",
                      eyes: "focused",
                      eyebrows: "angled",
                      mouth: "stoic",
                      facialHair: "short-boxed",
                      collarStyle: "snood-collar",
                      studioBackdrop: "stadium-night",
                      accessory: "neck-warmer",
                      complexion: "under-eye-intensity",
                    },
                    "Winter Captain"
                  )
                }
                className="p-2.5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-amber-400 text-left transition flex flex-col gap-0.5 cursor-pointer"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">Winter Captain</span>
                <span className="text-[10px] text-[var(--text-muted)]">Line-up buzz + Snood + Boxed</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleApplyPreset(
                    {
                      faceShape: "narrow",
                      hairStyle: "retro-perm",
                      hairColor: "brown",
                      hairHighlight: "caramel",
                      eyes: "wide",
                      eyebrows: "bushy",
                      mouth: "grin",
                      facialHair: "mustache",
                      collarStyle: "polo",
                      studioBackdrop: "vintage-film",
                      accessory: "retro-headband",
                      complexion: "clear",
                    },
                    "Retro Maestro"
                  )
                }
                className="p-2.5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-amber-400 text-left transition flex flex-col gap-0.5 cursor-pointer"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">Retro Maestro</span>
                <span className="text-[10px] text-[var(--text-muted)]">80s perm + Mustache + Tie band</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Category Tabs & Selectors */}
        <div ref={controlsTopRef} className="lg:col-span-7 space-y-5">
          <ScrollableTabs
            activeKey={activeCategory}
            className="gap-2 pb-2 border-b border-[var(--border-color)]"
            showButtons={true}
          >
            {[
              { id: "hair", label: "Hair & Fades", icon: <Scissors className="w-4 h-4" /> },
              { id: "body", label: "Body & Kit", icon: <Dumbbell className="w-4 h-4" /> },
              { id: "structure", label: "Face Structure", icon: <User className="w-4 h-4" /> },
              { id: "eyes", label: "Eyes & Gaze", icon: <Eye className="w-4 h-4" /> },
              { id: "facial", label: "Beard & Stubble", icon: <Sparkles className="w-4 h-4" /> },
              { id: "skin", label: "Skin & Studio", icon: <SunMedium className="w-4 h-4" /> },
              { id: "accessories", label: "Gear & Collars", icon: <Shirt className="w-4 h-4" /> },
              { id: "aging", label: "Aging & Growth", icon: <Hourglass className="w-4 h-4" /> },
              { id: "tattoos", label: "Tattoos", icon: <Award className="w-4 h-4" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-selected={activeCategory === tab.id}
                onClick={() => setActiveCategory(tab.id as StudioCategory)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 border cursor-pointer ${
                  activeCategory === tab.id
                    ? "bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-400 shadow-xs"
                    : "paper-darker border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </ScrollableTabs>

          {/* TAB 1: HAIR & DYE */}
          {activeCategory === "hair" && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Hairstyle &amp; Precision Fade (Auto-Fitted to {tempAvatar.faceShape || "oval"} Face)
                </label>
                <div
                  ref={hairListRef}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto custom-scrollbar p-1"
                >
                  {HAIR_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      data-hair-id={style.id}
                      onClick={() => setTempAvatar((prev) => ({ ...prev, hairStyle: style.id }))}
                      className={`p-3 rounded-xl border text-left transition font-medium text-xs flex items-center justify-between cursor-pointer ${
                        tempAvatar.hairStyle === style.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span>{style.label}</span>
                      {tempAvatar.hairStyle === style.id && <Check className="w-4 h-4 text-amber-500" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Hair Tone &amp; Tournament Dyes
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {HAIR_COLORS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, hairColor: color.id }))}
                      className={`p-2.5 rounded-xl border transition flex items-center gap-2.5 text-xs cursor-pointer ${
                        tempAvatar.hairColor === color.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-black/20 shrink-0 shadow-xs"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="truncate">{color.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Frosted Tips &amp; Highlights
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {HAIR_HIGHLIGHTS.map((hl) => (
                    <button
                      key={hl.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, hairHighlight: hl.id }))}
                      className={`p-2.5 rounded-xl border transition flex items-center gap-2.5 text-xs cursor-pointer ${
                        (tempAvatar.hairHighlight || "none") === hl.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-black/20 shrink-0 shadow-xs"
                        style={{
                          background:
                            hl.id === "none"
                              ? "linear-gradient(135deg, #94a3b8 45%, #ffffff 45%, #ffffff 55%, #94a3b8 55%)"
                              : hl.hex,
                        }}
                      />
                      <span className="truncate">{hl.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EYES, BROWS & EXPRESSION */}
          {activeCategory === "eyes" && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Iris Color
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {EYE_COLORS.map((ec) => (
                    <button
                      key={ec.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, eyeColor: ec.id }))}
                      className={`p-2.5 rounded-xl border transition flex items-center gap-2.5 text-xs cursor-pointer ${
                        (tempAvatar.eyeColor || "brown") === ec.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-black/30 shrink-0 shadow-inner"
                        style={{ backgroundColor: ec.hex }}
                      />
                      <span>{ec.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Eye Shape &amp; Gaze
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {EYE_SHAPES.map((es) => (
                    <button
                      key={es.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, eyes: es.id }))}
                      className={`p-3 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                        (tempAvatar.eyes || "normal") === es.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span className="text-xs font-bold">{es.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{es.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2.5 font-mono">
                    Eyebrow Sculpting
                  </label>
                  <div className="space-y-1.5">
                    {EYEBROW_STYLES.map((eb) => (
                      <button
                        key={eb.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, eyebrows: eb.id }))}
                        className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                          (tempAvatar.eyebrows || "normal") === eb.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        <span>{eb.label}</span>
                        {(tempAvatar.eyebrows || "normal") === eb.id && <Check className="w-3.5 h-3.5 text-amber-500" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2.5 font-mono">
                    Portrait Expression
                  </label>
                  <div className="space-y-1.5">
                    {MOUTH_EXPRESSIONS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, mouth: m.id }))}
                        className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                          (tempAvatar.mouth || "smile") === m.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        <span>{m.label}</span>
                        {(tempAvatar.mouth || "smile") === m.id && <Check className="w-3.5 h-3.5 text-amber-500" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                    Brow Density
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {BROW_THICKNESSES.map((bt) => (
                      <button
                        key={bt.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, browThickness: bt.id }))}
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                          (tempAvatar.browThickness || "natural") === bt.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        {bt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                    Lip Fullness
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {LIP_FULLNESSES.map((lf) => (
                      <button
                        key={lf.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, lipFullness: lf.id }))}
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                          (tempAvatar.lipFullness || "balanced") === lf.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        {lf.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2B: BODY, PHYSIQUE & MATCHDAY KIT FIT */}
          {activeCategory === "body" && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2.5 font-mono">
                  Physique &amp; Upper-Body Build
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {BODY_SHAPES.map((body) => (
                    <button
                      key={body.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, bodyShape: body.id }))}
                      className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                        (tempAvatar.bodyShape || "athletic") === body.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span className="text-xs font-bold">{body.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{body.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                  Chest &amp; Upper-Torso Frame
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CHEST_BUILDS.map((cb) => (
                    <button
                      key={cb.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, chestBuild: cb.id }))}
                      className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                        (tempAvatar.chestBuild || "athletic") === cb.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span className="text-xs font-bold">{cb.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{cb.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                    Shoulder Width
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SHOULDER_WIDTHS.map((sw) => (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, shoulderWidth: sw.id }))}
                        className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                          (tempAvatar.shoulderWidth || "standard") === sw.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        <span className="text-xs font-bold">{sw.label}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">{sw.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                    Neck &amp; Trap Build
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {NECK_BUILDS.map((nb) => (
                      <button
                        key={nb.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, neckBuild: nb.id }))}
                        className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                          (tempAvatar.neckBuild || "balanced") === nb.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        <span className="text-xs font-bold">{nb.label}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">{nb.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                    Muscle &amp; Clavicle Tone
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PHYSIQUE_TONES.map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, physiqueTone: pt.id }))}
                        className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                          (tempAvatar.physiqueTone || "defined") === pt.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        <span className="text-xs font-bold">{pt.label}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">{pt.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                    Jersey Fit &amp; Drape
                  </label>
                  <div className="space-y-1.5">
                    {JERSEY_FITS.map((jf) => (
                      <button
                        key={jf.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, jerseyFit: jf.id }))}
                        className={`w-full px-3 py-2 rounded-xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
                          (tempAvatar.jerseyFit || "standard") === jf.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        <div>
                          <div className="text-xs font-bold">{jf.label}</div>
                          <div className="text-[10px] text-[var(--text-muted)]">{jf.desc}</div>
                        </div>
                        {(tempAvatar.jerseyFit || "standard") === jf.id && <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                  Sleeve Cut &amp; Compression Base Layer
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SLEEVE_STYLES.map((ss) => (
                    <button
                      key={ss.id}
                      type="button"
                      onClick={() =>
                        setTempAvatar((prev) => ({
                          ...prev,
                          sleeveStyle: ss.id,
                          baseLayerColor:
                            ss.id === "base-layer" && (!prev.baseLayerColor || prev.baseLayerColor === "none")
                              ? "black"
                              : prev.baseLayerColor,
                        }))
                      }
                      className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                        (tempAvatar.sleeveStyle || "short") === ss.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span className="text-xs font-bold">{ss.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{ss.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                  Thermal Undershirt Color
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {BASE_LAYER_COLORS.map((bl) => (
                    <button
                      key={bl.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, baseLayerColor: bl.id }))}
                      className={`p-2 rounded-xl border transition flex items-center gap-2 text-xs cursor-pointer ${
                        (tempAvatar.baseLayerColor || "none") === bl.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/25 shrink-0"
                        style={{
                          background:
                            bl.id === "none"
                              ? "linear-gradient(135deg, #94a3b8 45%, #ffffff 45%, #ffffff 55%, #94a3b8 55%)"
                              : bl.hex,
                        }}
                      />
                      <span className="truncate">{bl.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                  On-Pitch Kit Extras &amp; Badges
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {KIT_EXTRAS.map((ke) => (
                    <button
                      key={ke.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, kitExtras: ke.id }))}
                      className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                        (tempAvatar.kitExtras || "none") === ke.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span className="text-xs font-bold">{ke.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{ke.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FACE STRUCTURE & BUILD */}
          {activeCategory === "structure" && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Face Shape Contour
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {FACE_SHAPES.map((fs) => (
                    <button
                      key={fs.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, faceShape: fs.id }))}
                      className={`p-3 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                        (tempAvatar.faceShape || "oval") === fs.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span className="text-xs font-bold">{fs.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{fs.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                    Jawline Definition
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {JAW_DEFINITIONS.map((jd) => (
                      <button
                        key={jd.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, jawDefinition: jd.id }))}
                        className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                          (tempAvatar.jawDefinition || "natural") === jd.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        <span className="text-xs font-bold">{jd.label}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">{jd.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 font-mono">
                    Cheekbone Structure
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CHEEK_STRUCTURES.map((cs) => (
                      <button
                        key={cs.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, cheekStructure: cs.id }))}
                        className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                          (tempAvatar.cheekStructure || "balanced") === cs.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        <span className="text-xs font-bold">{cs.label}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">{cs.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2.5 font-mono">
                    Ear Profile
                  </label>
                  <div className="space-y-1.5">
                    {EAR_SHAPES.map((ear) => (
                      <button
                        key={ear.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, earShape: ear.id }))}
                        className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                          (tempAvatar.earShape || "normal") === ear.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        <span>{ear.label}</span>
                        {(tempAvatar.earShape || "normal") === ear.id && <Check className="w-3.5 h-3.5 text-amber-500" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2.5 font-mono">
                    Nose Bridge
                  </label>
                  <div className="space-y-1.5">
                    {NOSE_SHAPES.map((nose) => (
                      <button
                        key={nose.id}
                        type="button"
                        onClick={() => setTempAvatar((prev) => ({ ...prev, noseShape: nose.id }))}
                        className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                          (tempAvatar.noseShape || "straight") === nose.id
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                        }`}
                      >
                        <span>{nose.label}</span>
                        {(tempAvatar.noseShape || "straight") === nose.id && <Check className="w-3.5 h-3.5 text-amber-500" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveCategory("body")}
                className="w-full px-3.5 py-2.5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-amber-500/60 flex items-center justify-between gap-2 text-xs font-bold text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Customize Physique Build, Shoulders, Neck &amp; Kit Fit</span>
                </span>
                <span className="text-[11px] font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 shrink-0">
                  Body &amp; Kit →
                </span>
              </button>
            </div>
          )}

          {/* TAB 4: BEARD & STUBBLE */}
          {activeCategory === "facial" && (
            <div className="space-y-4">
              <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                Facial Hair &amp; Grooming (Auto-Contoured to {tempAvatar.faceShape || "oval"} Jaw)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {FACIAL_HAIR_OPTIONS.map((fh) => (
                  <button
                    key={fh.id}
                    type="button"
                    onClick={() => setTempAvatar((prev) => ({ ...prev, facialHair: fh.id }))}
                    className={`p-3 rounded-xl border text-left transition font-medium text-xs flex items-center justify-between cursor-pointer ${
                      tempAvatar.facialHair === fh.id
                        ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                        : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                    }`}
                  >
                    <span>{fh.label}</span>
                    {tempAvatar.facialHair === fh.id && <Check className="w-4 h-4 text-amber-500" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: SKIN, COMPLEXION & STUDIO LIGHTING */}
          {activeCategory === "skin" && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Natural Skin Tone
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SKIN_TONES.map((skin) => (
                    <button
                      key={skin.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, skin: skin.id }))}
                      className={`p-2.5 rounded-xl border transition flex items-center gap-2.5 text-xs cursor-pointer ${
                        tempAvatar.skin === skin.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-black/20 shrink-0 shadow-xs"
                        style={{ backgroundColor: skin.hex }}
                      />
                      <span className="truncate">{skin.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Complexion &amp; Character Marks
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {COMPLEXION_DETAILS.map((cd) => (
                    <button
                      key={cd.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, complexion: cd.id }))}
                      className={`p-3 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                        (tempAvatar.complexion || "clear") === cd.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span className="text-xs font-bold">{cd.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{cd.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Studio Lighting &amp; Portrait Backdrop
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {STUDIO_BACKDROPS.map((sb) => (
                    <button
                      key={sb.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, studioBackdrop: sb.id }))}
                      className={`p-3 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                        (tempAvatar.studioBackdrop || "broadcast") === sb.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span className="text-xs font-bold">{sb.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{sb.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: ACCESSORIES & COLLARS */}
          {activeCategory === "accessories" && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Jersey Collar Tailoring
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {COLLAR_STYLES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, collarStyle: c.id as AvatarOptions["collarStyle"] }))}
                      className={`p-3 rounded-xl border text-left transition text-xs flex flex-col gap-0.5 cursor-pointer ${
                        (tempAvatar.collarStyle || "athletic-notch") === c.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span className="font-bold">{c.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{c.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                  Matchday Accessories &amp; Jewelry (Auto-Fitted to {tempAvatar.faceShape || "oval"} Face)
                </label>
                <div
                  ref={accessoryListRef}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto custom-scrollbar p-1"
                >
                  {ACCESSORIES.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      data-acc-id={acc.id}
                      onClick={() => setTempAvatar((prev) => ({ ...prev, accessory: acc.id }))}
                      className={`p-3 rounded-xl border text-left transition text-xs flex items-center justify-between cursor-pointer ${
                        tempAvatar.accessory === acc.id
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      <span>{acc.label}</span>
                      {tempAvatar.accessory === acc.id && <Check className="w-4 h-4 text-amber-500" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: CAREER AGING & PHYSICAL GROWTH */}
          {activeCategory === "aging" && (
            <div className="space-y-6">
              <div className="paper-bg border border-[var(--border-color)] rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[var(--text-primary)]">
                        Sync with Career Season Progression
                      </h4>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Automatically age jaw structure, expression lines, and temple silvering as seasons advance.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setTempAvatar((prev) => ({
                        ...prev,
                        autoAge: !prev.autoAge,
                        age: prev.autoAge ? prev.age : currentCareerAge,
                      }))
                    }
                    className={`w-12 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                      tempAvatar.autoAge !== false ? "bg-emerald-600" : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                        tempAvatar.autoAge !== false ? "left-7" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="paper-bg border border-[var(--border-color)] rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)] font-mono flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-amber-500" /> Career Age Preview &amp; Override
                  </label>
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-amber-500/10 text-amber-600 border border-amber-500/30">
                    Age {effectiveAge}
                  </span>
                </div>

                <input
                  type="range"
                  min="16"
                  max="42"
                  step="1"
                  value={effectiveAge}
                  onChange={(e) =>
                    setTempAvatar((prev) => ({
                      ...prev,
                      age: parseInt(e.target.value, 10),
                    }))
                  }
                  className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
                />

                <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)] font-bold">
                  <span>16 (Youth)</span>
                  <span>22 (Rising)</span>
                  <span>28 (Prime)</span>
                  <span>34 (Veteran)</span>
                  <span>40+ (Icon)</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                  {[
                    { age: 17, label: "17 • Wonderkid" },
                    { age: 24, label: "24 • Rising Star" },
                    { age: 28, label: "28 • Peak Prime" },
                    { age: 36, label: "36 • Veteran Icon" },
                  ].map((preset) => (
                    <button
                      key={preset.age}
                      type="button"
                      onClick={() => setTempAvatar((prev) => ({ ...prev, age: preset.age }))}
                      className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        effectiveAge === preset.age
                          ? "bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-400"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="paper-bg border border-[var(--border-color)] rounded-2xl p-4 shadow-xs space-y-2">
                  <div className="flex justify-between text-xs font-bold text-[var(--text-primary)]">
                    <span>Character Expression Lines</span>
                    <span className="font-mono text-amber-600">
                      {tempAvatar.wrinkleLevel ?? (effectiveAge >= 35 ? 70 : effectiveAge >= 30 ? 40 : 0)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={tempAvatar.wrinkleLevel ?? (effectiveAge >= 35 ? 70 : effectiveAge >= 30 ? 40 : 0)}
                    onChange={(e) =>
                      setTempAvatar((prev) => ({ ...prev, wrinkleLevel: parseInt(e.target.value, 10) }))
                    }
                    className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
                  />
                </div>

                <div className="paper-bg border border-[var(--border-color)] rounded-2xl p-4 shadow-xs space-y-2">
                  <div className="flex justify-between text-xs font-bold text-[var(--text-primary)]">
                    <span>Temple Gray / Silver Flecks</span>
                    <span className="font-mono text-amber-600">
                      {tempAvatar.grayIntensity ?? (effectiveAge >= 36 ? 60 : effectiveAge >= 31 ? 25 : 0)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={tempAvatar.grayIntensity ?? (effectiveAge >= 36 ? 60 : effectiveAge >= 31 ? 25 : 0)}
                    onChange={(e) =>
                      setTempAvatar((prev) => ({ ...prev, grayIntensity: parseInt(e.target.value, 10) }))
                    }
                    className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: TATTOOS */}
          {activeCategory === "tattoos" && (
            <div className="space-y-4">
              <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3 font-mono">
                Body &amp; Neck Ink (Naturally Blended Into Skin)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {TATTOOS.map((tat) => (
                  <button
                    key={tat.id}
                    type="button"
                    onClick={() => setTempAvatar((prev) => ({ ...prev, tattoo: tat.id }))}
                    className={`p-3 rounded-xl border text-left transition text-xs flex items-center justify-between cursor-pointer ${
                      (tempAvatar.tattoo || "none") === tat.id
                        ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold"
                        : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-400"
                    }`}
                  >
                    <span>{tat.label}</span>
                    {(tempAvatar.tattoo || "none") === tat.id && <Check className="w-4 h-4 text-amber-500" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
