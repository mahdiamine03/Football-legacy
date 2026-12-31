import React, { useState, useMemo, useId } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Trophy,
  Award,
  Medal,
  Shield,
  Globe,
  Star,
  Sparkles,
  Hexagon,
  Calendar,
  Layers,
  Search,
  SlidersHorizontal,
  ChevronRight,
  X,
  Flame,
  Crown,
  Heart,
} from "lucide-react";
import { CustomPlayer, SeasonResult, PuskasGoalDetails } from "../types";
import { CompetitionLogo } from "./CompetitionLogo";
import { Museum3DView } from "./Museum3DView";

interface Props {
  player: CustomPlayer;
  isTimeTravel?: boolean;
}

interface TrophyInstance {
  id: string;
  key: string;
  name: string;
  year: number;
  clubOrNation: string;
  opponent: string;
  score: string;
  details: string;
  prestige: number; // 1 to 5
  rarity: "Common" | "Rare" | "Epic" | "Legendary" | "Mythic";
  category:
    | "bdor"
    | "wc"
    | "ucl"
    | "domestic_league"
    | "domestic_cup"
    | "continental"
    | "international";
  storySnippet?: string;
  isIndividualAward?: boolean;
  seasonStats?: {
    goals: number;
    assists: number;
    cleanSheets: number;
    matches: number;
    averageRating: number;
    age: number;
  };
  puskasGoalDetails?: PuskasGoalDetails;
}

// Deterministic Opponent/Result Generator based on Player-Year-Trophy
function getTrophyMatchDetails(
  trophyId: string,
  name: string,
  year: number,
  clubOrNation: string,
  playerName: string,
) {
  let seed = 0;
  const str = `${playerName}-${year}-${trophyId}`;
  for (let i = 0; i < str.length; i++) {
    seed = (seed * 31 + str.charCodeAt(i)) % 100000;
  }
  const select = (arr: string[]) => arr[seed % arr.length];

  const uclOpponents = [
    "Real Madrid",
    "Manchester City",
    "Bayern Munich",
    "PSG",
    "Liverpool",
    "FC Barcelona",
    "Inter Milan",
    "Juventus",
    "Arsenal",
    "Borussia Dortmund",
    "Atletico Madrid",
  ];
  const clubOpponents = [
    "Real Madrid",
    "Manchester City",
    "Manchester United",
    "AC Milan",
    "Inter Milan",
    "Bayern Munich",
    "PSG",
    "Barcelona",
    "Ajax",
    "Benfica",
    "FC Porto",
    "Marseille",
    "Roma",
    "Napoli",
  ];
  const nationOpponents = [
    "Brazil",
    "France",
    "Germany",
    "Argentina",
    "Spain",
    "Italy",
    "England",
    "Portugal",
    "Netherlands",
    "Belgium",
    "Croatia",
    "Uruguay",
    "Morocco",
    "Senegal",
  ];

  let opponent = "";
  let score = "";
  let details = "";

  if (trophyId === "wc") {
    opponent = select(nationOpponents.filter((n) => n !== clubOrNation));
    const goals1 = 2 + (seed % 2);
    const goals2 = seed % goals1;
    const draw = seed % 3 === 0;
    if (draw) {
      score = `3-3`;
      details = `(${4 + (seed % 2)}-${3 - (seed % 2)} on penalties)`;
    } else {
      score = `${goals1}-${goals2}`;
      details = seed % 4 === 0 ? "AET (Extra Time)" : "FT (Full Time)";
    }
  } else if (
    ["euros", "copa_america", "afcon", "international"].includes(trophyId)
  ) {
    opponent = select(nationOpponents.filter((n) => n !== clubOrNation));
    const goals1 = 1 + (seed % 3);
    const goals2 = seed % goals1;
    const isPen = seed % 5 === 0;
    if (isPen) {
      score = `1-1`;
      details = `(${4 + (seed % 2)}-${4 - (seed % 2)} on penalties)`;
    } else {
      score = `${goals1}-${goals2}`;
      details = seed % 3 === 0 ? "AET" : "FT";
    }
  } else if (
    trophyId === "ucl" ||
    trophyId === "europa_league" ||
    trophyId === "conference_league" ||
    trophyId === "super_cup"
  ) {
    opponent = select(uclOpponents.filter((o) => o !== clubOrNation));
    const goals1 = 1 + (seed % 4);
    const goals2 = seed % goals1;
    score = `${goals1}-${goals2}`;
    details = seed % 5 === 0 ? "AET" : "FT";
  } else if (trophyId.includes("league")) {
    opponent = select(clubOpponents.filter((o) => o !== clubOrNation));
    const pointsDifference = 2 + (seed % 10);
    score = "Champions";
    details = `Runner-up: ${opponent} (+${pointsDifference} pts)`;
  } else {
    opponent = select(clubOpponents.filter((o) => o !== clubOrNation));
    const goals1 = 1 + (seed % 3);
    const goals2 = seed % goals1;
    score = `${goals1}-${goals2}`;
    details = seed % 3 === 0 ? "AET" : "FT";
  }

  return { opponent, score, details };
}

// Bespoke 3D-shaded SVG sculptures with unique instance-scoped gradient IDs
export function PhysicalTrophy({
  type,
  className = "w-14 h-14",
}: {
  type: string;
  className?: string;
}) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "");
  const normType = type.toLowerCase();

  // Shared instance-scoped gradient IDs so multiple trophies never collide
  const gGold24k = `g24-${uid}`;
  const gGoldSphere = `gsph-${uid}`;
  const gSilver = `sil-${uid}`;
  const gSilverVert = `silv-${uid}`;
  const gBronze = `brz-${uid}`;
  const gPlatinum = `plt-${uid}`;
  const gObsidian = `obs-${uid}`;
  const gPyrite = `pyr-${uid}`;
  const gWood = `wod-${uid}`;
  const gMalachite = `mal-${uid}`;
  const gSodalite = `sod-${uid}`;
  const gCrystal = `cry-${uid}`;

  const renderSharedDefs = () => (
    <defs>
      <linearGradient id={gGold24k} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="22%" stopColor="#fde047" />
        <stop offset="55%" stopColor="#eab308" />
        <stop offset="82%" stopColor="#b45309" />
        <stop offset="100%" stopColor="#451a03" />
      </linearGradient>
      <radialGradient id={gGoldSphere} cx="34%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="22%" stopColor="#fef08a" />
        <stop offset="58%" stopColor="#eab308" />
        <stop offset="86%" stopColor="#a16207" />
        <stop offset="100%" stopColor="#422006" />
      </radialGradient>
      <linearGradient id={gSilver} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="28%" stopColor="#f1f5f9" />
        <stop offset="60%" stopColor="#94a3b8" />
        <stop offset="88%" stopColor="#475569" />
        <stop offset="100%" stopColor="#1e293b" />
      </linearGradient>
      <linearGradient id={gSilverVert} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#64748b" />
        <stop offset="26%" stopColor="#f8fafc" />
        <stop offset="50%" stopColor="#cbd5e1" />
        <stop offset="78%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <linearGradient id={gBronze} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="35%" stopColor="#f59e0b" />
        <stop offset="75%" stopColor="#92400e" />
        <stop offset="100%" stopColor="#451a03" />
      </linearGradient>
      <linearGradient id={gPlatinum} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="28%" stopColor="#ffffff" />
        <stop offset="62%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#1e293b" />
      </linearGradient>
      <linearGradient id={gObsidian} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="45%" stopColor="#1e293b" />
        <stop offset="100%" stopColor="#090d16" />
      </linearGradient>
      <linearGradient id={gPyrite} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="38%" stopColor="#1e293b" />
        <stop offset="72%" stopColor="#78350f" />
        <stop offset="100%" stopColor="#090d16" />
      </linearGradient>
      <linearGradient id={gWood} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#290f02" />
        <stop offset="32%" stopColor="#78350f" />
        <stop offset="68%" stopColor="#451a03" />
        <stop offset="100%" stopColor="#1c0a01" />
      </linearGradient>
      <linearGradient id={gMalachite} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#022c22" />
        <stop offset="48%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#064e3b" />
      </linearGradient>
      <linearGradient id={gSodalite} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#0f172a" />
        <stop offset="45%" stopColor="#1d4ed8" />
        <stop offset="100%" stopColor="#172554" />
      </linearGradient>
      <linearGradient id={gCrystal} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
        <stop offset="45%" stopColor="#bae6fd" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#334155" stopOpacity="0.92" />
      </linearGradient>
    </defs>
  );

  // 1. Ballon d'Or: 18k gold stitched orb atop raw faceted pyrite mineral base & engraved France Football brass plate
  if (normType === "bdor") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="24" ry="4" fill="#000" opacity="0.55" />
        <polygon points="23,85 30,66 41,60 59,60 70,66 77,85" fill={`url(#${gPyrite})`} stroke="#ca8a04" strokeWidth="0.9" />
        <polygon points="30,66 44,73 50,60 41,60" fill="#475569" opacity="0.55" />
        <polygon points="70,66 56,73 50,60 59,60" fill="#090d16" opacity="0.75" />
        <polygon points="27,85 44,73 56,73 73,85" fill="#1e293b" opacity="0.85" />
        {/* Engraved Brass Plaque */}
        <rect x="38" y="73" width="24" height="6.5" rx="0.8" fill={`url(#${gGold24k})`} stroke="#451a03" strokeWidth="0.6" />
        <line x1="42" y1="76.2" x2="58" y2="76.2" stroke="#451a03" strokeWidth="0.9" opacity="0.7" />
        {/* Flared Gold Collar */}
        <path d="M 38 62 L 42 54 L 58 54 L 62 62 Z" fill={`url(#${gGold24k})`} stroke="#713f12" strokeWidth="0.5" />
        {/* 3D Golden Football */}
        <circle cx="50" cy="35" r="21.5" fill={`url(#${gGoldSphere})`} stroke="#854d0e" strokeWidth="0.7" />
        <ellipse cx="41.5" cy="24" rx="7" ry="3.8" fill="#ffffff" opacity="0.5" transform="rotate(-24 41.5 24)" />
        <polygon points="50,26 57,31 54.5,39 45.5,39 43,31" stroke="#713f12" strokeWidth="1" fill="#a16207" fillOpacity="0.28" />
        <line x1="50" y1="26" x2="50" y2="14" stroke="#713f12" strokeWidth="0.9" opacity="0.65" />
        <line x1="57" y1="31" x2="69" y2="27" stroke="#713f12" strokeWidth="0.9" opacity="0.65" />
        <line x1="54.5" y1="39" x2="64" y2="49" stroke="#713f12" strokeWidth="0.9" opacity="0.65" />
        <line x1="45.5" y1="39" x2="36" y2="49" stroke="#713f12" strokeWidth="0.9" opacity="0.65" />
        <line x1="43" y1="31" x2="31" y2="27" stroke="#713f12" strokeWidth="0.9" opacity="0.65" />
      </svg>
    );
  }

  // 2. FIFA World Cup: Spiraling winged Victory figures lifting terrestrial globe on malachite banded plinth
  if (normType === "wc") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="89" rx="19" ry="4" fill="#000" opacity="0.5" />
        <ellipse cx="50" cy="85.5" rx="16.5" ry="4.2" fill={`url(#${gGold24k})`} stroke="#713f12" strokeWidth="0.6" />
        <rect x="33.5" y="72.5" width="33" height="12" rx="1" fill={`url(#${gGold24k})`} stroke="#713f12" strokeWidth="0.6" />
        <rect x="33.5" y="75" width="33" height="2.6" fill={`url(#${gMalachite})`} />
        <rect x="33.5" y="79.8" width="33" height="2.6" fill={`url(#${gMalachite})`} />
        <path d="M 38 72.5 Q 34 50, 44 36 Q 50 31, 56 36 Q 66 50, 62 72.5 Z" fill={`url(#${gGold24k})`} stroke="#854d0e" strokeWidth="0.6" />
        <path d="M 42 71 C 45 55, 45 41, 50 34 C 55 41, 55 55, 58 71" fill="none" stroke="#713f12" strokeWidth="1.2" opacity="0.65" />
        <path d="M 37 44 Q 42 36, 40 25 M 63 44 Q 58 36, 60 25" stroke="#fffbeb" strokeWidth="1.2" fill="none" opacity="0.55" />
        <circle cx="50" cy="22.5" r="13" fill={`url(#${gGoldSphere})`} stroke="#854d0e" strokeWidth="0.7" />
        <path d="M 41 19 Q 48 14, 56 20 Q 59 27, 49 30 Q 42 26, 41 19 Z" fill="#fef08a" opacity="0.48" />
        <ellipse cx="44" cy="16" rx="4" ry="2" fill="#ffffff" opacity="0.55" transform="rotate(-22 44 16)" />
      </svg>
    );
  }

  // 3. Copa Libertadores: Mahogany wood column with champion badge plaques, silver fluted sphere & golden kicker topper
  if (normType === "libertadores" || normType.includes("libertadores")) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="89" rx="20" ry="3.5" fill="#000" opacity="0.5" />
        <path d="M 30 87 L 35 57 L 65 57 L 70 87 Z" fill={`url(#${gWood})`} stroke="#b45309" strokeWidth="0.7" />
        {[61, 67, 73, 79].map((yPos) => (
          <g key={yPos}>
            <rect x="37" y={yPos} width="5.2" height="3.2" fill={`url(#${gSilver})`} rx="0.3" />
            <rect x="44" y={yPos} width="5.2" height="3.2" fill={`url(#${gGold24k})`} rx="0.3" />
            <rect x="51" y={yPos} width="5.2" height="3.2" fill={`url(#${gSilver})`} rx="0.3" />
            <rect x="58" y={yPos} width="5.2" height="3.2" fill={`url(#${gGold24k})`} rx="0.3" />
          </g>
        ))}
        <rect x="44.5" y="47" width="11" height="10" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.5" />
        <circle cx="50" cy="34.5" r="13" fill={`url(#${gSilver})`} stroke="#475569" strokeWidth="0.7" />
        <ellipse cx="50" cy="34.5" rx="13" ry="3.4" fill="#94a3b8" opacity="0.55" />
        <path d="M 37 31 C 25 29, 25 44, 38 42" fill="none" stroke={`url(#${gSilver})`} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M 63 31 C 75 29, 75 44, 62 42" fill="none" stroke={`url(#${gSilver})`} strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="50" cy="13.5" r="2.3" fill={`url(#${gGold24k})`} />
        <path d="M 50 16 L 50 22 M 46 18 L 54 17 M 50 22 L 47 25 M 50 22 L 54 24" stroke="#facc15" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  // 4. UEFA Champions League: Beveled sterling amphora with wide "Big Ears" tubular handles & champion ribbons
  if (normType === "ucl") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="87" rx="17" ry="3.5" fill="#000" opacity="0.48" />
        <path d="M 27 36 Q 19 52, 23 66" stroke="#2563eb" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <path d="M 73 36 Q 81 52, 77 66" stroke="#facc15" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <ellipse cx="50" cy="83" rx="14" ry="3.8" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.6" />
        <path d="M 43 72 L 40 83 L 60 83 L 57 72 Z" fill={`url(#${gSilverVert})`} />
        <path d="M 34 26 C 32 53, 40 72, 50 72 C 60 72, 68 53, 66 26 Z" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.7" />
        <ellipse cx="50" cy="26" rx="16" ry="3.8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.7" />
        <ellipse cx="50" cy="26" rx="14" ry="2.2" fill={`url(#${gGold24k})`} opacity="0.65" />
        <path d="M 34 29 C 14 21, 15 61, 38 56" fill="none" stroke={`url(#${gSilver})`} strokeWidth="4.6" strokeLinecap="round" />
        <path d="M 66 29 C 86 21, 85 61, 62 56" fill="none" stroke={`url(#${gSilver})`} strokeWidth="4.6" strokeLinecap="round" />
        <path d="M 45 30 L 46 69" stroke="#ffffff" strokeWidth="2.4" opacity="0.6" strokeLinecap="round" />
      </svg>
    );
  }

  // 5. Premier League: Royal crowned urn with malachite plinth, gilded handles & red/blue celebratory ribbons
  if (normType === "premier_league" || normType === "premier league title") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="18" ry="3.5" fill="#000" opacity="0.48" />
        <path d="M 32 34 Q 20 50, 23 68" stroke="#ef4444" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <path d="M 34 36 Q 25 52, 27 66" stroke="#ffffff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M 68 34 Q 80 50, 77 68" stroke="#3b82f6" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <path d="M 66 36 Q 75 52, 73 66" stroke="#ffffff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <ellipse cx="50" cy="84" rx="15" ry="3.8" fill={`url(#${gObsidian})`} stroke="#ca8a04" strokeWidth="0.6" />
        <rect x="37" y="75" width="26" height="8" rx="1" fill={`url(#${gObsidian})`} stroke="#475569" strokeWidth="0.5" />
        <rect x="37" y="77.2" width="26" height="2.4" fill={`url(#${gMalachite})`} />
        <path d="M 37 32 L 42 75 L 58 75 L 63 32 Z" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.6" />
        <path d="M 46 33 L 47 73" stroke="#ffffff" strokeWidth="2.2" opacity="0.65" strokeLinecap="round" />
        <path d="M 37 33 C 24 29, 23 56, 42 68" fill="none" stroke={`url(#${gGold24k})`} strokeWidth="3.8" strokeLinecap="round" />
        <path d="M 63 33 C 76 29, 77 56, 58 68" fill="none" stroke={`url(#${gGold24k})`} strokeWidth="3.8" strokeLinecap="round" />
        <path d="M 34 32 L 38 19 L 45 25 L 50 15 L 55 25 L 62 19 L 66 32 Z" fill={`url(#${gGold24k})`} stroke="#713f12" strokeWidth="0.6" />
        <circle cx="38" cy="18" r="1.6" fill="#fef08a" />
        <circle cx="50" cy="14" r="2.1" fill="#fef08a" />
        <circle cx="62" cy="18" r="1.6" fill="#fef08a" />
      </svg>
    );
  }

  // 6. La Liga: Fluted Spanish sterling wide-bowl chalice with scrolled laurel handles, walnut plinth & gold rim interior
  if (normType === "la_liga" || normType === "la liga title") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="17" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="33" y="76" width="34" height="10" rx="1.5" fill={`url(#${gWood})`} stroke="#ca8a04" strokeWidth="0.7" />
        <rect x="40" y="79" width="20" height="4" rx="0.5" fill={`url(#${gGold24k})`} />
        <path d="M 45 68 L 43 76 L 57 76 L 55 68 Z" fill={`url(#${gSilverVert})`} />
        <path d="M 30 23 C 30 50, 39 68, 50 68 C 61 68, 70 50, 70 23 Z" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.7" />
        <ellipse cx="50" cy="23" rx="20" ry="4.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.7" />
        <ellipse cx="50" cy="23" rx="17.5" ry="2.8" fill={`url(#${gGold24k})`} opacity="0.85" />
        <path d="M 32 34 C 20 35, 21 56, 40 62" fill="none" stroke={`url(#${gSilver})`} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M 68 34 C 80 35, 79 56, 60 62" fill="none" stroke={`url(#${gSilver})`} strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="50" cy="45" r="6" fill={`url(#${gGold24k})`} stroke="#713f12" strokeWidth="0.6" />
        <path d="M 45 30 L 46 64" stroke="#ffffff" strokeWidth="2.2" opacity="0.55" strokeLinecap="round" />
      </svg>
    );
  }

  // 7. Serie A (Coppa Campioni d'Italia): 24k gold spiral-fluted cone rising from a deep sodalite blue stone plinth
  if (normType === "serie_a" || normType === "serie a title") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="17" ry="3.5" fill="#000" opacity="0.48" />
        <ellipse cx="50" cy="84" rx="15" ry="4.2" fill={`url(#${gSodalite})`} stroke="#38bdf8" strokeWidth="0.6" />
        <rect x="37" y="72" width="26" height="12" rx="1.5" fill={`url(#${gSodalite})`} stroke="#eab308" strokeWidth="0.6" />
        {/* Tricolore Neck Collar */}
        <rect x="44" y="68" width="4" height="4" fill="#10b981" />
        <rect x="48" y="68" width="4" height="4" fill="#f8fafc" />
        <rect x="52" y="68" width="4" height="4" fill="#ef4444" />
        {/* Gold Spiral Cone Body */}
        <path d="M 27 20 L 44 68 L 56 68 L 73 20 Z" fill={`url(#${gGold24k})`} stroke="#854d0e" strokeWidth="0.7" />
        <path d="M 34 26 Q 50 40, 62 34 M 39 40 Q 50 52, 59 48 M 42 54 Q 50 62, 57 59" fill="none" stroke="#fffbeb" strokeWidth="1.4" opacity="0.5" />
        <ellipse cx="50" cy="20" rx="23" ry="5" fill="#713f12" stroke="#fde047" strokeWidth="0.6" />
        <ellipse cx="50" cy="20" rx="20" ry="3.4" fill={`url(#${gGoldSphere})`} />
        <path d="M 43 24 L 47 66" stroke="#ffffff" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
      </svg>
    );
  }

  // 8. Bundesliga (Meisterschale): Hammered silver shield platter with radial sunburst engraving & tourmaline gemstones
  if (normType === "bundesliga" || normType === "bundesliga title") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="89" rx="22" ry="3.5" fill="#000" opacity="0.45" />
        <circle cx="50" cy="48" r="37" fill={`url(#${gSilver})`} stroke="#475569" strokeWidth="1.3" />
        <circle cx="50" cy="48" r="32" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.45" />
        <circle cx="50" cy="48" r="24" fill={`url(#${gGold24k})`} stroke="#854d0e" strokeWidth="0.8" />
        <circle cx="50" cy="48" r="16.5" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.7" />
        <polygon points="50,20 57,33 70,27 64,41 78,48 64,55 70,69 57,63 50,76 43,63 30,69 36,55 22,48 36,41 30,27 43,33" fill="#1e293b" opacity="0.22" />
        <circle cx="50" cy="48" r="6.5" fill={`url(#${gMalachite})`} stroke="#fef08a" strokeWidth="0.9" />
        <circle cx="50" cy="26" r="2.6" fill="#10b981" stroke="#fef08a" strokeWidth="0.6" />
        <circle cx="50" cy="70" r="2.6" fill="#10b981" stroke="#fef08a" strokeWidth="0.6" />
        <circle cx="28" cy="48" r="2.6" fill="#10b981" stroke="#fef08a" strokeWidth="0.6" />
        <circle cx="72" cy="48" r="2.6" fill="#10b981" stroke="#fef08a" strokeWidth="0.6" />
      </svg>
    );
  }

  // 9. Ligue 1 (Hexagoal): Brushed architectural sterling & obsidian hexagon column with golden crest core
  if (normType === "ligue_1" || normType === "ligue 1 title") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="89" rx="18" ry="3.5" fill="#000" opacity="0.45" />
        <polygon points="50,14 79,30 79,66 50,86 21,66 21,30" fill={`url(#${gSilver})`} stroke="#475569" strokeWidth="1.2" />
        <polygon points="50,24 70,35 70,61 50,75 30,61 30,35" fill={`url(#${gObsidian})`} stroke="#eab308" strokeWidth="0.8" />
        <circle cx="50" cy="49" r="12.5" fill={`url(#${gGoldSphere})`} stroke="#713f12" strokeWidth="0.7" />
        <line x1="50" y1="14" x2="50" y2="86" stroke="#ffffff" strokeWidth="1" opacity="0.35" />
        <line x1="21" y1="30" x2="79" y2="66" stroke="#94a3b8" strokeWidth="1" opacity="0.35" />
        <line x1="21" y1="66" x2="79" y2="30" stroke="#94a3b8" strokeWidth="1" opacity="0.35" />
      </svg>
    );
  }

  // 10. UEFA Europa League: Handleless octagonal hammered silver chalice on sculptural bronze/marble plinth
  if (normType === "europa_league" || normType === "europa league") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="17" ry="3.5" fill="#000" opacity="0.5" />
        <polygon points="34,85 66,85 61,72 39,72" fill={`url(#${gObsidian})`} stroke="#f59e0b" strokeWidth="0.9" />
        <rect x="41" y="75" width="18" height="5" rx="0.6" fill={`url(#${gGold24k})`} />
        <polygon points="33,19 29,33 43,72 57,72 71,33 67,19" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.7" />
        <polygon points="39,21 37,33 46,70 54,70 63,33 61,21" fill="#ffffff" opacity="0.22" />
        <path d="M 33 19 Q 50 26, 67 19" fill="none" stroke={`url(#${gGold24k})`} strokeWidth="2.2" />
        <line x1="50" y1="23" x2="50" y2="72" stroke="#334155" strokeWidth="1" opacity="0.45" />
      </svg>
    );
  }

  // 11. FA Cup / Copa del Rey / Domestic Cups: Ornate silver-gilt lidded chalice with scroll handles & crown orb
  if (
    normType === "fa_cup" ||
    normType === "copa_del_rey" ||
    normType === "domestic_cup" ||
    normType.includes("cup")
  ) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="16" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="35" y="77" width="30" height="8" rx="1.2" fill={`url(#${gObsidian})`} stroke="#94a3b8" strokeWidth="0.6" />
        <rect x="45.5" y="69" width="9" height="8" fill={`url(#${gSilverVert})`} />
        <path d="M 32 34 C 32 58, 41 69, 50 69 C 59 69, 68 58, 68 34 Z" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.7" />
        <path d="M 32 35 C 18 34, 18 55, 34 51" fill="none" stroke={`url(#${gSilver})`} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M 68 35 C 82 34, 82 55, 66 51" fill="none" stroke={`url(#${gSilver})`} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M 31 34 Q 50 21, 69 34 Z" fill={`url(#${gSilver})`} stroke="#475569" strokeWidth="0.6" />
        <rect x="48" y="16" width="4" height="9" fill={`url(#${gSilverVert})`} />
        <circle cx="50" cy="14" r="3" fill={`url(#${gGoldSphere})`} />
        <path d="M 44 37 L 45 65" stroke="#ffffff" strokeWidth="2.2" opacity="0.55" strokeLinecap="round" />
      </svg>
    );
  }

  // 12. UEFA Euros: Classical Henri Delaunay tall silver Greek amphora on marble plinth
  if (
    normType === "euros" ||
    normType.includes("euros") ||
    normType.includes("championship")
  ) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="16" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="36" y="77" width="28" height="8" rx="1" fill={`url(#${gObsidian})`} stroke="#cbd5e1" strokeWidth="0.7" />
        <rect x="45" y="70" width="10" height="7" fill={`url(#${gSilverVert})`} />
        <path d="M 34 24 C 32 45, 39 70, 50 70 C 61 70, 68 45, 66 24 Z" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.7" />
        <ellipse cx="50" cy="24" rx="16" ry="3.6" fill="#334155" stroke="#e2e8f0" strokeWidth="0.6" />
        <path d="M 33 31 Q 24 31, 33 41" fill="none" stroke={`url(#${gSilver})`} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M 67 31 Q 76 31, 67 41" fill="none" stroke={`url(#${gSilver})`} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M 44 28 L 46 66" stroke="#ffffff" strokeWidth="2.2" opacity="0.6" strokeLinecap="round" />
      </svg>
    );
  }

  // 13. Copa América: Ornate silver urn crowning tiered mahogany wooden plinth with metallic plates
  if (normType === "copa_america" || normType === "copa أمريكا") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="89" rx="22" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="33" y="71" width="34" height="11" fill={`url(#${gWood})`} rx="1" stroke="#eab308" strokeWidth="0.6" />
        <rect x="29" y="81" width="42" height="6" fill="#290f02" rx="1" />
        {[37, 44, 51, 58].map((xPos) => (
          <rect key={xPos} x={xPos} y="75" width="4.8" height="3.2" fill={`url(#${gSilver})`} rx="0.3" />
        ))}
        <path d="M 36 35 C 34 55, 41 71, 50 71 C 59 71, 66 55, 64 35 Z" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.7" />
        <path d="M 32 25 Q 50 19, 68 25 L 63 35 L 37 35 Z" fill={`url(#${gSilver})`} stroke="#475569" strokeWidth="0.6" />
        <path d="M 36 37 C 23 37, 23 53, 37 49" fill="none" stroke={`url(#${gSilver})`} strokeWidth="3" strokeLinecap="round" />
        <path d="M 64 37 C 77 37, 77 53, 63 49" fill="none" stroke={`url(#${gSilver})`} strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // 14. AFCON: Burnished golden terrestrial sphere cradled in twin sweeping gold handles
  if (normType === "afcon" || normType === "african cup of nations") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="16" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="36" y="76" width="28" height="9" rx="1.2" fill={`url(#${gObsidian})`} stroke="#eab308" strokeWidth="0.8" />
        <rect x="43.5" y="64" width="13" height="12" fill={`url(#${gGold24k})`} />
        <circle cx="50" cy="31" r="14.5" fill={`url(#${gGoldSphere})`} stroke="#854d0e" strokeWidth="0.7" />
        <path d="M 37 66 Q 26 42, 40 22 M 63 66 Q 74 42, 60 22" fill="none" stroke={`url(#${gGold24k})`} strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="50" cy="31" rx="14.5" ry="4" fill="#a16207" opacity="0.3" />
      </svg>
    );
  }

  // 15. Club World Cup: Sculpted golden twisting pillars cradling a chrome globe orb
  if (normType === "club_wc" || normType === "club world cup") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="16" ry="3.5" fill="#000" opacity="0.48" />
        <ellipse cx="50" cy="84" rx="14.5" ry="4" fill={`url(#${gObsidian})`} stroke="#eab308" strokeWidth="0.7" />
        <path d="M 38 82 L 42 36 L 58 36 L 62 82 Z" fill={`url(#${gGold24k})`} stroke="#854d0e" strokeWidth="0.5" />
        <path d="M 41 82 Q 50 58, 43 36" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.65" />
        <path d="M 50 82 Q 42 58, 50 36" fill="none" stroke="#713f12" strokeWidth="1.8" />
        <path d="M 59 82 Q 50 58, 57 36" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.65" />
        <circle cx="50" cy="23.5" r="10.5" fill={`url(#${gSilver})`} stroke="#475569" strokeWidth="0.7" />
        <path d="M 44 23.5 Q 50 15.5, 56 23.5" fill="none" stroke={`url(#${gGold24k})`} strokeWidth="1.6" />
      </svg>
    );
  }

  // 16. European Golden Shoe & Domestic Golden Boot: Contoured 3D metallic football boot on stepped museum plinth
  if (
    normType === "golden_shoe" ||
    normType === "golden_boot" ||
    normType === "wc_golden_boot" ||
    normType.includes("boot") ||
    normType.includes("shoe")
  ) {
    const isEuroShoe = normType === "golden_shoe" || normType.includes("shoe");
    const plinthFill = isEuroShoe ? gObsidian : gWood;
    const cleatFill = isEuroShoe ? gGoldSphere : gGold24k;
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="30" ry="4" fill="#000" opacity="0.5" />
        {/* Stepped Museum Base & Brass Plate */}
        <rect x="18" y="69" width="64" height="16" rx="2" fill={`url(#${plinthFill})`} stroke="#eab308" strokeWidth="0.9" />
        <rect x="20" y="71" width="60" height="2" fill={`url(#${gGold24k})`} opacity="0.8" />
        <rect x="28" y="76" width="44" height="6.5" rx="0.8" fill={`url(#${gGold24k})`} stroke="#713f12" strokeWidth="0.5" />
        <line x1="33" y1="79.2" x2="67" y2="79.2" stroke="#451a03" strokeWidth="0.8" opacity="0.7" />
        {/* Dual Mounting Pillars */}
        <rect x="31" y="59" width="7" height="10" fill={`url(#${gGold24k})`} rx="0.5" />
        <rect x="62" y="59" width="7" height="10" fill={`url(#${gGold24k})`} rx="0.5" />
        {/* Sculpted Boot Soleplate & Studs */}
        <path d="M 22 57 C 30 60, 66 60, 79 50 C 82 48, 82 45, 77 45 L 24 51 Z" fill="#a16207" stroke="#451a03" strokeWidth="0.6" />
        <rect x="27" y="57" width="3" height="3.5" fill={`url(#${gGold24k})`} rx="0.4" />
        <rect x="37" y="58" width="3" height="3.5" fill={`url(#${gGold24k})`} rx="0.4" />
        <rect x="61" y="56" width="3" height="3.5" fill={`url(#${gGold24k})`} rx="0.4" />
        <rect x="71" y="52" width="3" height="3.5" fill={`url(#${gGold24k})`} rx="0.4" />
        {/* Sculpted Upper Boot */}
        <path
          d="M 21 51 C 19 39, 27 28, 38 28 C 46 28, 54 34, 66 38 C 76 40, 84 43, 82 48 C 78 52, 29 55, 21 51 Z"
          fill={`url(#${cleatFill})`}
          stroke="#713f12"
          strokeWidth="0.8"
        />
        <path d="M 27 29 C 31 20, 41 22, 43 30 Z" fill="#713f12" />
        {/* Laces & Brushed Speed Stripes */}
        <path d="M 39 31 L 47 36 M 41 34 L 49 39 M 43 37 L 51 42" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" opacity="0.85" />
        <path d="M 31 46 C 46 44, 59 38, 74 44" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.85" strokeLinecap="round" />
      </svg>
    );
  }

  // 17. FIFA The Best: Sleek platinum-silver spiral obelisk with vintage golden globe crown
  if (normType === "fifa_best") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="17" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="33" y="77" width="34" height="9" rx="1.2" fill={`url(#${gObsidian})`} stroke="#cbd5e1" strokeWidth="0.8" />
        <path d="M 40 77 L 44 26 L 56 26 L 60 77 Z" fill={`url(#${gPlatinum})`} stroke="#334155" strokeWidth="0.5" />
        <ellipse cx="50" cy="26" rx="12" ry="3" fill={`url(#${gPlatinum})`} />
        <circle cx="50" cy="19.5" r="9.5" fill={`url(#${gGoldSphere})`} stroke="#854d0e" strokeWidth="0.6" />
        <path d="M 44 19.5 A 6 6 0 0 1 56 19.5" stroke="#ffffff" strokeWidth="1.4" fill="none" opacity="0.65" />
      </svg>
    );
  }

  // 18. Kopa Trophy: Spiral bronze-gold lattice sphere on dark obsidian pedestal
  if (normType === "kopa_trophy" || normType.includes("kopa")) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="18" ry="3.5" fill="#000" opacity="0.48" />
        <polygon points="33,85 67,85 61,66 39,66" fill={`url(#${gObsidian})`} stroke="#b45309" strokeWidth="0.9" />
        <rect x="42" y="73" width="16" height="5" fill={`url(#${gBronze})`} rx="0.6" />
        <circle cx="50" cy="39" r="20" fill="none" stroke={`url(#${gBronze})`} strokeWidth="3.5" />
        <ellipse cx="50" cy="39" rx="13" ry="20" fill="none" stroke={`url(#${gBronze})`} strokeWidth="2.8" transform="rotate(-22 50 39)" />
        <ellipse cx="50" cy="39" rx="13" ry="20" fill="none" stroke={`url(#${gBronze})`} strokeWidth="2.8" transform="rotate(22 50 39)" />
        <ellipse cx="50" cy="39" rx="20" ry="8" fill="none" stroke={`url(#${gBronze})`} strokeWidth="2.4" />
        <circle cx="50" cy="39" r="7.5" fill={`url(#${gGoldSphere})`} />
        <path d="M 43 58 L 40 66 L 60 66 L 57 58 Z" fill={`url(#${gBronze})`} />
      </svg>
    );
  }

  // 19. Golden Boy: Tuttosport 18k Golden Football atop sculpted crystal prism column
  if (normType === "golden_boy") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="17" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="34" y="80" width="32" height="6" fill={`url(#${gObsidian})`} rx="1" stroke="#eab308" strokeWidth="0.7" />
        <polygon points="39,80 43,45 57,45 61,80" fill={`url(#${gCrystal})`} stroke="#e2e8f0" strokeWidth="0.6" />
        <polygon points="43,45 50,48 50,80 39,80" fill="#ffffff" opacity="0.32" />
        <rect x="43" y="72" width="14" height="4" fill={`url(#${gGold24k})`} rx="0.5" />
        <circle cx="50" cy="29" r="16.5" fill={`url(#${gGoldSphere})`} stroke="#854d0e" strokeWidth="0.6" />
        <polygon points="50,22 55,26 53,32 47,32 45,26" stroke="#713f12" strokeWidth="1" fill="#854d0e" fillOpacity="0.25" />
        <ellipse cx="44" cy="21" rx="5" ry="2.5" fill="#ffffff" opacity="0.48" transform="rotate(-20 44 21)" />
      </svg>
    );
  }

  // 20. UEFA Best Player in Europe: Sculpted modern platinum torso with golden starlight crest
  if (normType === "uefa_best") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="16" ry="3.5" fill="#000" opacity="0.48" />
        <ellipse cx="50" cy="83.5" rx="15" ry="4" fill={`url(#${gObsidian})`} stroke="#94a3b8" strokeWidth="0.8" />
        <path d="M 42 82 L 40 56 L 31 34 L 42 26 L 50 30 L 58 26 L 69 34 L 60 56 L 58 82 Z" fill={`url(#${gSilver})`} stroke="#475569" strokeWidth="0.6" />
        <path d="M 43 32 L 50 79 L 42 82 L 40 56 L 33 35 Z" fill="#ffffff" opacity="0.35" />
        <circle cx="50" cy="18" r="6.5" fill={`url(#${gSilver})`} />
        <circle cx="50" cy="43" r="6" fill={`url(#${gGold24k})`} />
        <polygon points="50,38 51.8,41.5 55.5,42 52.8,44.5 53.5,48 50,46.2 46.5,48 47.2,44.5 44.5,42 48.2,41.5" fill="#ffffff" />
      </svg>
    );
  }

  // 21. IFFHS Playmaker: Golden sphere elevated by sweeping arcs on obsidian plinth
  if (normType === "iffhs_playmaker") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="18" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="33" y="76" width="34" height="9" fill={`url(#${gObsidian})`} rx="1.2" stroke="#eab308" strokeWidth="0.8" />
        <rect x="40" y="79" width="20" height="3.5" fill={`url(#${gGold24k})`} rx="0.5" />
        <path d="M 38 76 C 30 54, 34 34, 46 22" fill="none" stroke={`url(#${gGold24k})`} strokeWidth="4" strokeLinecap="round" />
        <path d="M 62 76 C 70 54, 66 34, 54 22" fill="none" stroke={`url(#${gGold24k})`} strokeWidth="4" strokeLinecap="round" />
        <path d="M 50 76 L 50 44" stroke={`url(#${gSilver})`} strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="33" r="12.5" fill={`url(#${gGoldSphere})`} />
        <ellipse cx="50" cy="33" rx="16" ry="5" fill="none" stroke="#38bdf8" strokeWidth="1.5" transform="rotate(-18 50 33)" />
      </svg>
    );
  }

  // 22. Yashin Trophy: Sculpted twin keeper gloves cradling golden ball on dark plinth
  if (normType === "yashin_trophy" || normType.includes("yashin")) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="18" ry="3.5" fill="#000" opacity="0.48" />
        <polygon points="31,85 69,85 62,67 38,67" fill={`url(#${gObsidian})`} stroke="#ca8a04" strokeWidth="0.9" />
        <rect x="42" y="74" width="16" height="5" fill={`url(#${gGold24k})`} rx="0.5" />
        <circle cx="50" cy="36" r="12" fill={`url(#${gGoldSphere})`} />
        <path d="M 38 67 L 33 45 C 31 32, 37 24, 41 34 L 44 24 C 46 19, 49 21, 48 31 L 50 48 Z" fill={`url(#${gGold24k})`} stroke="#713f12" strokeWidth="0.7" />
        <path d="M 62 67 L 67 45 C 69 32, 63 24, 59 34 L 56 24 C 54 19, 51 21, 52 31 L 50 48 Z" fill={`url(#${gGold24k})`} stroke="#713f12" strokeWidth="0.7" />
        <rect x="38" y="61" width="24" height="4" fill="#b45309" rx="1" />
      </svg>
    );
  }

  // 23. Gerd Müller Trophy: Striker crosshair ring cradling central 18k golden football
  if (normType === "gerd_muller" || normType.includes("muller") || normType.includes("müller")) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="19" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="31" y="75" width="38" height="10" fill={`url(#${gObsidian})`} rx="1.2" stroke="#eab308" strokeWidth="0.9" />
        <rect x="41" y="78" width="18" height="4" fill={`url(#${gGold24k})`} rx="0.5" />
        <circle cx="50" cy="43" r="24" fill="none" stroke={`url(#${gGold24k})`} strokeWidth="5.5" strokeDasharray="5 2" />
        <circle cx="50" cy="43" r="19" fill="none" stroke="#fef08a" strokeWidth="1" opacity="0.7" />
        <line x1="50" y1="19" x2="50" y2="67" stroke={`url(#${gGold24k})`} strokeWidth="1.5" opacity="0.55" />
        <line x1="26" y1="43" x2="74" y2="43" stroke={`url(#${gGold24k})`} strokeWidth="1.5" opacity="0.55" />
        <circle cx="50" cy="43" r="10.5" fill={`url(#${gGoldSphere})`} />
      </svg>
    );
  }

  // 24. Continental POTY: Crowned golden globe framed by laurel arcs
  if (normType === "continental_poty") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="17" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="34" y="75" width="32" height="10" fill={`url(#${gObsidian})`} rx="1" stroke="#eab308" strokeWidth="0.8" />
        <path d="M 43 75 L 46 50 L 54 50 L 57 75 Z" fill={`url(#${gGold24k})`} />
        <circle cx="50" cy="34" r="16" fill={`url(#${gGoldSphere})`} />
        <path d="M 38 22 L 43 14 L 50 19 L 57 14 L 62 22 Z" fill={`url(#${gGold24k})`} />
        <path d="M 30 36 Q 30 54, 50 56 Q 70 54, 70 36" fill="none" stroke="#fef08a" strokeWidth="2" strokeDasharray="3 1.5" />
      </svg>
    );
  }

  // 25. Conference League: 32-spine twisted silver goblet with emerald collar
  if (normType === "conference_league") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="87" rx="16" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="37" y="76" width="26" height="8" fill={`url(#${gObsidian})`} rx="1" stroke="#10b981" strokeWidth="0.8" />
        <path d="M 34 22 L 41 76 L 59 76 L 66 22 Z" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.6" />
        <path d="M 37 22 L 43 75 M 45 22 L 47 75 M 55 22 L 53 75 M 63 22 L 57 75" stroke="#0f172a" strokeWidth="1.5" opacity="0.55" />
        <ellipse cx="50" cy="22" rx="16" ry="3.5" fill={`url(#${gMalachite})`} stroke="#6ee7b7" strokeWidth="0.5" />
      </svg>
    );
  }

  // 26. Super Cup: Wide flared silver vessel with winged handles & sapphire rim
  if (normType === "super_cup") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="87" rx="15" ry="3.5" fill="#000" opacity="0.48" />
        <rect x="40" y="66" width="20" height="18" fill={`url(#${gObsidian})`} rx="1" stroke="#94a3b8" strokeWidth="0.6" />
        <path d="M 34 28 C 34 52, 42 66, 50 66 C 58 66, 66 52, 66 28 Z" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.6" />
        <path d="M 34 34 Q 23 38, 36 50 M 66 34 Q 77 38, 64 50" fill="none" stroke={`url(#${gSilver})`} strokeWidth="3.2" strokeLinecap="round" />
        <ellipse cx="50" cy="28" rx="16" ry="3" fill="#38bdf8" opacity="0.8" />
      </svg>
    );
  }

  // 27. FIFA Puskás Award: Golden acrobatic overhead volley & ballistic arc on stepped onyx plinth
  if (normType === "puskas") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="18" ry="3.5" fill="#000" opacity="0.48" />
        <polygon points="33,85 67,85 61,72 39,72" fill={`url(#${gObsidian})`} stroke="#f59e0b" strokeWidth="0.9" />
        <rect x="42" y="76" width="16" height="4" fill={`url(#${gGold24k})`} rx="0.5" />
        <path d="M 45 72 Q 38 52, 50 40 Q 56 54, 55 72 Z" fill={`url(#${gPlatinum})`} />
        <path d="M 20 62 Q 48 14, 78 30" fill="none" stroke={`url(#${gGold24k})`} strokeWidth="2.4" strokeDasharray="4 2" />
        <circle cx="43" cy="33" r="4" fill={`url(#${gGoldSphere})`} />
        <path d="M 45 36 L 52 44 L 65 27 M 52 44 L 40 50 M 46 38 L 34 42" stroke={`url(#${gGold24k})`} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <circle cx="72" cy="24" r="5.5" fill={`url(#${gGoldSphere})`} />
      </svg>
    );
  }

  // 28. World Cup Golden Ball: 18k sphere elevated on stepped gold plinth
  if (normType === "wc_golden_ball") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="18" ry="3.5" fill="#000" opacity="0.48" />
        <polygon points="32,85 68,85 61,73 39,73" fill={`url(#${gObsidian})`} stroke="#eab308" strokeWidth="0.8" />
        <path d="M 41 73 L 44 54 L 56 54 L 59 73 Z" fill={`url(#${gGold24k})`} />
        <circle cx="50" cy="34" r="18.5" fill={`url(#${gGoldSphere})`} stroke="#854d0e" strokeWidth="0.6" />
        <polygon points="50,22 56,26 56,34 50,38 44,34 44,26" stroke="#854d0e" strokeWidth="1" fill="#a16207" fillOpacity="0.28" />
        <ellipse cx="43" cy="24" rx="5.5" ry="3" fill="#ffffff" opacity="0.48" transform="rotate(-22 43 24)" />
      </svg>
    );
  }

  // 29. League MVP: Gold laurel-ringed platinum disc on obsidian column
  if (normType === "league_mvp") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="88" rx="15" ry="3.5" fill="#000" opacity="0.45" />
        <rect x="35" y="79" width="30" height="7" fill={`url(#${gObsidian})`} rx="0.8" stroke="#eab308" strokeWidth="0.6" />
        <path d="M 46 79 L 48 63 L 52 63 L 54 79 Z" fill={`url(#${gSilverVert})`} />
        <circle cx="50" cy="40" r="22" fill={`url(#${gSilver})`} stroke="#475569" strokeWidth="0.7" />
        <circle cx="50" cy="40" r="16" fill={`url(#${gGoldSphere})`} />
        <polygon points="50,28 53,36 62,36 55,42 58,50 50,45 42,50 45,42 38,36 47,36" fill="#ffffff" />
      </svg>
    );
  }

  // 30. Playmaker Award: Glowing azure vision lanes & golden nexus orb
  if (normType === "playmaker") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="86" rx="14" ry="4" fill={`url(#${gObsidian})`} stroke="#38bdf8" strokeWidth="0.6" />
        <rect x="46" y="65" width="8" height="20" fill={`url(#${gSilverVert})`} />
        <path d="M 24 25 L 50 55 L 76 25" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M 50 55 L 50 15" stroke="#60a5fa" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <circle cx="50" cy="55" r="5.5" fill={`url(#${gGoldSphere})`} />
        <circle cx="24" cy="25" r="3.2" fill="#34d399" />
        <circle cx="76" cy="25" r="3.2" fill="#34d399" />
        <circle cx="50" cy="15" r="3.8" fill="#fbbf24" />
      </svg>
    );
  }

  // 31. Defender of the Season: Brushed steel crest shield with gold cross-swords
  if (normType === "defender") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="85" rx="15" ry="4" fill={`url(#${gObsidian})`} stroke="#3b82f6" strokeWidth="0.6" />
        <rect x="44" y="64" width="12" height="20" fill={`url(#${gSilverVert})`} />
        <path d="M 32 20 L 68 20 Q 68 46, 50 64 Q 32 46, 32 20 Z" fill={`url(#${gSilver})`} stroke="#3b82f6" strokeWidth="1.5" />
        <path d="M 40 24 L 60 44 M 60 24 L 40 44" stroke={`url(#${gGold24k})`} strokeWidth="3" strokeLinecap="round" />
        <polygon points="50,14 54,18 50,22 46,18" fill={`url(#${gGold24k})`} />
      </svg>
    );
  }

  // 32. Golden Glove: Gleaming 24k sculpted goalkeeper glove on onyx base
  if (normType === "glove") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="84" rx="16" ry="4" fill={`url(#${gObsidian})`} stroke="#eab308" strokeWidth="0.6" />
        <rect x="42" y="66" width="16" height="17" fill={`url(#${gObsidian})`} rx="0.8" />
        <path
          d="M 40 66 L 36 44 C 36 34, 42 34, 42 44 L 44 32 C 44 26, 48 26, 48 34 L 50 30 C 50 24, 54 24, 54 32 L 56 34 C 56 28, 60 28, 60 36 L 62 44 Q 65 52, 60 66 Z"
          fill={`url(#${gGold24k})`}
          stroke="#713f12"
          strokeWidth="0.7"
        />
        <rect x="42" y="58" width="16" height="3.2" fill="#ef4444" rx="0.4" />
      </svg>
    );
  }

  // 33. Team of the Season: Faceted pentagonal platinum plaque
  if (normType === "team_season") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <polygon points="50,12 80,34 68,76 32,76 20,34" fill={`url(#${gSilver})`} stroke="#3b82f6" strokeWidth="1.5" />
        <polygon points="50,18 74,36 64,70 36,70 26,36" fill={`url(#${gObsidian})`} />
        <circle cx="50" cy="46" r="10.5" fill={`url(#${gGoldSphere})`} />
        <polygon points="50,40 52,44 57,44 53,47 55,51 50,48 45,51 47,47 43,44 48,44" fill="#ffffff" />
      </svg>
    );
  }

  // 34. World XI: Dual golden stars anchored in front of celestial global grid
  if (normType === "world_xi") {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        {renderSharedDefs()}
        <ellipse cx="50" cy="85" rx="14" ry="4" fill={`url(#${gObsidian})`} stroke="#eab308" strokeWidth="0.6" />
        <rect x="45" y="68" width="10" height="16" fill={`url(#${gSilverVert})`} />
        <circle cx="50" cy="36" r="22" fill={`url(#${gObsidian})`} stroke={`url(#${gSilver})`} strokeWidth="1.2" />
        <path d="M 28 36 L 72 36 M 50 14 L 50 58" stroke="#475569" strokeWidth="1" />
        <polygon points="46,22 49,32 58,32 51,38 54,48 46,42 38,48 41,38 34,32 43,32" fill={`url(#${gGold24k})`} />
        <polygon points="58,32 60,39 67,39 61,43 63,50 58,46 53,50 55,43 49,39 56,39" fill="#fde047" opacity="0.9" />
      </svg>
    );
  }

  // 35. Classic Sterling Silver Cup Fallback
  return (
    <svg viewBox="0 0 100 100" className={className}>
      {renderSharedDefs()}
      <ellipse cx="50" cy="86" rx="16" ry="3.5" fill="#000" opacity="0.45" />
      <path d="M 35 81 L 65 81 L 60 72 L 40 72 Z" fill={`url(#${gObsidian})`} stroke="#94a3b8" strokeWidth="0.6" />
      <rect x="46" y="60" width="8" height="12" fill={`url(#${gSilverVert})`} />
      <path d="M 30 20 L 70 20 L 64 60 L 36 60 Z" fill={`url(#${gSilverVert})`} stroke="#475569" strokeWidth="0.6" />
      <path d="M 30 25 Q 16 25, 26 45 L 34 42" fill="none" stroke={`url(#${gSilver})`} strokeWidth="4" strokeLinecap="round" />
      <path d="M 70 25 Q 84 25, 74 45 L 66 42" fill="none" stroke={`url(#${gSilver})`} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function TrophyRoom({ player, isTimeTravel }: Props) {
  const [show3DMuseum, setShow3DMuseum] = useState<boolean>(false);
  const [selectedTrophy, setSelectedTrophy] = useState<TrophyInstance | null>(
    null,
  );
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [timelineSort, setTimelineSort] = useState<
    "year" | "prestige" | "name"
  >("year");
  const [viewMode, setViewMode] = useState<"shelves" | "grouped">("shelves");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const validSeasons = player.careerSeasons || [];

  // Parse seasons and extract ALL instances of won trophies
  const allTrophies: TrophyInstance[] = useMemo(() => {
    const list: TrophyInstance[] = [];

    validSeasons.forEach((season) => {
      const year = season.year;
      const club = season.club;
      const nation = player.nation || "National Team";

      const seasonStats = {
        goals: season.goals || 0,
        assists: season.assists || 0,
        cleanSheets: season.cleanSheets || 0,
        matches: season.matches || 0,
        averageRating: season.averageRating || 7.0,
        age: season.age || 20,
      };

      // 1. Individual awards (Ballon d'Or, Golden Boot, Kopa, UEFA Best, IFFHS Playmaker, Yashin, Gerd Müller, Puskás, etc.)
      if (season.individualAwards) {
        season.individualAwards.forEach((award, idx) => {
          if (award === "Ballon d'Or") {
            list.push({
              id: `bdor-${year}-${idx}`,
              key: "bdor",
              name: "Ballon d'Or",
              year,
              clubOrNation: club,
              opponent: "Global Finalists",
              score: `${season.averageRating.toFixed(2)} AVG`,
              details: `${season.goals}G · ${season.assists}A (${season.matches} Apps)`,
              prestige: 5,
              rarity: "Mythic",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Won France Football's ultimate individual accolade at age ${season.age} after an extraordinary ${year} campaign with ${club} (${season.goals} goals, ${season.assists} assists, ${season.averageRating.toFixed(2)} rating).`,
            });
          } else if (award === "European Golden Shoe") {
            list.push({
              id: `gshoe-${year}-${idx}`,
              key: "golden_shoe",
              name: "European Golden Shoe",
              year,
              clubOrNation: club,
              opponent: "European Top Flight Scorers",
              score: `${season.goals} Goals`,
              details: `${season.matches} Matches · ${season.averageRating.toFixed(2)} Rating`,
              prestige: 5,
              rarity: "Legendary",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Awarded by ESM as the top goalscorer across all European top-flight leagues with ${season.goals} goals and a ${season.averageRating.toFixed(2)} rating.`,
            });
          } else if (award === "Gerd Müller Trophy") {
            list.push({
              id: `gmuller-${year}-${idx}`,
              key: "gerd_muller",
              name: "Gerd Müller Trophy",
              year,
              clubOrNation: club,
              opponent: "Global Top Scorers",
              score: `${season.goals} Goals`,
              details: `Club & Country Combined (${year})`,
              prestige: 5,
              rarity: "Legendary",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Honored by France Football as the highest-scoring striker on the planet across all club and international competitions in ${year}.`,
            });
          } else if (award.includes("Golden Boot")) {
            list.push({
              id: `gboot-${year}-${idx}`,
              key: "golden_boot",
              name: award,
              year,
              clubOrNation: award.includes("World Cup") ? nation : club,
              opponent: "League Golden Boot Race",
              score: `${season.goals} Goals`,
              details: `${season.matches} Apps · ${season.assists} Assists`,
              prestige: award.includes("World Cup") ? 5 : 4,
              rarity: award.includes("World Cup") ? "Legendary" : "Rare",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: award.includes("World Cup")
                ? `Crowned top goalscorer of the FIFA World Cup tournament for ${nation}, clinical on the biggest stage on earth.`
                : `Finished as top goalscorer in the competition with ${season.goals} goals for ${club}.`,
            });
          } else if (award === "FIFA The Best") {
            list.push({
              id: `fifabest-${year}-${idx}`,
              key: "fifa_best",
              name: "FIFA The Best Men's Player",
              year,
              clubOrNation: club,
              opponent: "FIFA Global Shortlist",
              score: `${season.averageRating.toFixed(2)} AVG`,
              details: `${season.goals}G · ${season.assists}A`,
              prestige: 5,
              rarity: "Legendary",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Named the official best global men's footballer by FIFA captains, coaches, and journalists after a dominant ${year} campaign.`,
            });
          } else if (
            award === "UEFA Best Player in Europe" ||
            award === "UEFA Club Footballer of the Year"
          ) {
            list.push({
              id: `uefabest-${year}-${idx}`,
              key: "uefa_best",
              name: award,
              year,
              clubOrNation: club,
              opponent: "UEFA Champions Jury",
              score: `${season.averageRating.toFixed(2)} AVG`,
              details: `${season.goals}G · ${season.assists}A in Europe`,
              prestige: 5,
              rarity: "Legendary",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Crowned ${award} in Monaco after spearheading ${club}'s European and domestic campaign in ${year}.`,
            });
          } else if (award === "IFFHS World's Best Playmaker") {
            list.push({
              id: `iffhs-${year}-${idx}`,
              key: "iffhs_playmaker",
              name: "IFFHS World's Best Playmaker",
              year,
              clubOrNation: club,
              opponent: "Global Playmakers Jury",
              score: `${season.assists} Assists`,
              details: `${season.averageRating.toFixed(2)} AVG · Master Orchestrator`,
              prestige: 4,
              rarity: "Epic",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Voted by the International Federation of Football History & Statistics as the world's premier playmaker and creative genius in ${year} (${season.assists} assists).`,
            });
          } else if (award === "Kopa Trophy") {
            list.push({
              id: `kopa-${year}-${idx}`,
              key: "kopa_trophy",
              name: "Kopa Trophy",
              year,
              clubOrNation: club,
              opponent: "World U-21 Shortlist",
              score: `Age ${season.age}`,
              details: `${season.goals}G · ${season.assists}A · ${season.averageRating.toFixed(2)} AVG`,
              prestige: 4,
              rarity: "Epic",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Selected by former Ballon d'Or winners as the best under-21 footballer in world football during the ${year} season.`,
            });
          } else if (award === "Golden Boy") {
            list.push({
              id: `gboy-${year}-${idx}`,
              key: "golden_boy",
              name: "Golden Boy Award",
              year,
              clubOrNation: club,
              opponent: "European U-21 Wonderkids",
              score: `Age ${season.age}`,
              details: `1-Time Career U-21 European Honour`,
              prestige: 4,
              rarity: "Epic",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Voted by Tuttosport's international panel as the single most outstanding under-21 wonderkid playing in Europe (1-time career honour).`,
            });
          } else if (award === "Yashin Trophy") {
            list.push({
              id: `yashin-${year}-${idx}`,
              key: "yashin_trophy",
              name: "Yashin Trophy",
              year,
              clubOrNation: club,
              opponent: "World Goalkeepers Union",
              score: `${season.cleanSheets} Clean Sheets`,
              details: `${season.matches} Apps · ${season.averageRating.toFixed(2)} AVG`,
              prestige: 4,
              rarity: "Epic",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Awarded the France Football Yashin Trophy as the best goalkeeper on the planet with ${season.cleanSheets} clean sheets in ${year}.`,
            });
          } else if (award === "Puskas Award" || award === "FIFA Puskás Award") {
            const pGoal = season.puskasGoalDetails;
            list.push({
              id: `puskas-${year}-${idx}`,
              key: "puskas",
              name: "FIFA Puskás Award",
              year,
              clubOrNation: club,
              opponent: pGoal ? pGoal.opponent : "Global Goal of the Year",
              score: pGoal ? `${pGoal.distance} (${pGoal.minute}')` : "Goal of the Year",
              details: pGoal
                ? `${pGoal.technique} · ${pGoal.competition}`
                : "World's Most Beautiful Goal",
              prestige: 4,
              rarity: "Epic",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              puskasGoalDetails: pGoal,
              storySnippet: pGoal
                ? pGoal.description
                : `Won the FIFA Puskás Award for the most aesthetically spectacular goal scored anywhere in world football in ${year}.`,
            });
          } else if (award === "World Cup Golden Ball") {
            list.push({
              id: `wcgball-${year}-${idx}`,
              key: "wc_golden_ball",
              name: "FIFA World Cup Golden Ball",
              year,
              clubOrNation: nation,
              opponent: "World Cup Finals",
              score: `${season.averageRating.toFixed(2)} AVG`,
              details: `Best Player of the Tournament`,
              prestige: 5,
              rarity: "Legendary",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Formally recognized by FIFA as the best and most influential player of the ${year} World Cup tournament for ${nation}.`,
            });
          } else if (
            award === "South American Footballer of the Year" ||
            award === "African Footballer of the Year" ||
            award === "Asian Footballer of the Year" ||
            award === "CONCACAF Player of the Year"
          ) {
            list.push({
              id: `contpoty-${year}-${idx}`,
              key: "continental_poty",
              name: award,
              year,
              clubOrNation: nation,
              opponent: "Continental Federation Jury",
              score: `${season.averageRating.toFixed(2)} AVG`,
              details: `${season.goals}G · ${season.assists}A (${year})`,
              prestige: 4,
              rarity: "Epic",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Crowned ${award} after an iconic ${year} campaign representing ${club} and ${nation}.`,
            });
          } else if (
            award.includes("Player of the Season") ||
            award.includes("MVP")
          ) {
            list.push({
              id: `leaguemvp-${year}-${idx}`,
              key: "league_mvp",
              name: award,
              year,
              clubOrNation: club,
              opponent: "Domestic League Peers",
              score: `${season.averageRating.toFixed(2)} AVG`,
              details: `${season.goals}G · ${season.assists}A (${season.matches} Apps)`,
              prestige: 4,
              rarity: "Rare",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Voted overall ${award} after leading ${club} with world-class consistency throughout ${year}.`,
            });
          } else if (
            award === "Playmaker of the Year" ||
            award === "Playmaker of the Season"
          ) {
            list.push({
              id: `playmaker-${year}-${idx}`,
              key: "playmaker",
              name: "Playmaker of the Season",
              year,
              clubOrNation: club,
              opponent: "League Creators Table",
              score: `${season.assists} Assists`,
              details: `${season.matches} Apps · ${season.averageRating.toFixed(2)} AVG`,
              prestige: 3,
              rarity: "Rare",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Acclaimed as the league's most creative playmaker in ${year}, registering ${season.assists} assists for ${club}.`,
            });
          } else if (award === "Defender of the Season") {
            list.push({
              id: `defender-${year}-${idx}`,
              key: "defender",
              name: "Defender of the Season",
              year,
              clubOrNation: club,
              opponent: "League Attackers",
              score: `${season.cleanSheets} Clean Sheets`,
              details: `${season.matches} Apps · ${season.averageRating.toFixed(2)} AVG`,
              prestige: 3,
              rarity: "Rare",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Awarded to the most dominant, authoritative defensive pillar in the league during the ${year} season.`,
            });
          } else if (award === "Golden Glove") {
            list.push({
              id: `glove-${year}-${idx}`,
              key: "glove",
              name: "Golden Glove Award",
              year,
              clubOrNation: club,
              opponent: "League Goalkeepers",
              score: `${season.cleanSheets} Clean Sheets`,
              details: `${season.matches} Apps · ${season.averageRating.toFixed(2)} AVG`,
              prestige: 3,
              rarity: "Rare",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Recognized as the league's top shot-stopper with ${season.cleanSheets} clean sheets for ${club}.`,
            });
          } else if (
            award === "Team of the Season" ||
            award === "UCL Team of the Season" ||
            award === "European Cup Team of the Season"
          ) {
            list.push({
              id: `teamseason-${year}-${idx}`,
              key: "team_season",
              name: award,
              year,
              clubOrNation: club,
              opponent: "Official Best XI",
              score: `${season.averageRating.toFixed(2)} AVG`,
              details: `${season.goals}G · ${season.assists}A (${season.matches} Apps)`,
              prestige: award.includes("UCL") || award.includes("European") ? 3 : 2,
              rarity: award.includes("UCL") || award.includes("European") ? "Rare" : "Common",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Named into the official ${award} Best XI squad following a standout ${year} campaign with ${club}.`,
            });
          } else if (award === "World XI") {
            list.push({
              id: `worldxi-${year}-${idx}`,
              key: "world_xi",
              name: "FIFPRO World XI Selection",
              year,
              clubOrNation: club,
              opponent: "25,000+ Pro Players Vote",
              score: `${season.averageRating.toFixed(2)} AVG`,
              details: `${season.goals}G · ${season.assists}A (${year})`,
              prestige: 4,
              rarity: "Epic",
              category: "bdor",
              isIndividualAward: true,
              seasonStats,
              storySnippet: `Voted by fellow professional footballers worldwide into the official FIFPRO World XI lineup for ${year}.`,
            });
          }
        });
      }

      // 2. Team silverware (Leagues, Continental Champions, Cups, Super Cups, World Cup...)
      if (season.trophies) {
        season.trophies.forEach((trophy, idx) => {
          const tLower = trophy.toLowerCase();

          // 2A. FIFA World Cup (National Team)
          if (trophy === "World Cup" || trophy === "FIFA World Cup") {
            const d = getTrophyMatchDetails(
              "wc",
              "FIFA World Cup",
              year,
              nation,
              player.name,
            );
            list.push({
              id: `wc-${year}-${idx}`,
              key: "wc",
              name: "FIFA World Cup",
              year,
              clubOrNation: nation,
              opponent: d.opponent,
              score: d.score,
              details: d.details,
              prestige: 5,
              rarity: "Legendary",
              category: "wc",
              storySnippet: `Crowned World Champion with ${nation}! Defeated ${d.opponent} in the tournament climax.`,
            });
          }
          // 2B. Top Continental Club Championships (UEFA, CONMEBOL, AFC, CONCACAF, CAF)
          else if (
            trophy === "Champions League" ||
            trophy === "UEFA Champions League" ||
            trophy === "UCL" ||
            trophy === "European Cup" ||
            trophy === "European Champion Clubs' Cup" ||
            trophy === "Copa Libertadores" ||
            trophy === "AFC Champions League Elite" ||
            trophy === "AFC Champions League" ||
            trophy === "Asian Club Championship" ||
            trophy === "CONCACAF Champions Cup" ||
            trophy === "CONCACAF Champions League" ||
            trophy === "CONCACAF Champions' Cup" ||
            trophy === "CAF Champions League" ||
            trophy === "African Cup of Champions Clubs"
          ) {
            const displayTrophyName =
              trophy === "Champions League" || trophy === "UCL"
                ? year < 1992
                  ? "European Champion Clubs' Cup"
                  : "UEFA Champions League"
                : trophy;
            const trophyKey =
              trophy === "Copa Libertadores" ? "libertadores" : "ucl";
            const d = getTrophyMatchDetails(
              "ucl",
              displayTrophyName,
              year,
              club,
              player.name,
            );
            list.push({
              id: `ucl-${year}-${idx}-${trophy.replace(/\s+/g, "")}`,
              key: trophyKey,
              name: displayTrophyName,
              year,
              clubOrNation: club,
              opponent: d.opponent,
              score: d.score,
              details: d.details,
              prestige: 5,
              rarity: "Rare",
              category: "ucl",
              storySnippet: `Conquered continental club football's grandest pinnacle (${displayTrophyName}) with ${club}, overcoming ${d.opponent} in the final.`,
            });
          }
          // 2C. International National Team Tournaments (Euros, Copa América, AFCON, Asian Cup, Gold Cup, Nations League, Confederations Cup, Finalissima)
          else if (
            trophy.includes("Euros") ||
            trophy.includes("European Championship") ||
            trophy.includes("Copa América") ||
            trophy.includes("African Cup of Nations") ||
            trophy.includes("AFCON") ||
            trophy.includes("Gold Cup") ||
            trophy.includes("CONCACAF Championship") ||
            trophy.includes("Asian Cup") ||
            trophy.includes("UEFA Nations League") ||
            trophy.includes("CONCACAF Nations League") ||
            trophy.includes("FIFA Confederations Cup") ||
            trophy.includes("Confederations Cup") ||
            trophy.includes("Finalissima") ||
            trophy.includes("Continental Cup")
          ) {
            let key = "international";
            if (
              trophy.includes("Euros") ||
              trophy.includes("European Championship")
            )
              key = "euros";
            else if (trophy.includes("Copa América")) key = "copa_america";
            else if (
              trophy.includes("AFCON") ||
              trophy.includes("African Cup of Nations")
            )
              key = "afcon";

            const d = getTrophyMatchDetails(
              key,
              trophy,
              year,
              nation,
              player.name,
            );
            list.push({
              id: `intl-${year}-${idx}-${trophy.replace(/\s+/g, "")}`,
              key,
              name: trophy,
              year,
              clubOrNation: nation,
              opponent: d.opponent,
              score: d.score,
              details: d.details,
              prestige: 4,
              rarity: "Epic",
              category: "international",
              storySnippet: `Rose to international glory representing the colors of ${nation} in the ${trophy}, conquering the tournament with grit and class.`,
            });
          }
          // 2D. Secondary Continental, Global Club Cups & Continental Super Cups
          else if (
            trophy.includes("Club World Cup") ||
            trophy.includes("Intercontinental Cup") ||
            trophy.includes("Europa League") ||
            trophy.includes("UEFA Cup") ||
            trophy.includes("Inter-Cities Fairs Cup") ||
            trophy.includes("Cup Winners' Cup") ||
            trophy.includes("Conference League") ||
            trophy.includes("UEFA Super Cup") ||
            trophy.includes("Copa Sudamericana") ||
            trophy.includes("Supercopa Libertadores") ||
            trophy.includes("Copa Mercosur") ||
            trophy.includes("Copa CONMEBOL") ||
            trophy.includes("Recopa Sudamericana") ||
            trophy.includes("AFC Champions League Two") ||
            trophy === "AFC Cup" ||
            trophy.includes("Asian Cup Winners' Cup") ||
            trophy.includes("CAF Confederation Cup") ||
            trophy.includes("African Cup Winners' Cup") ||
            trophy.includes("CAF Super Cup") ||
            trophy.includes("Asian Super Cup") ||
            trophy.includes("Leagues Cup") ||
            trophy.includes("Campeones Cup") ||
            trophy.includes("Copa Interamericana")
          ) {
            let key = "continental";
            if (trophy.includes("Club World Cup") || trophy.includes("Intercontinental Cup"))
              key = "club_wc";
            else if (
              trophy.includes("Europa League") ||
              trophy === "UEFA Cup" ||
              trophy.includes("Fairs Cup") ||
              trophy.includes("Sudamericana") ||
              trophy.includes("Copa CONMEBOL")
            )
              key = "europa_league";
            else if (
              trophy.includes("Conference League") ||
              trophy.includes("Cup Winners' Cup")
            )
              key = "conference_league";
            else if (
              trophy.includes("UEFA Super Cup") ||
              trophy.includes("Recopa Sudamericana") ||
              trophy.includes("Recopa") ||
              trophy.includes("CAF Super Cup") ||
              trophy.includes("Asian Super Cup") ||
              trophy.includes("Campeones Cup")
            )
              key = "super_cup";

            const d = getTrophyMatchDetails(
              key,
              trophy,
              year,
              club,
              player.name,
            );
            list.push({
              id: `cont-${year}-${idx}-${trophy.replace(/\s+/g, "")}`,
              key,
              name: trophy,
              year,
              clubOrNation: club,
              opponent: d.opponent,
              score: d.score,
              details: d.details,
              prestige: 3,
              rarity:
                trophy.includes("Club World Cup") || trophy.includes("Intercontinental Cup")
                  ? "Epic"
                  : "Rare",
              category: "continental",
              storySnippet: `Secured international club silverware (${trophy}) with ${club}, cementing continental prestige with a victory over ${d.opponent}.`,
            });
          }
          // 2E. Domestic Leagues
          else if (
            tLower.includes("title") ||
            trophy.includes("Premier League") ||
            trophy.includes("First Division") ||
            trophy.includes("La Liga") ||
            trophy.includes("Serie A") ||
            trophy.includes("Bundesliga") ||
            trophy.includes("Ligue 1") ||
            trophy.includes("Eredivisie") ||
            trophy.includes("Primeira Liga") ||
            trophy.includes("Brasileirão") ||
            trophy.includes("Primera División") ||
            trophy.includes("Saudi Pro League") ||
            trophy.includes("MLS")
          ) {
            let key = "domestic_league";
            if (trophy.includes("Premier League") || trophy.includes("First Division")) key = "premier_league";
            else if (trophy.includes("La Liga")) key = "la_liga";
            else if (trophy.includes("Serie A")) key = "serie_a";
            else if (trophy.includes("Bundesliga")) key = "bundesliga";
            else if (trophy.includes("Ligue 1")) key = "ligue_1";

            const d = getTrophyMatchDetails(
              key,
              trophy,
              year,
              club,
              player.name,
            );
            list.push({
              id: `league-${year}-${idx}`,
              key,
              name: trophy,
              year,
              clubOrNation: club,
              opponent: d.opponent,
              score: d.score,
              details: d.details,
              prestige: 3,
              rarity: "Common",
              category: "domestic_league",
              storySnippet: `Unbelievable domestic consistency led ${club} to become league champions over a grueling campaign.`,
            });
          }
          // 2F. Domestic Cups, League Cups, and Domestic Super Cups
          else if (
            tLower.includes("cup") ||
            tLower.includes("copa") ||
            tLower.includes("pokal") ||
            tLower.includes("pokalen") ||
            tLower.includes("cupen") ||
            tLower.includes("beker") ||
            tLower.includes("taça") ||
            tLower.includes("supertaça") ||
            tLower.includes("coupe") ||
            tLower.includes("trophée") ||
            tLower.includes("challenge des champions") ||
            tLower.includes("shield") ||
            tLower.includes("supercup") ||
            tLower.includes("supercopa") ||
            tLower.includes("supercoppa") ||
            tLower.includes("superliga") ||
            tLower.includes("superpuchar") ||
            tLower.includes("campeón") ||
            tLower.includes("kupası") ||
            tLower.includes("süper kupa") ||
            tLower.includes("puchar") ||
            tLower.includes("cupa") ||
            tLower.includes("kup") ||
            tLower.includes("mtn 8") ||
            trophy.includes("Domestic Cup")
          ) {
            let key = "domestic_cup";
            if (trophy.includes("Copa del Rey") || trophy.includes("Copa del Generalísimo"))
              key = "copa_del_rey";
            else if (trophy.includes("FA Cup")) key = "fa_cup";

            const d = getTrophyMatchDetails(
              key,
              trophy,
              year,
              club,
              player.name,
            );
            list.push({
              id: `cup-${year}-${idx}-${trophy.replace(/\s+/g, "")}`,
              key,
              name: trophy,
              year,
              clubOrNation: club,
              opponent: d.opponent,
              score: d.score,
              details: d.details,
              prestige: 2,
              rarity: "Common",
              category: "domestic_cup",
              storySnippet: `Claimed domestic knockout silverware (${trophy}) with ${club} after defeating ${d.opponent} in the final.`,
            });
          }
        });
      }
    });

    return list;
  }, [validSeasons, player.name, player.nation]);

  // Sidebar sections configuration
  const sidebarFilters = [
    {
      id: "all",
      label: "All Trophies",
      icon: Trophy,
      count: allTrophies.length,
    },
    {
      id: "bdor",
      label: "Awards Hub",
      icon: Award,
      count: allTrophies.filter((t) => t.category === "bdor").length,
    },
    {
      id: "wc",
      label: "World Cup Shelf",
      icon: Globe,
      count: allTrophies.filter((t) => t.category === "wc").length,
    },
    {
      id: "ucl",
      label: "Champions League",
      icon: Star,
      count: allTrophies.filter((t) => t.category === "ucl").length,
    },
    {
      id: "domestic_league",
      label: "Domestic League",
      icon: Shield,
      count: allTrophies.filter((t) => t.category === "domestic_league").length,
    },
    {
      id: "domestic_cup",
      label: "Domestic Cup",
      icon: Medal,
      count: allTrophies.filter((t) => t.category === "domestic_cup").length,
    },
    {
      id: "continental",
      label: "Continental Club",
      icon: Layers,
      count: allTrophies.filter((t) => t.category === "continental").length,
    },
    {
      id: "international",
      label: "International Cups",
      icon: Heart,
      count: allTrophies.filter((t) => t.category === "international").length,
    },
  ];

  // Detect milestones / Special Displays
  const achievements = useMemo(() => {
    const totalBdor = allTrophies.filter((t) => t.key === "bdor").length;
    const totalWc = allTrophies.filter((t) => t.key === "wc").length;
    const totalUcl = allTrophies.filter((t) => t.category === "ucl").length;

    let maxConsecutiveUcl = 0;
    let currentConsecValue = 0;
    validSeasons.forEach((s) => {
      if (
        s.trophies?.some(
          (t) => t.includes("Champions League") || t.includes("UCL"),
        )
      ) {
        currentConsecValue++;
        if (currentConsecValue > maxConsecutiveUcl)
          maxConsecutiveUcl = currentConsecValue;
      } else {
        currentConsecValue = 0;
      }
    });

    const isTrebleWinner = validSeasons.some((season) => {
      const trophies = season.trophies || [];
      const hasLeague = trophies.some(
        (t) =>
          t.toLowerCase().includes("title") ||
          t.includes("Premier League") ||
          t.includes("La Liga") ||
          t.includes("Serie A") ||
          t.includes("Bundesliga") ||
          t.includes("Ligue 1"),
      );
      const hasUcl = trophies.some(
        (t) => t.includes("Champions League") || t.includes("UCL"),
      );
      const hasCup = trophies.some(
        (t) =>
          t.toLowerCase().includes("cup") ||
          t.toLowerCase().includes("copa") ||
          t.toLowerCase().includes("pokal") ||
          t.includes("Coupe de France"),
      );
      return hasLeague && hasUcl && hasCup;
    });

    const isInvincible = validSeasons.some(
      (s) =>
        s.events?.some((e) => e.toLowerCase().includes("invincible")) ||
        s.trophies?.includes("Invincibles"),
    );

    return {
      wcChampion: totalWc > 0,
      pentagold: totalBdor >= 5,
      uclDynasty: maxConsecutiveUcl >= 3,
      treblePedestal: isTrebleWinner,
      invinciblesShield: isInvincible,
      totalBdor,
      totalUcl,
      totalWc,
    };
  }, [allTrophies, validSeasons]);

  // Handle Filtering & Sorting of current visible cabinet view
  const filteredTrophies = useMemo(() => {
    let result = [...allTrophies];

    // Category filter
    if (activeCategory !== "all") {
      result = result.filter((t) => t.category === activeCategory);
    }

    // Search query filter
    if (searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(query) ||
          t.clubOrNation.toLowerCase().includes(query) ||
          t.opponent.toLowerCase().includes(query) ||
          t.year.toString().includes(query),
      );
    }

    // Sorting
    result.sort((a, b) => {
      if (timelineSort === "prestige") {
        return b.prestige - a.prestige || b.year - a.year;
      } else if (timelineSort === "name") {
        return a.name.localeCompare(b.name) || b.year - a.year;
      } else {
        return b.year - a.year; // Year DESC by default (newest first)
      }
    });

    return result;
  }, [allTrophies, activeCategory, timelineSort, searchQuery]);

  // Compute stats metrics
  const statsMetrics = useMemo(() => {
    const totalCount = allTrophies.length;
    const uniqueCompetitionsSet = new Set(allTrophies.map((t) => t.name));
    const uniqueCount = uniqueCompetitionsSet.size;

    // We track 10 possible big key competition categories to estimate "Cabinet Completion %"
    const keyCompetitionIdsSet = new Set(allTrophies.map((t) => t.category));
    const completionPercentage = Math.min(
      100,
      Math.round((keyCompetitionIdsSet.size / 7) * 100),
    );

    // Cabinet Score rating card calculated based on prestige of all trophies (max 99.0)
    let totalScoreValue = 0;
    allTrophies.forEach((t) => {
      if (t.key === "bdor") totalScoreValue += 18;
      else if (t.key === "wc") totalScoreValue += 22;
      else if (t.category === "ucl") totalScoreValue += 12;
      else if (t.category === "domestic_league") totalScoreValue += 5;
      else if (t.category === "international") totalScoreValue += 7;
      else if (t.category === "continental") totalScoreValue += 4;
      else totalScoreValue += 2.5;
    });

    const finalCabinetScore = Math.max(
      0.0,
      Math.min(99.0, parseFloat((15 + totalScoreValue / 1.7).toFixed(1))),
    );

    // Determine rarest & most prestigious
    let rarestTrophySelected = "None yet";
    let rarestTrophyRarity = "Common";
    let mostPrestigious = "None yet";

    if (allTrophies.length > 0) {
      const hasBdor = allTrophies.some((t) => t.key === "bdor");
      const hasWc = allTrophies.some((t) => t.key === "wc");
      const hasUcl = allTrophies.some((t) => t.category === "ucl");

      if (hasBdor) {
        rarestTrophySelected = "Ballon d'Or";
        rarestTrophyRarity = "Mythic";
      } else if (hasWc) {
        rarestTrophySelected = "FIFA World Cup";
        rarestTrophyRarity = "Legendary";
      } else if (hasUcl) {
        rarestTrophySelected = "UEFA Champions League";
        rarestTrophyRarity = "Rare";
      } else {
        const topItem = [...allTrophies].sort(
          (a, b) => b.prestige - a.prestige,
        )[0];
        rarestTrophySelected = topItem.name;
        rarestTrophyRarity = topItem.rarity;
      }

      const prestigeItem = [...allTrophies].sort(
        (a, b) => b.prestige - a.prestige,
      )[0];
      mostPrestigious = prestigeItem.name;
    }

    return {
      totalCount,
      uniqueCount,
      completionPercentage,
      finalCabinetScore,
      rarestTrophySelected,
      rarestTrophyRarity,
      mostPrestigious,
    };
  }, [allTrophies]);

  // Dynamic trophy shelf renderer grouping
  const shelvesToRender = useMemo(() => {
    const list = [
      {
        id: "bdor",
        title: "AWARDS HUB SANCTUARY",
        desc: "For ultimate global honors that crown football's absolute elite",
      },
      {
        id: "wc",
        title: "WORLD CUP CONQUERORS STAND",
        desc: "National legends immortalized in legendary standard glory",
      },
      {
        id: "ucl",
        title: "CHAMPIONS LEAGUE EUROPEAN PEDESTALS",
        desc: "Silver-eared crowns won under high pressure continental starlight",
      },
      {
        id: "domestic_league",
        title: "DOMESTIC LEAGUE CHAMPIONS GRID",
        desc: "A robust showcase of 38-match consistency across national runs",
      },
      {
        id: "domestic_cup",
        title: "DOMESTIC CUP SILVERS",
        desc: "Knockout cup battles completed with final whistle celebrations",
      },
      {
        id: "continental",
        title: "CONTINENTAL SILVER & SUPER CUPS",
        desc: "Europa leagues, club world cups, and high-intensity super duels",
      },
      {
        id: "international",
        title: "INTERNATIONAL CONTINENTAL CUPS",
        desc: "Euros, Copa América, AFCON, and heavy national battles, except the World Cup",
      },
    ];

    return list.map((shelf) => {
      const itemsOnShelf = filteredTrophies.filter(
        (t) => t.category === shelf.id,
      );
      return {
        ...shelf,
        itemsOnShelf,
      };
    });
  }, [filteredTrophies]);

  return (
    <div
      id="visual-trophy-cabinet"
      className={`w-full rounded-[2.5rem] border relative overflow-hidden  mt-16 transition-all duration-700 font-sans text-[var(--text-primary)] select-none
      ${
        isTimeTravel
          ? " from-[#120701] via-[#111116] to-black border-[var(--border-color)] shadow-[0_0_60px_rgba(133,77,14,0.15)]"
          : " bg-gradient-to-b from-[var(--bg-secondary)] to-black border-[var(--border-color)] shadow-[0_0_50px_rgba(0,0,0,0.6)]"
      }`}
    >
      {/* Premium Spotlight Beams */}
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent opacity-80 z-20"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[var(--bg-tertiary)] via-transparent to-transparent pointer-events-none z-0"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-[var(--bg-tertiary)] via-transparent to-transparent pointer-events-none z-0"></div>

      {/* Decorative Football Museum Atmosphere Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,#000_80%,transparent_100%)] pointer-events-none"></div>

      {/* TOP HEADER STATUS PANEL */}
      <div className="p-6 md:p-8 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]  flex flex-col md:flex-row justify-between items-center gap-6 relative z-10 text-center md:text-left">
        <div className="flex items-center gap-4">
          <div className="p-3  paper-bg  border border-[var(--border-color)] rounded-md shadow-[0_4px_20px_rgba(245,158,11,0.15)]">
            <Trophy className="w-8 h-8 text-amber-600 dark:text-amber-400 drop-shadow-[0_0_10px_rgba(245,158,11,0.4)]" />
          </div>
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <h2 className="text-2xl sm:text-3xl font-black font-display uppercase tracking-tight text-[var(--text-primary)] flex items-center gap-2">
                Trophy Cabinet <Crown className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </h2>
            </div>
            <p className="text-[var(--text-muted)] text-xs sm:text-sm font-medium mt-1 uppercase tracking-wider">
              A curated museum vault of silverware, individual honours, and milestones
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShow3DMuseum(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-lg text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg border border-amber-300 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Enter Legacy Museum</span>
          </button>

          <div className="flex items-center gap-6 bg-[var(--bg-tertiary)] border border-[var(--border-color)] px-6 py-2.5 rounded-md shadow-inner">
            <div className="text-center">
              <span className="text-[9px] uppercase font-black text-[var(--text-muted)] tracking-widest block leading-none">
                Cabinet Score
              </span>
              <span className="text-2xl sm:text-3xl font-mono tabular-nums font-black text-[var(--text-primary)] tracking-tighter">
                {statsMetrics.finalCabinetScore}
              </span>
            </div>
            <div className="w-[1px] h-8 bg-[var(--bg-tertiary)]"></div>
            <div className="text-center">
              <span className="text-[9px] uppercase font-black text-[var(--text-muted)] tracking-widest block leading-none">
                Legacy Standing
              </span>
              <span className="text-xs sm:text-sm font-black text-[var(--text-primary)] uppercase tracking-wider mt-1 block">
                {statsMetrics.finalCabinetScore >= 95 ? (
                  <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    GOAT <Flame className="w-3.5 h-3.5" />
                  </span>
                ) : statsMetrics.finalCabinetScore >= 75 ? (
                  <span className="text-blue-500">Legendary</span>
                ) : statsMetrics.finalCabinetScore >= 45 ? (
                  <span className="text-blue-500">World-Class</span>
                ) : statsMetrics.finalCabinetScore >= 15 ? (
                  <span className="text-teal-500">Prodigious</span>
                ) : (
                  <span className="text-[var(--text-faint)]">Awaiting Glory</span>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CORE CABINET GRID LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px] relative z-10">
        {/* LEFT COMPACT FILTER MENU bar (Described in layout mockup) */}
        <div className="lg:col-span-3 border-r border-[var(--border-color)] bg-[var(--bg-secondary)]  p-4 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] px-2 flex items-center justify-between">
              <span>Categories</span>
              <Layers className="w-3.5 h-3.5 text-[var(--text-faint)]" />
            </div>

            <div className="flex flex-row lg:flex-col gap-2 lg:gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 scrollbar-hide">
              {sidebarFilters.map((filter) => {
                const Icon = filter.icon;
                const isActive = activeCategory === filter.id;
                return (
                  <button
                    key={filter.id}
                    onClick={() => setActiveCategory(filter.id)}
                    className={`shrink-0 lg:w-full text-left py-2.5 px-3 rounded-sm font-semibold text-xs tracking-wide transition-all uppercase flex items-center justify-between gap-3 group cursor-pointer border ${
                      isActive
                        ? "paper-bg border-[var(--border-color)] text-[var(--text-muted)] shadow-[0_0_15px_rgba(245,158,11,0.06)]"
                        : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] lg:border"
                    } ${!isActive && "border-[var(--border-color)]"}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? "text-amber-600 dark:text-amber-400" : "text-[var(--text-faint)]"}`}
                      />
                      <span className="whitespace-nowrap">{filter.label}</span>
                    </div>
                    {filter.count > 0 && (
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm ${
                          isActive
                            ? "bg-amber-500 text-black font-black"
                            : "bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]"
                        }`}
                      >
                        {filter.count}
                      </span>
                    )}
                  </button>
                );
            })}
          </div>

            {/* Special display Cases Status indicators */}
            <div className="pt-4 lg:pt-6 border-t border-[var(--border-color)] space-y-3">
              <div className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] px-2 flex items-center justify-between">
                <span>Display Cases</span>
                <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              </div>

              <div className="space-y-2 text-xs">
                {/* Treble display plinth */}
                <div
                  className={`p-2.5 rounded-sm border flex items-center gap-3 transition-colors ${
                    achievements.treblePedestal
                      ? "bg-indigo-500/5 border-[var(--border-color)] text-[var(--text-muted)]"
                      : "bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-faint)]"
                  }`}
                >
                  <Layers
                    className={`w-4 h-4 shrink-0 ${achievements.treblePedestal ? "text-blue-500" : "text-slate-600"}`}
                  />
                  <div>
                    <div className="font-extrabold tracking-wide uppercase text-[9px]">
                      Treble Marble Pedestal
                    </div>
                    <span className="text-[8px] opacity-75">
                      {achievements.treblePedestal
                        ? "Activated (UCL + League + Cup)"
                        : "Locked (Earn 3 titles in 1 season)"}
                    </span>
                  </div>
                </div>

                {/* Ballon d'Or Pentagold showcase */}
                <div
                  className={`p-2.5 rounded-sm border flex items-center gap-3 transition-colors ${
                    achievements.pentagold
                      ? "bg-amber-500/5 border-[var(--border-color)] text-[var(--text-muted)]"
                      : "bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-faint)]"
                  }`}
                >
                  <Award
                    className={`w-4 h-4 shrink-0 ${achievements.pentagold ? "text-amber-600 dark:text-amber-400" : "text-slate-600"}`}
                  />
                  <div>
                    <div className="font-extrabold tracking-wide uppercase text-[9px]">
                      Pentagold Showroom
                    </div>
                    <span className="text-[8px] opacity-75">
                      {achievements.pentagold
                        ? "Activated (5+ Ballon d'Ors)"
                        : "Locked (Requires 5 Ballon d'Ors)"}
                    </span>
                  </div>
                </div>

                {/* Invincibles premium showcase */}
                <div
                  className={`p-2.5 rounded-sm border flex items-center gap-3 transition-colors ${
                    achievements.invinciblesShield
                      ? "bg-emerald-500/5 border-[var(--border-color)] text-[var(--text-muted)]"
                      : "bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-faint)]"
                  }`}
                >
                  <Shield
                    className={`w-4 h-4 shrink-0 ${achievements.invinciblesShield ? "text-emerald-500" : "text-slate-600"}`}
                  />
                  <div>
                    <div className="font-extrabold tracking-wide uppercase text-[9px]">
                      Golden Invincibles Shield
                    </div>
                    <span className="text-[8px] opacity-75">
                      {achievements.invinciblesShield
                        ? "Activated (Undefeated Run!)"
                        : "Locked (Complete Undefeated Campaign)"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cabinet completion Progress wheel */}
          <div className="pt-4 border-t border-[var(--border-color)]">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2 px-1">
              <span>Collection Complete</span>
              <span className="text-amber-600 dark:text-amber-400 font-mono font-black">
                {statsMetrics.completionPercentage}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-[var(--bg-tertiary)] rounded-sm overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all duration-1000"
                style={{ width: `${statsMetrics.completionPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* RECENT TROPHIES WOODEN DISPLAY SHELVES */}
        <div className="lg:col-span-9 bg-[var(--bg-tertiary)] p-6 flex flex-col justify-between gap-6">
          {/* TIMELINE FILTERS / SEARCH TOOLBAR */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[var(--bg-secondary)] p-3 rounded-md border border-[var(--border-color)]">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-[var(--text-faint)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search trophies by year, club, etc..."
                className="w-full paper-bg border border-[var(--border-color)] rounded-sm pl-9 pr-4 py-2 text-xs text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-[var(--border-color)] transition-all font-medium"
              />
            </div>

            {/* View Mode & Sorting selector */}
            <div className="flex flex-wrap items-center gap-3 shrink-0 w-full sm:w-auto justify-end">
              <div className="flex paper-bg p-1 rounded-sm border border-[var(--border-color)]">
                <button
                  type="button"
                  onClick={() => setViewMode("shelves")}
                  className={`py-1.5 px-2.5 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    viewMode === "shelves"
                      ? "bg-amber-500 text-slate-950 font-black shadow"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Shelves
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grouped")}
                  className={`py-1.5 px-2.5 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    viewMode === "grouped"
                      ? "bg-amber-500 text-slate-950 font-black shadow"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Grouped (×N)
                </button>
              </div>

              <span className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest hidden md:flex items-center gap-1.5 leading-none">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--text-faint)]" />{" "}
                Sort:
              </span>
              <div className="flex paper-bg p-1 rounded-sm border border-[var(--border-color)]">
                {(["year", "prestige", "name"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTimelineSort(mode)}
                    className={`py-1.5 px-3 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      timelineSort === mode
                        ? "bg-amber-500 text-slate-950 font-black shadow"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* DYNAMIC WOODEN SHELVES / GROUPED COLLECTION */}
          <div className="space-y-12 py-4 max-h-[580px] overflow-y-auto pr-2 scrollbar-thin">
            {viewMode === "grouped" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 relative z-10">
                {Object.values(
                  filteredTrophies.reduce(
                    (acc, trophy) => {
                      const groupKey = `${trophy.key}::${trophy.name}`;
                      if (!acc[groupKey]) {
                        acc[groupKey] = {
                          representative: trophy,
                          count: 0,
                          years: [] as number[],
                          clubs: new Set<string>(),
                        };
                      }
                      acc[groupKey].count += 1;
                      if (!acc[groupKey].years.includes(trophy.year)) {
                        acc[groupKey].years.push(trophy.year);
                      }
                      acc[groupKey].clubs.add(trophy.clubOrNation);
                      return acc;
                    },
                    {} as Record<
                      string,
                      {
                        representative: TrophyInstance;
                        count: number;
                        years: number[];
                        clubs: Set<string>;
                      }
                    >,
                  ),
                ).map((group, idx) => {
                  const trophy = group.representative;
                  const sortedYears = [...group.years].sort((a, b) => a - b);
                  return (
                    <motion.div
                      key={`${trophy.key}-${trophy.name}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.04 }}
                      whileHover={{ y: -5, scale: 1.03 }}
                      onClick={() => setSelectedTrophy(trophy)}
                      className="relative cursor-pointer group flex flex-col items-center justify-between p-4 sm:p-5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-amber-500/50 transition-all shadow-xl"
                    >
                      <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-mono font-black text-xs shadow">
                        ×{group.count}
                      </span>
                      <div className="relative my-2">
                        <div className="absolute inset-0 bg-amber-500 blur-xl opacity-0 group-hover:opacity-25 transition-opacity"></div>
                        <PhysicalTrophy
                          type={trophy.key}
                          className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-[0_12px_18px_rgba(0,0,0,0.55)] relative z-10 transition-transform group-hover:scale-110"
                        />
                      </div>
                      <div className="text-center w-full mt-2 z-10">
                        <h4 className="text-[10px] sm:text-xs font-black uppercase text-[var(--text-primary)] group-hover:text-amber-400 leading-tight line-clamp-2 min-h-[28px]">
                          {trophy.name}
                        </h4>
                        <p className="font-mono text-[9px] text-amber-600 dark:text-amber-400 font-bold mt-1 truncate">
                          {sortedYears.join(", ")}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {viewMode === "shelves" && activeCategory === "bdor" && (
              <div className="relative z-10 w-full rounded-xl overflow-hidden bg-black/50 border border-amber-500/30 p-5 sm:p-8 shadow-[0_0_80px_rgba(245,158,11,0.12)] mb-8 backdrop-blur-md">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.14)_0%,transparent_65%)] pointer-events-none"></div>
                
                <div className="text-center mb-10 relative z-10">
                  <h3 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 uppercase tracking-widest flex justify-center items-center gap-3">
                     <Award className="w-6 h-6 sm:w-8 sm:h-8 text-amber-400" />
                     AWARDS HUB
                     <Award className="w-6 h-6 sm:w-8 sm:h-8 text-amber-400" />
                  </h3>
                  <p className="text-amber-600 dark:text-amber-400/60 font-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] mt-2">The pinnacle of individual brilliance</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 relative z-10">
                  {filteredTrophies.map((trophy, idx) => {
                    const isSelectedCurrent = selectedTrophy?.id === trophy.id;
                    return (
                      <motion.div
                        key={trophy.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: idx * 0.05 }}
                        whileHover={{ y: -5, scale: 1.05 }}
                        onClick={() => setSelectedTrophy(trophy)}
                        className={`relative cursor-pointer group flex flex-col items-center p-4 sm:p-6 rounded-xl border ${isSelectedCurrent ? "border-amber-400 bg-amber-500/10" : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-amber-500/50 hover:bg-[var(--bg-tertiary)]"} transition-all shadow-xl`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-xl pointer-events-none"></div>
                        <div className="relative mb-4">
                           <div className="absolute inset-0 bg-amber-500 blur-xl opacity-0 group-hover:opacity-20 transition-opacity"></div>
                           <PhysicalTrophy type={trophy.key} className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-[0_10px_15px_rgba(0,0,0,0.5)] relative z-10 transition-transform group-hover:scale-110" />
                        </div>
                        <div className="text-center z-10">
                           <span className="font-mono text-[10px] sm:text-xs font-bold text-amber-600 dark:text-amber-400 mb-1 block">{trophy.year}</span>
                           <h4 className="text-[9px] sm:text-[10px] font-black uppercase text-[var(--text-primary)] group-hover:text-amber-400 leading-tight line-clamp-2 min-h-[24px]">{trophy.name}</h4>
                           <span className="text-[8px] font-mono text-[var(--text-muted)] mt-1 block">{trophy.score}</span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
            {viewMode === "shelves" && activeCategory !== "bdor" && shelvesToRender.map((shelf) => {
              // Hide empty shelves if filters are active to keep view clean, but show all if query matching
              if (activeCategory !== "all" && shelf.id !== activeCategory)
                return null;

              const hasTrophies = shelf.itemsOnShelf.length > 0;

              return (
                <div key={shelf.id} className="relative z-10">
                  {/* Shelf Museum Spotlights Backdrop */}
                  <div className="absolute inset-0  bg-white/[0.02]  to-transparent rounded-md pointer-events-none"></div>

                  <div className="px-4 mb-2 flex justify-between items-end">
                    <div>
                      <h4 className="text-xs font-black uppercase text-[var(--text-secondary)] tracking-[0.15em] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-sm bg-amber-500"></span>{" "}
                        {shelf.title}
                      </h4>
                      <p className="text-[9px] font-medium text-[var(--text-faint)] uppercase tracking-widest mt-0.5 leading-none">
                        {shelf.desc}
                      </p>
                    </div>
                    {hasTrophies && (
                      <span className="text-[10px] font-mono font-black text-amber-600 dark:text-amber-400/80 uppercase">
                        {shelf.itemsOnShelf.length} Won
                      </span>
                    )}
                  </div>

                  {/* MUSEUM VITRINE SHELF ENCLOSURE */}
                  <div className="relative min-h-[164px] px-6 pt-7 pb-6 rounded-lg bg-gradient-to-b from-[var(--bg-secondary)] to-[var(--bg-primary)] border border-[var(--border-color)] shadow-inner flex items-end justify-center overflow-hidden">
                    {/* Overhead Gallery Spotlight Glow */}
                    <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-amber-500/[0.06] via-white/[0.02] to-transparent pointer-events-none"></div>

                    {hasTrophies ? (
                      <div className="flex flex-wrap gap-8 sm:gap-12 justify-center items-end relative z-10 w-full pt-2">
                        {shelf.itemsOnShelf.map((trophy, idx) => {
                          const isLarge = ["bdor", "wc", "ucl", "libertadores"].includes(
                            trophy.key,
                          );
                          const isSelectedCurrent =
                            selectedTrophy?.id === trophy.id;

                          return (
                            <motion.div
                              key={trophy.id}
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.4) }}
                              whileHover={{ y: -6, scale: 1.04 }}
                              onClick={() => setSelectedTrophy(trophy)}
                              className="flex flex-col items-center group cursor-pointer relative"
                            >
                              {/* Individual Vitrine Overhead Cone */}
                              <div className="absolute -top-9 w-20 h-28 bg-gradient-to-b from-amber-300/15 via-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none blur-sm rounded-t-full"></div>

                              {/* Physical 3D-Shaded Trophy Object */}
                              <div className="relative">
                                <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>

                                <PhysicalTrophy
                                  type={trophy.key}
                                  className={`transition-all duration-300 drop-shadow-[0_12px_18px_rgba(0,0,0,0.65)]
                                    ${isLarge ? "w-[78px] h-[78px] sm:w-[92px] sm:h-[92px]" : "w-[60px] h-[60px] sm:w-[70px] sm:h-[70px]"}
                                    ${isSelectedCurrent ? "scale-110" : ""}
                                  `}
                                />
                              </div>

                              {/* Engraved Brushed Brass & Slate Museum Plaque */}
                              <div className="mt-2 px-2.5 py-1 rounded border border-amber-500/30 bg-gradient-to-b from-[var(--bg-secondary)] to-[var(--bg-primary)] text-center shadow-md min-w-[74px] transition-all group-hover:border-amber-400/70 relative flex items-center justify-center gap-1.5">
                                <CompetitionLogo competitionName={trophy.name} year={trophy.year} className="w-3.5 h-3.5 object-contain shrink-0" />
                                <div className="text-left">
                                  <span className="font-mono tabular-nums text-[9px] font-black text-amber-500 leading-none block">
                                    {trophy.year}
                                  </span>
                                  <span className="text-[7.5px] font-black uppercase text-[var(--text-muted)] group-hover:text-[var(--text-primary)] truncate block max-w-[68px] leading-tight">
                                    {trophy.clubOrNation.split(" ")[0]}
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-6">
                        <Trophy className="w-8 h-8 text-slate-700 mb-1.5 opacity-60" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-faint)]">
                          Awaiting Silverware
                        </span>
                      </div>
                    )}

                    {/* LAYERED OAK & BRASS MUSEUM SHELF LEDGE */}
                    <div className="absolute bottom-0 inset-x-0 h-4 bg-gradient-to-b from-[#3b1e08] via-[#241103] to-[#120701] border-t border-amber-500/40 shadow-[0_6px_18px_rgba(0,0,0,0.85)] z-20">
                      <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-amber-300/60 to-transparent"></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* METRIC BADGES BOTTOM ROW (Described in mockup image footer) */}
      <div className="p-5 bg-[var(--bg-secondary)] border-t border-[var(--border-color)] relative z-10 grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
        {/* Metric 1 */}
        <div className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] p-3 rounded-md flex flex-col items-center justify-center shadow-inner">
          <div className="flex items-center gap-1.5 mb-1 text-[var(--text-muted)]">
            <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--text-muted)] leading-none">
              Total Trophies
            </span>
          </div>
          <span className="text-xl sm:text-2xl font-sans font-black text-[var(--text-primary)]">
            {statsMetrics.totalCount}
          </span>
        </div>

        {/* Metric 2 */}
        <div className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] p-3 rounded-md flex flex-col items-center justify-center shadow-inner">
          <div className="flex items-center gap-1.5 mb-1 text-[var(--text-muted)]">
            <Star className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--text-muted)] leading-none">
              Unique Comps
            </span>
          </div>
          <span className="text-xl sm:text-2xl font-sans font-black text-[var(--text-primary)]">
            {statsMetrics.uniqueCount}
          </span>
        </div>

        {/* Metric 3 */}
        <div className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] p-3 rounded-md flex flex-col items-center justify-center shadow-inner">
          <div className="flex items-center gap-1.5 mb-1 text-[var(--text-muted)]">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--text-muted)] leading-none">
              Rarest Honor
            </span>
          </div>
          <span
            className="text-xs font-black text-emerald-500 uppercase truncate max-w-[120px] tracking-wide"
            title={statsMetrics.rarestTrophySelected}
          >
            {statsMetrics.rarestTrophySelected}
          </span>
          <span className="text-[7px] font-mono uppercase paper-bg text-[var(--text-muted)] border border-[var(--border-color)] px-1 py-px rounded mt-0.5 leading-none">
            {statsMetrics.rarestTrophyRarity}
          </span>
        </div>

        {/* Metric 4 */}
        <div className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] p-3 rounded-md flex flex-col items-center justify-center shadow-inner col-span-1">
          <div className="flex items-center gap-1.5 mb-1 text-[var(--text-muted)]">
            <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--text-muted)] leading-none">
              Most Prestigious
            </span>
          </div>
          <span
            className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase truncate max-w-[130px] tracking-wide"
            title={statsMetrics.mostPrestigious}
          >
            {statsMetrics.mostPrestigious}
          </span>
          <span className="text-[7px] font-mono uppercase paper-bg text-amber-600 dark:text-amber-400 border border-[var(--border-color)] px-1 py-px rounded mt-0.5 leading-none">
            Generational
          </span>
        </div>

        {/* Metric 5 */}
        <div className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] p-3 rounded-md flex flex-col items-center justify-center shadow-inner col-span-2 md:col-span-1">
          <div className="flex items-center gap-1.5 mb-1 text-[var(--text-muted)]">
            <Hexagon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--text-muted)] leading-none">
              Cabinet Score
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xl sm:text-2xl font-mono font-black text-[var(--text-muted)]">
              {statsMetrics.finalCabinetScore}
            </span>
            <span className="text-[8px] font-mono paper-bg border border-[var(--border-color)] text-amber-600 dark:text-amber-400 px-1 py-px rounded leading-none">
              98.7 MAX
            </span>
          </div>
        </div>
      </div>

      {/* DETAILED TROPHY OVERLAY PANEL / DEPICTED IN DETAILED POPUP SPECIFICATION */}
      <AnimatePresence>
        {selectedTrophy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm z-40 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              id="trophy-detail-modal"
              className="w-full max-w-2xl bg-gradient-to-br from-[var(--bg-secondary)] to-[var(--bg-primary)] border border-[var(--border-color)] rounded-md p-6 md:p-8 flex flex-col md:flex-row gap-6 relative shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedTrophy(null)}
                className="absolute top-4 right-4 p-2 bg-[var(--bg-tertiary)] hover:bg-amber-500/20 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-sm transition-all cursor-pointer border border-[var(--border-color)]"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Background spotlight gradient backing inside panel */}
              <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-amber-500/10 to-transparent pointer-events-none blur-2xl"></div>

              {/* Left Trophy visualizer block */}
              <div className="md:w-1/3 flex flex-col items-center justify-center p-5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-md relative shadow-inner">
                {/* Gallery Spotlight Glow */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.16)_0%,transparent_70%)] pointer-events-none"></div>

                <PhysicalTrophy
                  type={selectedTrophy.key}
                  className="w-28 h-28 md:w-36 md:h-36 drop-shadow-[0_18px_30px_rgba(245,158,11,0.32)] relative z-10"
                />

                <div className="mt-4 px-3 py-1 rounded-sm border border-[var(--border-color)] paper-bg text-[var(--text-muted)] font-extrabold text-[10px] uppercase tracking-wide z-10">
                  {selectedTrophy.rarity} Rarity
                </div>

                {/* Career count for this trophy */}
                {(() => {
                  const matchingWins = allTrophies
                    .filter((t) => t.name === selectedTrophy.name)
                    .map((t) => t.year)
                    .sort((a, b) => a - b);
                  if (matchingWins.length <= 1) return null;
                  return (
                    <div className="mt-2 text-center z-10">
                      <span className="text-[9px] font-mono font-bold text-amber-500 uppercase block">
                        Won {matchingWins.length}× in Career
                      </span>
                      <span className="text-[8px] font-mono text-[var(--text-muted)]">
                        ({matchingWins.join(", ")})
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Right metadata description */}
              <div className="md:w-2/3 flex flex-col justify-between pt-2">
                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 opacity-90">
                    <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span className="text-xs font-mono font-bold tracking-wide text-[var(--text-muted)] uppercase">
                      {selectedTrophy.isIndividualAward
                        ? `Individual Accolade Dossier — ${selectedTrophy.year}`
                        : `Campaign Honours — ${selectedTrophy.year}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg paper-darker p-1.5 flex items-center justify-center border border-[var(--border-color)]">
                      <CompetitionLogo competitionName={selectedTrophy.name} year={selectedTrophy.year} className="w-full h-full object-contain drop-shadow" />
                    </div>
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-black font-display tracking-wide uppercase text-[var(--text-primary)] leading-tight">
                        {selectedTrophy.name}
                      </h3>
                      <span className="text-xs font-black tracking-widest text-[#d97706] uppercase mt-0.5 block">
                        {selectedTrophy.clubOrNation}
                      </span>
                    </div>
                  </div>

                  {/* Puskas Goal of the Year Special Dossier */}
                  {selectedTrophy.puskasGoalDetails ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1.5">
                      <div className="p-2.5 bg-[var(--bg-tertiary)] border border-amber-500/30 rounded-sm col-span-2">
                        <span className="text-[8px] uppercase font-black tracking-widest text-amber-500 block mb-0.5">
                          Strike Technique
                        </span>
                        <span className="font-extrabold text-[var(--text-primary)] uppercase leading-tight">
                          {selectedTrophy.puskasGoalDetails.technique}
                        </span>
                      </div>
                      <div className="p-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-sm">
                        <span className="text-[8px] uppercase font-black tracking-widest text-[var(--text-muted)] block mb-0.5">
                          Distance & Clock
                        </span>
                        <span className="font-mono font-black text-amber-500">
                          {selectedTrophy.puskasGoalDetails.distance} ({selectedTrophy.puskasGoalDetails.minute}&apos;)
                        </span>
                      </div>
                      <div className="p-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-sm">
                        <span className="text-[8px] uppercase font-black tracking-widest text-[var(--text-muted)] block mb-0.5">
                          Opponent
                        </span>
                        <span className="font-extrabold text-[var(--text-primary)] truncate block">
                          {selectedTrophy.puskasGoalDetails.opponent}
                        </span>
                      </div>
                    </div>
                  ) : selectedTrophy.isIndividualAward && selectedTrophy.seasonStats ? (
                    <div className="grid grid-cols-4 gap-2 text-xs pt-1.5">
                      <div className="p-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-sm text-center">
                        <span className="text-[8px] uppercase font-black tracking-widest text-[var(--text-muted)] block mb-0.5">
                          Goals
                        </span>
                        <span className="font-mono font-black text-sm text-[var(--text-primary)]">
                          {selectedTrophy.seasonStats.goals}
                        </span>
                      </div>
                      <div className="p-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-sm text-center">
                        <span className="text-[8px] uppercase font-black tracking-widest text-[var(--text-muted)] block mb-0.5">
                          Assists
                        </span>
                        <span className="font-mono font-black text-sm text-[var(--text-primary)]">
                          {selectedTrophy.seasonStats.assists}
                        </span>
                      </div>
                      <div className="p-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-sm text-center">
                        <span className="text-[8px] uppercase font-black tracking-widest text-[var(--text-muted)] block mb-0.5">
                          Matches
                        </span>
                        <span className="font-mono font-black text-sm text-[var(--text-primary)]">
                          {selectedTrophy.seasonStats.matches}
                        </span>
                      </div>
                      <div className="p-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-sm text-center">
                        <span className="text-[8px] uppercase font-black tracking-widest text-[var(--text-muted)] block mb-0.5">
                          Avg Rating
                        </span>
                        <span className="font-mono font-black text-sm text-amber-500">
                          {selectedTrophy.seasonStats.averageRating.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 text-xs pt-1.5">
                      <div className="p-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-sm">
                        <span className="text-[8px] uppercase font-black tracking-widest text-[var(--text-muted)] block mb-0.5">
                          Opponent Defeated
                        </span>
                        <span className="font-extrabold text-[var(--text-primary)] tracking-wide uppercase leading-tight line-clamp-1">
                          {selectedTrophy.opponent}
                        </span>
                      </div>

                      <div className="p-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-sm">
                        <span className="text-[8px] uppercase font-black tracking-widest text-[var(--text-muted)] block mb-0.5">
                          Final Match Result
                        </span>
                        <span className="font-mono font-black text-amber-600 dark:text-amber-400 leading-tight">
                          {selectedTrophy.score}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Narrative details */}
                  <p className="text-xs sm:text-sm text-[var(--text-tertiary)] leading-relaxed font-semibold bg-[var(--bg-tertiary)] border border-[var(--border-color)] p-4 rounded-sm relative overflow-hidden">
                    <span className="absolute top-0 right-0 p-1 text-[8px] font-bold text-[var(--text-faint)] leading-none mr-2 mt-1 uppercase">
                      Official Archive
                    </span>
                    {selectedTrophy.storySnippet ||
                      "An incredible historic victory recorded permanently in football lore."}
                  </p>
                </div>

                <div className="pt-4 flex justify-between items-center text-[10px] font-mono tracking-wider font-extrabold leading-none uppercase text-[var(--text-muted)] border-t border-[var(--border-color)]">
                  <span>
                    {selectedTrophy.isIndividualAward
                      ? `Record: ${selectedTrophy.details}`
                      : `Match Details: ${selectedTrophy.details}`}
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">🏆 Verified Honor</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {show3DMuseum && (
        <Museum3DView
          player={player}
          onClose={() => setShow3DMuseum(false)}
        />
      )}
    </div>
  );
}
