import { PlayerAttributes } from "../types";
import type {
  TimeMachineRoleEvolution,
  TimeMachineScoringFocus,
} from "./timeTravelGenerator";

export interface ScenarioPlayerSignatureProfile {
  canonicalName: string;
  aliases: string[];
  peakStart: number;
  peakEnd: number;
  /** Minimum seasonal form multiplier inside prime window [peakStart..peakEnd] unless injured */
  primeConsistencyFloor: number;
  /** Base scoring affinity relative to OVR/position */
  scoringBias: number;
  /** Base assist/creation affinity relative to OVR/position */
  assistBias: number;
  /** 38-match baseline soft goal ceiling before seasonal form & match scaling */
  goalSoftCapOverride?: number;
  /** 38-match baseline soft assist ceiling before seasonal form & match scaling */
  assistSoftCapOverride?: number;
  recommendedRoleEvolution: TimeMachineRoleEvolution;
  recommendedEvolutionAge?: number;
  recommendedTargetPos?: string;
  recommendedScoringFocus: TimeMachineScoringFocus;
  archetypeOverride?: string;
  defaultAttributePatches: Partial<PlayerAttributes>;
}

const SCENARIO_PLAYER_SIGNATURES: ScenarioPlayerSignatureProfile[] = [
  {
    canonicalName: "Lionel Messi",
    aliases: ["lionel messi", "messi"],
    peakStart: 21,
    peakEnd: 35,
    primeConsistencyFloor: 0.94,
    scoringBias: 1.14,
    assistBias: 1.38,
    goalSoftCapOverride: 54,
    assistSoftCapOverride: 21,
    recommendedRoleEvolution: "winger-to-cam",
    recommendedEvolutionAge: 23,
    recommendedTargetPos: "CF",
    recommendedScoringFocus: "historic-peak",
    archetypeOverride: "Playmaker",
    defaultAttributePatches: {
      finishing: 99,
      positioning: 96,
      composure: 98,
      dribbling: 99,
      ballControl: 99,
      passing: 98,
      vision: 99,
      freeKicks: 97,
      curve: 98,
      penalties: 82,
      shotPower: 88,
    },
  },
  {
    canonicalName: "Luis Suárez",
    aliases: ["luis suárez", "luis suarez"],
    peakStart: 24,
    peakEnd: 33,
    primeConsistencyFloor: 0.90,
    scoringBias: 1.10,
    assistBias: 1.46,
    goalSoftCapOverride: 44,
    assistSoftCapOverride: 18,
    recommendedRoleEvolution: "keep-role",
    recommendedScoringFocus: "historic-peak",
    archetypeOverride: "Complete Forward",
    defaultAttributePatches: {
      finishing: 97,
      positioning: 97,
      composure: 93,
      shotPower: 91,
      volleys: 94,
      passing: 86,
      vision: 87,
      curve: 86,
      dribbling: 92,
      agility: 92,
      aggression: 99,
    },
  },
  {
    canonicalName: "Cristiano Ronaldo",
    aliases: ["cristiano ronaldo", "cr7"],
    peakStart: 22,
    peakEnd: 35,
    primeConsistencyFloor: 0.94,
    scoringBias: 1.16,
    assistBias: 0.98,
    goalSoftCapOverride: 55,
    assistSoftCapOverride: 13,
    recommendedRoleEvolution: "winger-to-st",
    recommendedEvolutionAge: 28,
    recommendedTargetPos: "ST",
    recommendedScoringFocus: "historic-peak",
    defaultAttributePatches: {
      finishing: 99,
      positioning: 99,
      heading: 99,
      jumping: 99,
      shotPower: 96,
      composure: 97,
      pace: 95,
      strength: 88,
      passing: 87,
      vision: 85,
      crossing: 88,
    },
  },
  {
    canonicalName: "Neymar",
    aliases: ["neymar", "neymar jr"],
    peakStart: 21,
    peakEnd: 30,
    primeConsistencyFloor: 0.89,
    scoringBias: 1.03,
    assistBias: 1.34,
    goalSoftCapOverride: 34,
    assistSoftCapOverride: 18,
    recommendedRoleEvolution: "winger-to-cam",
    recommendedEvolutionAge: 26,
    recommendedTargetPos: "CAM",
    recommendedScoringFocus: "focal-scorer",
    archetypeOverride: "Playmaker",
    defaultAttributePatches: {
      dribbling: 99,
      ballControl: 98,
      agility: 97,
      vision: 94,
      passing: 92,
      finishing: 92,
      curve: 94,
      composure: 90,
    },
  },
  {
    canonicalName: "Robert Lewandowski",
    aliases: ["robert lewandowski", "roberto lewandowski", "lewandowski"],
    peakStart: 24,
    peakEnd: 35,
    primeConsistencyFloor: 0.93,
    scoringBias: 1.14,
    assistBias: 0.95,
    goalSoftCapOverride: 51,
    assistSoftCapOverride: 10,
    recommendedRoleEvolution: "keep-role",
    recommendedScoringFocus: "historic-peak",
    defaultAttributePatches: {
      finishing: 98,
      positioning: 98,
      composure: 96,
      heading: 94,
      strength: 90,
      passing: 81,
      vision: 81,
      penalties: 94,
    },
  },
  {
    canonicalName: "Karim Benzema",
    aliases: ["karim benzema", "benzema"],
    peakStart: 24,
    peakEnd: 35,
    primeConsistencyFloor: 0.89,
    scoringBias: 1.03,
    assistBias: 1.24,
    goalSoftCapOverride: 39,
    assistSoftCapOverride: 14,
    recommendedRoleEvolution: "st-to-false9",
    recommendedEvolutionAge: 29,
    recommendedTargetPos: "CF",
    recommendedScoringFocus: "focal-scorer",
    archetypeOverride: "Complete Forward",
    defaultAttributePatches: {
      finishing: 94,
      positioning: 95,
      composure: 95,
      vision: 89,
      passing: 88,
      ballControl: 94,
    },
  },
  {
    canonicalName: "Erling Haaland",
    aliases: ["erling haaland", "haaland"],
    peakStart: 20,
    peakEnd: 32,
    primeConsistencyFloor: 0.92,
    scoringBias: 1.17,
    assistBias: 0.85,
    goalSoftCapOverride: 52,
    assistSoftCapOverride: 9,
    recommendedRoleEvolution: "keep-role",
    recommendedScoringFocus: "historic-peak",
    defaultAttributePatches: {
      finishing: 98,
      positioning: 98,
      pace: 94,
      strength: 95,
      shotPower: 96,
      composure: 93,
      passing: 73,
      vision: 74,
    },
  },
  {
    canonicalName: "Kylian Mbappé",
    aliases: ["kylian mbappé", "kylian mbappe", "mbappe", "mbappé"],
    peakStart: 19,
    peakEnd: 32,
    primeConsistencyFloor: 0.91,
    scoringBias: 1.11,
    assistBias: 1.16,
    goalSoftCapOverride: 48,
    assistSoftCapOverride: 15,
    recommendedRoleEvolution: "winger-to-st",
    recommendedEvolutionAge: 24,
    recommendedTargetPos: "ST",
    recommendedScoringFocus: "focal-scorer",
    defaultAttributePatches: {
      pace: 99,
      acceleration: 99,
      finishing: 95,
      positioning: 94,
      dribbling: 96,
      passing: 85,
      vision: 86,
      composure: 92,
    },
  },
  {
    canonicalName: "Harry Kane",
    aliases: ["harry kane", "kane"],
    peakStart: 22,
    peakEnd: 34,
    primeConsistencyFloor: 0.91,
    scoringBias: 1.09,
    assistBias: 1.28,
    goalSoftCapOverride: 44,
    assistSoftCapOverride: 14,
    recommendedRoleEvolution: "st-to-false9",
    recommendedEvolutionAge: 27,
    recommendedTargetPos: "CF",
    recommendedScoringFocus: "focal-scorer",
    archetypeOverride: "Complete Forward",
    defaultAttributePatches: {
      finishing: 97,
      positioning: 96,
      passing: 90,
      longPassing: 92,
      vision: 89,
      penalties: 96,
    },
  },
  {
    canonicalName: "Thierry Henry",
    aliases: ["thierry henry", "henry"],
    peakStart: 22,
    peakEnd: 31,
    primeConsistencyFloor: 0.91,
    scoringBias: 1.08,
    assistBias: 1.35,
    goalSoftCapOverride: 41,
    assistSoftCapOverride: 18,
    recommendedRoleEvolution: "winger-to-st",
    recommendedEvolutionAge: 23,
    recommendedTargetPos: "ST",
    recommendedScoringFocus: "focal-scorer",
    archetypeOverride: "Complete Forward",
    defaultAttributePatches: {
      pace: 97,
      finishing: 95,
      curve: 94,
      dribbling: 95,
      passing: 87,
      vision: 88,
    },
  },
  {
    canonicalName: "Mohamed Salah",
    aliases: ["mohamed salah", "salah"],
    peakStart: 25,
    peakEnd: 34,
    primeConsistencyFloor: 0.91,
    scoringBias: 1.08,
    assistBias: 1.24,
    goalSoftCapOverride: 42,
    assistSoftCapOverride: 16,
    recommendedRoleEvolution: "winger-to-st",
    recommendedEvolutionAge: 26,
    recommendedTargetPos: "RW",
    recommendedScoringFocus: "focal-scorer",
    defaultAttributePatches: {
      finishing: 94,
      positioning: 95,
      pace: 94,
      vision: 88,
      passing: 87,
      curve: 92,
    },
  },
  {
    canonicalName: "Ronaldinho",
    aliases: ["ronaldinho"],
    peakStart: 21,
    peakEnd: 29,
    primeConsistencyFloor: 0.88,
    scoringBias: 0.98,
    assistBias: 1.38,
    goalSoftCapOverride: 28,
    assistSoftCapOverride: 20,
    recommendedRoleEvolution: "winger-to-cam",
    recommendedEvolutionAge: 26,
    recommendedTargetPos: "CAM",
    recommendedScoringFocus: "balanced",
    archetypeOverride: "Playmaker",
    defaultAttributePatches: {
      dribbling: 99,
      ballControl: 99,
      vision: 96,
      passing: 94,
      freeKicks: 95,
      curve: 97,
    },
  },
  {
    canonicalName: "Kevin De Bruyne",
    aliases: ["kevin de bruyne", "de bruyne", "kdb"],
    peakStart: 23,
    peakEnd: 34,
    primeConsistencyFloor: 0.91,
    scoringBias: 0.96,
    assistBias: 1.42,
    goalSoftCapOverride: 19,
    assistSoftCapOverride: 23,
    recommendedRoleEvolution: "keep-role",
    recommendedScoringFocus: "balanced",
    archetypeOverride: "Playmaker",
    defaultAttributePatches: {
      passing: 98,
      vision: 99,
      longPassing: 98,
      crossing: 97,
      longShots: 92,
    },
  },
  {
    canonicalName: "Gareth Bale",
    aliases: ["gareth bale", "bale"],
    peakStart: 22,
    peakEnd: 30,
    primeConsistencyFloor: 0.87,
    scoringBias: 1.04,
    assistBias: 1.14,
    goalSoftCapOverride: 34,
    assistSoftCapOverride: 14,
    recommendedRoleEvolution: "winger-to-st",
    recommendedEvolutionAge: 25,
    recommendedTargetPos: "RW",
    recommendedScoringFocus: "focal-scorer",
    defaultAttributePatches: {
      pace: 98,
      shotPower: 96,
      longShots: 95,
      finishing: 90,
      heading: 89,
    },
  },
  {
    canonicalName: "Ronaldo",
    aliases: ["ronaldo", "ronaldo nazário", "ronaldo nazario", "r9"],
    peakStart: 18,
    peakEnd: 29,
    primeConsistencyFloor: 0.91,
    scoringBias: 1.15,
    assistBias: 1.04,
    goalSoftCapOverride: 48,
    assistSoftCapOverride: 11,
    recommendedRoleEvolution: "keep-role",
    recommendedScoringFocus: "historic-peak",
    defaultAttributePatches: {
      finishing: 98,
      pace: 98,
      acceleration: 99,
      dribbling: 98,
      composure: 96,
      positioning: 96,
    },
  },
  {
    canonicalName: "Pelé",
    aliases: ["pelé", "pele"],
    peakStart: 17,
    peakEnd: 32,
    primeConsistencyFloor: 0.93,
    scoringBias: 1.16,
    assistBias: 1.24,
    goalSoftCapOverride: 55,
    assistSoftCapOverride: 17,
    recommendedRoleEvolution: "keep-role",
    recommendedScoringFocus: "historic-peak",
    archetypeOverride: "Complete Forward",
    defaultAttributePatches: {
      finishing: 99,
      dribbling: 98,
      vision: 94,
      passing: 92,
      heading: 94,
      jumping: 96,
    },
  },
  {
    canonicalName: "Diego Maradona",
    aliases: ["diego maradona", "maradona"],
    peakStart: 20,
    peakEnd: 30,
    primeConsistencyFloor: 0.91,
    scoringBias: 1.04,
    assistBias: 1.38,
    goalSoftCapOverride: 34,
    assistSoftCapOverride: 20,
    recommendedRoleEvolution: "keep-role",
    recommendedScoringFocus: "focal-scorer",
    archetypeOverride: "Playmaker",
    defaultAttributePatches: {
      dribbling: 99,
      ballControl: 99,
      vision: 98,
      passing: 96,
      freeKicks: 97,
      balance: 99,
    },
  },
  {
    canonicalName: "Gerd Müller",
    aliases: ["gerd müller", "gerd muller", "muller"],
    peakStart: 21,
    peakEnd: 33,
    primeConsistencyFloor: 0.93,
    scoringBias: 1.18,
    assistBias: 0.85,
    goalSoftCapOverride: 54,
    assistSoftCapOverride: 8,
    recommendedRoleEvolution: "keep-role",
    recommendedScoringFocus: "historic-peak",
    archetypeOverride: "Poacher",
    defaultAttributePatches: {
      finishing: 99,
      positioning: 99,
      reactions: 99,
      composure: 97,
    },
  },
];

export function getScenarioPlayerSignature(
  playerName: string | undefined,
): ScenarioPlayerSignatureProfile | null {
  if (!playerName) return null;
  const norm = playerName.trim().toLowerCase();
  if (!norm || norm === "luis suárez miramontes") return null;

  for (const sig of SCENARIO_PLAYER_SIGNATURES) {
    if (sig.aliases.some((a) => norm === a)) return sig;
  }
  for (const sig of SCENARIO_PLAYER_SIGNATURES) {
    if (
      sig.canonicalName !== "Ronaldo" &&
      sig.canonicalName !== "Luis Suárez" &&
      sig.aliases.some((a) => a.length >= 5 && norm.includes(a))
    ) {
      return sig;
    }
  }
  return null;
}

export interface ScenarioTeammateSynergy {
  teammatePlaymaking: number;
  teammateFinishing: number;
  teammateDefending: number;
  /** Slight multiplier balancing solo goal volume vs shared elite frontlines */
  goalShareMult: number;
  /** Boosts assists when paired with world-class finishing teammates */
  assistSynergyMult: number;
  attackPartnershipLabel: string;
}

export function getScenarioTeammateSynergy(
  clubName: string,
  year: number,
  playerName: string,
  clubPower: number,
  teamTier: number,
  teamRep: number,
): ScenarioTeammateSynergy {
  const club = (clubName || "").toLowerCase();
  const p = (playerName || "").toLowerCase();

  const basePlay = Math.min(98, Math.round(clubPower * 0.96 + (teamTier === 1 ? 6 : 0)));
  const baseFin = Math.min(98, Math.round(clubPower * 0.95 + (teamTier === 1 ? 6 : 0)));
  const baseDef = Math.min(98, Math.round(clubPower * 0.94 + (teamTier === 1 ? 6 : 0)));

  // Iconic historical front-lines & partnerships
  if (club.includes("barcelona")) {
    if (year >= 2014 && year <= 2018) {
      // MSN Era (Messi - Suárez - Neymar)
      const isCreatorStar = p.includes("messi") || p.includes("neymar");
      const isSuarez = p.includes("suárez") || p.includes("suarez");
      return {
        teammatePlaymaking: 96,
        teammateFinishing: 97,
        teammateDefending: 89,
        goalShareMult: isSuarez ? 1.03 : isCreatorStar ? 0.97 : 0.96,
        assistSynergyMult: isSuarez ? 1.24 : isCreatorStar ? 1.22 : 1.15,
        attackPartnershipLabel: "MSN Frontline Synergy",
      };
    }
    if (year >= 2008 && year <= 2013) {
      // Guardiola Tiki-Taka (Xavi, Iniesta, Busquets, Villa/Henry/Eto'o)
      return {
        teammatePlaymaking: 97,
        teammateFinishing: 91,
        teammateDefending: 91,
        goalShareMult: p.includes("messi") ? 1.05 : 1.0,
        assistSynergyMult: 1.15,
        attackPartnershipLabel: "Pep Tiki-Taka Architecture",
      };
    }
    if (year >= 2004 && year <= 2007) {
      return {
        teammatePlaymaking: 92,
        teammateFinishing: 90,
        teammateDefending: 89,
        goalShareMult: 1.0,
        assistSynergyMult: 1.14,
        attackPartnershipLabel: "Rijkaard Camp Nou Trio",
      };
    }
  }

  if (club.includes("real madrid")) {
    if (year >= 2013 && year <= 2018) {
      // BBC + Kroos / Modric
      const isCR7 = p.includes("cristiano") || p === "cr7";
      return {
        teammatePlaymaking: 95,
        teammateFinishing: 93,
        teammateDefending: 91,
        goalShareMult: isCR7 ? 1.03 : 0.96,
        assistSynergyMult: 1.14,
        attackPartnershipLabel: "BBC & Kroos-Modrić Engine",
      };
    }
    if (year >= 2001 && year <= 2006) {
      return {
        teammatePlaymaking: 94,
        teammateFinishing: 92,
        teammateDefending: 85,
        goalShareMult: 0.98,
        assistSynergyMult: 1.15,
        attackPartnershipLabel: "Galácticos Core",
      };
    }
    if (year >= 2022) {
      return {
        teammatePlaymaking: 93,
        teammateFinishing: 92,
        teammateDefending: 90,
        goalShareMult: 0.98,
        assistSynergyMult: 1.14,
        attackPartnershipLabel: "Bernabéu New Galácticos",
      };
    }
  }

  if (club.includes("liverpool")) {
    if (year >= 2012 && year <= 2015) {
      // Suárez + Sturridge + Gerrard + Coutinho
      return {
        teammatePlaymaking: 90,
        teammateFinishing: 89,
        teammateDefending: 82,
        goalShareMult: 1.04,
        assistSynergyMult: 1.16,
        attackPartnershipLabel: "Anfield SAS & Gerrard",
      };
    }
    if (year >= 2017 && year <= 2022) {
      return {
        teammatePlaymaking: 92,
        teammateFinishing: 92,
        teammateDefending: 91,
        goalShareMult: 0.98,
        assistSynergyMult: 1.16,
        attackPartnershipLabel: "Klopp Heavy-Metal Front Three",
      };
    }
  }

  if (club.includes("arsenal")) {
    if (year >= 2002 && year <= 2006) {
      return {
        teammatePlaymaking: 93,
        teammateFinishing: 91,
        teammateDefending: 90,
        goalShareMult: 0.98,
        assistSynergyMult: 1.16,
        attackPartnershipLabel: "Highbury Invincibles Link-Up",
      };
    }
    if (year >= 2013 && year <= 2016) {
      // Özil + Cazorla + Alexis / Suárez-Arsenal What-If
      return {
        teammatePlaymaking: 92,
        teammateFinishing: 86,
        teammateDefending: 84,
        goalShareMult: 1.03,
        assistSynergyMult: 1.12,
        attackPartnershipLabel: "Emirates Özil-Cazorla Supply",
      };
    }
  }

  if (club.includes("manchester city") || club.includes("man city")) {
    if (year >= 2017) {
      return {
        teammatePlaymaking: 96,
        teammateFinishing: 92,
        teammateDefending: 91,
        goalShareMult: 1.04,
        assistSynergyMult: 1.13,
        attackPartnershipLabel: "Guardiola Positional Supply",
      };
    }
  }

  if (club.includes("bayern")) {
    if (year >= 2013 && year <= 2022) {
      return {
        teammatePlaymaking: 93,
        teammateFinishing: 91,
        teammateDefending: 90,
        goalShareMult: 1.04,
        assistSynergyMult: 1.12,
        attackPartnershipLabel: "Bavarian Robbery / Raumdeuter Supply",
      };
    }
  }

  if (club.includes("psg") || club.includes("paris")) {
    if (year >= 2017 && year <= 2023) {
      return {
        teammatePlaymaking: 93,
        teammateFinishing: 94,
        teammateDefending: 85,
        goalShareMult: 0.97,
        assistSynergyMult: 1.18,
        attackPartnershipLabel: "Parisian Superstar Frontline",
      };
    }
  }

  if (club.includes("manchester united") || club.includes("man utd")) {
    if (year >= 2006 && year <= 2009) {
      return {
        teammatePlaymaking: 91,
        teammateFinishing: 91,
        teammateDefending: 92,
        goalShareMult: 0.99,
        assistSynergyMult: 1.12,
        attackPartnershipLabel: "Rooney-Tévez-CR7 Fluid Attack",
      };
    }
  }

  return {
    teammatePlaymaking: Math.max(68, Math.min(95, Math.max(basePlay, teamRep + (teamTier === 1 ? 6 : 0)))),
    teammateFinishing: Math.max(68, Math.min(95, Math.max(baseFin, teamRep + (teamTier === 1 ? 5 : 0)))),
    teammateDefending: Math.max(65, Math.min(95, baseDef)),
    goalShareMult: 1.0,
    assistSynergyMult: teamTier === 1 ? 1.06 : 1.0,
    attackPartnershipLabel: teamTier === 1 ? "Elite Squad Balance" : "Club Tactical Balance",
  };
}
