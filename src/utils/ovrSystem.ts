import { getPositionalRatings } from "./positionalRatings";
import { CALIBRATED_PLAYER_POTENTIALS } from "../data/players";
import { isReserveOrBTeam, getReserveParentClubName } from "./clubUtils";
import type { PeakCurvePreset, PlayerPeakConfig } from "../types";

export interface PeakCurvePresetMeta {
  id: Exclude<PeakCurvePreset, "custom">;
  label: string;
  shortLabel: string;
  peakStartAge: number;
  peakEndAge: number;
  defaultPeakOvr: number;
  growthSpeed: number;
  declineSpeed: number;
  description: string;
}

export const PEAK_CURVE_PRESETS: Record<Exclude<PeakCurvePreset, "custom">, PeakCurvePresetMeta> = {
  early_peak: {
    id: "early_peak",
    label: "Early Wonderkid",
    shortLabel: "Wonderkid",
    peakStartAge: 21,
    peakEndAge: 27,
    defaultPeakOvr: 92,
    growthSpeed: 1.32,
    declineSpeed: 1.22,
    description: "Breaks out in teens, reaches prime early, tapers after 27.",
  },
  standard: {
    id: "standard",
    label: "Standard Prime",
    shortLabel: "Standard",
    peakStartAge: 24,
    peakEndAge: 30,
    defaultPeakOvr: 90,
    growthSpeed: 1.0,
    declineSpeed: 1.0,
    description: "Classic progression curve peaking from 24 to 30.",
  },
  late_bloomer: {
    id: "late_bloomer",
    label: "Late Bloomer",
    shortLabel: "Late Bloomer",
    peakStartAge: 26,
    peakEndAge: 33,
    defaultPeakOvr: 89,
    growthSpeed: 0.78,
    declineSpeed: 0.85,
    description: "Patient early growth before a surging mid-20s to early-30s prime.",
  },
  longevity_goat: {
    id: "longevity_goat",
    label: "Longevity Icon",
    shortLabel: "Longevity",
    peakStartAge: 23,
    peakEndAge: 34,
    defaultPeakOvr: 95,
    growthSpeed: 1.15,
    declineSpeed: 0.62,
    description: "Sustained decade-long elite peak with minimal decline in mid-30s.",
  },
};

export function getPeakCurvePresetMeta(preset?: PeakCurvePreset): PeakCurvePresetMeta {
  if (!preset || preset === "custom") return PEAK_CURVE_PRESETS.standard;
  return PEAK_CURVE_PRESETS[preset] || PEAK_CURVE_PRESETS.standard;
}

export function normalizePeakConfig(config: Partial<PlayerPeakConfig> | undefined): PlayerPeakConfig {
  const preset = config?.curvePreset || "standard";
  const meta = getPeakCurvePresetMeta(preset);
  const peakOvr = Math.max(75, Math.min(99, Math.round(config?.peakOvr ?? meta.defaultPeakOvr)));
  const peakStartAge = Math.max(19, Math.min(31, Math.round(config?.peakStartAge ?? meta.peakStartAge)));
  const peakEndAge = Math.max(
    peakStartAge + 2,
    Math.min(37, Math.round(config?.peakEndAge ?? meta.peakEndAge))
  );
  return {
    peakOvr,
    peakStartAge,
    peakEndAge,
    curvePreset: preset,
  };
}

/**
 * Computes a realistic starting OVR for a Sandbox player given their start age and peak profile.
 */
export function computeStartOvrForPeakConfig(
  startAge: number,
  rawConfig: Partial<PlayerPeakConfig>
): number {
  const cfg = normalizePeakConfig(rawConfig);
  const meta = getPeakCurvePresetMeta(cfg.curvePreset);
  const age = Math.max(16, Math.min(39, Math.round(startAge)));

  if (age >= cfg.peakStartAge && age <= cfg.peakEndAge) {
    // At start of peak window, give 1 point runway if at exact start age; otherwise full peak
    return age === cfg.peakStartAge ? Math.max(70, cfg.peakOvr - 1) : cfg.peakOvr;
  }

  if (age < cfg.peakStartAge) {
    const yearsToPeak = cfg.peakStartAge - age;
    // Per-year gap depends on curve preset (early wonderkids start closer to peak; late bloomers start further back)
    const stepPerYear =
      cfg.curvePreset === "early_peak"
        ? 2.3
        : cfg.curvePreset === "late_bloomer"
          ? 2.75
          : cfg.curvePreset === "longevity_goat"
            ? 2.35
            : 2.55;
    const maxGap = cfg.curvePreset === "late_bloomer" ? 23 : cfg.curvePreset === "early_peak" ? 16 : 20;
    const gap = Math.min(maxGap, Math.round(yearsToPeak * stepPerYear));
    return Math.max(60, Math.min(cfg.peakOvr - 1, cfg.peakOvr - gap));
  }

  // Starting after peak window ends
  const yearsPastPeak = age - cfg.peakEndAge;
  const declinePerYear = 1.85 * meta.declineSpeed;
  const drop = Math.round(yearsPastPeak * declinePerYear + Math.max(0, yearsPastPeak - 3) * 0.45);
  return Math.max(62, Math.min(cfg.peakOvr - 1, cfg.peakOvr - drop));
}

/**
 * Deterministic trajectory points for Sandbox SVG preview and progression reference.
 */
export function projectPeakTrajectoryPoints(
  startAge: number,
  rawConfig: Partial<PlayerPeakConfig>,
  endAge: number = 38
): Array<{ age: number; ovr: number; phase: "rise" | "peak" | "decline" }> {
  const cfg = normalizePeakConfig(rawConfig);
  const meta = getPeakCurvePresetMeta(cfg.curvePreset);
  const safeStart = Math.max(16, Math.min(35, Math.round(startAge)));
  const safeEnd = Math.max(safeStart + 5, Math.min(41, Math.round(endAge)));
  const startOvr = computeStartOvrForPeakConfig(safeStart, cfg);
  const points: Array<{ age: number; ovr: number; phase: "rise" | "peak" | "decline" }> = [];

  for (let age = safeStart; age <= safeEnd; age++) {
    if (age < cfg.peakStartAge) {
      const span = Math.max(1, cfg.peakStartAge - safeStart);
      const t = (age - safeStart) / span;
      // Curve shaping: early_peak rises fast early (concave), late_bloomer surges later (convex)
      const exponent =
        cfg.curvePreset === "early_peak"
          ? 0.72
          : cfg.curvePreset === "late_bloomer"
            ? 1.38
            : cfg.curvePreset === "longevity_goat"
              ? 0.85
              : 0.96;
      const shaped = Math.pow(t, exponent);
      const ovr = Math.round(startOvr + (cfg.peakOvr - startOvr) * shaped);
      points.push({ age, ovr: Math.max(58, Math.min(cfg.peakOvr, ovr)), phase: "rise" });
    } else if (age <= cfg.peakEndAge) {
      // Gentle 0 to -1 realism inside plateau edges while hitting exact peakOvr through prime
      const ovr = age === cfg.peakStartAge && safeStart < cfg.peakStartAge ? cfg.peakOvr : cfg.peakOvr;
      points.push({ age, ovr, phase: "peak" });
    } else {
      const yearsPast = age - cfg.peakEndAge;
      const baseDrop = yearsPast * (1.55 * meta.declineSpeed) + Math.pow(Math.max(0, yearsPast - 2), 1.25) * 0.42 * meta.declineSpeed;
      const ovr = Math.max(58, Math.round(cfg.peakOvr - baseDrop));
      points.push({ age, ovr, phase: "decline" });
    }
  }

  return points;
}

export function calculateOvr(attributes: any, position: string): number {
  if (!attributes) return 70;
  const posRatings = getPositionalRatings(attributes);
  const pos = (position || "ST").toUpperCase();
  if (["ST", "CF"].includes(pos)) return posRatings.ST;
  if (["LW", "RW", "LM", "RM", "WING"].includes(pos)) return posRatings.WING;
  if (["CAM", "AM"].includes(pos)) return posRatings.CAM;
  if (["CM"].includes(pos)) return posRatings.CM;
  if (["CDM", "DM"].includes(pos)) return posRatings.CDM;
  if (["LB", "RB", "LWB", "RWB", "FB"].includes(pos)) return posRatings.FB;
  if (["CB"].includes(pos)) return posRatings.CB;
  if (["GK"].includes(pos)) return posRatings.GK;
  return posRatings.ST; // Fallback
}

function getDeterministicTalentHash(player: any): number {
  const seedStr = `${player?.name || "Player"}|${player?.nation || "World"}|${player?.position || "ST"}|${player?.archetype || "Balanced"}|${player?.backstory || "Academy"}`;
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function getPotentialValue(player: any): number {
  if (!player) return 82;

  const ovr = player.ovr || (player.attributes ? calculateOvr(player.attributes, player.position || "ST") : 68);
  const age = player.age ?? player.startAge ?? 18;
  const cleanName = String(player.name || "").trim().toLowerCase();

  // Explicit Sandbox Peak Configuration takes highest precedence
  if (player.peakConfig && typeof player.peakConfig.peakOvr === "number") {
    const customPeak = Math.min(99, Math.max(70, Math.round(player.peakConfig.peakOvr)));
    if (player.hiddenAttributes) {
      player.hiddenAttributes.dynamicPotential = customPeak;
      player.hiddenAttributes.basePotential = customPeak;
    }
    return customPeak;
  }

  // Check calibrated real-player potential ceiling first (when not a custom drafted character)
  if (!Array.isArray(player.draftHistory) && CALIBRATED_PLAYER_POTENTIALS[cleanName] !== undefined) {
    const calibratedPot = Math.min(99, Math.max(ovr, CALIBRATED_PLAYER_POTENTIALS[cleanName]));
    if (player.hiddenAttributes && typeof player.hiddenAttributes.dynamicPotential !== "number") {
      player.hiddenAttributes.dynamicPotential = calibratedPot;
    }
    return player.hiddenAttributes?.dynamicPotential
      ? Math.min(99, Math.max(ovr, Math.round(player.hiddenAttributes.dynamicPotential)))
      : calibratedPot;
  }

  // Use existing dynamic potential if present on hiddenAttributes, unless it was a legacy bugged low value on a young prospect
  if (typeof player.hiddenAttributes?.dynamicPotential === "number" && player.hiddenAttributes.dynamicPotential > 0) {
    const savedPot = Math.round(player.hiddenAttributes.dynamicPotential);
    // Repair legacy bugged youth saves where a <=21yo prospect had POT capped at currentOvr + 7..9 (< 78) despite not being a flop
    const isLegacyCappedYouth =
      age <= 21 &&
      savedPot < 79 &&
      ovr <= 71 &&
      player.secretCareerType !== "flop";
    if (!isLegacyCappedYouth) {
      const minPot = age >= 29 ? Math.max(55, ovr - 1) : ovr;
      return Math.min(99, Math.max(minPot, savedPot));
    }
  }

  const currentOvr = ovr;
  const consistency = player.hiddenAttributes?.consistency ?? 64;
  const injuryRisk = player.hiddenAttributes?.injuryRisk ?? 45;
  const vision = player.attributes?.vision ?? 65;
  const composure = player.attributes?.composure ?? 65;
  const chemBonus = player.chemistryScore ? Math.min(3, player.chemistryScore / 65) : 1.5;
  const hash = getDeterministicTalentHash(player);
  const talentRoll = (hash % 1000) / 1000; // 0.000 to 0.999

  let potValue = currentOvr;

  if (age <= 22) {
    // Decouple youth starting potential ceiling (78-96) from low starting OVR (60-72)
    let youthBaseCeiling = 81 + Math.round(talentRoll * 7); // 81-88 baseline for young career prospects

    const back = String(player.backstory || "").toLowerCase();
    const secret = String(player.secretCareerType || "").toLowerCase();

    if (secret === "genius" || back.includes("wonderkid") || back.includes("prodigy") || back.includes("generational")) {
      youthBaseCeiling = 89 + Math.round(talentRoll * 6); // 89-95
    } else if (secret === "bloomer" || back.includes("late bloomer") || back.includes("street")) {
      youthBaseCeiling = 85 + Math.round(talentRoll * 6); // 85-91
    } else if (secret === "consistent" || back.includes("academy") || back.includes("hard worker") || back.includes("dynasty")) {
      youthBaseCeiling = 83 + Math.round(talentRoll * 6); // 83-89
    } else if (secret === "flop") {
      youthBaseCeiling = 75 + Math.round(talentRoll * 5); // 75-80
    } else if (secret === "injury_prone") {
      youthBaseCeiling = 81 + Math.round(talentRoll * 6); // 81-87
    }

    // Factor in drafted DNA / rarity picks if present
    const draftPicks = Array.isArray(player.draftHistory) ? player.draftHistory : [];
    const elitePickBonus = draftPicks.reduce((acc: number, p: any) => {
      const r = String(p?.rarity || "").toLowerCase();
      if (r === "goat" || r === "mythic" || r === "icon") return acc + 1.5;
      if (r === "legendary") return acc + 1.0;
      if (r === "epic") return acc + 0.5;
      return acc;
    }, 0);

    const mentalBonus = Math.max(-2, Math.min(3.5, ((consistency - 60) / 12) + ((Math.max(vision, composure) - 65) / 16) - ((injuryRisk - 50) / 25)));
    // If a teenager already has 75+ OVR, ensure their ceiling scales above their current OVR + runway
    const ovrRunwayFloor = currentOvr + (age <= 18 ? 11 : age <= 20 ? 8 : 6);

    potValue = Math.max(youthBaseCeiling + elitePickBonus + mentalBonus + (chemBonus * 0.5), ovrRunwayFloor);
  } else {
    // Players aged 23+ scale from their established OVR + remaining age headroom
    let ageHeadroom = 0;
    if (age <= 24) ageHeadroom = 4.5;
    else if (age <= 26) ageHeadroom = 2.0;
    else ageHeadroom = 0;

    const mentalStabilityBonus = ((consistency - 55) / 14) + ((60 - injuryRisk) / 20);
    potValue = currentOvr + ageHeadroom + mentalStabilityBonus + chemBonus;

    if (player.secretCareerType === "genius" || player.backstory === "Wonderkid") potValue += 3;
    if (player.secretCareerType === "bloomer" || player.backstory === "Late Bloomer") potValue += 3.5;
    if (player.secretCareerType === "flop") potValue -= 5;
  }

  // Soft diminishing returns above 91 so 95+ GOAT potential is special
  if (potValue > 91) {
    potValue = 91 + (potValue - 91) * 0.55;
  }

  const minFloor = age >= 28 ? currentOvr : Math.min(99, currentOvr + (age <= 21 ? 6 : 2));
  const finalVal = Math.min(97, Math.max(minFloor, Math.round(potValue)));
  if (player.hiddenAttributes) {
    player.hiddenAttributes.dynamicPotential = finalVal;
  }
  return finalVal;
}

export interface LeagueAndClubStandard {
  leagueName: string;
  divisionLevel: 1 | 2 | 3 | 4;
  leagueStrength: number; // 58-84 average starter OVR in this league
  leagueTierLabel: string;
  clubExpectedOvr: number; // 58-86 expected starting XI OVR at this specific club
  clubTierLabel: string;
  boardObjective: string;
  shortObjective: string;
}

export interface HistoricalClubEraProfile {
  tier: number;
  reputation: number;
  clubPower: number; // 65-99 historical competitive strength in that exact year
  eraLabel: string;
  isDynastyPeak: boolean;
  isPreTakeoverOrRebuild: boolean;
  uclDynastyBonus: number; // Additive probability bonus for UCL / European Cup in dynasty eras
  leagueDynastyBonus: number; // Additive probability bonus for Domestic League in dynasty eras
}

export function getHistoricalClubEraProfile(
  clubName: string,
  year: number = 2026,
  defaultTier: number = 2,
  defaultRep: number = 78,
): HistoricalClubEraProfile {
  const cLower = String(clubName || "").trim().toLowerCase();
  let tier = defaultTier;
  let reputation = defaultRep;
  let clubPower = Math.max(66, Math.min(96, Math.round(defaultRep * 0.96 + (4 - Math.min(4, defaultTier)) * 2)));
  let eraLabel = `${year} Standard Era`;
  let isDynastyPeak = false;
  let isPreTakeoverOrRebuild = false;
  let uclDynastyBonus = 0;
  let leagueDynastyBonus = 0;

  // --- SPAIN ---
  if (cLower.includes("real madrid") && !cLower.includes("castilla")) {
    if (year >= 1955 && year <= 1966) {
      tier = 1; reputation = 98; clubPower = 98; isDynastyPeak = true;
      uclDynastyBonus = 0.22; leagueDynastyBonus = 0.16;
      eraLabel = "Di Stéfano & Puskás 6x European Cup Dynasty";
    } else if (year >= 1985 && year <= 1990) {
      tier = 1; reputation = 94; clubPower = 93; isDynastyPeak = true;
      uclDynastyBonus = 0.06; leagueDynastyBonus = 0.18;
      eraLabel = "La Quinta del Buitre 5-Peat La Liga Era";
    } else if (year >= 1998 && year <= 2003) {
      tier = 1; reputation = 97; clubPower = 96; isDynastyPeak = true;
      uclDynastyBonus = 0.18; leagueDynastyBonus = 0.10;
      eraLabel = "Galácticos & 3x Champions League Era";
    } else if (year >= 2005 && year <= 2010) {
      tier = 1; reputation = 92; clubPower = 89;
      uclDynastyBonus = -0.06; leagueDynastyBonus = 0.05;
      eraLabel = "UCL Round of 16 Curse & Transition Era";
    } else if (year >= 2014 && year <= 2018) {
      tier = 1; reputation = 99; clubPower = 98; isDynastyPeak = true;
      uclDynastyBonus = 0.25; leagueDynastyBonus = 0.08;
      eraLabel = "Three-Peat UCL Dynasty (4 UCLs in 5 Years)";
    } else if (year >= 2022) {
      tier = 1; reputation = 98; clubPower = 97; isDynastyPeak = true;
      uclDynastyBonus = 0.18; leagueDynastyBonus = 0.14;
      eraLabel = "Modern Bernabéu Kings of Europe Era";
    } else {
      tier = 1; reputation = 94; clubPower = 93;
      uclDynastyBonus = 0.08; leagueDynastyBonus = 0.10;
      eraLabel = "Spanish & European Powerhouse";
    }
  } else if (cLower.includes("barcelona") && !cLower.includes("atletic") && !cLower.includes("b")) {
    if (year >= 1991 && year <= 1994) {
      tier = 1; reputation = 96; clubPower = 95; isDynastyPeak = true;
      uclDynastyBonus = 0.14; leagueDynastyBonus = 0.18;
      eraLabel = "Cruyff's Dream Team 4-Peat La Liga Era";
    } else if (year >= 2000 && year <= 2004) {
      tier = 1; reputation = 88; clubPower = 85; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.08; leagueDynastyBonus = -0.08;
      eraLabel = "Post-Figo Trophy Drought & Rebuild (2000–2004)";
    } else if (year >= 2005 && year <= 2007) {
      tier = 1; reputation = 95; clubPower = 95; isDynastyPeak = true;
      uclDynastyBonus = 0.14; leagueDynastyBonus = 0.14;
      eraLabel = "Ronaldinho & Rijkaard 2006 UCL Champions";
    } else if (year >= 2009 && year <= 2015) {
      tier = 1; reputation = 99; clubPower = 99; isDynastyPeak = true;
      uclDynastyBonus = 0.22; leagueDynastyBonus = 0.22;
      eraLabel = "Guardiola Tiki-Taka & MSN Sextuple/Treble Apex";
    } else if (year >= 2020 && year <= 2022) {
      tier = 1; reputation = 89; clubPower = 86; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.10; leagueDynastyBonus = -0.05;
      eraLabel = "Financial Crisis & Post-Messi Rebuild";
    } else {
      tier = 1; reputation = 93; clubPower = 92;
      uclDynastyBonus = 0.06; leagueDynastyBonus = 0.10;
      eraLabel = "Camp Nou Spanish Giant";
    }
  } else if (cLower.includes("atlético madrid") || cLower.includes("atletico madrid")) {
    if (year >= 2012 && year <= 2021) {
      tier = 1; reputation = 91; clubPower = 91; isDynastyPeak = true;
      uclDynastyBonus = 0.08; leagueDynastyBonus = 0.08;
      eraLabel = "Simeone Cholismo La Liga Champions & 2x UCL Finalists";
    } else if (year >= 1970 && year <= 1977) {
      tier = 1; reputation = 88; clubPower = 88;
      eraLabel = "1970s La Liga Champions & European Cup Finalists";
    } else if (year >= 2000 && year <= 2002) {
      tier = 3; reputation = 74; clubPower = 73; isPreTakeoverOrRebuild = true;
      eraLabel = "Segunda División Relegation Era (2000–2002)";
    } else {
      tier = 2; reputation = 85; clubPower = 84;
      eraLabel = "Spanish Top-Flight Contender";
    }
  } else if (cLower.includes("valencia")) {
    if (year >= 1999 && year <= 2004) {
      tier = 1; reputation = 93; clubPower = 93; isDynastyPeak = true;
      uclDynastyBonus = 0.12; leagueDynastyBonus = 0.14;
      eraLabel = "Benítez & Cúper 2x La Liga Champions & Back-to-Back UCL Finalists";
    } else {
      tier = 2; reputation = 82; clubPower = 81;
      eraLabel = "Mestalla Traditional Contender";
    }
  } else if (cLower.includes("deportivo")) {
    if (year >= 1993 && year <= 2004) {
      tier = 1; reputation = 90; clubPower = 90; isDynastyPeak = true;
      uclDynastyBonus = 0.08; leagueDynastyBonus = 0.10;
      eraLabel = "Super Depor 2000 La Liga Champions & UCL Semifinalists";
    } else {
      tier = 3; reputation = 74; clubPower = 73; isPreTakeoverOrRebuild = true;
      eraLabel = "Lower-Table / Relegation Struggles";
    }
  }

  // --- ENGLAND ---
  else if (cLower.includes("manchester city") || cLower === "man city") {
    if (year < 2008) {
      tier = 3; reputation = 73; clubPower = 73; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.25; leagueDynastyBonus = -0.20;
      eraLabel = "Pre-Takeover Mid-Table / Yo-Yo Club (Pre-2008)";
    } else if (year >= 2008 && year <= 2010) {
      tier = 2; reputation = 83; clubPower = 83;
      eraLabel = "Early Abu Dhabi Takeover Building Phase (2008–2010)";
    } else if (year >= 2011 && year <= 2017) {
      tier = 1; reputation = 92; clubPower = 92; isDynastyPeak = true;
      uclDynastyBonus = 0.05; leagueDynastyBonus = 0.14;
      eraLabel = "Agüerooooo & Yaya Touré Premier League Champions Era";
    } else {
      tier = 1; reputation = 98; clubPower = 98; isDynastyPeak = true;
      uclDynastyBonus = 0.18; leagueDynastyBonus = 0.24;
      eraLabel = "Guardiola Centurions, 4-Peat PL & 2023 Treble Dynasty";
    }
  } else if (cLower.includes("manchester united") || cLower === "man utd") {
    if (year >= 1956 && year <= 1958) {
      tier = 1; reputation = 92; clubPower = 91; isDynastyPeak = true;
      leagueDynastyBonus = 0.14; uclDynastyBonus = 0.08;
      eraLabel = "Busby Babes Back-to-Back Champions";
    } else if (year >= 1965 && year <= 1969) {
      tier = 1; reputation = 95; clubPower = 95; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.14;
      eraLabel = "Holy Trinity (Best, Law, Charlton) 1968 European Champions";
    } else if (year >= 1974 && year <= 1989) {
      tier = 2; reputation = 83; clubPower = 82; isPreTakeoverOrRebuild = true;
      leagueDynastyBonus = -0.10;
      eraLabel = "Pre-Ferguson Title Drought Era (1968–1992)";
    } else if (year >= 1992 && year <= 2013) {
      tier = 1; reputation = 97; clubPower = 97; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.24;
      eraLabel = "Sir Alex Ferguson 13x Premier League & 1999/2008 UCL Dynasty";
    } else {
      tier = 2; reputation = 86; clubPower = 84; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.12; leagueDynastyBonus = -0.12;
      eraLabel = "Post-Ferguson Old Trafford Rebuild Era (2014–Present)";
    }
  } else if (cLower.includes("liverpool")) {
    if (year >= 1973 && year <= 1990) {
      tier = 1; reputation = 98; clubPower = 97; isDynastyPeak = true;
      uclDynastyBonus = 0.22; leagueDynastyBonus = 0.24;
      eraLabel = "Paisley, Fagan & Dalglish Boot Room 4x European Cup Dynasty";
    } else if (year >= 1991 && year <= 2003) {
      tier = 2; reputation = 85; clubPower = 84;
      leagueDynastyBonus = -0.08;
      eraLabel = "1990s Spice Boys & 2001 Cup Treble Era";
    } else if (year >= 2004 && year <= 2009) {
      tier = 1; reputation = 92; clubPower = 91; isDynastyPeak = true;
      uclDynastyBonus = 0.14; leagueDynastyBonus = 0.04;
      eraLabel = "Benítez & Gerrard 2005 Miracle of Istanbul Era";
    } else if (year >= 2010 && year <= 2016) {
      tier = 2; reputation = 84; clubPower = 83; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.10; leagueDynastyBonus = -0.08;
      eraLabel = "early-2010s Anfield Rebuild Era";
    } else {
      tier = 1; reputation = 96; clubPower = 96; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.14;
      eraLabel = "Klopp & Slot Heavy-Metal Football UCL & PL Champions";
    }
  } else if (cLower.includes("arsenal")) {
    if (year >= 1998 && year <= 2006) {
      tier = 1; reputation = 95; clubPower = 95; isDynastyPeak = true;
      uclDynastyBonus = 0.10; leagueDynastyBonus = 0.18;
      eraLabel = "Wenger & Henry 'The Invincibles' Highbury Peak";
    } else if (year >= 2007 && year <= 2021) {
      tier = 2; reputation = 85; clubPower = 84;
      uclDynastyBonus = -0.06; leagueDynastyBonus = -0.08;
      eraLabel = "Emirates Stadium Transition & Top-4 Era";
    } else if (year >= 2022) {
      tier = 1; reputation = 93; clubPower = 93; isDynastyPeak = true;
      uclDynastyBonus = 0.08; leagueDynastyBonus = 0.12;
      eraLabel = "Arteta Premier League Title Contenders";
    } else {
      tier = 1; reputation = 89; clubPower = 88;
      eraLabel = "Highbury Traditional English Giant";
    }
  } else if (cLower.includes("chelsea")) {
    if (year < 1997) {
      tier = 3; reputation = 74; clubPower = 74; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.20; leagueDynastyBonus = -0.18;
      eraLabel = "Pre-Abramovich Mid-Table Stamford Bridge Era";
    } else if (year >= 1997 && year <= 2003) {
      tier = 2; reputation = 83; clubPower = 82;
      eraLabel = "Vialli, Gullit & Zola Cup Winners Era (1997–2003)";
    } else if (year >= 2004 && year <= 2021) {
      tier = 1; reputation = 95; clubPower = 94; isDynastyPeak = true;
      uclDynastyBonus = 0.14; leagueDynastyBonus = 0.16;
      eraLabel = "Abramovich Era 5x Premier League & 2x UCL Champions";
    } else {
      tier = 2; reputation = 85; clubPower = 83; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.10; leagueDynastyBonus = -0.10;
      eraLabel = "Post-2022 Multi-Billion Youth Rebuild";
    }
  } else if (cLower.includes("tottenham")) {
    if (year >= 1960 && year <= 1964) {
      tier = 1; reputation = 91; clubPower = 90; isDynastyPeak = true;
      leagueDynastyBonus = 0.12;
      eraLabel = "Bill Nicholson 1961 Double Winners";
    } else if (year >= 2015 && year <= 2019) {
      tier = 1; reputation = 89; clubPower = 89;
      uclDynastyBonus = 0.06;
      eraLabel = "Pochettino, Kane & Son 2019 UCL Finalists";
    } else {
      tier = 2; reputation = 84; clubPower = 82;
      leagueDynastyBonus = -0.10;
      eraLabel = "North London Cup & Top-4 Contender";
    }
  } else if (cLower.includes("nottingham forest")) {
    if (year >= 1977 && year <= 1981) {
      tier = 1; reputation = 95; clubPower = 95; isDynastyPeak = true;
      uclDynastyBonus = 0.22; leagueDynastyBonus = 0.14;
      eraLabel = "Brian Clough Back-to-Back European Cup Miracle (1979–80)";
    } else {
      tier = 3; reputation = 75; clubPower = 74;
      eraLabel = "City Ground Traditional Club";
    }
  } else if (cLower.includes("aston villa")) {
    if (year >= 1980 && year <= 1983) {
      tier = 1; reputation = 92; clubPower = 92; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.12;
      eraLabel = "1981 English Champions & 1982 European Cup Winners";
    } else if (year >= 2023) {
      tier = 2; reputation = 84; clubPower = 84;
      eraLabel = "Unai Emery Champions League Return";
    } else {
      tier = 2; reputation = 78; clubPower = 78;
      eraLabel = "Villa Park Top-Flight Regular";
    }
  } else if (cLower.includes("leeds")) {
    if (year >= 1968 && year <= 1975) {
      tier = 1; reputation = 92; clubPower = 92; isDynastyPeak = true;
      uclDynastyBonus = 0.10; leagueDynastyBonus = 0.14;
      eraLabel = "Don Revie Super Leeds Era (1968–1975)";
    } else if (year >= 1991 && year <= 2002) {
      tier = 1; reputation = 88; clubPower = 88;
      uclDynastyBonus = 0.06; leagueDynastyBonus = 0.08;
      eraLabel = "1992 Champions & 2001 UCL Semifinalists";
    } else {
      tier = 3; reputation = 74; clubPower = 73; isPreTakeoverOrRebuild = true;
      eraLabel = "Elland Road Rebuild Era";
    }
  } else if (cLower.includes("newcastle")) {
    if (year >= 1995 && year <= 1998) {
      tier = 1; reputation = 88; clubPower = 88;
      leagueDynastyBonus = 0.08;
      eraLabel = "Keegan & Shearer 'Entertainers' Title Challengers";
    } else if (year >= 2022) {
      tier = 2; reputation = 84; clubPower = 84;
      eraLabel = "Modern St James' Park Contender";
    } else {
      tier = 2; reputation = 78; clubPower = 77;
      eraLabel = "Tyneside Traditional Club";
    }
  } else if (cLower.includes("blackburn")) {
    if (year >= 1993 && year <= 1996) {
      tier = 1; reputation = 89; clubPower = 89; isDynastyPeak = true;
      leagueDynastyBonus = 0.14;
      eraLabel = "Jack Walker & Alan Shearer 1995 Premier League Champions";
    } else {
      tier = 3; reputation = 72; clubPower = 71; isPreTakeoverOrRebuild = true;
      eraLabel = "Ewood Park Lower-Table / Championship Club";
    }
  }

  // --- ITALY ---
  else if (cLower.includes("ac milan") || cLower === "milan") {
    if (year >= 1961 && year <= 1969) {
      tier = 1; reputation = 95; clubPower = 94; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.12;
      eraLabel = "Rivera & Rocco 1963/1969 European Cup Champions";
    } else if (year >= 1988 && year <= 1996) {
      tier = 1; reputation = 99; clubPower = 99; isDynastyPeak = true;
      uclDynastyBonus = 0.24; leagueDynastyBonus = 0.22;
      eraLabel = "Sacchi & Capello Dutch Trio / Invincibles 3x UCL Dynasty";
    } else if (year >= 2002 && year <= 2007) {
      tier = 1; reputation = 97; clubPower = 96; isDynastyPeak = true;
      uclDynastyBonus = 0.20; leagueDynastyBonus = 0.10;
      eraLabel = "Ancelotti, Maldini, Kaká & Shevchenko 2003/2007 UCL Kings";
    } else if (year >= 2013 && year <= 2020) {
      tier = 2; reputation = 82; clubPower = 80; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.15; leagueDynastyBonus = -0.12;
      eraLabel = "Banter Era Trophy Drought & Ownership Turmoil (2013–2020)";
    } else {
      tier = 1; reputation = 90; clubPower = 89;
      uclDynastyBonus = 0.05; leagueDynastyBonus = 0.08;
      eraLabel = "Rossoneri Serie A Contender";
    }
  } else if (cLower.includes("inter milan") || cLower === "inter" || cLower === "internazionale") {
    if (year >= 1963 && year <= 1967) {
      tier = 1; reputation = 97; clubPower = 96; isDynastyPeak = true;
      uclDynastyBonus = 0.20; leagueDynastyBonus = 0.18;
      eraLabel = "Helenio Herrera 'La Grande Inter' Back-to-Back European Champions";
    } else if (year >= 1997 && year <= 2003) {
      tier = 1; reputation = 92; clubPower = 90;
      uclDynastyBonus = 0.04; leagueDynastyBonus = 0.04;
      eraLabel = "Ronaldo R9 & Vieri Serie A Seven Sisters Powerhouse";
    } else if (year >= 2006 && year <= 2010) {
      tier = 1; reputation = 97; clubPower = 97; isDynastyPeak = true;
      uclDynastyBonus = 0.18; leagueDynastyBonus = 0.24;
      eraLabel = "5-Peat Scudetto & Mourinho 2010 Treble Champions";
    } else if (year >= 2012 && year <= 2018) {
      tier = 2; reputation = 82; clubPower = 80; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.15; leagueDynastyBonus = -0.12;
      eraLabel = "Post-Treble Rebuild Era (2012–2018)";
    } else if (year >= 2020) {
      tier = 1; reputation = 94; clubPower = 94; isDynastyPeak = true;
      uclDynastyBonus = 0.12; leagueDynastyBonus = 0.16;
      eraLabel = "Modern Nerazzurri Scudetto Champions & UCL Finalists";
    } else {
      tier = 1; reputation = 90; clubPower = 89;
      eraLabel = "San Siro Italian Giant";
    }
  } else if (cLower.includes("juventus")) {
    if (year >= 1982 && year <= 1986) {
      tier = 1; reputation = 96; clubPower = 96; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.18;
      eraLabel = "Platini & Boniek 1985 European Champions";
    } else if (year >= 1994 && year <= 2005) {
      tier = 1; reputation = 97; clubPower = 96; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.18;
      eraLabel = "Lippi, Del Piero & Zidane 4x UCL Finalists & Serie A Kings";
    } else if (year >= 2006 && year <= 2011) {
      tier = 2; reputation = 82; clubPower = 81; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.15; leagueDynastyBonus = -0.12;
      eraLabel = "Post-Calciopoli Recovery Era (2006–2011)";
    } else if (year >= 2012 && year <= 2020) {
      tier = 1; reputation = 96; clubPower = 95; isDynastyPeak = true;
      uclDynastyBonus = 0.12; leagueDynastyBonus = 0.26;
      eraLabel = "9-Peat Scudetto & 2015/2017 UCL Finalists Dynasty";
    } else {
      tier = 1; reputation = 90; clubPower = 89;
      eraLabel = "La Vecchia Signora";
    }
  } else if (cLower.includes("napoli")) {
    if (year >= 1986 && year <= 1991) {
      tier = 1; reputation = 94; clubPower = 94; isDynastyPeak = true;
      uclDynastyBonus = 0.08; leagueDynastyBonus = 0.18;
      eraLabel = "Diego Maradona 1987/1990 Scudetto & UEFA Cup Dynasty";
    } else if (year >= 1998 && year <= 2007) {
      tier = 3; reputation = 73; clubPower = 72; isPreTakeoverOrRebuild = true;
      eraLabel = "Serie B / Bankruptcy Rebirth Era (1998–2007)";
    } else if (year >= 2022 && year <= 2026) {
      tier = 1; reputation = 91; clubPower = 91; isDynastyPeak = true;
      leagueDynastyBonus = 0.14;
      eraLabel = "2023 Scudetto Champions Era";
    } else if (year >= 2011 && year <= 2021) {
      tier = 1; reputation = 88; clubPower = 87;
      eraLabel = "Cavani, Higuaín & Mertens Serie A Challengers";
    } else {
      tier = 2; reputation = 82; clubPower = 81;
      eraLabel = "Stadio San Paolo / Maradona Contender";
    }
  } else if (cLower.includes("parma")) {
    if (year >= 1991 && year <= 2002) {
      tier = 1; reputation = 92; clubPower = 91; isDynastyPeak = true;
      uclDynastyBonus = 0.06; leagueDynastyBonus = 0.08;
      eraLabel = "1990s Seven Sisters Powerhouse (Buffon, Thuram, Cannavaro, Crespo)";
    } else {
      tier = 3; reputation = 74; clubPower = 73; isPreTakeoverOrRebuild = true;
      eraLabel = "Provincial Italian Side";
    }
  } else if (cLower.includes("sampdoria")) {
    if (year >= 1988 && year <= 1995) {
      tier = 1; reputation = 92; clubPower = 91; isDynastyPeak = true;
      uclDynastyBonus = 0.10; leagueDynastyBonus = 0.12;
      eraLabel = "Vialli & Mancini 1991 Scudetto & 1992 European Cup Finalists";
    } else {
      tier = 2; reputation = 76; clubPower = 75;
      eraLabel = "Marassi Serie A Regular";
    }
  } else if (cLower.includes("lazio")) {
    if (year >= 1997 && year <= 2002) {
      tier = 1; reputation = 93; clubPower = 92; isDynastyPeak = true;
      uclDynastyBonus = 0.08; leagueDynastyBonus = 0.14;
      eraLabel = "Cragnotti Super-Squad & 2000 Scudetto Champions (Nesta, Nedvěd, Verón)";
    } else {
      tier = 2; reputation = 83; clubPower = 82;
      eraLabel = "Biancocelesti Roman Contender";
    }
  } else if (cLower.includes("as roma") || cLower === "roma") {
    if (year >= 1982 && year <= 1985) {
      tier = 1; reputation = 91; clubPower = 91; isDynastyPeak = true;
      uclDynastyBonus = 0.10; leagueDynastyBonus = 0.14;
      eraLabel = "Falcão & Bruno Conti 1983 Scudetto & 1984 European Cup Finalists";
    } else if (year >= 1999 && year <= 2008) {
      tier = 1; reputation = 91; clubPower = 90; isDynastyPeak = true;
      leagueDynastyBonus = 0.10;
      eraLabel = "Totti & Batistuta 2001 Scudetto & Perennial Runners-Up";
    } else {
      tier = 2; reputation = 85; clubPower = 84;
      eraLabel = "Giallorossi Eternal City Contender";
    }
  } else if (cLower.includes("fiorentina")) {
    if (year >= 1993 && year <= 2001) {
      tier = 1; reputation = 89; clubPower = 89;
      eraLabel = "Batistuta & Rui Costa Seven Sisters Era";
    } else {
      tier = 2; reputation = 81; clubPower = 80;
      eraLabel = "La Viola Serie A Contender";
    }
  }

  // --- GERMANY ---
  else if (cLower.includes("bayern")) {
    if (year >= 1972 && year <= 1976) {
      tier = 1; reputation = 98; clubPower = 98; isDynastyPeak = true;
      uclDynastyBonus = 0.24; leagueDynastyBonus = 0.20;
      eraLabel = "Beckenbauer & Gerd Müller 3-Peat European Cup Dynasty";
    } else if (year >= 1999 && year <= 2002) {
      tier = 1; reputation = 95; clubPower = 95; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.20;
      eraLabel = "Hitzfeld, Kahn & Effenberg 2001 UCL Champions";
    } else if (year >= 2012 && year <= 2024) {
      tier = 1; reputation = 98; clubPower = 97; isDynastyPeak = true;
      uclDynastyBonus = 0.18; leagueDynastyBonus = 0.28;
      eraLabel = "11-Peat Bundesliga & 2013/2020 Treble Juggernaut";
    } else {
      tier = 1; reputation = 94; clubPower = 93;
      uclDynastyBonus = 0.10; leagueDynastyBonus = 0.18;
      eraLabel = "Der Rekordmeister";
    }
  } else if (cLower.includes("dortmund")) {
    if (year >= 1995 && year <= 1998) {
      tier = 1; reputation = 94; clubPower = 94; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.16;
      eraLabel = "Sammer & Hitzfeld 1997 Champions League Winners";
    } else if (year >= 2011 && year <= 2014) {
      tier = 1; reputation = 93; clubPower = 93; isDynastyPeak = true;
      uclDynastyBonus = 0.12; leagueDynastyBonus = 0.16;
      eraLabel = "Jürgen Klopp Back-to-Back Bundesliga & 2013 UCL Finalists";
    } else {
      tier = 1; reputation = 88; clubPower = 87;
      uclDynastyBonus = 0.05; leagueDynastyBonus = 0.05;
      eraLabel = "Yellow Wall Bundesliga Challenger";
    }
  } else if (cLower.includes("mönchengladbach") || cLower.includes("monchengladbach")) {
    if (year >= 1970 && year <= 1979) {
      tier = 1; reputation = 94; clubPower = 94; isDynastyPeak = true;
      uclDynastyBonus = 0.12; leagueDynastyBonus = 0.20;
      eraLabel = "Die Fohlen 5x 1970s Bundesliga Champions";
    } else {
      tier = 2; reputation = 79; clubPower = 78;
      eraLabel = "Traditional Bundesliga Club";
    }
  } else if (cLower.includes("hamburger sv") || cLower === "hamburg") {
    if (year >= 1977 && year <= 1984) {
      tier = 1; reputation = 93; clubPower = 93; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.16;
      eraLabel = "Keegan, Magath & Happel 1983 European Cup Winners";
    } else {
      tier = 3; reputation = 75; clubPower = 74;
      eraLabel = "Volksparkstadion Club";
    }
  } else if (cLower.includes("leverkusen")) {
    if (year >= 2000 && year <= 2002) {
      tier = 1; reputation = 90; clubPower = 90;
      uclDynastyBonus = 0.10;
      eraLabel = "Ballack & Zé Roberto 2002 UCL Finalists";
    } else if (year >= 2023 && year <= 2025) {
      tier = 1; reputation = 93; clubPower = 93; isDynastyPeak = true;
      leagueDynastyBonus = 0.18;
      eraLabel = "Xabi Alonso Invincible Bundesliga Double Champions";
    } else {
      tier = 2; reputation = 84; clubPower = 83;
      eraLabel = "Werkself Top-4 Contender";
    }
  } else if (cLower.includes("leipzig")) {
    if (year < 2016) {
      tier = 4; reputation = 65; clubPower = 65; isPreTakeoverOrRebuild = true;
      eraLabel = "Lower-Division Pre-Bundesliga Promotion";
    } else {
      tier = 2; reputation = 84; clubPower = 84;
      eraLabel = "Modern Bundesliga UCL Regular";
    }
  }

  // --- FRANCE ---
  else if (cLower.includes("paris saint-germain") || cLower === "psg") {
    if (year < 1992) {
      tier = 2; reputation = 78; clubPower = 77; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.20; leagueDynastyBonus = -0.10;
      eraLabel = "Early Parc des Princes Era (Pre-1992)";
    } else if (year >= 1993 && year <= 1997) {
      tier = 1; reputation = 89; clubPower = 89; isDynastyPeak = true;
      uclDynastyBonus = 0.08; leagueDynastyBonus = 0.12;
      eraLabel = "Weah, Ginola & Raí 1994 Ligue 1 & 1996 Cup Winners' Cup Era";
    } else if (year >= 1998 && year <= 2011) {
      tier = 2; reputation = 80; clubPower = 79; isPreTakeoverOrRebuild = true;
      uclDynastyBonus = -0.18; leagueDynastyBonus = -0.10;
      eraLabel = "Pre-QSI Mid-Table & Cup Era (1998–2011)";
    } else {
      tier = 1; reputation = 95; clubPower = 94; isDynastyPeak = true;
      uclDynastyBonus = 0.10; leagueDynastyBonus = 0.28;
      eraLabel = "QSI Super-Club Ligue 1 Dynasty (2012–Present)";
    }
  } else if (cLower.includes("lyon")) {
    if (year >= 2001 && year <= 2008) {
      tier = 1; reputation = 92; clubPower = 92; isDynastyPeak = true;
      uclDynastyBonus = 0.08; leagueDynastyBonus = 0.28;
      eraLabel = "Juninho & Benzema 7-Peat Ligue 1 Dynasty (2002–2008)";
    } else {
      tier = 2; reputation = 82; clubPower = 81;
      eraLabel = "Les Gones Ligue 1 Contender";
    }
  } else if (cLower.includes("marseille")) {
    if (year >= 1989 && year <= 1993) {
      tier = 1; reputation = 95; clubPower = 95; isDynastyPeak = true;
      uclDynastyBonus = 0.18; leagueDynastyBonus = 0.24;
      eraLabel = "Tapie, Papin & Desailly 1993 Champions League Winners";
    } else {
      tier = 2; reputation = 83; clubPower = 82;
      eraLabel = "Stade Vélodrome Contender";
    }
  } else if (cLower.includes("saint-étienne") || cLower.includes("saint-etienne")) {
    if (year >= 1967 && year <= 1981) {
      tier = 1; reputation = 91; clubPower = 91; isDynastyPeak = true;
      uclDynastyBonus = 0.10; leagueDynastyBonus = 0.22;
      eraLabel = "Les Verts & Platini 1970s French Dynasty";
    } else {
      tier = 3; reputation = 75; clubPower = 74;
      eraLabel = "Historic French Club";
    }
  }

  // --- NETHERLANDS, PORTUGAL & REST OF EUROPE ---
  else if (cLower.includes("ajax")) {
    if (year >= 1969 && year <= 1973) {
      tier = 1; reputation = 98; clubPower = 98; isDynastyPeak = true;
      uclDynastyBonus = 0.25; leagueDynastyBonus = 0.22;
      eraLabel = "Johan Cruyff Total Football 3-Peat European Cup Dynasty";
    } else if (year >= 1994 && year <= 1997) {
      tier = 1; reputation = 95; clubPower = 95; isDynastyPeak = true;
      uclDynastyBonus = 0.18; leagueDynastyBonus = 0.20;
      eraLabel = "Louis van Gaal 1995 Unbeaten Champions League Winners";
    } else if (year === 2019) {
      tier = 1; reputation = 90; clubPower = 90;
      uclDynastyBonus = 0.08; leagueDynastyBonus = 0.16;
      eraLabel = "2019 UCL Semifinalists Golden Generation";
    } else {
      tier = 2; reputation = 84; clubPower = 84;
      leagueDynastyBonus = 0.14;
      eraLabel = "Amsterdam Eredivisie Powerhouse";
    }
  } else if (cLower.includes("benfica")) {
    if (year >= 1960 && year <= 1968) {
      tier = 1; reputation = 97; clubPower = 96; isDynastyPeak = true;
      uclDynastyBonus = 0.22; leagueDynastyBonus = 0.22;
      eraLabel = "Eusébio & Béla Guttmann 2x European Cup & 5x Finalists";
    } else {
      tier = 2; reputation = 84; clubPower = 84;
      leagueDynastyBonus = 0.14;
      eraLabel = "Estádio da Luz Portuguese Giant";
    }
  } else if (cLower.includes("porto")) {
    if (year >= 1986 && year <= 1988) {
      tier = 1; reputation = 92; clubPower = 92; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.18;
      eraLabel = "Madjer & Futre 1987 European Cup Winners";
    } else if (year >= 2003 && year <= 2005) {
      tier = 1; reputation = 93; clubPower = 93; isDynastyPeak = true;
      uclDynastyBonus = 0.18; leagueDynastyBonus = 0.20;
      eraLabel = "José Mourinho 2003 UEFA Cup & 2004 Champions League Winners";
    } else {
      tier = 2; reputation = 84; clubPower = 84;
      leagueDynastyBonus = 0.14;
      eraLabel = "Dragão Portuguese Powerhouse";
    }
  } else if (cLower.includes("celtic")) {
    if (year >= 1965 && year <= 1974) {
      tier = 1; reputation = 94; clubPower = 94; isDynastyPeak = true;
      uclDynastyBonus = 0.18; leagueDynastyBonus = 0.24;
      eraLabel = "Jock Stein 'Lisbon Lions' 1967 European Champions & 9-in-a-Row";
    } else {
      tier = 2; reputation = 80; clubPower = 80;
      leagueDynastyBonus = 0.18;
      eraLabel = "Parkhead Scottish Giant";
    }
  }

  // --- SOUTH AMERICA ---
  else if (cLower.includes("santos")) {
    if (year >= 1958 && year <= 1973) {
      tier = 1; reputation = 97; clubPower = 97; isDynastyPeak = true;
      uclDynastyBonus = 0.22; leagueDynastyBonus = 0.22;
      eraLabel = "Pelé's 'Os Santásticos' World Club Champions Dynasty";
    } else if (year >= 2010 && year <= 2012) {
      tier = 1; reputation = 88; clubPower = 88; isDynastyPeak = true;
      uclDynastyBonus = 0.14; leagueDynastyBonus = 0.12;
      eraLabel = "Neymar & Ganso 2011 Copa Libertadores Winners";
    } else {
      tier = 2; reputation = 80; clubPower = 79;
      eraLabel = "Vila Belmiro Brazilian Giant";
    }
  } else if (cLower.includes("boca juniors")) {
    if (year >= 1998 && year <= 2007) {
      tier = 1; reputation = 93; clubPower = 92; isDynastyPeak = true;
      uclDynastyBonus = 0.20; leagueDynastyBonus = 0.18;
      eraLabel = "Bianchi & Riquelme 4x Copa Libertadores & World Champions";
    } else {
      tier = 1; reputation = 85; clubPower = 85;
      eraLabel = "La Bombonera Argentine Powerhouse";
    }
  } else if (cLower.includes("river plate")) {
    if ((year >= 1950 && year <= 1957) || (year >= 1985 && year <= 1997) || (year >= 2014 && year <= 2019)) {
      tier = 1; reputation = 92; clubPower = 91; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.18;
      eraLabel = "El Monumental Libertadores & Argentine Dynasty";
    } else {
      tier = 1; reputation = 85; clubPower = 85;
      eraLabel = "Los Millonarios Argentine Powerhouse";
    }
  } else if (cLower.includes("flamengo")) {
    if ((year >= 1980 && year <= 1983) || year >= 2019) {
      tier = 1; reputation = 92; clubPower = 91; isDynastyPeak = true;
      uclDynastyBonus = 0.16; leagueDynastyBonus = 0.16;
      eraLabel = year <= 1984 ? "Zico 1981 World & Libertadores Champions" : "Modern Maracanã Libertadores Powerhouse";
    } else {
      tier = 2; reputation = 83; clubPower = 82;
      eraLabel = "Mengão Brazilian Giant";
    }
  }

  return {
    tier,
    reputation,
    clubPower,
    eraLabel,
    isDynastyPeak,
    isPreTakeoverOrRebuild,
    uclDynastyBonus,
    leagueDynastyBonus,
  };
}

export function getLeagueAndClubStandard(club: any, year: number = 2026): LeagueAndClubStandard {
  const clubName = String(club?.name || "").trim();
  const cLower = clubName.toLowerCase();
  const leagueName = String(club?.league || "First Division").trim();
  const lLower = leagueName.toLowerCase();
  let clubRep = typeof club?.reputation === "number" ? club.reputation : 72;
  const rawTier = typeof club?.tier === "number" ? club.tier : 2;

  // Apply year-by-year historical club era profile (1950–2026)
  const eraProfile = getHistoricalClubEraProfile(clubName, year, rawTier, clubRep);
  clubRep = eraProfile.reputation;

  // 1. Determine Pyramid Division Level (1st Div vs 2nd/3rd/4th Div)
  let divisionLevel: 1 | 2 | 3 | 4 = 1;
  if (
    lLower.includes("league two") ||
    lLower.includes("tier 4") ||
    lLower.includes("fourth") ||
    lLower.includes("segunda federación") ||
    lLower.includes("serie d") ||
    lLower.includes("regionalliga") ||
    lLower.includes("national 2") ||
    rawTier >= 4
  ) {
    divisionLevel = 4;
  } else if (
    lLower.includes("league one") ||
    lLower.includes("primera federación") ||
    lLower.includes("serie c") ||
    lLower.includes("3. liga") ||
    lLower.includes("championnat national") ||
    lLower.includes("third")
  ) {
    divisionLevel = 3;
  } else if (
    lLower.includes("championship") ||
    lLower.includes("segunda división") ||
    lLower.includes("la liga 2") ||
    lLower.includes("serie b") ||
    lLower.includes("2. bundesliga") ||
    lLower.includes("ligue 2") ||
    lLower.includes("eerste divisie") ||
    lLower.includes("liga portugal 2") ||
    lLower.includes("série b") ||
    lLower.includes("second")
  ) {
    divisionLevel = 2;
  } else {
    divisionLevel = 1;
  }

  // Historical era club reputation adjustments (e.g. Santos 1958-72, Nottingham Forest 1978-81, Serie A Seven Sisters 1988-2002)
  if (year <= 1974 && (cLower.includes("santos") || cLower.includes("botafogo") || cLower.includes("peñarol") || cLower.includes("nacional") || cLower.includes("benfica") || cLower.includes("celtic") || cLower.includes("reims") || cLower.includes("honvéd"))) {
    clubRep = Math.max(clubRep, 94);
  } else if (year >= 1968 && year <= 1984 && (cLower.includes("ajax") || cLower.includes("feyenoord") || cLower.includes("mönchengladbach") || cLower.includes("hamburger sv") || cLower.includes("nottingham forest") || cLower.includes("aston villa") || cLower.includes("saint-étienne") || cLower.includes("dynamo kyiv") || cLower.includes("independiente"))) {
    clubRep = Math.max(clubRep, 91);
  } else if (year >= 1984 && year <= 2002 && (cLower.includes("napoli") || cLower.includes("sampdoria") || cLower.includes("parma") || cLower.includes("lazio") || cLower.includes("fiorentina") || cLower.includes("roma") || cLower.includes("psv") || cLower.includes("marseille") || cLower.includes("steaua") || cLower.includes("red star") || cLower.includes("deportivo") || cLower.includes("valencia"))) {
    clubRep = Math.max(clubRep, 90);
  }

  // 2. Calibrate Era-Dynamic League Average Strength (58 to 84 OVR across 1950-2027)
  let leagueStrength = 75;
  if (divisionLevel === 1) {
    if (lLower.includes("premier league") && !lLower.includes("russian") && !lLower.includes("scottish")) {
      if (year >= 1986 && year <= 1991) leagueStrength = 79; // European ban era
      else if (year < 1995) leagueStrength = 81;
      else leagueStrength = 83;
    } else if (lLower.includes("la liga")) {
      if (year <= 1966) leagueStrength = 83;
      else if (year <= 1989) leagueStrength = 81;
      else leagueStrength = 82;
    } else if (lLower.includes("serie a") && !lLower.includes("brasil")) {
      if (year >= 1982 && year <= 2006) leagueStrength = 84; // Golden Era Seven Sisters
      else if (year <= 1970) leagueStrength = 82;
      else leagueStrength = 81;
    } else if (lLower.includes("bundesliga")) {
      if (year >= 1970 && year <= 1983) leagueStrength = 83; // West German golden era
      else leagueStrength = 81;
    } else if (lLower.includes("ligue 1")) {
      if (year >= 1989 && year <= 1997) leagueStrength = 80;
      else leagueStrength = 79;
    } else if (lLower.includes("eredivisie")) {
      if (year >= 1969 && year <= 1978) leagueStrength = 82; // Total Football golden era
      else if (year >= 1987 && year <= 1997) leagueStrength = 80;
      else leagueStrength = 77;
    } else if (lLower.includes("primeira liga")) {
      if (year >= 1960 && year <= 1970) leagueStrength = 81; // Eusébio Benfica era
      else if (year >= 1986 && year <= 2005) leagueStrength = 79;
      else leagueStrength = 77;
    } else if (lLower.includes("brasileirão") || lLower.includes("brasil")) {
      if (year <= 1973) leagueStrength = 83; // Pelé / Garrincha golden era
      else if (year <= 1995) leagueStrength = 80;
      else leagueStrength = 77;
    } else if (lLower.includes("primera división") || lLower.includes("argentin")) {
      if (year <= 1986) leagueStrength = 81; // La Máquina & Copa Libertadores dominance
      else if (year <= 2003) leagueStrength = 79;
      else leagueStrength = 75;
    } else if (lLower.includes("scottish")) {
      if (year <= 1987) leagueStrength = 79; // Celtic 1967, Rangers 1972, Aberdeen 1983
      else if (year <= 2003) leagueStrength = 76;
      else leagueStrength = 74;
    } else if (
      lLower.includes("süper lig") ||
      lLower.includes("turkish") ||
      lLower.includes("belgian") ||
      lLower.includes("russian")
    ) {
      leagueStrength = year <= 1990 && (lLower.includes("belgian") || lLower.includes("russian")) ? 78 : 75;
    } else if (
      lLower.includes("saudi first") ||
      lLower.includes("usl championship") ||
      lLower.includes("usl")
    ) {
      leagueStrength = 65;
    } else if (
      lLower.includes("saudi") ||
      lLower.includes("mls") ||
      lLower.includes("major league soccer") ||
      lLower.includes("liga mx")
    ) {
      if (lLower.includes("saudi")) leagueStrength = year >= 2023 ? 74 : 68;
      else if (lLower.includes("mls") || lLower.includes("major league soccer")) leagueStrength = year >= 2020 ? 73 : 68;
      else leagueStrength = 73;
    } else if (
      lLower.includes("egypt") ||
      lLower.includes("morocc") ||
      lLower.includes("botola") ||
      lLower.includes("tunis") ||
      lLower.includes("algeri") ||
      lLower.includes("south african") ||
      lLower.includes("persian gulf") ||
      lLower.includes("iran") ||
      lLower.includes("uae") ||
      lLower.includes("indian") ||
      lLower.includes("a-league")
    ) {
      leagueStrength = 69;
    } else if (lLower.includes("j1 league") || lLower.includes("qatar") || lLower.includes("chinese") || lLower.includes("korean")) {
      leagueStrength = 70;
    } else {
      leagueStrength = 73;
    }
  } else if (divisionLevel === 2) {
    if (lLower.includes("championship")) leagueStrength = 73;
    else if (lLower.includes("segunda") || lLower.includes("serie b") || lLower.includes("2. bundesliga")) leagueStrength = 71;
    else leagueStrength = 69;
  } else if (divisionLevel === 3) {
    if (lLower.includes("league one") || lLower.includes("3. liga") || lLower.includes("primera federación") || lLower.includes("serie c")) {
      leagueStrength = 66;
    } else {
      leagueStrength = 64;
    }
  } else {
    leagueStrength = 61;
  }

  // 3. Calibrate Realistic Club Starting XI Average OVR (57 to 87 OVR)
  // Blends league strength with club reputation so newly promoted clubs aren't inflated and elite giants hit 84–87.
  const clubImpliedOvr =
    divisionLevel === 1
      ? 50 + clubRep * 0.37
      : divisionLevel === 2
        ? 46 + clubRep * 0.36
        : divisionLevel === 3
          ? 42 + clubRep * 0.36
          : 38 + clubRep * 0.35;
  const blendedXiOvr = Math.round(leagueStrength * 0.45 + clubImpliedOvr * 0.55);

  const maxClubOvr = divisionLevel === 1 ? 87 : divisionLevel === 2 ? 75 : divisionLevel === 3 ? 69 : 64;
  const minClubOvr = divisionLevel === 1 ? 68 : divisionLevel === 2 ? 64 : divisionLevel === 3 ? 59 : 55;
  const clubExpectedOvr = Math.max(minClubOvr, Math.min(maxClubOvr, blendedXiOvr));

  // 4. Labels & Realistic Board Objectives
  let leagueTierLabel = "Tier 1 Top Flight";
  if (divisionLevel === 1 && leagueStrength >= 79) leagueTierLabel = "Big 5 / Elite Top Flight";
  else if (divisionLevel === 1 && leagueStrength >= 75) leagueTierLabel = "Major First Division";
  else if (divisionLevel === 1) leagueTierLabel = "Global First Division";
  else if (divisionLevel === 2) leagueTierLabel = "Second Division";
  else if (divisionLevel === 3) leagueTierLabel = "Third Division";
  else leagueTierLabel = "Fourth Division / Lower Tier";

  let clubTierLabel = "Mid-Table Standard";
  let boardObjective = "Top-Half League Finish";
  let shortObjective = "Top-Half Finish";

  if (divisionLevel === 1) {
    if (clubRep >= 90 || clubExpectedOvr >= 84) {
      clubTierLabel = "Global Title & Continental Giant";
      boardObjective = "Win League Title & Continental Trophy";
      shortObjective = "Win League & Continental";
    } else if (clubRep >= 83 || clubExpectedOvr >= 81) {
      clubTierLabel = "Continental Qualification Contender";
      boardObjective = "Top 4 Finish & Continental Qualification";
      shortObjective = "Top 4 / Continental";
    } else if (clubRep >= 76 || clubExpectedOvr >= 77) {
      clubTierLabel = "Established First-Division Club";
      boardObjective = "Secure Top-Half League Finish";
      shortObjective = "Top-Half Finish";
    } else {
      clubTierLabel = "First-Division Survival Battler";
      boardObjective = "Avoid Relegation & Stabilize";
      shortObjective = "Avoid Relegation";
    }
  } else {
    if (clubRep >= 75 || clubExpectedOvr >= leagueStrength + 2) {
      clubTierLabel = `Division ${divisionLevel} Title Favorite`;
      boardObjective = "Win Automatic Promotion";
      shortObjective = "Automatic Promotion";
    } else if (clubRep >= 68 || clubExpectedOvr >= leagueStrength - 1) {
      clubTierLabel = `Division ${divisionLevel} Playoff Contender`;
      boardObjective = "Push for Promotion Playoffs";
      shortObjective = "Promotion Push";
    } else {
      clubTierLabel = `Division ${divisionLevel} Challenger`;
      boardObjective = "Secure Division Survival";
      shortObjective = "Division Survival";
    }
  }

  return {
    leagueName,
    divisionLevel,
    leagueStrength,
    leagueTierLabel,
    clubExpectedOvr,
    clubTierLabel,
    boardObjective,
    shortObjective,
  };
}

/**
 * Computes a club's true Starting XI Average OVR (1 GK + best 4 DEF + best 3 MID + best 3 ATT,
 * backfilling any unfilled slots with the highest-rated remaining squad players up to 11).
 */
export function calculateStartingXiOvr(
  players: Array<{ ovr?: number; position?: string }>
): number {
  const valid = (players || []).filter(
    (p) => typeof p?.ovr === "number" && Number.isFinite(p.ovr)
  );
  if (valid.length === 0) return 65;

  const byOvrDesc = [...valid].sort((a, b) => (b.ovr || 0) - (a.ovr || 0));
  if (byOvrDesc.length <= 11) {
    return Math.round(
      byOvrDesc.reduce((sum, p) => sum + (p.ovr || 0), 0) / byOvrDesc.length
    );
  }

  const picked = new Set<typeof valid[number]>();
  const pickFrom = (matcher: (pos: string) => boolean, limit: number) => {
    let count = 0;
    for (const p of byOvrDesc) {
      if (count >= limit) break;
      if (picked.has(p)) continue;
      if (matcher(String(p.position || "").toUpperCase())) {
        picked.add(p);
        count++;
      }
    }
  };

  pickFrom((pos) => pos === "GK", 1);
  pickFrom((pos) => ["CB", "LB", "RB", "LWB", "RWB", "DF", "DEF"].includes(pos), 4);
  pickFrom((pos) => ["CDM", "DM", "CM", "CAM", "AM", "LM", "RM", "MF", "MID"].includes(pos), 3);
  pickFrom((pos) => ["ST", "CF", "LW", "RW", "SS", "FW", "ATT", "WING"].includes(pos), 3);

  for (const p of byOvrDesc) {
    if (picked.size >= 11) break;
    if (!picked.has(p)) picked.add(p);
  }

  const xi = Array.from(picked);
  return Math.round(xi.reduce((sum, p) => sum + (p.ovr || 0), 0) / Math.max(1, xi.length));
}

export function evaluatePlayerSquadRole(
  playerOvr: number,
  dynamicPot: number,
  age: number,
  club: any,
  year: number = 2026
): {
  roleTitle: string;
  shortRole: string;
  ovrDeltaVsClub: number;
  ovrDeltaVsLeague: number;
  expectedMatchShare: number; // 0.15 to 0.96
  statusDescription: string;
} {
  const std = getLeagueAndClubStandard(club, year);
  const ovrDeltaVsClub = playerOvr - std.clubExpectedOvr;
  const ovrDeltaVsLeague = playerOvr - std.leagueStrength;
  const youthPromiseBonus = age <= 21 && dynamicPot >= std.clubExpectedOvr + 4 ? 2 : age <= 23 && dynamicPot >= std.clubExpectedOvr + 6 ? 1 : 0;
  const effectiveDelta = ovrDeltaVsClub + youthPromiseBonus;

  if (effectiveDelta >= 3) {
    return {
      roleTitle: "Undisputed Club Talisman",
      shortRole: "Crucial Star",
      ovrDeltaVsClub,
      ovrDeltaVsLeague,
      expectedMatchShare: 0.94,
      statusDescription: `Rated +${Math.max(1, ovrDeltaVsClub)} OVR above ${club?.name || "club"}'s starting XI standard (${std.clubExpectedOvr} OVR). First name on the team sheet.`,
    };
  }
  if (effectiveDelta >= -1) {
    return {
      roleTitle: "First-Team Starting XI",
      shortRole: "Key Starter",
      ovrDeltaVsClub,
      ovrDeltaVsLeague,
      expectedMatchShare: 0.84,
      statusDescription: `Matches ${club?.name || "club"}'s starting XI benchmark (${std.clubExpectedOvr} OVR) in ${std.leagueName} (${std.leagueStrength} OVR avg).`,
    };
  }
  if (effectiveDelta >= -5) {
    return {
      roleTitle: "First-Team Squad Rotation",
      shortRole: "Squad Rotation",
      ovrDeltaVsClub,
      ovrDeltaVsLeague,
      expectedMatchShare: 0.64,
      statusDescription: `${Math.abs(ovrDeltaVsClub)} OVR below ${club?.name || "club"}'s starting XI (${std.clubExpectedOvr} OVR). Regular tactical starter and impact sub.`,
    };
  }
  if (effectiveDelta >= -9) {
    return {
      roleTitle: age <= 21 ? "Breakthrough Prospect / Bench" : "Fringe / Substitute Bench",
      shortRole: age <= 21 ? "Youth Prospect" : "Impact Sub",
      ovrDeltaVsClub,
      ovrDeltaVsLeague,
      expectedMatchShare: 0.38,
      statusDescription: `${Math.abs(ovrDeltaVsClub)} OVR below club XI standard (${std.clubExpectedOvr} OVR). Needs cup minutes or a loan move to accelerate growth.`,
    };
  }
  return {
    roleTitle: age <= 21 ? "Academy / Youth Reserve" : "Reserve Squad",
    shortRole: "Reserves",
    ovrDeltaVsClub,
    ovrDeltaVsLeague,
    expectedMatchShare: 0.18,
    statusDescription: `Currently ${Math.abs(ovrDeltaVsClub)} OVR below ${club?.name || "club"}'s first-team level (${std.clubExpectedOvr} OVR).`,
  };
}

export function calculateDynamicPotentialProgress(
  player: any,
  seasonPerformance: {
    averageRating: number;
    matches: number;
    goals: number;
    assists: number;
    age: number;
    wonAwards?: string[];
    leagueStrength?: number;
    divisionLevel?: number;
  }
): {
  newDynamicPotential: number;
  delta: number;
  newTier: string;
  tierChanged: boolean;
} {
  const currentOvr = calculateOvr(player.attributes || {}, player.position || "ST");
  if (player.peakConfig && typeof player.peakConfig.peakOvr === "number") {
    const lockedPeak = Math.min(99, Math.max(70, Math.round(player.peakConfig.peakOvr)));
    if (player.hiddenAttributes) {
      player.hiddenAttributes.dynamicPotential = lockedPeak;
      player.hiddenAttributes.basePotential = lockedPeak;
    }
    return {
      newDynamicPotential: lockedPeak,
      delta: 0,
      newTier: getPotentialTier(lockedPeak),
      tierChanged: false,
    };
  }
  const currentDynPot = player.hiddenAttributes?.dynamicPotential || getPotentialValue(player);
  if (player.hiddenAttributes && typeof player.hiddenAttributes.basePotential !== "number") {
    player.hiddenAttributes.basePotential = currentDynPot;
  }
  const basePot = player.hiddenAttributes?.basePotential ?? currentDynPot;

  const age = seasonPerformance.age;
  const leagueStrength = seasonPerformance.leagueStrength ?? 76;
  const divisionLevel = seasonPerformance.divisionLevel ?? 1;
  let rawDelta = 0;

  const awardsCount = seasonPerformance.wonAwards?.length || 0;
  const wonMajorGlobal = (seasonPerformance.wonAwards || []).some((a) =>
    ["Ballon d'Or", "FIFA The Best", "Golden Boy", "European Golden Shoe"].includes(a)
  );

  // 1. Match Rating Impact (strictly calibrated so standard good seasons don't inflate POT endlessly)
  if (seasonPerformance.averageRating >= 8.15 && seasonPerformance.matches >= 24 && age <= 23) rawDelta += 1.25;
  else if (seasonPerformance.averageRating >= 7.75 && seasonPerformance.matches >= 22 && age <= 22) rawDelta += 0.75;
  else if (seasonPerformance.averageRating < 6.68 && seasonPerformance.matches >= 14 && age >= 20) rawDelta -= 0.95;
  else if (seasonPerformance.averageRating < 6.45 && seasonPerformance.matches >= 10) rawDelta -= 1.45;

  // 2. Breakout Surge Only for Lower-POT Prospects (< 87 POT) Dominating Matches
  const pos = (player.position || "ST").toUpperCase();
  const isAttacker = ["ST", "CF", "LW", "RW", "WING", "CAM", "AM"].includes(pos);
  const ga = seasonPerformance.goals + seasonPerformance.assists;

  if (age <= 24 && seasonPerformance.matches >= 22 && basePot < 88) {
    const isBreakoutOutput =
      seasonPerformance.averageRating >= 7.55 ||
      (isAttacker && ga >= 26) ||
      (!isAttacker && pos !== "GK" && ga >= 12);

    if (isBreakoutOutput) {
      if (divisionLevel >= 2 || leagueStrength <= 76) {
        rawDelta += currentDynPot < 84 ? 1.4 : 0.7;
      } else {
        rawDelta += currentDynPot < 86 ? 1.2 : 0.6;
      }
    }
  }

  // 3. Playing Time Stagnation & Mid-20s Unfulfilled Ceiling Decay
  if (age <= 23 && seasonPerformance.matches < 10) {
    rawDelta -= 1.1;
  } else if (age >= 24 && seasonPerformance.matches < 16) {
    rawDelta -= 1.2;
  }

  // Natural ceiling cooling if player is 24+ and still far below their theoretical POT
  if (age >= 24 && currentDynPot - currentOvr >= 5 && seasonPerformance.averageRating < 7.45) {
    rawDelta -= 1.0;
  }
  if (age >= 26 && currentDynPot > currentOvr + 1) {
    rawDelta -= Math.max(1, Math.ceil((currentDynPot - currentOvr) * 0.45));
  }

  // 4. Rare +1 Breakout Bonus for Major Global Award Winners (only if below strict cap)
  if (wonMajorGlobal && age <= 23 && currentDynPot <= basePot) {
    rawDelta += 0.9;
  } else if (awardsCount >= 2 && age <= 21 && basePot < 88) {
    rawDelta += 0.5;
  }

  // 5. Strict Potential Ceiling Enforcement based on Starting Base Potential
  // High-POT players (90+) can NEVER exceed basePot (or at most basePot + 1 on an extraordinary teenage Ballon d'Or/Golden Boy run if basePot <= 93)
  const maxLifetimePot =
    basePot >= 94
      ? basePot
      : basePot >= 90
      ? (wonMajorGlobal && age <= 22 ? Math.min(95, basePot + 1) : basePot)
      : basePot >= 85
      ? Math.min(92, basePot + 1)
      : Math.min(89, basePot + 3);

  if (rawDelta > 0 && currentDynPot >= maxLifetimePot) {
    rawDelta = 0;
  } else if (rawDelta > 0) {
    rawDelta = Math.min(1, rawDelta);
  }

  const delta = Math.round(rawDelta);
  const minPotAllowed = Math.max(currentOvr, basePot - 5);
  const newDynamicPotential = Math.min(maxLifetimePot, Math.max(minPotAllowed, currentDynPot + delta));

  if (player.hiddenAttributes) {
    player.hiddenAttributes.dynamicPotential = newDynamicPotential;
  }

  const oldTier = getPotentialTier(currentDynPot);
  const newTier = getPotentialTier(newDynamicPotential);
  const tierChanged = oldTier !== newTier;

  return {
    newDynamicPotential,
    delta: newDynamicPotential - currentDynPot,
    newTier,
    tierChanged,
  };
}

export function getPositionKeyAttributesForProgression(position: string): {
  primary: string[];
  secondary: string[];
} {
  const pos = (position || "ST").toUpperCase();
  if (["ST", "CF", "STRIKER"].includes(pos)) {
    return {
      primary: ["finishing", "positioning", "shotPower", "ballControl", "dribbling", "pace", "acceleration", "composure"],
      secondary: ["heading", "strength", "reactions", "agility", "longShots", "passing", "vision", "stamina"],
    };
  }
  if (["LW", "RW", "LM", "RM", "WING"].includes(pos)) {
    return {
      primary: ["pace", "acceleration", "dribbling", "ballControl", "agility", "crossing", "finishing", "passing", "vision"],
      secondary: ["positioning", "composure", "curve", "longShots", "stamina", "reactions", "balance"],
    };
  }
  if (["CAM", "AM"].includes(pos)) {
    return {
      primary: ["vision", "passing", "ballControl", "dribbling", "agility", "composure", "finishing", "longShots", "positioning"],
      secondary: ["curve", "reactions", "acceleration", "pace", "freeKicks", "stamina", "balance"],
    };
  }
  if (pos === "CM") {
    return {
      primary: ["passing", "longPassing", "vision", "ballControl", "stamina", "composure", "dribbling", "interceptions", "reactions"],
      secondary: ["tackling", "defensiveAwareness", "workRate", "positioning", "longShots", "agility", "strength"],
    };
  }
  if (["CDM", "DM"].includes(pos)) {
    return {
      primary: ["interceptions", "tackling", "defensiveAwareness", "passing", "longPassing", "strength", "stamina", "composure", "reactions"],
      secondary: ["positioning", "aggression", "ballControl", "workRate", "slidingTackle", "heading", "vision"],
    };
  }
  if (["LB", "RB", "LWB", "RWB", "FB"].includes(pos)) {
    return {
      primary: ["pace", "acceleration", "stamina", "crossing", "tackling", "interceptions", "defensiveAwareness", "slidingTackle", "passing"],
      secondary: ["dribbling", "agility", "ballControl", "workRate", "reactions", "composure", "strength"],
    };
  }
  if (pos === "CB") {
    return {
      primary: ["defensiveAwareness", "tackling", "slidingTackle", "interceptions", "strength", "heading", "jumping", "composure", "reactions"],
      secondary: ["aggression", "pace", "acceleration", "passing", "ballControl", "stamina", "balance"],
    };
  }
  if (pos === "GK") {
    return {
      primary: ["gkReflexes", "gkDiving", "gkPositioning", "gkHandling", "gkKicking", "reactions", "composure"],
      secondary: ["positioning", "jumping", "agility", "strength", "passing", "longPassing"],
    };
  }
  return {
    primary: ["ballControl", "passing", "dribbling", "pace", "stamina", "composure", "reactions"],
    secondary: ["finishing", "vision", "positioning", "strength", "agility"],
  };
}

export function syncAttributesToTargetOvr(
  player: any,
  targetOvr: number,
  potCeiling: number = 99
): number {
  if (!player?.attributes) return targetOvr;
  const pos = player.position || "ST";
  const clampedTarget = Math.min(potCeiling, Math.min(99, Math.max(42, Math.round(targetOvr))));
  const maxAttrCap = Math.min(98, Math.max(clampedTarget + 3, Math.min(potCeiling + 1, 96)));
  const { primary, secondary } = getPositionKeyAttributesForProgression(pos);
  const allPriorityKeys = [...primary, ...secondary];

  let currentOvr = calculateOvr(player.attributes, pos);
  let guard = 0;

  // Step attributes up if calculated OVR lags behind targetOvr
  while (currentOvr < clampedTarget && guard < 120) {
    guard++;
    let changed = false;
    for (const key of allPriorityKeys) {
      const val = player.attributes[key];
      if (typeof val === "number" && val < maxAttrCap) {
        const isPrim = primary.includes(key);
        if (isPrim || guard % 2 === 0) {
          player.attributes[key] = Math.min(maxAttrCap, val + 1);
          changed = true;
        }
      }
      currentOvr = calculateOvr(player.attributes, pos);
      if (currentOvr >= clampedTarget) break;
    }
    if (!changed) {
      for (const k of Object.keys(player.attributes)) {
        const v = player.attributes[k];
        if (typeof v === "number" && v < maxAttrCap) {
          player.attributes[k] = v + 1;
          changed = true;
        }
      }
      currentOvr = calculateOvr(player.attributes, pos);
      if (!changed) break;
    }
  }

  // Step attributes down if calculated OVR exceeds clampedTarget during decline or cap enforcement
  guard = 0;
  while (currentOvr > clampedTarget && guard < 120) {
    guard++;
    let changed = false;
    for (const key of allPriorityKeys) {
      const val = player.attributes[key];
      if (typeof val === "number" && val > 35) {
        player.attributes[key] = Math.max(35, val - 1);
        changed = true;
      }
      currentOvr = calculateOvr(player.attributes, pos);
      if (currentOvr <= clampedTarget) break;
    }
    if (!changed) break;
  }

  return calculateOvr(player.attributes, pos);
}

export function applySeasonAttributeProgression(
  player: any,
  opts: {
    age: number;
    matchesPlayable: number;
    averageRating: number;
    combinedDevFactor?: number;
    injuryPenalty?: number;
    hasEvolvedPlaystyle?: boolean;
  }
): {
  initialOvr: number;
  updatedOvr: number;
  ovrChange: number;
  milestoneText: string;
} {
  const pos = (player.position || "ST").toUpperCase();
  const initialOvr = calculateOvr(player.attributes, pos);
  const dynPot = player.hiddenAttributes?.dynamicPotential || getPotentialValue(player);
  if (player.hiddenAttributes && typeof player.hiddenAttributes.basePotential !== "number") {
    player.hiddenAttributes.basePotential = dynPot;
  }
  const basePot = player.hiddenAttributes?.basePotential ?? dynPot;

  const customPeak: PlayerPeakConfig | null = player.peakConfig
    ? normalizePeakConfig(player.peakConfig)
    : null;
  const customPresetMeta = customPeak ? getPeakCurvePresetMeta(customPeak.curvePreset) : null;

  // Determine a realistic career realization offset (most players peak at POT - 3 to POT, not 100% POT every time)
  // Explicit Sandbox peakConfig disables negative realization offset so the player genuinely reaches their chosen peak!
  if (customPeak && player.hiddenAttributes) {
    player.hiddenAttributes.careerPeakOffset = 0;
    player.hiddenAttributes.dynamicPotential = customPeak.peakOvr;
    player.hiddenAttributes.basePotential = customPeak.peakOvr;
  } else if (player.hiddenAttributes && typeof player.hiddenAttributes.careerPeakOffset !== "number") {
    const careerType = player.secretCareerType || "none";
    const consistency = player.hiddenAttributes.consistency ?? 78;
    const roll = Math.random();
    let offset = 0;
    if (careerType === "flop") {
      offset = -(Math.floor(Math.random() * 4) + 3);
    } else if (careerType === "injury_prone") {
      offset = -(Math.floor(Math.random() * 3) + 2);
    } else if (careerType === "genius" && consistency >= 88) {
      // Even generational geniuses have variance: ~35% hit full POT, ~40% POT-1, ~25% POT-2
      offset = roll < 0.35 ? 0 : roll < 0.75 ? -1 : -2;
    } else {
      // Standard realistic distribution: ~18% hit full POT, ~32% POT-1, ~30% POT-2, ~20% POT-3
      offset = roll < 0.18 ? 0 : roll < 0.50 ? -1 : roll < 0.80 ? -2 : -3;
    }
    player.hiddenAttributes.careerPeakOffset = offset;
  }

  const careerPeakOffset = customPeak ? 0 : (player.hiddenAttributes?.careerPeakOffset ?? -1);
  const effectiveCeiling = customPeak
    ? customPeak.peakOvr
    : Math.min(dynPot, Math.max(initialOvr, basePot + careerPeakOffset));
  const potGap = effectiveCeiling - initialOvr;
  const age = opts.age;
  const matches = opts.matchesPlayable;
  const avgRating = opts.averageRating;

  const isGK = pos === "GK";
  const isCB = pos === "CB";
  const isPlaymakerOrMid = ["CAM", "CM", "CDM", "AM", "DM"].includes(pos);
  const isPaceDependent = ["LW", "RW", "WING", "ST", "CF", "LB", "RB", "LWB", "RWB", "FB"].includes(pos);
  const isLateBloomer =
    customPeak?.curvePreset === "late_bloomer" ||
    player.secretCareerType === "bloomer" ||
    String(player.backstory || "").toLowerCase().includes("late bloomer");

  const devWindowEndAge = customPeak
    ? Math.max(customPeak.peakStartAge + 1, customPeak.peakEndAge - 1)
    : (isGK || isCB || isPlaymakerOrMid || isLateBloomer ? 28 : 27);
  const primeWindowEndAge = customPeak
    ? customPeak.peakEndAge
    : (30 + (((player.hiddenAttributes?.longevity ?? 62) >= 56 || isGK || isCB || isPlaymakerOrMid) ? 1 : 0));

  if (age <= devWindowEndAge && potGap > 0) {
    const targetPeakAge = customPeak
      ? customPeak.peakStartAge
      : (isGK ? 27 : (isCB || isPlaymakerOrMid || isLateBloomer) ? 26 : 25);
    const yearsRemainingToPeak = Math.max(1.2, targetPeakAge - age + 1.0);

    const requiredAnnualStep = potGap / yearsRemainingToPeak;

    const playTimeFactor =
      matches >= 32 ? 1.06 :
      matches >= 22 ? 0.96 :
      matches >= 14 ? 0.78 :
      matches >= 8 ? 0.48 : 0.20;

    const perfFactor =
      avgRating >= 7.85 ? 1.18 :
      avgRating >= 7.40 ? 1.04 :
      avgRating >= 7.05 ? 0.90 :
      avgRating >= 6.75 ? 0.72 : 0.42;

    const rawDev = opts.combinedDevFactor ?? 1.0;
    const safeDevFactor = Math.max(0.65, Math.min(1.18, 0.75 + (rawDev - 1.0) * 0.25));
    const lateBloomerBoost = isLateBloomer && age >= 22 && age <= Math.max(27, devWindowEndAge) ? 1.18 : 1.0;
    const presetSpeedBoost = customPresetMeta ? customPresetMeta.growthSpeed : 1.0;

    // Natural seasonal development roll (tighter variance when user specified an explicit Sandbox peak target)
    const seasonalGrowthVariance = customPeak
      ? (0.86 + Math.random() * 0.28)
      : (0.68 + Math.random() * 0.48);

    const rawOvrGain =
      requiredAnnualStep *
      playTimeFactor *
      perfFactor *
      safeDevFactor *
      lateBloomerBoost *
      presetSpeedBoost *
      seasonalGrowthVariance;

    const maxAnnualOvrGain = customPeak
      ? (age <= customPeak.peakStartAge && potGap >= 10 ? 4 : age <= customPeak.peakStartAge ? 3 : 2)
      : (age <= 19 && potGap >= 12 ? 4 : age <= 21 && potGap >= 8 ? 3 : age <= 24 ? 2 : 1);

    // Stochastic rounding so fractional growth (e.g. 1.35) doesn't always snap up or stall
    const floorGain = Math.floor(rawOvrGain);
    const fracGain = rawOvrGain - floorGain;
    const stochasticStep = floorGain + (Math.random() < fracGain ? 1 : 0);

    const netOvrGain = Math.max(
      matches < 8 && avgRating < 6.45 ? -1 : 0,
      Math.min(potGap, Math.min(maxAnnualOvrGain, stochasticStep))
    );

    if (netOvrGain > 0) {
      const { primary, secondary } = getPositionKeyAttributesForProgression(pos);
      const attrCap = Math.min(98, Math.max(effectiveCeiling + 2, 92));
      for (const attrKey of Object.keys(player.attributes)) {
        const currentVal = player.attributes[attrKey];
        if (typeof currentVal === "number" && currentVal < attrCap) {
          const isPrim = primary.includes(attrKey);
          const isSec = secondary.includes(attrKey);
          const weight = isPrim ? 1.08 : isSec ? 0.78 : 0.36;
          const ceilingDamp = currentVal >= effectiveCeiling ? 0.25 : 1.0;
          const gain = netOvrGain * weight * (0.72 + Math.random() * 0.48) * ceilingDamp;
          player.attributes[attrKey] = Math.min(attrCap, Math.round(currentVal + gain));
        }
      }
      const targetOvr = Math.min(effectiveCeiling, initialOvr + netOvrGain);
      syncAttributesToTargetOvr(player, targetOvr, effectiveCeiling);
    } else if (netOvrGain < 0) {
      syncAttributesToTargetOvr(player, Math.max(48, initialOvr - 1), effectiveCeiling);
    }
  } else if (age <= primeWindowEndAge) {
    // Prime years: hold peak plateau across prime window before gradual decline begins
    const longevityScore = player.hiddenAttributes?.longevity ?? 62;
    const peakAllowable = Math.min(99, Math.max(effectiveCeiling, dynPot));
    if (customPeak) {
      // Explicit Sandbox peak plateau: nudge toward peakOvr during prime window and hold steadily
      if (initialOvr < peakAllowable && matches >= 16 && avgRating >= 6.85) {
        syncAttributesToTargetOvr(player, Math.min(peakAllowable, initialOvr + 1), peakAllowable);
      } else if ((matches < 10 || (opts.injuryPenalty ?? 0) >= 3) && initialOvr > 60) {
        syncAttributesToTargetOvr(player, Math.max(58, initialOvr - 1), peakAllowable);
      } else {
        const holdTarget =
          avgRating >= 7.10
            ? Math.min(peakAllowable, Math.max(initialOvr, peakAllowable - 1))
            : Math.max(peakAllowable - 1, initialOvr);
        syncAttributesToTargetOvr(player, holdTarget, peakAllowable);
      }
    } else if (matches >= 28 && avgRating >= 7.65 && initialOvr < peakAllowable) {
      syncAttributesToTargetOvr(player, Math.min(peakAllowable, initialOvr + 1), peakAllowable);
    } else if ((matches < 14 || avgRating < 6.75 || (opts.injuryPenalty ?? 0) >= 2) && initialOvr > 60) {
      syncAttributesToTargetOvr(player, Math.max(58, initialOvr - 1), peakAllowable);
    } else if (avgRating >= 7.40 && matches >= 24 && Math.random() < 0.65) {
      // Strong prime campaign: hold peak or +1 if below dynPot
      const target = initialOvr < dynPot ? initialOvr + 1 : initialOvr;
      syncAttributesToTargetOvr(player, target, peakAllowable);
    } else if (age === 30 && longevityScore < 50 && isPaceDependent) {
      // Only early-burnout pace players (<50 longevity) lose a step at 30
      for (const k of ["pace", "acceleration", "agility"]) {
        if (typeof player.attributes[k] === "number" && player.attributes[k] > 45 && Math.random() < 0.55) {
          player.attributes[k] -= 1;
        }
      }
      syncAttributesToTargetOvr(player, Math.max(58, initialOvr - 1), peakAllowable);
    } else if (age === 31 && longevityScore < 74 && isPaceDependent && Math.random() < 0.45) {
      syncAttributesToTargetOvr(player, Math.max(58, initialOvr - 1), peakAllowable);
    } else {
      // Stable prime retention
      const waveDelta = avgRating >= 7.20 ? (initialOvr < dynPot ? 1 : 0) : (Math.random() < 0.35 ? -1 : 0);
      syncAttributesToTargetOvr(player, Math.max(58, Math.min(peakAllowable, initialOvr + waveDelta)), peakAllowable);
    }
  } else {
    // Veteran / Post-Peak years - Gradual, realistic, position-aware & longevity-driven decline
    const consistencyScore = player.hiddenAttributes?.consistency ?? 62;
    const longevityScore = player.hiddenAttributes?.longevity ?? 62;

    // Fine Wine seasons only happen up to age 35 (or peakEndAge + 2 for longevity presets)
    const maxFineWineAge = customPeak ? Math.min(37, customPeak.peakEndAge + 2) : 35;
    const isFineWineEligible =
      age <= maxFineWineAge &&
      consistencyScore >= 78 &&
      longevityScore >= 82 &&
      avgRating >= 7.35 &&
      matches >= 25;
    const falloffChance =
      longevityScore < 50
        ? 0.30
        : longevityScore < 72
          ? 0.16
          : longevityScore < 85
            ? 0.08
            : 0.03;
    const randomFalloff = Math.random() < falloffChance;
    const fineWineChance = isFineWineEligible
      ? 0.10 + (consistencyScore / 100) * 0.10 + (longevityScore / 100) * 0.08
      : 0;
    const isFineWineSeason =
      isFineWineEligible && Math.random() < fineWineChance && !randomFalloff;

    const longevityShift =
      longevityScore >= 90
        ? 3
        : longevityScore >= 82
          ? 2
          : longevityScore >= 74
            ? 1
            : 0;
    // Shift effective age relative to custom peakEndAge when set (so peaking until 34 declines like 31->32 at 35)
    const customPeakAgeShift = customPeak ? (customPeak.peakEndAge - 30) : 0;
    const effectiveAge = randomFalloff
      ? Math.max(age - customPeakAgeShift + 1, 34)
      : age - customPeakAgeShift - longevityShift;

    let ageFactor = 0.85;
    if (effectiveAge >= 31) ageFactor = 1.05;
    if (effectiveAge >= 32) ageFactor = 1.40;
    if (effectiveAge >= 34) ageFactor = 1.95;
    if (effectiveAge >= 36) ageFactor = 2.65;
    if (effectiveAge >= 38) ageFactor = 3.50;
    if (age >= 39) ageFactor = 4.20;

    const consistencyMult = Math.max(
      0.72,
      1.15 - (consistencyScore / 100) * 0.32,
    );
    const longevityMult = randomFalloff
      ? 1.35
      : longevityScore >= 90
        ? 0.52
        : longevityScore >= 82
          ? 0.65
          : longevityScore >= 74
            ? 0.80
            : longevityScore >= 55
              ? 1.00
              : 1.30;
    const fineWineMult = isFineWineSeason ? 0.30 : 1.0;
    const evolvedPlaystyleMult = opts.hasEvolvedPlaystyle ? 0.85 : 1.0;
    const positionMult = isGK ? 0.50 : isCB || isPlaymakerOrMid ? 0.80 : 1.0;
    const customDeclineMult = customPresetMeta ? customPresetMeta.declineSpeed : 1.0;

    let netDecline =
      ageFactor *
      consistencyMult *
      longevityMult *
      fineWineMult *
      evolvedPlaystyleMult *
      positionMult *
      customDeclineMult;
    netDecline = Math.max(0.45, netDecline + (opts.injuryPenalty || 0) * 0.35);

    const applyStochasticDrop = (
      val: number,
      expectedDrop: number,
      minVal: number = 32,
    ): number => {
      if (expectedDrop <= 0) return val;
      const baseDrop = Math.floor(expectedDrop);
      const remainder = expectedDrop - baseDrop;
      const actualDrop = baseDrop + (Math.random() < remainder ? 1 : 0);
      return Math.max(minVal, val - actualDrop);
    };

    if (isGK) {
      if (age >= 34 && !isFineWineSeason) {
        const gkDecline = (age - 33) * 0.55 * consistencyMult * longevityMult;
        for (const key of Object.keys(player.attributes)) {
          if (
            ["gkDiving", "gkReflexes", "jumping", "acceleration", "agility"].includes(
              key,
            )
          ) {
            player.attributes[key] = applyStochasticDrop(
              player.attributes[key] || 70,
              gkDecline * 1.15,
              44,
            );
          } else if (["gkPositioning", "gkHandling", "reactions"].includes(key)) {
            player.attributes[key] = applyStochasticDrop(
              player.attributes[key] || 70,
              gkDecline * 0.60,
              52,
            );
          }
        }
      }
    } else if (!isFineWineSeason) {
      for (const k of Object.keys(player.attributes)) {
        const val = player.attributes[k];
        if (typeof val === "number") {
          if (["pace", "acceleration"].includes(k)) {
            const posFactor = isPaceDependent ? 1.30 : 1.0;
            player.attributes[k] = applyStochasticDrop(
              val,
              netDecline * 1.25 * posFactor,
              34,
            );
          } else if (["agility", "stamina", "workRate"].includes(k)) {
            player.attributes[k] = applyStochasticDrop(
              val,
              netDecline * 1.05,
              38,
            );
          } else if (["balance", "jumping"].includes(k)) {
            player.attributes[k] = applyStochasticDrop(
              val,
              netDecline * 0.80,
              40,
            );
          } else if (["strength", "reactions"].includes(k)) {
            player.attributes[k] = applyStochasticDrop(
              val,
              netDecline * 0.65,
              44,
            );
          } else if (
            [
              "composure",
              "vision",
              "positioning",
              "passing",
              "longPassing",
              "freeKicks",
              "penalties",
            ].includes(k)
          ) {
            if (age >= 34) {
              player.attributes[k] = applyStochasticDrop(
                val,
                netDecline * (age >= 37 ? 0.65 : 0.40),
                50,
              );
            }
          } else if (["defensiveAwareness", "interceptions"].includes(k)) {
            if (age >= 34) {
              player.attributes[k] = applyStochasticDrop(
                val,
                netDecline * (age >= 37 ? 0.60 : 0.38),
                50,
              );
            }
          } else if (
            [
              "dribbling",
              "ballControl",
              "finishing",
              "shotPower",
              "longShots",
              "tackling",
              "slidingTackle",
              "crossing",
            ].includes(k)
          ) {
            if (age >= 32) {
              player.attributes[k] = applyStochasticDrop(
                val,
                netDecline * (age >= 36 ? 0.85 : 0.65),
                44,
              );
            }
          }
        }
      }
    }

    // Enforce realistic post-peak OVR step-down & hard age OVR ceiling (shifted by custom peakEndAge if configured)
    const postAttrOvr = calculateOvr(player.attributes, pos);
    const gkBonus = isGK ? 3 : 0;
    const ironmanBonus = longevityScore >= 88 ? 2 : longevityScore >= 78 ? 1 : 0;
    const ceilingRefAge = customPeak ? Math.round(age - (customPeak.peakEndAge - 30)) : age;
    let ageMaxOvrCeiling = 99;
    if (ceilingRefAge === 34) ageMaxOvrCeiling = 88 + gkBonus + ironmanBonus;
    else if (ceilingRefAge === 35) ageMaxOvrCeiling = 86 + gkBonus + ironmanBonus;
    else if (ceilingRefAge === 36) ageMaxOvrCeiling = 83 + gkBonus + ironmanBonus;
    else if (ceilingRefAge === 37) ageMaxOvrCeiling = 80 + gkBonus + ironmanBonus;
    else if (ceilingRefAge === 38) ageMaxOvrCeiling = 78 + gkBonus + ironmanBonus;
    else if (ceilingRefAge === 39) ageMaxOvrCeiling = 76 + gkBonus + ironmanBonus;
    else if (ceilingRefAge >= 40) {
      ageMaxOvrCeiling = Math.max(
        66,
        74 + gkBonus + ironmanBonus - (ceilingRefAge - 40) * 2,
      );
    }

    // Also guarantee gradual OVR step-down past peak window
    let minAnnualOvrDrop = 0;
    if (!isFineWineSeason) {
      if (ceilingRefAge >= 38) {
        minAnnualOvrDrop = longevityScore >= 88 ? 2 : 3;
      } else if (ceilingRefAge >= 35) {
        minAnnualOvrDrop = longevityScore >= 88 ? 1 : 2;
      } else if (ceilingRefAge >= 33) {
        minAnnualOvrDrop = longevityScore >= 85 && Math.random() < 0.45 ? 0 : 1;
      } else if (customPeak && age > customPeak.peakEndAge) {
        minAnnualOvrDrop = 1;
      }
    }
    const maxAllowedVeteranOvr = Math.min(
      ageMaxOvrCeiling,
      Math.max(54, initialOvr - minAnnualOvrDrop),
    );
    if (postAttrOvr > maxAllowedVeteranOvr) {
      syncAttributesToTargetOvr(player, maxAllowedVeteranOvr, ageMaxOvrCeiling);
    }
  }

  const updatedOvr = calculateOvr(player.attributes, pos);
  const ovrChange = updatedOvr - initialOvr;

  let milestoneText = "";
  if (ovrChange >= 3) {
    milestoneText = `🚀 EXPLOSIVE DEVELOPMENT (+${ovrChange} OVR -> ${updatedOvr} OVR): Key positional attributes surged toward your ${dynPot} POT ceiling!`;
  } else if (ovrChange >= 1) {
    milestoneText = `📈 SOLID PROGRESSION (+${ovrChange} OVR -> ${updatedOvr} OVR): Steady first-team growth across core positional attributes.`;
  } else if (ovrChange === 0 && age >= 30) {
    milestoneText = `🍷 VINTAGE EXCELLENCE (${updatedOvr} OVR): Maintained peak standards through elite tactical reading and consistency.`;
  } else if (ovrChange <= -1) {
    milestoneText = `📉 VETERAN ADJUSTMENT (${ovrChange} OVR -> ${updatedOvr} OVR): Physical attributes adjusted with age.`;
  }

  return {
    initialOvr,
    updatedOvr,
    ovrChange,
    milestoneText,
  };
}

export function selectRealisticTransferClub(
  currentClub: any,
  activeClubs: any[],
  opts: {
    playerOvr: number;
    dynamicPot: number;
    age: number;
    year: number;
    playerNation?: string;
    careerArc?: "stepping_stone" | "one_club" | "journeyman" | "late_bloomer" | "loan_to_star";
    parentClub?: any | null;
    seasonsOnLoan?: number;
    seasonsAtClub?: number;
    contractYearsRemaining?: number;
    seasonsWithoutMajorTrophy?: number;
    careerTransfersCount?: number;
    previousClubs?: string[];
    isScenarioStartClub?: boolean;
    wonMajorTrophyLastSeason?: boolean;
    isTimeTravelCareer?: boolean;
    isSeverelyInjured?: boolean;
  }
): {
  nextClub: any;
  transferred: boolean;
  isLoanMove: boolean;
  isLoanReturn: boolean;
  isFreeTransfer?: boolean;
  contractLength?: number;
  reason: string;
} {
  if (!activeClubs || activeClubs.length === 0) {
    return { nextClub: currentClub, transferred: false, isLoanMove: false, isLoanReturn: false, reason: "" };
  }

  const {
    playerOvr,
    dynamicPot,
    age,
    year,
    playerNation = "",
    careerArc = "stepping_stone",
    parentClub,
    seasonsOnLoan = 1,
    seasonsAtClub = 2,
    contractYearsRemaining = 2,
    seasonsWithoutMajorTrophy = 0,
    careerTransfersCount = 0,
    previousClubs = [],
    isScenarioStartClub = false,
    wonMajorTrophyLastSeason = false,
    isTimeTravelCareer = false,
    isSeverelyInjured = false,
  } = opts;

  // 1. One-Club Legend stays loyal
  if (careerArc === "one_club") {
    return { nextClub: currentClub, transferred: false, isLoanMove: false, isLoanReturn: false, reason: "One-Club Loyalty" };
  }

  // Helper to classify any league into its global transfer region
  const getTransferLeagueRegion = (
    leagueName: string
  ): "EUROPE" | "SOUTH_AMERICA" | "NORTH_AMERICA" | "ASIA" | "AFRICA" => {
    const l = (leagueName || "").toLowerCase();
    if (
      l.includes("brasileir") ||
      l.includes("série b") ||
      l.includes("primera divisi") ||
      l.includes("primera nacional") ||
      l.includes("uruguay") ||
      l.includes("chile") ||
      l.includes("colombia") ||
      l.includes("peru") ||
      l.includes("ecuador") ||
      l.includes("paraguay") ||
      l.includes("argentina") ||
      l.includes("brazil")
    ) {
      return "SOUTH_AMERICA";
    }
    if (
      l.includes("mls") ||
      l.includes("major league soccer") ||
      l.includes("nasl") ||
      l.includes("usl") ||
      l.includes("liga mx") ||
      l.includes("mexico") ||
      l.includes("concacaf")
    ) {
      return "NORTH_AMERICA";
    }
    if (
      l.includes("saudi") ||
      l.includes("qatar") ||
      l.includes("uae") ||
      l.includes("emirates") ||
      l.includes("csl") ||
      l.includes("chinese") ||
      l.includes("j1") ||
      l.includes("j2") ||
      l.includes("j-league") ||
      l.includes("k league") ||
      l.includes("k-league") ||
      l.includes("a-league") ||
      l.includes("japan") ||
      l.includes("korea") ||
      l.includes("australia") ||
      l.includes("persian") ||
      l.includes("iran")
    ) {
      return "ASIA";
    }
    if (
      l.includes("egypt") ||
      l.includes("moroc") ||
      l.includes("tunis") ||
      l.includes("algeria") ||
      l.includes("south african") ||
      l.includes("psl") ||
      l.includes("congo") ||
      l.includes("linafoot") ||
      l.includes("caf")
    ) {
      return "AFRICA";
    }
    return "EUROPE";
  };

  const currentRegion = getTransferLeagueRegion(currentClub?.league || "");
  const hasPlayedInEurope =
    currentRegion === "EUROPE" ||
    previousClubs.some((clubName) => {
      const found = activeClubs.find((c) => c.name === clubName);
      return found ? getTransferLeagueRegion(found.league) === "EUROPE" : false;
    });

  // Strict Rule: Once a veteran (age >= 30) is outside Europe (Asia, MLS/NASL/Liga MX, South America, Africa),
  // they NEVER transfer back to Europe.
  const isPostEuropeVeteran = age >= 30 && currentRegion !== "EUROPE";

  // Clamp effective OVR against clubExpectedOvr (which scales 57–86) so 87–99 OVR superstars match Tier 1 giants
  const effectiveTargetOvr = Math.min(86, playerOvr);

  // 2. If currently out on loan and evaluating loan return / post-loan pathway
  if (parentClub && parentClub.name !== currentClub?.name) {
    const resolvedParent = activeClubs.find((c) => c.name === parentClub.name) || parentClub;
    const parentStd = getLeagueAndClubStandard(resolvedParent, year);
    const parentRegion = getTransferLeagueRegion(resolvedParent.league);
    const readyForParent = playerOvr >= parentStd.clubExpectedOvr - 3;

    if (readyForParent || (age <= 21 && seasonsOnLoan >= 2)) {
      return {
        nextClub: resolvedParent,
        transferred: true,
        isLoanMove: false,
        isLoanReturn: true,
        isFreeTransfer: false,
        contractLength: 4,
        reason: `Returned from loan at ${currentClub?.name || "loan club"} ready to compete for a starting spot at ${resolvedParent.name}`,
      };
    }

    // If age >= 22 and still well below parent club standard, make a permanent move to a club suited to playerOvr
    if (age >= 22 && playerOvr < parentStd.clubExpectedOvr - 3) {
      const permCandidates = activeClubs.filter((c) => {
        if (!c?.name || c.name === resolvedParent.name) return false;
        const candRegion = getTransferLeagueRegion(c.league);
        if (parentRegion === "EUROPE" && candRegion !== "EUROPE") return false;
        const std = getLeagueAndClubStandard(c, year);
        return std.clubExpectedOvr >= Math.max(60, effectiveTargetOvr - 2) && std.clubExpectedOvr <= Math.min(84, effectiveTargetOvr + 1);
      });
      if (permCandidates.length > 0) {
        const picked = permCandidates[Math.floor(Math.random() * permCandidates.length)];
        return {
          nextClub: picked,
          transferred: true,
          isLoanMove: false,
          isLoanReturn: false,
          isFreeTransfer: false,
          contractLength: 4,
          reason: `Completed permanent transfer from ${resolvedParent.name} to ${picked.name} following loan spell`,
        };
      }
      return {
        nextClub: resolvedParent,
        transferred: true,
        isLoanMove: false,
        isLoanReturn: true,
        isFreeTransfer: false,
        contractLength: 3,
        reason: `Returned to parent club ${resolvedParent.name} upon loan completion`,
      };
    }

    // Youngster (< 22) after 1 loan season still developing stays on loan a 2nd year
    return {
      nextClub: currentClub,
      transferred: false,
      isLoanMove: false,
      isLoanReturn: false,
      reason: `Extended developmental loan at ${currentClub?.name}`,
    };
  }

  const currentStd = getLeagueAndClubStandard(currentClub, year);
  const ovrVsClub = playerOvr - currentStd.clubExpectedOvr;
  const currentLeagueLower = (currentClub?.league || "").toLowerCase();

  // 2B. Reserve / B-Team Senior First-Team Promotion & Graduation Rule
  // Players at Barça Atlètic / Barcelona B, Real Madrid Castilla, Juventus Next Gen, Bayern II, Jong Ajax, etc.
  // automatically earn promotion to their parent senior club once they hit 75+ OVR (or 72+ OVR at age 20+),
  // or graduate to another senior club by age 21–22 so no player stays at a B-team in their prime.
  if (isReserveOrBTeam(currentClub?.name)) {
    const parentName = getReserveParentClubName(currentClub?.name);
    const parentClub = parentName
      ? activeClubs.find((c) => c?.name?.toLowerCase() === parentName.toLowerCase())
      : undefined;

    if (parentClub && (playerOvr >= 75 || (age >= 20 && playerOvr >= 72))) {
      return {
        nextClub: parentClub,
        transferred: true,
        isLoanMove: false,
        isLoanReturn: false,
        isFreeTransfer: true,
        contractLength: age <= 21 ? 5 : 4,
        reason: `Earned first-team promotion from ${currentClub.name} to the ${parentClub.name} senior squad`,
      };
    }

    if (age >= 21 && (seasonsAtClub >= 2 || age >= 22)) {
      const seniorGradPool = activeClubs.filter((c) => {
        if (!c?.name || c.name === currentClub?.name || isReserveOrBTeam(c.name)) return false;
        const candRegion = getTransferLeagueRegion(c.league);
        if (candRegion !== currentRegion) return false;
        const std = getLeagueAndClubStandard(c, year);
        return (
          std.clubExpectedOvr >= Math.max(66, effectiveTargetOvr - 3) &&
          std.clubExpectedOvr <= Math.min(82, effectiveTargetOvr + 2)
        );
      });
      if (seniorGradPool.length > 0) {
        const pickedSenior = seniorGradPool[Math.floor(Math.random() * seniorGradPool.length)];
        return {
          nextClub: pickedSenior,
          transferred: true,
          isLoanMove: false,
          isLoanReturn: false,
          isFreeTransfer: true,
          contractLength: 3,
          reason: `Graduated from ${currentClub.name} to join ${pickedSenior.name} (${pickedSenior.league}) for senior football`,
        };
      }
    }
  }

  // 3. Developmental Loan check for young prospects (age <= 21) out of depth at strong clubs
  if (age <= 21 && ovrVsClub <= -4 && currentStd.clubExpectedOvr >= 77) {
    const loanCandidates = activeClubs.filter((c) => {
      if (!c?.name || c.name === currentClub?.name) return false;
      if (playerOvr >= 73 && isReserveOrBTeam(c.name)) return false;
      const candRegion = getTransferLeagueRegion(c.league);
      // Keep loans in the same region (European prospects loan within Europe)
      if (candRegion !== currentRegion) return false;
      const std = getLeagueAndClubStandard(c, year);
      return std.clubExpectedOvr >= Math.max(62, effectiveTargetOvr - 2) && std.clubExpectedOvr <= Math.min(80, effectiveTargetOvr + 1);
    });
    if (loanCandidates.length > 0) {
      const picked = loanCandidates[Math.floor(Math.random() * loanCandidates.length)];
      return {
        nextClub: picked,
        transferred: true,
        isLoanMove: true,
        isLoanReturn: false,
        isFreeTransfer: false,
        contractLength: 1,
        reason: `Joined ${picked.name} (${picked.league}) on a season-long developmental loan from ${currentClub.name} for first-team minutes`,
      };
    }
  }

  // 4. Time Traveler / What-If Scenario Initial Club Commitment
  if (isScenarioStartClub) {
    const minScenarioTenure = ovrVsClub >= 6 ? 2 : 3;
    if (seasonsAtClub < minScenarioTenure) {
      return { nextClub: currentClub, transferred: false, isLoanMove: false, isLoanReturn: false, reason: "" };
    }
  }

  // 5. Minimum Contract Tenure Guard (avoid chaotic back-to-back annual permanent transfers)
  const isExtremeMismatch = ovrVsClub >= 7 || ovrVsClub <= -7;
  if (seasonsAtClub < 2 && !isExtremeMismatch) {
    return { nextClub: currentClub, transferred: false, isLoanMove: false, isLoanReturn: false, reason: "" };
  }

  // 5B. Post-Europe Veteran Stability Guard:
  // Once a veteran (age >= 30) is in Saudi Pro League, MLS, NASL, J1 League, or South America,
  // they usually stay at that club until retirement unless their contract expires after 2+ seasons.
  if (isPostEuropeVeteran) {
    if (contractYearsRemaining > 1 || seasonsAtClub < 2 || Math.random() < 0.72) {
      return { nextClub: currentClub, transferred: false, isLoanMove: false, isLoanReturn: false, reason: "" };
    }
  }

  // 5C. Young Non-European Talent Export to Europe (South America / North America / Asia / Africa -> Europe)
  // Models South American, Asian, African, and North American breakout stars moving to Europe at age 18–26
  // (after 1955; in 1950s–1960s Brazil/Argentina legends like Pelé could stay longer unless ovrVsClub >= 5 or year >= 1975)
  if (
    currentRegion !== "EUROPE" &&
    !hasPlayedInEurope &&
    age <= 27 &&
    playerOvr >= 76 &&
    seasonsAtClub >= 2
  ) {
    const isClassicSouthAmericaStayEra =
      currentRegion === "SOUTH_AMERICA" && year < 1978 && playerOvr >= 84;
    const exportToEuropeChance = isClassicSouthAmericaStayEra
      ? 0.25
      : playerOvr >= 82
        ? 0.85
        : 0.72;

    if (Math.random() < exportToEuropeChance) {
      const europeanGatewayLeagues = [
        "primeira liga",
        "eredivisie",
        "la liga",
        "serie a",
        "premier league",
        "first division",
        "bundesliga",
        "ligue 1",
        "division 1",
      ];
      const euroPool = activeClubs.filter((c) => {
        if (!c?.name || getTransferLeagueRegion(c.league) !== "EUROPE") return false;
        const std = getLeagueAndClubStandard(c, year);
        if (std.divisionLevel !== 1) return false;
        const l = (c.league || "").toLowerCase();
        const isGateway = europeanGatewayLeagues.some((g) => l.includes(g));
        if (!isGateway) return false;
        if (playerOvr >= 84) {
          return std.clubExpectedOvr >= 82;
        }
        return std.clubExpectedOvr >= Math.max(74, effectiveTargetOvr - 2) && std.clubExpectedOvr <= Math.min(84, effectiveTargetOvr + 2);
      });

      if (euroPool.length > 0) {
        const sortedEuro = [...euroPool].sort((a, b) => (b.reputation || 80) - (a.reputation || 80));
        const topSlice = sortedEuro.slice(0, Math.min(8, sortedEuro.length));
        const chosen = topSlice[Math.floor(Math.random() * topSlice.length)];
        return {
          nextClub: chosen,
          transferred: true,
          isLoanMove: false,
          isLoanReturn: false,
          isFreeTransfer: false,
          contractLength: age <= 22 ? 5 : 4,
          reason: `Completed a landmark move to European football with ${chosen.name} (${chosen.league}) after breaking out at ${currentClub.name}`,
        };
      }
    }
  }

  // 6. Standard Career Pacing Cap (aim for 2–4 meaningful moves in standard careers; journeymen can make 5–7)
  const maxTypicalMoves = careerArc === "journeyman" ? 7 : 4;
  const reachedTypicalMoveCap = careerTransfersCount >= maxTypicalMoves;

  // 7. Evaluate Realistic Transfer Triggers FIRST (before any late-career wave)
  let shouldTransfer = false;
  let targetClubOvrMin = Math.max(60, effectiveTargetOvr - 2);
  let targetClubOvrMax = Math.min(86, effectiveTargetOvr + 2);
  let preferDevelopmentalOrSteppingStone = false;
  let preferTwilightLeague = false;
  let preferDifferentLeague = false;
  let preferEliteGiant = false;
  let isFreeTransfer = false;
  let transferTriggerReason = "";

  if (ovrVsClub >= 4 && currentStd.clubExpectedOvr < 84 && !isPostEuropeVeteran) {
    // Trigger A: Outgrew current club -> Stepping-stone or Blockbuster upward jump!
    const jumpChance =
      ovrVsClub >= 6
        ? 0.90
        : careerArc === "journeyman"
          ? 0.88
          : reachedTypicalMoveCap
            ? 0.45
            : 0.80;
    shouldTransfer = Math.random() < jumpChance;

    if (playerOvr >= 84) {
      targetClubOvrMin = Math.max(82, currentStd.clubExpectedOvr + 2);
      targetClubOvrMax = 86;
      preferEliteGiant = playerOvr >= 86;
      preferDifferentLeague = Math.random() < 0.72;
      transferTriggerReason =
        playerOvr >= 87
          ? `Completed a blockbuster superstar transfer after outgrowing ${currentClub.name}`
          : `Earned a marquee step-up transfer after starring at ${currentClub.name}`;
    } else {
      targetClubOvrMin = Math.min(83, Math.max(currentStd.clubExpectedOvr + 2, effectiveTargetOvr - 1));
      targetClubOvrMax = Math.min(85, Math.max(targetClubOvrMin + 2, effectiveTargetOvr + 2));
      preferDevelopmentalOrSteppingStone = playerOvr <= 81;
      preferDifferentLeague = Math.random() < 0.60;
      transferTriggerReason = `Earned a stepping-stone transfer after outperforming expectations at ${currentClub.name}`;
    }
  } else if (
    playerOvr >= 85 &&
    age >= 23 &&
    age <= 30 &&
    seasonsAtClub >= 3 &&
    seasonsWithoutMajorTrophy >= 3 &&
    !reachedTypicalMoveCap
  ) {
    // Trigger B: Superstar Trophy Drought / Ambition Move (3+ trophy-less seasons in prime)
    shouldTransfer = Math.random() < 0.72;
    targetClubOvrMin = 83;
    targetClubOvrMax = 86;
    preferEliteGiant = true;
    preferDifferentLeague = Math.random() < 0.75;
    // Free ONLY if post-Bosman (1996+) AND genuinely out of contract; players with 1+ year left command a transfer fee
    isFreeTransfer = year >= 1996 && contractYearsRemaining <= 0;
    transferTriggerReason = `Sought a major silverware challenge after a ${seasonsWithoutMajorTrophy}-season trophy drought at ${currentClub.name}`;
  } else if (
    contractYearsRemaining <= 1 &&
    seasonsAtClub >= 3 &&
    age >= 22 &&
    age <= 31 &&
    !reachedTypicalMoveCap &&
    !isPostEuropeVeteran
  ) {
    // Trigger C: Final Year of Contract (Paid Cut-Price Sale) or Post-Bosman Free Expiry (0 years left)
    const isPostBosman = year >= 1996;
    const isGenuineExpiry = isPostBosman && contractYearsRemaining <= 0;
    const happyWinningAtGiant =
      currentStd.clubExpectedOvr >= 83 &&
      (wonMajorTrophyLastSeason || seasonsWithoutMajorTrophy <= 1) &&
      ovrVsClub >= -2;

    if (happyWinningAtGiant) {
      if (age >= 27 && careerTransfersCount < 2 && Math.random() < 0.24) {
        shouldTransfer = true;
        targetClubOvrMin = 83;
        targetClubOvrMax = 86;
        preferEliteGiant = true;
        preferDifferentLeague = true;
        isFreeTransfer = isGenuineExpiry;
        transferTriggerReason = isFreeTransfer
          ? `Left ${currentClub.name} on a landmark Bosman free transfer to conquer a new league`
          : `Completed a high-profile prime transfer from ${currentClub.name} for a fresh challenge`;
      }
    } else {
      const moveProb = careerTransfersCount === 0 && age >= 24 ? 0.72 : 0.54;
      if (Math.random() < moveProb) {
        shouldTransfer = true;
        targetClubOvrMin = Math.max(68, effectiveTargetOvr - 1);
        targetClubOvrMax = Math.min(86, effectiveTargetOvr + 2);
        preferEliteGiant = playerOvr >= 86;
        preferDifferentLeague = Math.random() < 0.68;
        isFreeTransfer = isGenuineExpiry;
        transferTriggerReason = isFreeTransfer
          ? `Departed ${currentClub.name} at the end of contract on a Bosman free transfer`
          : contractYearsRemaining <= 0 && !isPostBosman
            ? `Departed ${currentClub.name} in a pre-Bosman tribunal compensation transfer`
            : `Entered final year of contract at ${currentClub.name} and secured a paid transfer`;
      }
    }
  } else if (
    playerOvr >= 86 &&
    age >= 24 &&
    age <= 29 &&
    seasonsAtClub >= 4 &&
    careerTransfersCount < (careerArc === "journeyman" ? 5 : 2)
  ) {
    // Trigger D: Landmark Galáctico / Era-Defining Prime Move after 4+ years at one club
    const galacticoChance = careerArc === "journeyman" ? 0.48 : 0.20;
    if (Math.random() < galacticoChance) {
      shouldTransfer = true;
      targetClubOvrMin = 83;
      targetClubOvrMax = 86;
      preferEliteGiant = true;
      preferDifferentLeague = true;
      transferTriggerReason = `Completed a world-headline Galáctico transfer from ${currentClub.name}`;
    }
  } else if (age >= 31 && (ovrVsClub <= -3 || (age >= 33 && contractYearsRemaining <= 1 && seasonsAtClub >= 2))) {
    // Trigger E: Veteran Step-Down or Twilight League Move
    const vetChance = ovrVsClub <= -4 ? 0.82 : age >= 34 ? 0.68 : 0.52;
    if (Math.random() < vetChance) {
      shouldTransfer = true;
      targetClubOvrMin = Math.max(62, effectiveTargetOvr - 3);
      targetClubOvrMax = Math.min(83, Math.max(67, effectiveTargetOvr + 1));
      preferTwilightLeague = age >= 34 && playerOvr <= 80;
      // Veterans under 2+ year contracts or in pre-Bosman eras still command modest transfer fees
      isFreeTransfer =
        year >= 1996
          ? contractYearsRemaining <= 0 || (age >= 34 && contractYearsRemaining <= 1 && Math.random() < 0.55)
          : age >= 35 && contractYearsRemaining <= 0;
      transferTriggerReason = preferTwilightLeague
        ? `Made a late-career move from ${currentClub.name} to prolong starting career`
        : `Transferred from ${currentClub.name} to maintain regular first-team football`;
    }
  } else if (ovrVsClub <= -4 && age >= 22 && age <= 30 && seasonsAtClub >= 2) {
    // Trigger F: Out of depth in prime years -> move to a club where player is a Key Starter
    shouldTransfer = Math.random() < 0.80;
    targetClubOvrMin = Math.max(60, effectiveTargetOvr - 2);
    targetClubOvrMax = Math.min(84, effectiveTargetOvr + 1);
    preferDifferentLeague = Math.random() < 0.55;
    transferTriggerReason = `Moved from ${currentClub.name} in search of guaranteed first-team starts`;
  } else if (careerArc === "journeyman" && seasonsAtClub >= 2 && Math.random() < 0.42 && !isPostEuropeVeteran) {
    // Trigger G: Journeyman cross-league adventure
    shouldTransfer = true;
    targetClubOvrMin = Math.max(64, effectiveTargetOvr - 2);
    targetClubOvrMax = Math.min(86, effectiveTargetOvr + 2);
    preferDifferentLeague = true;
    transferTriggerReason = `Continued journeyman career with a move from ${currentClub.name}`;
  }

  if (!shouldTransfer) {
    return { nextClub: currentClub, transferred: false, isLoanMove: false, isLoanReturn: false, reason: "" };
  }

  // Block ALL previous clubs during prime years so players never repeatedly transfer back to the exact same teams
  const allPreviousClubNames = new Set((previousClubs || []).map((n) => (n || "").trim()));
  const recentClubs = previousClubs.slice(-2);

  // 8. Era-Authentic Late-Career Destination Waves (ONLY evaluated AFTER shouldTransfer is true, and with balanced probabilities!)
  const isReadyForLateCareerWave =
    currentRegion === "EUROPE" &&
    seasonsAtClub >= 2 &&
    (age >= 34 || (age >= 32 && playerOvr < 80 && contractYearsRemaining <= 1));

  if (isReadyForLateCareerWave) {
    const isLateCareerFreeEligible =
      year >= 1996
        ? contractYearsRemaining <= 0 || (age >= 35 && contractYearsRemaining <= 1)
        : age >= 35 && contractYearsRemaining <= 0;

    const isSouthAmericanPlayer = [
      "Brazil",
      "Argentina",
      "Uruguay",
      "Colombia",
      "Chile",
      "Paraguay",
      "Peru",
      "Ecuador",
    ].includes(playerNation);

    // 8A. South American Romantic Homecoming (For South American veterans age 33+)
    if (isSouthAmericanPlayer && Math.random() < 0.35) {
      const targetHomeLeague = playerNation === "Brazil" ? "brasileir" : "primera divisi";
      const saGiants = activeClubs.filter((c) => {
        if (!c?.name || c.name === currentClub?.name || recentClubs.includes(c.name)) return false;
        const l = (c.league || "").toLowerCase();
        return l.includes(targetHomeLeague) && (c.reputation || 75) >= 78;
      });
      if (saGiants.length > 0) {
        const sorted = [...saGiants].sort((a, b) => (b.reputation || 80) - (a.reputation || 80));
        const topPool = sorted.slice(0, Math.min(6, sorted.length));
        const chosen = topPool[Math.floor(Math.random() * topPool.length)];
        return {
          nextClub: chosen,
          transferred: true,
          isLoanMove: false,
          isLoanReturn: false,
          isFreeTransfer: isLateCareerFreeEligible,
          contractLength: 2,
          reason: `Completed an emotional South American homecoming to ${chosen.name} (${chosen.league})`,
        };
      }
    }

    // 8B. Modest Late-Career Sunset Roll (~12% Saudi in 2023+, ~12% MLS in 2007+) so most veterans still finish in Europe (Serie A, Primeira Liga, La Liga, etc.)
    const sunsetRoll = Math.random();
    if (year >= 2023 && playerOvr >= 76 && age >= 34 && sunsetRoll < 0.12) {
      const saudiMarqueeNames = ["Al-Hilal", "Al-Nassr", "Al-Ittihad", "Al-Ahli", "Al-Qadsiah", "Al-Shabab", "Al-Ettifaq"];
      const saudiClubs = activeClubs.filter(
        (c) =>
          c?.name &&
          c.name !== currentClub?.name &&
          !allPreviousClubNames.has(c.name) &&
          (c.league || "").toLowerCase().includes("saudi pro") &&
          saudiMarqueeNames.includes(c.name)
      );
      if (saudiClubs.length > 0) {
        const chosen = saudiClubs[Math.floor(Math.random() * saudiClubs.length)];
        return {
          nextClub: chosen,
          transferred: true,
          isLoanMove: false,
          isLoanReturn: false,
          isFreeTransfer: isLateCareerFreeEligible,
          contractLength: 2,
          reason: `Accepted a late-career marquee contract in the Saudi Pro League with ${chosen.name}`,
        };
      }
    } else if (year >= 2007 && playerOvr >= 75 && age >= 34 && sunsetRoll >= 0.12 && sunsetRoll < 0.24) {
      const marqueeMlsNames = [
        "Inter Miami",
        "LA Galaxy",
        "LAFC",
        "New York City FC",
        "Red Bull New York",
        "Seattle Sounders",
        "Atlanta United",
        "Toronto FC",
      ];
      const mlsClubs = activeClubs.filter(
        (c) =>
          c?.name &&
          c.name !== currentClub?.name &&
          !allPreviousClubNames.has(c.name) &&
          ((c.league || "").toLowerCase() === "mls" || (c.league || "").toLowerCase().includes("major league soccer")) &&
          marqueeMlsNames.includes(c.name)
      );
      if (mlsClubs.length > 0) {
        const chosen = mlsClubs[Math.floor(Math.random() * mlsClubs.length)];
        return {
          nextClub: chosen,
          transferred: true,
          isLoanMove: false,
          isLoanReturn: false,
          isFreeTransfer: isLateCareerFreeEligible,
          contractLength: 2,
          reason: `Signed a late-career Designated Player contract in MLS with ${chosen.name}`,
        };
      }
    }
  }

  const nationLower = (playerNation || "").toLowerCase();
  const isAfricanPlayer = [
    "egypt",
    "morocco",
    "tunisia",
    "algeria",
    "senegal",
    "nigeria",
    "ghana",
    "ivory coast",
    "côte d'ivoire",
    "cameroon",
    "mali",
    "south africa",
    "burkina faso",
    "guinea",
    "congo",
    "dr congo",
    "zambia",
    "gabon",
  ].includes(nationLower);
  const isNorthAmericanPlayer = ["usa", "united states", "canada", "mexico", "costa rica", "jamaica", "honduras", "panama"].includes(nationLower);
  const isMiddleEasternOrAsianPlayer = [
    "saudi arabia",
    "qatar",
    "uae",
    "iran",
    "iraq",
    "jordan",
    "japan",
    "south korea",
    "china",
    "india",
    "australia",
    "uzbekistan",
  ].includes(nationLower);

  // Determine whether candidate club is allowed under strict regional & historical transfer rules
  const isCandidateRegionAllowed = (candClub: { name: string; league?: string; ovr?: number }): boolean => {
    if (isReserveOrBTeam(candClub.name) && (age >= 20 || playerOvr >= 73)) return false;

    const l = (candClub.league || "").toLowerCase();
    const candRegion = getTransferLeagueRegion(candClub.league);

    // Block Egyptian, Moroccan, Tunisian, Algerian, and South African leagues for non-African players
    if (
      (l.includes("egypt") || l.includes("morocc") || l.includes("botola") || l.includes("tunis") || l.includes("algeri") || l.includes("south african")) &&
      !isAfricanPlayer &&
      currentRegion !== "AFRICA"
    ) {
      return false;
    }

    // Block USL Championship and Saudi First Division for non-domestic players
    if ((l.includes("usl") && !isNorthAmericanPlayer) || (l.includes("saudi first") && !isMiddleEasternOrAsianPlayer)) {
      return false;
    }

    // Block Persian Gulf, UAE, Qatar, Indian, Chinese leagues for non-Asian players unless age >= 35 veteran
    if (
      (l.includes("persian gulf") || l.includes("iran") || l.includes("uae") || l.includes("qatar") || l.includes("indian") || l.includes("chinese")) &&
      !isMiddleEasternOrAsianPlayer &&
      age < 35
    ) {
      return false;
    }

    // Historical active era checks
    if (l.includes("saudi") && year < 2023 && !currentLeagueLower.includes("saudi") && !isMiddleEasternOrAsianPlayer) return false;
    if ((l === "mls" || l.includes("major league soccer") || l.includes("usl")) && year < 1996) return false;
    if (l.includes("nasl") && (year < 1968 || year > 1984)) return false;

    // Restrict Saudi Pro League & MLS moves for non-domestic players to age >= 34 veterans
    if ((l.includes("saudi") || l === "mls" || l.includes("major league soccer")) && age < 34) {
      if (l.includes("saudi") && !isMiddleEasternOrAsianPlayer) return false;
      if ((l === "mls" || l.includes("major league soccer")) && !isNorthAmericanPlayer) return false;
    }

    // RULE 1: Post-Europe Veteran Lock (age >= 30 already in Asia/Americas/Africa NEVER returns to Europe)
    if (isPostEuropeVeteran) {
      if (candRegion === "EUROPE") return false;
      return candRegion === currentRegion;
    }

    // RULE 2: Prime European Lock (Players in Europe or who have played in Europe stay in Europe until age 34+)
    if (hasPlayedInEurope && (age < 34 || playerOvr >= 80)) {
      return candRegion === "EUROPE";
    }

    // RULE 3: Non-European youth/prime player (not yet in Europe)
    if (!hasPlayedInEurope && age < 32) {
      if (playerOvr >= 74) {
        return candRegion === "EUROPE" || candRegion === currentRegion;
      }
      return candRegion === currentRegion;
    }

    return true;
  };

  // Prime-Age Tier 2 / Division 2 Protection Gate:
  // Block players under age 32 from dropping into Tier 2+ / second-division clubs unless severely injured.
  const isPrimeTier2DropBlocked = (candClub: any, candStd: ReturnType<typeof getLeagueAndClubStandard>): boolean => {
    if (age >= 32 || isSeverelyInjured) return false;

    const candTier = typeof candClub?.tier === "number" ? candClub.tier : 2;
    const isSecondDivOrLower = candStd.divisionLevel >= 2;

    // 1. Any established top-flight or prime player (73+ OVR or already in Div 1) cannot drop to Div 2+
    if (isSecondDivOrLower && (currentStd.divisionLevel === 1 || playerOvr >= 73)) {
      return true;
    }

    // 2. Prime elite stars (85+ OVR, or 83+ OVR at a Tier 1 giant) cannot drop to Tier 2+ clubs
    if ((playerOvr >= 85 || (currentClub?.tier === 1 && playerOvr >= 83)) && candTier >= 2) {
      return true;
    }

    // 3. Prime top-flight starters (78+ OVR) cannot drop into Tier 3+ clubs
    if (playerOvr >= 78 && candTier >= 3) {
      return true;
    }

    return false;
  };

  const candidates = activeClubs.filter((c) => {
    if (!c?.name || c.name === currentClub?.name) return false;
    // Prevent re-signing with ANY former club before age 33
    if (age < 33 && allPreviousClubNames.has(c.name.trim())) return false;
    if (age >= 33 && recentClubs.includes(c.name)) return false;
    if (!isCandidateRegionAllowed(c)) return false;

    const l = (c.league || "").toLowerCase();
    const std = getLeagueAndClubStandard(c, year);
    if (isPrimeTier2DropBlocked(c, std)) return false;

    const eraProf = getHistoricalClubEraProfile(c.name, year, c.tier, c.reputation);
    const fitsOvr = std.clubExpectedOvr >= targetClubOvrMin && std.clubExpectedOvr <= targetClubOvrMax;
    if (!fitsOvr) return false;

    if ((isTimeTravelCareer || year < 2018) && playerOvr >= 86 && eraProf.isPreTakeoverOrRebuild && eraProf.clubPower < 85) {
      return false;
    }

    if (preferEliteGiant) {
      if (eraProf.isPreTakeoverOrRebuild) return false;
      return (
        getTransferLeagueRegion(c.league) === "EUROPE" &&
        std.divisionLevel === 1 &&
        (std.clubExpectedOvr >= 82 || eraProf.reputation >= 87)
      );
    }

    if (preferTwilightLeague) {
      return (
        l.includes("serie a") ||
        l.includes("la liga") ||
        l.includes("primeira liga") ||
        l.includes("eredivisie") ||
        l.includes("ligue 1") ||
        l.includes("süper lig") ||
        (year >= 1996 && age >= 34 && (l.includes("mls") || l.includes("major league soccer"))) ||
        (year >= 2023 && age >= 34 && l.includes("saudi")) ||
        (year >= 1968 && year <= 1984 && age >= 34 && l.includes("nasl")) ||
        ((age >= 32 || isSeverelyInjured) && std.divisionLevel <= 2)
      );
    }

    if (preferDevelopmentalOrSteppingStone && dynamicPot >= 84 && age <= 23) {
      return std.divisionLevel === 1 && std.clubExpectedOvr >= 75 && std.clubExpectedOvr <= 82;
    }

    return true;
  });

  let pool = candidates;

  if (pool.length === 0) {
    pool = activeClubs.filter((c) => {
      if (!c?.name || c.name === currentClub?.name) return false;
      if (age < 33 && allPreviousClubNames.has(c.name.trim())) return false;
      if (!isCandidateRegionAllowed(c)) return false;

      const std = getLeagueAndClubStandard(c, year);
      if (isPrimeTier2DropBlocked(c, std)) return false;

      const eraProf = getHistoricalClubEraProfile(c.name, year, c.tier, c.reputation);
      if (playerOvr >= 87) {
        if (eraProf.isPreTakeoverOrRebuild && eraProf.clubPower < 85) return false;
        return std.divisionLevel === 1 && std.clubExpectedOvr >= 81;
      }
      return Math.abs(std.clubExpectedOvr - effectiveTargetOvr) <= 3;
    });
  }

  if (pool.length === 0) {
    return { nextClub: currentClub, transferred: false, isLoanMove: false, isLoanReturn: false, reason: "" };
  }

  if (preferDifferentLeague || careerArc === "journeyman") {
    const diffLeaguePool = pool.filter((c) => c.league !== currentClub?.league);
    if (diffLeaguePool.length > 0) {
      pool = diffLeaguePool;
    }
  }

  // Stratify European selection across Spain, England, Italy, Germany, France, Portugal, and Netherlands
  // so players don't get funneled into the exact same 4-6 teams every career!
  const coreEuroLeagueKeys = [
    "la liga",
    "premier league",
    "serie a",
    "bundesliga",
    "ligue 1",
    "primeira liga",
    "eredivisie",
  ];

  let chosen = pool[Math.floor(Math.random() * pool.length)];
  if (playerOvr >= 84 && pool.length > 1) {
    const sortedByEraPower = [...pool].sort((a, b) => {
      const pA = getHistoricalClubEraProfile(a.name, year, a.tier, a.reputation).clubPower;
      const pB = getHistoricalClubEraProfile(b.name, year, b.tier, b.reputation).clubPower;
      return pB - pA;
    });

    // Build a league-diverse elite shortlist (up to 3 top clubs per major European league)
    const diverseShortlist: any[] = [];
    const leagueCounts: Record<string, number> = {};
    for (const cand of sortedByEraPower) {
      const l = (cand.league || "").toLowerCase();
      const matchedKey = coreEuroLeagueKeys.find((k) => l.includes(k)) || l;
      const count = leagueCounts[matchedKey] || 0;
      if (count < 3) {
        diverseShortlist.push(cand);
        leagueCounts[matchedKey] = count + 1;
      }
      if (diverseShortlist.length >= 14) break;
    }

    const topSlice = diverseShortlist.length > 0 ? diverseShortlist : sortedByEraPower.slice(0, Math.min(12, sortedByEraPower.length));
    chosen = topSlice[Math.floor(Math.random() * topSlice.length)];
  } else if (pool.length > 2) {
    // Group non-superstar European pool by league first so smaller leagues with 18-24 teams don't out-weight others
    const byLeague = new Map<string, any[]>();
    for (const cand of pool) {
      const lKey = (cand.league || "other").toLowerCase();
      if (!byLeague.has(lKey)) byLeague.set(lKey, []);
      byLeague.get(lKey)!.push(cand);
    }
    const leagueBuckets = Array.from(byLeague.entries());
    // Weight core European leagues higher for European/global careers
    const weightedBuckets: any[][] = [];
    for (const [lName, clubsInLeague] of leagueBuckets) {
      const isCoreEuro = coreEuroLeagueKeys.some((k) => lName.includes(k));
      const weight = isCoreEuro ? 3 : 1;
      for (let w = 0; w < weight; w++) {
        weightedBuckets.push(clubsInLeague);
      }
    }
    const pickedBucket = weightedBuckets[Math.floor(Math.random() * weightedBuckets.length)];
    chosen = pickedBucket[Math.floor(Math.random() * pickedBucket.length)];
  }

  const newContractLen =
    age >= 34
      ? 1
      : age >= 31
        ? 2
        : age <= 23
          ? 5
          : Math.random() < 0.5
            ? 4
            : 3;

  const finalReason = transferTriggerReason
    ? `${transferTriggerReason} — joined ${chosen.name} (${chosen.league})`
    : `Transferred to ${chosen.name} (${chosen.league})`;

  return {
    nextClub: chosen,
    transferred: true,
    isLoanMove: false,
    isLoanReturn: false,
    isFreeTransfer,
    contractLength: newContractLen,
    reason: finalReason,
  };
}

/**
 * Selects a realistic starting club based on the player's nationality, starting year, and allowed club tiers.
 * Prevents European/South American/global players from randomly spawning in Egyptian, Saudi, or MLS/USL clubs.
 */
export function pickRealisticStartingClub(
  playerNation: string | undefined,
  year: number,
  allowedTiers: number[],
  activeClubs: any[]
): any {
  const nat = (playerNation || "").trim().toLowerCase();
  const validTiers = allowedTiers && allowedTiers.length > 0 ? allowedTiers : [2, 3, 4];

  const tierFiltered = (activeClubs || []).filter(
    (c) => c?.name && validTiers.includes(c.tier) && !isReserveOrBTeam(c.name)
  );
  const basePool = tierFiltered.length > 0 ? tierFiltered : (activeClubs || []).filter((c) => c?.name);

  // Map nationality to domestic league keywords
  const nationLeagueMap: Record<string, string[]> = {
    england: ["premier league", "championship", "league one", "league two", "first division", "second division", "national league"],
    spain: ["la liga", "segunda", "primera federación", "primera federacion"],
    italy: ["serie a", "serie b", "serie c"],
    germany: ["bundesliga", "2. bundesliga", "3. liga"],
    "west germany": ["bundesliga", "2. bundesliga"],
    france: ["ligue 1", "ligue 2", "championnat national", "division 1"],
    portugal: ["primeira liga", "liga portugal", "liga 2"],
    netherlands: ["eredivisie", "eerste divisie"],
    belgium: ["belgian", "jupiler", "pro league"],
    scotland: ["scottish"],
    turkey: ["süper lig", "super lig", "turkish"],
    russia: ["russian", "soviet"],
    "soviet union": ["soviet", "russian"],
    norway: ["eliteserien", "norwegian", "obos"],
    sweden: ["allsvenskan", "superettan", "swedish"],
    denmark: ["danish", "superliga"],
    iceland: ["besta deild", "iceland"],
    finland: ["veikkausliiga", "finnish"],
    poland: ["ekstraklasa", "polish"],
    croatia: ["hnl", "croatian", "supersport"],
    serbia: ["serbian", "superliga"],
    switzerland: ["swiss", "super league"],
    austria: ["austrian bundesliga", "austria"],
    greece: ["greek", "super league greece"],
    czechia: ["czech", "chance liga", "fortuna liga"],
    "czech republic": ["czech", "chance liga", "fortuna liga"],
    ireland: ["league of ireland", "irish"],
    "republic of ireland": ["league of ireland", "irish"],
    wales: ["cymru", "welsh"],
    "northern ireland": ["nifl", "northern irish"],
    ukraine: ["ukrainian", "upl"],
    romania: ["romanian", "liga i", "superliga romania"],
    hungary: ["hungarian", "nb i"],
    slovakia: ["slovak", "niké liga", "nike liga"],
    slovenia: ["slovenian", "prvaliga"],
    bulgaria: ["bulgarian", "first league"],
    brazil: ["brasileir", "série a", "série b", "serie a", "serie b"],
    argentina: ["primera divisi", "argentin", "liga profesional"],
    usa: ["mls", "major league soccer", "usl", "nasl"],
    "united states": ["mls", "major league soccer", "usl", "nasl"],
    canada: ["mls", "major league soccer", "canadian premier"],
    mexico: ["liga mx"],
    "saudi arabia": ["saudi"],
    egypt: ["egypt"],
    morocco: ["morocc", "botola"],
    tunisia: ["tunis"],
    japan: ["j1", "j-league", "japan"],
    "south korea": ["k-league", "korean"],
    australia: ["a-league", "australian"],
    "south africa": ["south african", "dstv", "betway premiership"],
    china: ["chinese", "csl"],
    colombia: ["colombian", "categoría primera", "categoria primera"],
    chile: ["chilean"],
    uruguay: ["uruguayan"],
  };

  const EUROPEAN_NATIONS = new Set([
    "england", "spain", "italy", "germany", "west germany", "france", "portugal", "netherlands",
    "belgium", "scotland", "turkey", "russia", "soviet union", "norway", "sweden", "denmark",
    "iceland", "finland", "poland", "croatia", "serbia", "switzerland", "austria", "greece",
    "czechia", "czech republic", "ireland", "republic of ireland", "wales", "northern ireland",
    "ukraine", "romania", "hungary", "slovakia", "slovenia", "bulgaria", "albania", "bosnia",
    "bosnia and herzegovina", "kosovo", "north macedonia", "georgia", "montenegro", "moldova",
    "lithuania", "latvia", "estonia", "luxembourg", "armenia", "azerbaijan", "kazakhstan",
    "belarus", "cyprus", "israel", "malta", "faroe islands", "andorra", "gibraltar", "san marino",
    "liechtenstein", "yugoslavia", "czechoslovakia", "east germany",
  ]);
  const AFRICAN_NATIONS = new Set([
    "egypt", "morocco", "tunisia", "algeria", "nigeria", "senegal", "ghana", "cameroon",
    "ivory coast", "côte d'ivoire", "cote d'ivoire", "south africa", "mali", "burkina faso",
    "dr congo", "guinea", "gabon", "cape verde", "zambia", "angola", "uganda", "kenya",
    "zimbabwe", "tanzania", "ethiopia", "mozambique", "namibia", "madagascar", "benin",
    "togo", "sudan", "libya", "equatorial guinea", "mauritania", "gambia",
  ]);
  const ASIAN_NATIONS = new Set([
    "japan", "south korea", "korea republic", "iran", "australia", "saudi arabia", "qatar",
    "uzbekistan", "iraq", "uae", "jordan", "oman", "bahrain", "china", "syria", "thailand",
    "indonesia", "vietnam", "palestine", "tajikistan", "kyrgyzstan", "lebanon", "north korea",
    "malaysia", "india", "kuwait", "hong kong",
  ]);
  const NORTH_AMERICAN_NATIONS = new Set([
    "usa", "united states", "canada", "mexico", "panama", "costa rica", "jamaica", "honduras",
    "el salvador", "guatemala", "haiti", "trinidad and tobago", "curaçao", "curacao", "suriname",
    "nicaragua", "cuba", "dominican republic", "martinique", "guadeloupe",
  ]);
  const SOUTH_AMERICAN_NATIONS = new Set([
    "uruguay", "colombia", "chile", "paraguay", "peru", "ecuador", "venezuela", "bolivia",
    "brazil", "argentina",
  ]);

  const NON_EURO_LEAGUE_SUBSTRINGS = [
    "brasil", "egypt", "saudi", "mls", "major league soccer", "usl", "nasl", "tunis",
    "morocc", "botola", "argentin", "primera divisi", "liga profesional", "liga mx",
    "j1", "j-league", "japan", "k-league", "korean", "chinese", "a-league", "australian",
    "uae", "qatar", "south african", "dstv", "betway", "colombian", "categoría primera",
    "categoria primera", "chilean", "peruvian", "uruguayan", "ecuadorian", "paraguayan",
    "venezuelan", "bolivian", "indian", "thai", "malaysian", "indonesian", "vietnam",
    "canadian premier", "caf", "afc", "concacaf", "libertadores", "sudamericana",
  ];

  const isNonEuroLeague = (leagueLower: string) =>
    NON_EURO_LEAGUE_SUBSTRINGS.some((kw) => leagueLower.includes(kw));

  const isAmbiguousLeagueMismatch = (targetNat: string, leagueLower: string) => {
    if (targetNat === "italy" && (leagueLower.includes("brasil") || leagueLower.includes("ecuador"))) return true;
    if (targetNat === "brazil" && !leagueLower.includes("brasil")) return true;
    if (targetNat === "england" && (leagueLower.includes("scottish") || leagueLower.includes("russian") || leagueLower.includes("egypt") || leagueLower.includes("south african") || leagueLower.includes("irish"))) return true;
    if (targetNat === "switzerland" && (leagueLower.includes("greece") || leagueLower.includes("greek") || leagueLower.includes("serbian") || leagueLower.includes("danish"))) return true;
    if (targetNat === "greece" && (leagueLower.includes("swiss") || leagueLower.includes("serbian") || leagueLower.includes("danish"))) return true;
    if (targetNat === "denmark" && (leagueLower.includes("swiss") || leagueLower.includes("serbian") || leagueLower.includes("greece") || leagueLower.includes("greek"))) return true;
    if (targetNat === "serbia" && (leagueLower.includes("swiss") || leagueLower.includes("danish") || leagueLower.includes("greece") || leagueLower.includes("greek"))) return true;
    if (targetNat === "austria" && !leagueLower.includes("austria")) return true;
    if (targetNat === "germany" && leagueLower.includes("austria")) return true;
    if (targetNat === "portugal" && !leagueLower.includes("portug") && !leagueLower.includes("primeira")) return true;
    if (targetNat === "belgium" && (leagueLower.includes("saudi") || leagueLower.includes("uae"))) return true;
    if (targetNat === "argentina" && leagueLower.includes("spain")) return true;
    return false;
  };

  const domesticKeywords = nationLeagueMap[nat];
  const keepDomesticChance = SOUTH_AMERICAN_NATIONS.has(nat) || ASIAN_NATIONS.has(nat) || AFRICAN_NATIONS.has(nat) || NORTH_AMERICAN_NATIONS.has(nat) ? 0.94 : 0.9;
  if (domesticKeywords && Math.random() < keepDomesticChance) {
    const domesticMatches = basePool.filter((c) => {
      const l = (c.league || "").toLowerCase();
      if (isAmbiguousLeagueMismatch(nat, l)) return false;
      return domesticKeywords.some((kw) => l.includes(kw));
    });
    if (domesticMatches.length > 0) {
      return domesticMatches[Math.floor(Math.random() * domesticMatches.length)];
    }
  }

  // South American nationalities start in South America or European Iberian/Italian/Dutch gateway leagues
  if (SOUTH_AMERICAN_NATIONS.has(nat)) {
    const saOrGateway = basePool.filter((c) => {
      const l = (c.league || "").toLowerCase();
      return (
        l.includes("brasileir") ||
        l.includes("primera divisi") ||
        l.includes("liga profesional") ||
        l.includes("argentin") ||
        l.includes("colombian") ||
        l.includes("chilean") ||
        l.includes("uruguayan") ||
        l.includes("primeira liga") ||
        l.includes("la liga") ||
        l.includes("eredivisie") ||
        (l.includes("serie a") && !l.includes("brasil"))
      );
    });
    if (saOrGateway.length > 0) {
      return saOrGateway[Math.floor(Math.random() * saOrGateway.length)];
    }
  }

  // African / Asian / North American fallback stays in matching continent or European gateway leagues before ever crossing elsewhere
  if (AFRICAN_NATIONS.has(nat)) {
    const afMatches = basePool.filter((c) => {
      const l = (c.league || "").toLowerCase();
      return l.includes("egypt") || l.includes("morocc") || l.includes("botola") || l.includes("tunis") || l.includes("south african") || l.includes("ligue 1") || l.includes("ligue 2") || l.includes("primeira liga");
    });
    if (afMatches.length > 0) {
      return afMatches[Math.floor(Math.random() * afMatches.length)];
    }
  } else if (ASIAN_NATIONS.has(nat)) {
    const asMatches = basePool.filter((c) => {
      const l = (c.league || "").toLowerCase();
      return l.includes("j1") || l.includes("j-league") || l.includes("japan") || l.includes("k-league") || l.includes("korean") || l.includes("saudi") || l.includes("a-league") || l.includes("australian") || l.includes("chinese") || l.includes("eredivisie") || l.includes("bundesliga");
    });
    if (asMatches.length > 0) {
      return asMatches[Math.floor(Math.random() * asMatches.length)];
    }
  } else if (NORTH_AMERICAN_NATIONS.has(nat)) {
    const naMatches = basePool.filter((c) => {
      const l = (c.league || "").toLowerCase();
      return l.includes("mls") || l.includes("major league soccer") || l.includes("usl") || l.includes("liga mx") || l.includes("canadian premier");
    });
    if (naMatches.length > 0) {
      return naMatches[Math.floor(Math.random() * naMatches.length)];
    }
  }

  // Default for European & Global nationalities: strictly European leagues (excluding Africa/Asia/Americas)
  const coreEuropeanLeagues = [
    "la liga",
    "segunda",
    "premier league",
    "championship",
    "league one",
    "league two",
    "serie a",
    "serie b",
    "bundesliga",
    "2. bundesliga",
    "3. liga",
    "ligue 1",
    "ligue 2",
    "primeira liga",
    "eredivisie",
    "belgian",
    "jupiler",
    "scottish",
    "eliteserien",
    "allsvenskan",
    "danish",
    "ekstraklasa",
    "austrian",
    "swiss",
    "greek",
    "croatian",
    "serbian",
    "czech",
    "süper lig",
    "super lig",
    "turkish",
    "romanian",
    "hungarian",
    "ukrainian",
    "veikkausliiga",
    "besta deild",
    "league of ireland",
    "cymru",
    "slovak",
    "slovenian",
    "bulgarian",
  ];

  const filterEuro = (pool: any[]) =>
    pool.filter((c) => {
      const l = (c.league || "").toLowerCase();
      if (!l || isNonEuroLeague(l)) return false;
      return coreEuropeanLeagues.some((kw) => l.includes(kw));
    });

  let euroMatches = filterEuro(basePool);
  if (euroMatches.length === 0 && EUROPEAN_NATIONS.has(nat)) {
    euroMatches = filterEuro((activeClubs || []).filter((c) => c?.name && !isReserveOrBTeam(c.name)));
  }

  if (euroMatches.length > 0) {
    // Group by league so each European country has an equal chance
    const byLeague = new Map<string, any[]>();
    for (const c of euroMatches) {
      const l = c.league || "Europe";
      if (!byLeague.has(l)) byLeague.set(l, []);
      byLeague.get(l)!.push(c);
    }
    const buckets = Array.from(byLeague.values());
    const chosenBucket = buckets[Math.floor(Math.random() * buckets.length)];
    return chosenBucket[Math.floor(Math.random() * chosenBucket.length)];
  }

  return basePool[Math.floor(Math.random() * basePool.length)];
}

export function getPotentialTier(potValue: number): string {
  if (potValue >= 94) return "GOAT Potential";
  if (potValue >= 89) return "Generational Potential";
  if (potValue >= 84) return "Elite Potential";
  if (potValue >= 78) return "High Potential";
  if (potValue >= 72) return "Solid Potential";
  return "Low Potential";
}

export interface OvrBenchmark {
  tierName: string;
  shortBadge: string;
  comparableGreats: string[];
  comparableTeams: string[];
  colorClass: string;
  description: string;
}

export function getOvrBenchmark(ovr: number, position: string = "ST"): OvrBenchmark {
  const isGK = position === "GK";
  const isCB = position === "CB";
  const isFB = ["LB", "RB", "LWB", "RWB"].includes(position);
  const isMid = ["CDM", "CM", "CAM", "RM", "LM"].includes(position);
  
  if (ovr >= 96) {
    return {
      tierName: "Historic GOAT / Immortal Peak",
      shortBadge: "GOAT Immortal (96+)",
      comparableGreats: isGK 
        ? ["Lev Yashin '63 (96)", "Manuel Neuer '14 (96)", "Gianluigi Buffon '06 (96)", "Iker Casillas '10 (95-96)"]
        : isCB ? ["Franz Beckenbauer '74 (96)", "Franco Baresi '90 (96)", "Paolo Maldini '03 (96)", "Sergio Ramos '14 (95-96)"]
        : isFB ? ["Roberto Carlos '02 (96)", "Cafu '02 (96)", "Dani Alves '11 (95-96)", "Philipp Lahm '14 (95)"]
        : isMid ? ["Zinedine Zidane '98 (96)", "Diego Maradona '86 (96)", "Johan Cruyff '74 (96)", "Luka Modrić '18 (96)", "Andrés Iniesta '10 (96)"]
        : ["Lionel Messi '12 (96)", "Pelé '70 (96)", "Diego Maradona '86 (96)", "Cristiano Ronaldo '14 (95-96)"],
      comparableTeams: ["Prime FC Barcelona '11 (86 XI OVR)", "Real Madrid Three-Peat '17 (86 XI OVR)", "Brazil '70 (87 XI OVR)"],
      colorClass: "text-amber-500 bg-amber-500/10 border-amber-500/40",
      description: "Historic once-in-a-century dominance against world-class defenses.",
    };
  }
  if (ovr >= 94) {
    return {
      tierName: "Mythic Ballon d'Or Peak",
      shortBadge: "Mythic Legend (94-95)",
      comparableGreats: isGK 
        ? ["Peter Schmeichel '99 (94)", "Oliver Kahn '02 (94)", "Petr Čech '05 (94)", "Thibaut Courtois '22 (94)"]
        : isCB ? ["Alessandro Nesta '03 (94)", "Fabio Cannavaro '06 (94)", "Carles Puyol '10 (94)", "Bobby Moore '66 (94)"]
        : isFB ? ["Marcelo '17 (94)", "Javier Zanetti '10 (94)", "Ashley Cole '10 (94)", "Andreas Brehme '90 (94)"]
        : isMid ? ["Lothar Matthäus '90 (94)", "Ruud Gullit '88 (94)", "Andrea Pirlo '06 (94)", "Kevin De Bruyne '20 (94)"]
        : ["Ronaldo Nazário '98 (94)", "Zinedine Zidane '98 (94)", "Johan Cruyff '74 (94)", "Ronaldinho '05 (94)"],
      comparableTeams: ["AC Milan '89 (86 XI OVR)", "Bayern Munich '13 (86 XI OVR)", "Man City Treble '23 (86 XI OVR)"],
      colorClass: "text-amber-500 bg-amber-500/10 border-amber-500/30",
      description: "Undisputed global number one. Capable of winning the Ballon d'Or and driving treble campaigns.",
    };
  }
  if (ovr >= 90) {
    return {
      tierName: "World Class Superstar",
      shortBadge: "World Class (90-93)",
      comparableGreats: isGK 
        ? ["Alisson Becker (90)", "Thibaut Courtois (90)", "Jan Oblak (90)", "Gianluigi Donnarumma (90)"]
        : isCB ? ["Virgil van Dijk (90)", "Rúben Dias (90)", "William Saliba (90)", "Alessandro Bastoni (89)"]
        : isFB ? ["Achraf Hakimi (90)", "Trent Alexander-Arnold (89)", "Theo Hernández (89)", "Dani Carvajal (89)"]
        : isMid ? ["Rodri (91)", "Jude Bellingham (91)", "Jamal Musiala (90)", "Florian Wirtz (90)", "Federico Valverde (90)"]
        : ["Kylian Mbappé (92)", "Erling Haaland (91)", "Vinícius Jr (91)", "Lamine Yamal (90)", "Harry Kane (90)"],
      comparableTeams: ["Real Madrid (86 XI OVR)", "Manchester City (85 XI OVR)", "Bayern Munich (85 XI OVR)", "Arsenal (84 XI OVR)"],
      colorClass: "text-indigo-500 bg-indigo-500/10 border-indigo-500/30",
      description: "Franchise superstar commanding top European clubs and contending for individual world honors.",
    };
  }
  if (ovr >= 85) {
    return {
      tierName: "Elite International / League Star",
      shortBadge: "Elite Star (85-89)",
      comparableGreats: isGK
        ? ["Emiliano Martínez (88)", "Mike Maignan (87)", "Gregor Kobel (87)", "Unai Simón (86)"]
        : isCB ? ["Josko Gvardiol (87)", "Gabriel Magalhães (87)", "Ronald Araújo (86)", "Bremer (86)"]
        : isFB ? ["Federico Dimarco (87)", "Jules Koundé (86)", "Jeremie Frimpong (86)", "Nuno Mendes (86)"]
        : isMid ? ["Pedri (88)", "Martin Ødegaard (88)", "Nicolò Barella (88)", "Declan Rice (87)", "Bruno Guimarães (86)"]
        : ["Bukayo Saka (88)", "Lautaro Martínez (88)", "Cole Palmer (87)", "Raphinha (87)", "Viktor Gyökeres (86)"],
      comparableTeams: ["Inter Milan (84 XI OVR)", "Liverpool (84 XI OVR)", "Barcelona (84 XI OVR)", "PSG (84 XI OVR)"],
      colorClass: "text-sky-500 bg-sky-500/10 border-sky-500/30",
      description: "Dominant starter in top European leagues and key leader for major national teams.",
    };
  }
  if (ovr >= 80) {
    return {
      tierName: "Top 5 League Starter",
      shortBadge: "Top Flight Starter (80-84)",
      comparableGreats: isGK
        ? ["Jordan Pickford (83)", "David Raya (84)", "Alex Meret (82)", "Diogo Costa (84)"]
        : isCB ? ["Pau Torres (83)", "Ezri Konsa (83)", "Marc Guéhi (82)", "Edmond Tapsoba (83)"]
        : isFB ? ["Pedro Porro (83)", "Destiny Udogie (82)", "Antonee Robinson (82)", "Miguel Gutiérrez (82)"]
        : isMid ? ["Alexis Mac Allister (84)", "Tijjani Reijnders (83)", "João Neves (84)", "Morten Hjulmand (82)"]
        : ["Ollie Watkins (84)", "Nico Williams (84)", "Bryan Mbeumo (82)", "Jarrod Bowen (83)"],
      comparableTeams: ["Aston Villa (81 XI OVR)", "Atalanta (81 XI OVR)", "Sporting CP (80 XI OVR)", "Benfica (80 XI OVR)"],
      colorClass: "text-emerald-500 bg-emerald-500/10 border-emerald-500/30",
      description: "Reliable, high-quality starter for top first-division clubs.",
    };
  }
  if (ovr >= 74) {
    return {
      tierName: "First-Division / Challenger Starter",
      shortBadge: "First-Teamer (74-79)",
      comparableGreats: ["Mid-Table Top Flight Starters", "Eredivisie / Primeira Liga / Brasileirão Standouts"],
      comparableTeams: ["Bournemouth (77 XI OVR)", "Ajax (77 XI OVR)", "Galatasaray (77 XI OVR)", "Leeds United (74 XI OVR)"],
      colorClass: "text-slate-500 bg-slate-500/10 border-slate-500/30",
      description: "Dependable rotation or starter level across first-division and top second-division squads.",
    };
  }
  return {
    tierName: "Developing Prospect / Lower Tier",
    shortBadge: "Prospect / Lower Div (60-73)",
    comparableGreats: ["Academy Wonderkids (17-19)", "Second & Third Division Starters"],
    comparableTeams: ["Championship / Serie B / League One Squads (64-72 XI OVR)"],
    colorClass: "text-zinc-500 bg-zinc-500/10 border-zinc-500/30",
    description: "Young prospect with high developmental runway or lower-division professional.",
  };
}

export function getOvrComparisonText(ovr: number, position: string = "ST"): string {
  const bench = getOvrBenchmark(ovr, position);
  return `${ovr} OVR • ${bench.shortBadge} (${bench.comparableGreats[0]} Level)`;
}

export function getDevelopmentMilestone(
  age: number,
  ovrChange: number,
  currentOvr: number,
  potValue: number,
  secretCareerType?: string
): string {
  if (ovrChange <= -1 && age <= 25) return "Career Slump";
  if (secretCareerType === "flop" && age <= 23 && ovrChange <= 0) return "Stalled Prospect";
  if (age <= 22 && ovrChange >= 3) return "Explosive Breakout";
  if (age <= 22 && ovrChange >= 2) return "Breakthrough";
  if (ovrChange === 0 && age <= 23 && currentOvr < potValue - 3) return "Awaiting Minutes";
  if (currentOvr >= potValue - 1 && age >= 23) return "Reached Peak Ceiling";
  if (age >= 23 && age <= 24) return "Entering Prime";
  if (age >= 25 && age <= 29) return "Peak Years";
  if (age >= 30 && age <= 33) return "Veteran Phase";
  if (age >= 34) return "Twilight Years";
  return "Developing";
}

export function enrichPlayerWithOvrAndPotential(player: any): any {
  if (!player) return player;
  const currentOvr = calculateOvr(player.attributes, player.position || "ST");
  const potVal = getPotentialValue(player);
  const potentialTier = getPotentialTier(potVal);
  return {
    ...player,
    ovr: currentOvr,
    potentialTier,
  };
}

/**
 * Era-calibrated Market Value & Transfer Valuation System (1950–2026+)
 * Returns market value in €M (with sub-million precision for historical eras).
 */
export function calculateEraCalibratedMarketValue(params: {
  ovr: number;
  age: number;
  year: number;
  position?: string;
  potential?: number;
  contractYears?: number;
  clubTier?: number;
  leagueName?: string;
  formFactor?: number;
  recentGoals?: number;
  recentAssists?: number;
  wonBallonDor?: boolean;
}): number {
  const {
    ovr,
    age,
    year,
    position = "ST",
    potential = ovr,
    contractYears = 3,
    clubTier = 1,
    leagueName = "La Liga",
    formFactor = 1.0,
    recentGoals = 0,
    recentAssists = 0,
    wonBallonDor = false,
  } = params;

  // 1. Base Valuation in Modern 2024–2026 Terms (in €M) by OVR
  let baseModernValue = 1.0;
  if (ovr >= 95) baseModernValue = 185 + (ovr - 95) * 18; // 185M - 240M
  else if (ovr >= 91) baseModernValue = 125 + (ovr - 91) * 15; // 125M - 170M
  else if (ovr >= 88) baseModernValue = 82 + (ovr - 88) * 14; // 82M - 110M
  else if (ovr >= 85) baseModernValue = 50 + (ovr - 85) * 10.5; // 50M - 71M
  else if (ovr >= 82) baseModernValue = 28 + (ovr - 82) * 7.2; // 28M - 42M
  else if (ovr >= 78) baseModernValue = 12 + (ovr - 78) * 4.0; // 12M - 24M
  else if (ovr >= 74) baseModernValue = 4.5 + (ovr - 74) * 1.8; // 4.5M - 10M
  else if (ovr >= 70) baseModernValue = 1.6 + (ovr - 70) * 0.7; // 1.6M - 4.0M
  else baseModernValue = Math.max(0.25, 0.3 + Math.max(0, ovr - 60) * 0.13);

  // 2. Age & Potential Trajectory Multiplier
  let ageMult = 1.0;
  const potSurplus = Math.max(0, potential - ovr);
  if (age <= 19) {
    ageMult = 1.18 + Math.min(0.45, potSurplus * 0.032);
  } else if (age <= 22) {
    ageMult = 1.15 + Math.min(0.32, potSurplus * 0.024);
  } else if (age <= 25) {
    ageMult = 1.12 + Math.min(0.15, potSurplus * 0.015);
  } else if (age <= 27) {
    ageMult = 1.05; // Absolute peak market value window (23-27)
  } else if (age === 28) {
    ageMult = 0.94;
  } else if (age === 29) {
    ageMult = 0.80;
  } else if (age === 30) {
    ageMult = 0.65;
  } else if (age === 31) {
    ageMult = 0.50;
  } else if (age === 32) {
    ageMult = 0.36;
  } else if (age === 33) {
    ageMult = 0.25;
  } else if (age === 34) {
    ageMult = 0.16;
  } else if (age === 35) {
    ageMult = 0.10;
  } else {
    ageMult = Math.max(0.03, 0.07 - (age - 36) * 0.015);
  }

  // 3. Positional Market Premium (Forwards & Attacking Midfielders command higher fees than GKs/Defenders)
  const posUpper = (position || "ST").toUpperCase();
  let posMult = 1.0;
  if (["ST", "CF", "RW", "LW"].includes(posUpper)) posMult = 1.12;
  else if (["CAM", "AM", "RM", "LM"].includes(posUpper)) posMult = 1.06;
  else if (["CM", "CDM", "DM"].includes(posUpper)) posMult = 0.98;
  else if (["CB", "LB", "RB", "LWB", "RWB"].includes(posUpper)) posMult = 0.86;
  else if (posUpper === "GK") posMult = 0.72;

  // 4. League Tier & Global Prestige Factor
  const l = (leagueName || "").toLowerCase();
  const isTop5 =
    l.includes("premier league") ||
    l.includes("first division") ||
    l.includes("la liga") ||
    l.includes("serie a") ||
    l.includes("bundesliga") ||
    l.includes("ligue 1");
  let leagueMult = 1.0;
  if (l.includes("premier league") && year >= 2012) {
    leagueMult = 1.12; // Premier League TV money premium
  } else if (isTop5 && clubTier === 1) {
    leagueMult = 1.0;
  } else if (clubTier === 1) {
    leagueMult = year < 1995 ? 0.90 : 0.72; // Eredivisie, Primeira Liga, Brasileirão, MLS, Saudi
  } else if (clubTier === 2) {
    leagueMult = 0.42;
  } else {
    leagueMult = 0.18;
  }

  // 5. Contract Length & Recent Output / Award Factor
  const contractMult =
    contractYears >= 4
      ? 1.08
      : contractYears === 3
        ? 1.02
        : contractYears === 2
          ? 0.94
          : 0.78;

  const gPlusA = recentGoals + recentAssists;
  const outputBonus =
    gPlusA >= 40 ? 1.18 : gPlusA >= 28 ? 1.10 : gPlusA >= 18 ? 1.04 : 1.0;
  const ballonDorBonus = wonBallonDor ? 1.14 : 1.0;

  // 6. Historical Era Deflator / Inflator (1950 to 2035+)
  const eraFactor = getHistoricalEraFeeFactor(year);

  const rawVal =
    baseModernValue *
    ageMult *
    posMult *
    leagueMult *
    contractMult *
    outputBonus *
    ballonDorBonus *
    Math.max(0.82, Math.min(1.22, formFactor)) *
    eraFactor;

  if (rawVal < 1.0) {
    return Math.max(0.01, Number(rawVal.toFixed(3)));
  }
  if (rawVal < 10.0) {
    return Number(rawVal.toFixed(1));
  }
  return Math.round(rawVal);
}

/**
 * Historical transfer market inflation curve relative to modern 2024–2026 mega-fees (1.0).
 * Anchored to real world transfer records from 1950s (€50K–€350K) through modern €100M–€220M+.
 */
export function getHistoricalEraFeeFactor(year: number): number {
  if (year < 1960) {
    return 0.0014 + Math.max(0, year - 1950) * 0.00014; // ~0.14% to 0.28% of modern
  }
  if (year < 1970) {
    return 0.0028 + (year - 1960) * 0.00035; // ~0.28% to 0.63%
  }
  if (year < 1980) {
    return 0.0063 + (year - 1970) * 0.0010; // ~0.63% to 1.63% (Cruyff ~€2M)
  }
  if (year < 1990) {
    return 0.018 + (year - 1980) * 0.0042; // ~1.8% to 6.0% (Maradona/Gullit ~€7–10M)
  }
  if (year < 1997) {
    return 0.065 + (year - 1990) * 0.015; // ~6.5% to 17% (Baggio/Ronaldo/Shearer ~€15–25M)
  }
  if (year < 2002) {
    return 0.18 + (year - 1997) * 0.048; // ~18% to 42% (Figo/Zidane ~€60–75M)
  }
  if (year < 2009) {
    return 0.38 + (year - 2002) * 0.015; // Post-2001 plateau ~38% to 48%
  }
  if (year < 2017) {
    return 0.50 + (year - 2009) * 0.032; // Ronaldo/Bale/Pogba era ~50% to 76%
  }
  if (year <= 2026) {
    return 0.88 + (year - 2017) * 0.014; // Post-Neymar 2017–2026 modern market (0.88 to 1.01)
  }
  return 1.01 + Math.min(0.45, (year - 2026) * 0.018); // Gentle future inflation
}

/**
 * Era-calibrated realistic world transfer record ceiling in €M.
 */
export function getHistoricalEraWorldRecordCap(year: number): number {
  if (year < 1955) return 0.32;
  if (year < 1960) return 0.52;
  if (year < 1965) return 0.85;
  if (year < 1970) return 1.25;
  if (year < 1975) return 2.4;
  if (year < 1980) return 3.8;
  if (year < 1985) return 7.5;
  if (year < 1990) return 12.5;
  if (year < 1995) return 22;
  if (year < 1998) return 32;
  if (year < 2002) return 78;
  if (year < 2009) return 82;
  if (year < 2017) return 115;
  if (year <= 2026) return 225;
  return Math.round(225 + Math.min(75, (year - 2026) * 4));
}

function roundEraFee(val: number): number {
  if (val <= 0) return 0;
  if (val >= 15) return Math.round(val);
  if (val >= 1) return Number(val.toFixed(1));
  // Preserve sub-million precision down to €10K (0.01M) so 1950s–1970s fees never collapse to 0
  return Math.max(0.01, Number(val.toFixed(3)));
}

/**
 * Single source of truth for transfer fees across Fast Sim, Career Journey, Sandbox, and Offers.
 * Enforces authentic contract buyouts, final-year discounts, and Pre-Bosman (<1996) vs Post-Bosman (1996+) rules.
 */
export function calculateEraTransferFee(params: {
  ovr: number;
  age: number;
  year: number;
  position?: string;
  potential?: number;
  contractYearsRemaining?: number;
  buyingClubTier?: number;
  sellingLeagueName?: string;
  buyingLeagueName?: string;
  formFactor?: number;
  recentGoals?: number;
  recentAssists?: number;
  wonBallonDor?: boolean;
  isLoan?: boolean;
  isLoanReturn?: boolean;
  isYouthPromotion?: boolean;
  rivalryMultiplier?: number;
  explicitFreeTransfer?: boolean;
  randomize?: boolean;
}): {
  fee: number;
  marketValue: number;
  transferType: "permanent" | "loan" | "loan_return" | "free";
  feeContext: string;
} {
  const {
    ovr,
    age,
    year,
    position = "ST",
    potential = ovr,
    contractYearsRemaining = 2,
    buyingClubTier = 1,
    sellingLeagueName = "La Liga",
    buyingLeagueName = sellingLeagueName,
    formFactor = 1.0,
    recentGoals = 0,
    recentAssists = 0,
    wonBallonDor = false,
    isLoan = false,
    isLoanReturn = false,
    isYouthPromotion = false,
    rivalryMultiplier = 1.0,
    explicitFreeTransfer = false,
    randomize = true,
  } = params;

  const marketValue = calculateEraCalibratedMarketValue({
    ovr,
    age,
    year,
    position,
    potential,
    contractYears: Math.max(1, contractYearsRemaining),
    clubTier: buyingClubTier,
    leagueName: sellingLeagueName,
    formFactor,
    recentGoals,
    recentAssists,
    wonBallonDor,
  });

  if (isLoan) {
    return { fee: 0, marketValue, transferType: "loan", feeContext: "Season Loan" };
  }
  if (isLoanReturn) {
    return { fee: 0, marketValue, transferType: "loan_return", feeContext: "Loan Return" };
  }
  if (isYouthPromotion) {
    return { fee: 0, marketValue, transferType: "free", feeContext: "Youth Promotion" };
  }

  const isPostBosman = year >= 1996;
  const variance = randomize ? (0.90 + Math.random() * 0.24) : 1.0;

  // 1. Out-of-contract rules (Pre-Bosman vs Post-Bosman)
  if (contractYearsRemaining <= 0) {
    if (isPostBosman) {
      return {
        fee: 0,
        marketValue,
        transferType: "free",
        feeContext: age >= 33 ? "Veteran Free Transfer" : "Bosman Free Expiry",
      };
    }
    // Pre-Bosman (1950–1995): Even expired contracts commanded club compensation except elderly veteran releases
    if (age >= 35) {
      return {
        fee: 0,
        marketValue,
        transferType: "free",
        feeContext: "Veteran Free Release",
      };
    }
    const compMult = (randomize ? (0.54 + Math.random() * 0.18) : 0.62) * Math.max(1, rivalryMultiplier);
    const compFee = Math.min(
      getHistoricalEraWorldRecordCap(year),
      marketValue * compMult
    );
    return {
      fee: roundEraFee(compFee),
      marketValue,
      transferType: "permanent",
      feeContext: "Pre-Bosman Compensation",
    };
  }

  // 2. Veteran mutual release ONLY if explicitly flagged as free, post-Bosman, age 34+, and <= 1 year remaining
  if (explicitFreeTransfer && isPostBosman && age >= 34 && contractYearsRemaining <= 1) {
    return {
      fee: 0,
      marketValue,
      transferType: "free",
      feeContext: "Veteran Free Release",
    };
  }

  // 3. Active Contract Paid Transfer Fee
  let contractFeeMult = 1.0;
  let feeContext = "Contract Buyout";

  if (contractYearsRemaining === 1) {
    // Final year under contract: discounted paid fee (not free!)
    contractFeeMult = randomize ? (0.65 + Math.random() * 0.20) : 0.74;
    feeContext = "Final-Year Fee";
  } else if (contractYearsRemaining === 2) {
    contractFeeMult = randomize ? (0.94 + Math.random() * 0.16) : 1.0;
    feeContext = "Transfer Fee";
  } else if (contractYearsRemaining === 3) {
    contractFeeMult = randomize ? (1.02 + Math.random() * 0.20) : 1.10;
    feeContext = "Contract Buyout";
  } else {
    // 4+ years left -> selling club has maximum leverage
    contractFeeMult = randomize ? (1.10 + Math.random() * 0.24) : 1.20;
    feeContext = "Long-Term Buyout";
  }

  // Premier League / Saudi buying power inflation in modern era
  const buyLower = (buyingLeagueName || "").toLowerCase();
  let buyerMult = 1.0;
  if (buyLower.includes("premier league") && year >= 2015) buyerMult = 1.12;
  else if (buyLower.includes("saudi pro") && year >= 2023) buyerMult = 1.18;

  // Club tier budget cap (scaled to era so Tier 3/4 clubs don't spend world-record sums)
  const eraFactor = getHistoricalEraFeeFactor(year);
  const tierCapModern: Record<number, number> = {
    1: 250,
    2: 68,
    3: 26,
    4: 6.5,
    5: 1.5,
  };
  const tierBudgetCap = (tierCapModern[buyingClubTier] || 250) * eraFactor;
  const worldRecordCap = getHistoricalEraWorldRecordCap(year);

  let rawFee = marketValue * contractFeeMult * buyerMult * Math.max(1, rivalryMultiplier) * variance;
  rawFee = Math.min(rawFee, worldRecordCap, Math.max(tierBudgetCap, marketValue * 0.55));

  if (rivalryMultiplier >= 1.25) {
    feeContext = "Rivalry Premium Fee";
  } else if (rawFee >= worldRecordCap * 0.85) {
    feeContext = "Era Record Fee";
  }

  return {
    fee: roundEraFee(rawFee),
    marketValue,
    transferType: "permanent",
    feeContext,
  };
}

/**
 * Era-calibrated release clause valuation in €M (returns 0 in pre-1985 eras where buyout clauses were uncommon).
 */
export function calculateEraReleaseClause(params: {
  ovr: number;
  age: number;
  year: number;
  position?: string;
  potential?: number;
  clubTier?: number;
  leagueName?: string;
}): number {
  const { year, leagueName = "" } = params;
  const l = leagueName.toLowerCase();
  if (year < 1985 && !l.includes("la liga")) return 0;

  const marketValue = calculateEraCalibratedMarketValue({
    ovr: params.ovr,
    age: params.age,
    year: params.year,
    position: params.position || "ST",
    potential: params.potential ?? params.ovr,
    contractYears: 4,
    clubTier: params.clubTier ?? 1,
    leagueName,
  });

  const multiplier = l.includes("la liga") || l.includes("primeira liga") ? 2.15 : 1.65;
  const capped = Math.min(getHistoricalEraWorldRecordCap(year) * 1.45, marketValue * multiplier);
  return roundEraFee(capped);
}


