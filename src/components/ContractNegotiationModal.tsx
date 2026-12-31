import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import {
  Euro,
  Award,
  Shield,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  UserCheck,
  Briefcase,
  Clock,
  PenTool,
  RotateCcw,
  Check,
  ArrowLeft,
  Handshake,
  CheckCheck,
  Flame,
  Crown,
} from "lucide-react";
import { getCurrency } from "../utils/currency";
import { getGameStorage } from "../utils/storage";
import { calculateOvr } from "../utils/ovrSystem";
import {
  RealisticContractPaper,
  generateCalligraphicSignatureDataUrl,
} from "./RealisticContractPaper";
import { ClubLogo } from "./ClubLogo";
import { calculateRealisticBenchmarkWage } from "../utils/transferEconomics";
import { getAgentById } from "../data/agents";
import {
  formatSalaryYearly,
  formatSalaryMonthly,
  formatSalaryWeekly,
  formatBonus,
  formatTransferFee,
} from "../utils/contractFormatter";
import {
  JourneyState,
  CustomPlayer,
  ContractDetails,
  ContractNegotiationOffer,
} from "../types";

export type NegotiationStatus =
  | "INITIAL"
  | "COUNTER_ACCEPTED"
  | "BOARD_COUNTERED"
  | "TERMS_AGREED"
  | "COLLAPSED";

export type ModalPhase = "NEGOTIATION" | "SIGNING";

interface ContractNegotiationModalProps {
  offer: ContractNegotiationOffer;
  state: JourneyState;
  player: CustomPlayer;
  onComplete: (
    updatedState: JourneyState,
    accepted: boolean,
    signatureDataUrl?: string | null,
  ) => void;
  onCancel: (rejectedClubName?: string) => void;
  onSaveSignature?: (signatureDataUrl: string) => void;
  playSound?: (sound: string) => void;
  showToast?: (
    msg: string,
    type?: "success" | "warning" | "info" | "error",
  ) => void;
}

export const ContractNegotiationModal: React.FC<
  ContractNegotiationModalProps
> = ({
  offer,
  state,
  player,
  onComplete,
  onCancel,
  onSaveSignature,
  playSound,
  showToast,
}) => {
  const club = offer.club || state.club;
  const manager = offer.manager || state.manager;
  const isExtension = !!offer.isExtension;
  const isFreeTransfer =
    !isExtension && !offer.isLoan && (!offer.fee || offer.fee <= 0);

  // Flow State Machine
  const [phase, setPhase] = useState<ModalPhase>("NEGOTIATION");
  const [status, setStatus] = useState<NegotiationStatus>("INITIAL");
  const signingBodyRef = useRef<HTMLDivElement | null>(null);

  // Track negotiation demand history for side-by-side comparison
  const [playerLastDemand, setPlayerLastDemand] = useState<{
    wage: number;
    years: number;
    squadRole: string;
    signingBonus: number;
    hasReleaseClause: boolean;
    releaseClause: number;
  } | null>(null);

  const [boardLastCounter, setBoardLastCounter] = useState<{
    wage: number;
    years: number;
    signingBonus: number;
    note: string;
  } | null>(null);

  // Explicit signature state: always starts unsigned until player inks or confirms saved signature
  const [hasPlayerSigned, setHasPlayerSigned] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);

  // Market wage benchmark based on OVR, Club Tier, and Era Economics
  const ovr =
    (player?.attributes
      ? calculateOvr(player.attributes, player.position)
      : 0) ||
    state.ovr ||
    72;
  const playerAge =
    state?.age || player?.age || (state?.year ? state.year - 2005 : 22);
  const isHardMode = getGameStorage().getItem("hard_mode") === "true";
  const wageBenchmarkResult = calculateRealisticBenchmarkWage(
    club.tier || 3,
    ovr,
    club.league,
    state.year || 2024,
    isHardMode,
  );
  const benchmarkWage = Math.max(1, wageBenchmarkResult.eraWage);

  // Club's preferred contract length based on age & club policy
  const calculateTeamDemandedYears = () => {
    if (offer.isLoan) return 1;
    if (
      offer.suggestedYears &&
      offer.suggestedYears >= 1 &&
      offer.suggestedYears <= 5
    ) {
      return offer.suggestedYears;
    }
    if (playerAge <= 21) return 5;
    if (playerAge <= 25) return 4;
    if (playerAge <= 29) return 3;
    if (playerAge <= 32) return 2;
    return 1;
  };

  const teamDemandedYears = calculateTeamDemandedYears();

  const getPolicyDescription = () => {
    if (offer.isLoan) return "1-Year Loan Agreement";
    if (playerAge <= 21) return "Prospect Lock-In (5-Year Target)";
    if (playerAge <= 25) return "Core Prime Term (4-Year Target)";
    if (playerAge <= 29) return "Standard Prime Term (3-Year Target)";
    if (playerAge <= 32) return "Experienced Bridge (2-Year Target)";
    return "Senior Extension (1-Year Target)";
  };

  // Active Agent Profile
  const activeAgent = state.currentAgent || getAgentById();

  // Immutable opening offer snapshot (prevents slider-accept exploit)
  const initialOpeningWage = React.useMemo(() => {
    const base =
      offer.proposedWage ||
      Math.max(benchmarkWage, state.currentWage || benchmarkWage);
    return Math.max(1, Math.round(base * (activeAgent.salaryMultiplier || 1.0)));
  }, [
    offer.proposedWage,
    benchmarkWage,
    state.currentWage,
    activeAgent.salaryMultiplier,
  ]);

  const initialOpeningRole:
    | "Crucial Starter"
    | "Key Player"
    | "Rotation"
    | "Prospect"
    | "Backup" =
    offer.suggestedRole || (ovr >= 80 ? "Crucial Starter" : "Key Player");

  const initialOpeningBonus =
    offer.signingBonus !== undefined
      ? offer.signingBonus
      : Math.round(initialOpeningWage * (isFreeTransfer ? 6 : 3));

  const [wage, setWage] = useState<number>(initialOpeningWage);
  const [years, setYears] = useState<number>(teamDemandedYears);
  const [squadRole, setSquadRole] = useState<
    "Crucial Starter" | "Key Player" | "Rotation" | "Prospect" | "Backup"
  >(initialOpeningRole);

  const [signingBonus, setSigningBonus] = useState<number>(initialOpeningBonus);
  const [appearanceBonus, setAppearanceBonus] = useState<number>(
    offer.appearanceBonus !== undefined ? offer.appearanceBonus : 1.5,
  );
  const [goalBonus, setGoalBonus] = useState<number>(
    offer.goalBonus !== undefined
      ? offer.goalBonus
      : player.position === "GK"
        ? 0
        : 5,
  );
  const [assistBonus, setAssistBonus] = useState<number>(
    offer.assistBonus !== undefined ? offer.assistBonus : 3,
  );
  const [cleanSheetBonus] = useState<number>(
    offer.cleanSheetBonus !== undefined
      ? offer.cleanSheetBonus
      : ["GK", "CB", "LB", "RB", "CDM"].includes(player.position || "")
        ? 5
        : 0,
  );
  const [trophyBonus] = useState<number>(
    offer.trophyBonus !== undefined ? offer.trophyBonus : 25,
  );
  const [uclBonus] = useState<number>(
    offer.uclBonus !== undefined ? offer.uclBonus : 50,
  );
  const [ballonDorBonus] = useState<number>(
    offer.ballonDorBonus !== undefined ? offer.ballonDorBonus : 100,
  );
  const [hasReleaseClause, setHasReleaseClause] = useState<boolean>(
    offer.releaseClause !== null && offer.releaseClause !== undefined,
  );
  const [releaseClause, setReleaseClause] = useState<number>(
    offer.releaseClause || Math.round(ovr * 1.8),
  );
  const [sellOnClause] = useState<number>(
    offer.sellOnClause !== undefined ? offer.sellOnClause : 10,
  );
  const [imageRightsPercent] = useState<number>(
    offer.imageRightsPercent !== undefined ? offer.imageRightsPercent : 50,
  );
  const [performanceEscalator] = useState<boolean>(
    offer.performanceEscalator !== undefined
      ? offer.performanceEscalator
      : true,
  );

  // Club Trust & Player Morale
  const managerTrust = state?.managerRel ?? 50;
  const fanTrust = state?.fansRel ?? 50;
  const clubTrust = Math.round(managerTrust * 0.6 + fanTrust * 0.4);
  const playerMorale = state?.morale ?? 50;

  // Negotiation dynamics
  const [boardPatience, setBoardPatience] = useState<number>(() => {
    if (isExtension) {
      return Math.max(30, Math.min(100, Math.round(clubTrust * 0.9 + 10)));
    }
    return 100;
  });
  const [counterCount, setCounterCount] = useState<number>(0);

  const getInitialBoardDialogue = () => {
    if (offer.situationContext) return offer.situationContext;
    if (isExtension) {
      if (clubTrust >= 75) {
        return `"You are an indispensable key asset at ${club.name}. Manager ${manager.name} and the board are fully committed to securing your long-term future here."`;
      } else if (clubTrust < 40) {
        return `"Given recent performance and Manager Trust levels (${managerTrust}%), the board is cautious. We are open to an extension, but terms must remain strictly disciplined."`;
      } else if (playerMorale < 35) {
        return `"We understand you have been dissatisfied lately (Morale: ${playerMorale}%). Let's see if we can reach an agreement that satisfies your ambitions."`;
      }
      return `"We value your progress at ${club.name} and want to tie you down to a new long-term contract."`;
    }
    return `"We are excited to bring you to ${club.name}. Review our initial terms sheet below."`;
  };

  const [boardDialogue, setBoardDialogue] = useState<string>(
    getInitialBoardDialogue,
  );

  const generateCursiveSignature = (): string => {
    const generated = generateCalligraphicSignatureDataUrl(
      player.name,
      "#0f2966",
    );
    if (generated) {
      setSignatureDataUrl(generated);
      setHasPlayerSigned(true);
      if (playSound) playSound("tick");
    }
    return generated;
  };

  // Market assessment of current wage demand (WCAG AA across light & dark themes)
  const wageRatio = wage / benchmarkWage;
  const getWageDemandLabel = () => {
    if (wageRatio <= 0.9) {
      return {
        label: "Below Market",
        tone: "text-emerald-700 dark:text-emerald-400",
      };
    }
    if (wageRatio <= 1.15) {
      return {
        label: "Fair Market Value",
        tone: "text-[var(--theme-accent)]",
      };
    }
    if (wageRatio <= 1.45) {
      return {
        label: "Pushing Budget",
        tone: "text-amber-700 dark:text-amber-400",
      };
    }
    return {
      label: "High Rejection Risk",
      tone: "text-rose-700 dark:text-rose-400",
    };
  };

  const wageDemandInfo = getWageDemandLabel();

  // Dynamic Agent Brief
  const getAgentAdvice = () => {
    if (status === "COUNTER_ACCEPTED") {
      return `"The board accepted our counter-offer. Review the settled figures, then head to the signing desk to execute the deed."`;
    }
    if (status === "TERMS_AGREED") {
      return `"Financial terms are settled with ${club.name}. Proceed to the signing desk to inspect and sign the final contract."`;
    }
    if (status === "BOARD_COUNTERED") {
      return `"The board returned a revised proposal. You can accept their compromise directly or push for another round if patience allows."`;
    }
    if (status === "COLLAPSED") {
      return `"Negotiations have broken down. The board has withdrawn its offer."`;
    }
    if (boardPatience < 35) {
      return `"Be careful — the board is close to walking away. Consider accepting their latest proposal."`;
    }

    if (activeAgent.specialization === "SALARY") {
      if (wageRatio < 1.1) {
        return `"We have room to push for ${formatSalaryYearly(Math.round(benchmarkWage * 1.22))} per year. Do not settle at opening baseline."`;
      }
      if (signingBonus < wage * 3) {
        return `"We should ask for a stronger upfront signing bonus around ${formatBonus(Math.round(wage * 4))}."`;
      }
    } else if (activeAgent.specialization === "BIG_CLUB") {
      if (!hasReleaseClause) {
        return `"Insert a reasonable buyout clause around ${Math.round(ovr * 1.25)}M so elite clubs can trigger a future move."`;
      }
      if (years > 4) {
        return `"A 5-year deal restricts mobility if a Tier 1 club calls. Consider a 3 or 4-year term."`;
      }
    } else if (activeAgent.specialization === "YOUTH_DEV") {
      if (squadRole !== "Crucial Starter" && squadRole !== "Key Player") {
        return `"Match minutes are critical right now. Push for a Key Player or Crucial Starter guarantee."`;
      }
      if (years < 3) {
        return `"A 3 to 4-year contract gives you stability while your attributes develop."`;
      }
    }

    if (wageRatio > 1.4) {
      return `"${formatSalaryYearly(wage)} sits well above ${club.name}'s ${formatSalaryYearly(benchmarkWage)} benchmark. Trim wage or extend clauses to preserve board patience."`;
    }
    return `"${club.name}'s wage structure benchmarks around ${formatSalaryYearly(benchmarkWage)} for an OVR ${ovr} profile."`;
  };

  // ACCEPT INITIAL CLUB OFFER (locks to actual opening terms)
  const handleAcceptOpeningOffer = () => {
    if (playSound) playSound("cash");
    setWage(initialOpeningWage);
    setYears(teamDemandedYears);
    setSquadRole(initialOpeningRole);
    setSigningBonus(initialOpeningBonus);
    setStatus("TERMS_AGREED");
    setBoardDialogue(
      `"Agreement reached on our opening proposal (${formatSalaryWeekly(initialOpeningWage)} for ${teamDemandedYears} ${teamDemandedYears === 1 ? "year" : "years"} as ${initialOpeningRole}, plus ${formatBonus(initialOpeningBonus)} signing bonus). Proceed to the Executive Signing Desk to sign the deed."`,
    );
    if (showToast) {
      showToast(
        "Opening terms agreed. Proceed to the signing desk to ink the deed.",
        "success",
      );
    }
  };

  // ACCEPT BOARD'S COUNTER-OFFER
  const handleAcceptBoardCounterOffer = () => {
    if (playSound) playSound("cash");
    if (boardLastCounter) {
      setWage(boardLastCounter.wage);
      setYears(boardLastCounter.years);
      setSigningBonus(boardLastCounter.signingBonus);
    }
    setStatus("TERMS_AGREED");
    setBoardDialogue(
      `"We are pleased to reach an agreement on our revised proposal. Proceed to the executive signing desk to execute the contract."`,
    );
    if (showToast) {
      showToast("Board counter-offer accepted. Terms settled.", "success");
    }
  };

  // SUBMIT COUNTER-OFFER
  const handleCounterOffer = () => {
    if (playSound) playSound("tick");
    const nextCounter = counterCount + 1;
    setCounterCount(nextCounter);

    setPlayerLastDemand({
      wage,
      years,
      squadRole,
      signingBonus,
      hasReleaseClause,
      releaseClause,
    });

    let demandScore = 100;

    if (wageRatio > 1.6) demandScore -= 45;
    else if (wageRatio > 1.35) demandScore -= 28;
    else if (wageRatio > 1.15) demandScore -= 12;
    else if (wageRatio < 0.95) demandScore += 15;

    const lastSeason =
      state.careerSeasons && state.careerSeasons.length > 0
        ? state.careerSeasons[state.careerSeasons.length - 1]
        : null;
    const isCarryingTeam =
      lastSeason &&
      ((lastSeason.goals || 0) >= 15 ||
        (lastSeason.averageRating || 0) >= 7.8);
    const isWonderkid = playerAge <= 21 && ovr >= 78;
    const isVeteranIcon = playerAge >= 33 && (state.reputation || 50) >= 78;

    if (isCarryingTeam) demandScore += 20;
    if (isWonderkid) demandScore += 12;
    if (isVeteranIcon) demandScore += 10;

    const marketInterestCount = (state.interestedClubs || []).length;
    if (marketInterestCount >= 2) demandScore += 15;

    demandScore += (activeAgent.salaryMultiplier - 1.0) * 40;

    if (hasReleaseClause) {
      if (releaseClause < ovr * 0.9) {
        if (sellOnClause >= 15) demandScore -= 10;
        else demandScore -= 30;
      } else if (releaseClause < ovr * 1.2) demandScore -= 15;
      else demandScore += 5;
    }

    if (imageRightsPercent > 70) demandScore -= 10;
    const maxComfortableBonusWeeks = isFreeTransfer ? 10 : 5;
    if (signingBonus > wage * maxComfortableBonusWeeks) demandScore -= 20;
    if (squadRole === "Crucial Starter" && ovr < 75 && (club.tier || 1) <= 2)
      demandScore -= 15;
    if (wage > wageBenchmarkResult.maxTierCap * 1.25) demandScore -= 40;

    if (isExtension) {
      if (clubTrust >= 75) demandScore += 25;
      else if (clubTrust >= 50) demandScore += 10;
      else if (clubTrust < 40) demandScore -= 30;

      if (playerMorale < 35 && wageRatio > 1.25) demandScore -= 15;
      else if (playerMorale >= 75) demandScore += 10;
    }

    const yearDiff = years - teamDemandedYears;
    if (yearDiff > 0) {
      if (playerAge >= 33) demandScore -= yearDiff * 24;
      else if (playerAge >= 30) demandScore -= yearDiff * 14;
      else demandScore -= yearDiff * 8;
    } else if (yearDiff < 0) {
      if (playerAge <= 22) demandScore -= Math.abs(yearDiff) * 18;
      else demandScore -= Math.abs(yearDiff) * 10;
    }

    const basePatienceDrain = Math.max(
      15,
      Math.min(50, Math.round((130 - demandScore) * 0.75)),
    );
    const patienceDrain = Math.round(
      basePatienceDrain * (activeAgent.patienceDrainMultiplier || 1.0),
    );
    const newPatience = Math.max(0, boardPatience - patienceDrain);
    setBoardPatience(newPatience);

    if (newPatience <= 0) {
      if (playSound) playSound("error");
      setStatus("COLLAPSED");
      setBoardDialogue(
        `"These demands exceed ${club.name}'s financial structure. We are withdrawing our offer and ending talks."`,
      );
      if (showToast) {
        showToast(
          "Negotiations collapsed — the club withdrew its offer.",
          "error",
        );
      }
      return;
    }

    const withinClubCeiling =
      wage <=
      Math.max(initialOpeningWage * 1.35, wageBenchmarkResult.maxTierCap * 1.2);
    if (
      withinClubCeiling &&
      (demandScore >= 80 || (demandScore >= 60 && Math.random() < 0.65))
    ) {
      if (playSound) playSound("cash");
      setStatus("COUNTER_ACCEPTED");
      setBoardDialogue(
        `"We accept your counter-offer: ${formatSalaryWeekly(wage)} (${formatSalaryYearly(wage)}) for ${years} ${years === 1 ? "year" : "years"} as ${squadRole}. Proceed to the signing desk when ready to execute."`,
      );
      if (showToast) {
        showToast("Counter-offer accepted by the board.", "success");
      }
    } else {
      if (playSound) playSound("bump");
      setStatus("BOARD_COUNTERED");

      const maxClubCounterWage = Math.max(
        initialOpeningWage,
        Math.round(wageBenchmarkResult.maxTierCap * 1.1),
      );
      const rawCompromise = Math.round(
        (wage + Math.max(benchmarkWage, initialOpeningWage)) / 2,
      );
      const compromisedWage = Math.max(
        Math.min(initialOpeningWage, benchmarkWage),
        Math.min(maxClubCounterWage, rawCompromise),
      );
      const compromisedSigningBonus = Math.max(
        Math.round(initialOpeningBonus * 0.8),
        Math.round(
          Math.min(
            signingBonus * 0.78,
            compromisedWage * (isFreeTransfer ? 9 : 4.5),
          ),
        ),
      );

      let counterYears = years;
      let durationNote = "";
      if (years !== teamDemandedYears) {
        counterYears = teamDemandedYears;
        durationNote = ` Based on club policy for a ${playerAge}-year-old player, we require a ${teamDemandedYears}-year term.`;
      }

      setBoardLastCounter({
        wage: compromisedWage,
        years: counterYears,
        signingBonus: compromisedSigningBonus,
        note: durationNote,
      });

      setBoardDialogue(
        `"We cannot meet your full demands, but we counter with ${formatSalaryWeekly(compromisedWage)} (${formatSalaryYearly(compromisedWage)}) plus a ${formatBonus(compromisedSigningBonus)} signing bonus over ${counterYears} ${counterYears === 1 ? "year" : "years"}.${durationNote}"`,
      );
      if (showToast) {
        showToast("Board submitted a revised counter-proposal.", "info");
      }
    }
  };

  // Transition to Signing Desk
  const handleProceedToSign = () => {
    if (playSound) playSound("tick");
    setPhase("SIGNING");
  };

  // Return to Negotiation Table
  const handleBackToNegotiation = () => {
    if (playSound) playSound("tick");
    setPhase("NEGOTIATION");
  };

  // Finalize Contract Execution
  const handleFinalizeAgreement = (overrideSignatureUrl?: string) => {
    const resolvedSig = overrideSignatureUrl || signatureDataUrl;
    if ((!hasPlayerSigned && !overrideSignatureUrl) || !resolvedSig) {
      if (playSound) playSound("error");
      if (showToast) {
        showToast(
          "Apply your signature on the contract deed before registering.",
          "warning",
        );
      }
      return;
    }

    if (onSaveSignature && resolvedSig) {
      onSaveSignature(resolvedSig);
    }

    if (playSound) playSound("cash");

    const newContractDetails: ContractDetails = {
      wage,
      yearsLeft: years,
      totalYears: years,
      squadRole,
      signingBonus,
      appearanceBonus,
      goalBonus,
      assistBonus,
      cleanSheetBonus,
      trophyBonus,
      uclBonus,
      ballonDorBonus,
      releaseClause: hasReleaseClause ? releaseClause : null,
      sellOnClause,
      imageRightsPercent,
      performanceEscalator,
      loyaltyBonus: Math.round(wage * 2),
      isLoan: offer.isLoan,
      agentCommissionPercent: activeAgent.commissionPercent,
    };

    const commissionRatio = (activeAgent.commissionPercent || 0) / 100;
    const netSigningBonus = Math.round(signingBonus * (1 - commissionRatio));
    const addedMoney = netSigningBonus * 1000;
    const historyMsg = isExtension
      ? `Extended contract with ${club.name} for ${years} years at ${formatSalaryWeekly(wage)} (${formatSalaryYearly(wage)}) as ${squadRole}.`
      : `Agreed ${years}-year personal terms with ${club.name} at ${formatSalaryWeekly(wage)} (${formatSalaryYearly(wage)}) with ${formatBonus(netSigningBonus)} net signing bonus.`;

    if (isExtension) {
      const updatedState: JourneyState = {
        ...state,
        currentWage: wage,
        contractYearsLeft: years,
        contractDetails: newContractDetails,
        squadRole,
        money: state.money + addedMoney,
        morale: Math.min(100, state.morale + 10),
        managerRel: Math.min(100, state.managerRel + 5),
        hasSignedThisSeason: true,
        signedContractPeriod: {
          year: state.year,
          isMidSeason: Boolean(state.isMidSeason),
        },
        contractLockoutMonthsRemaining: 6,
        contractSignedDate: state.isMidSeason
          ? `January ${state.year}`
          : `July ${state.year}`,
        interestedClubs: [],
        historyEvents: [...state.historyEvents, historyMsg],
      };
      if (updatedState.pendingNegotiation) delete updatedState.pendingNegotiation;
      onComplete(updatedState, true, resolvedSig);
    } else {
      const updatedState: JourneyState = {
        ...state,
        pendingTransfer: {
          isTransfer: true,
          transferInfo: { fee: offer.fee, wage },
          club,
          manager,
          contractDetails: newContractDetails,
        },
        futureTransfer: {
          club,
          manager,
          wage,
          fee: offer.fee,
          date: state.isMidSeason
            ? `January ${state.year}`
            : `July ${state.year}`,
          seasonYear: state.year,
          managerRel: squadRole === "Crucial Starter" ? 75 : 65,
          fansRel: 65,
          teammatesRel: 60,
          isLoan: offer.isLoan,
          contractLength: offer.isLoan ? 1 : years,
          contractDetails: newContractDetails,
        },
        historyEvents: [...state.historyEvents, historyMsg],
      };
      if (updatedState.pendingNegotiation) delete updatedState.pendingNegotiation;
      onComplete(updatedState, true, resolvedSig);
    }
  };

  // Derived financial totals for ledger clarity
  const totalGuaranteedK = wage * 52 * years + signingBonus;
  const commissionPct = activeAgent.commissionPercent || 0;
  const netSigningBonusK = Math.round(
    signingBonus * (1 - commissionPct / 100),
  );
  const patienceTone =
    boardPatience > 60
      ? {
          text: "text-emerald-700 dark:text-emerald-400",
          bar: "bg-emerald-600 dark:bg-emerald-500",
          note: "Receptive to talks",
        }
      : boardPatience > 30
        ? {
            text: "text-amber-700 dark:text-amber-400",
            bar: "bg-amber-500",
            note: "Patience wearing thin",
          }
        : {
            text: "text-rose-700 dark:text-rose-400",
            bar: "bg-rose-600 dark:bg-rose-500",
            note: "Near walk-away point",
          };

  const canProceedToSign =
    status === "COUNTER_ACCEPTED" || status === "TERMS_AGREED";

  const modalContent = (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 8 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-5xl rounded-t-3xl sm:rounded-2xl border border-[var(--border-color)] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.55)] overflow-hidden flex flex-col max-h-[92dvh] my-auto text-[var(--text-primary)] pb-safe"
        style={{ backgroundColor: "var(--bg-primary)" }}
      >
        {/* Top Accent Hairline */}
        <div
          className="h-[2px] w-full shrink-0"
          style={{ backgroundColor: "var(--theme-accent)" }}
        />

        {/* Executive Masthead */}
        <div
          className="px-4 sm:px-6 py-4 border-b border-[var(--border-color)] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          style={{ backgroundColor: "var(--bg-secondary)" }}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-12 h-12 sm:w-14 sm:h-14 border border-[var(--border-color)] p-1.5 flex items-center justify-center shrink-0 rounded-lg"
              style={{ backgroundColor: "var(--bg-primary)" }}
            >
              <ClubLogo
                clubName={club.name}
                year={state?.year}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono uppercase tracking-wider">
                <span className="font-bold text-[var(--theme-accent)]">
                  {isExtension
                    ? "Contract Extension"
                    : offer.isLoan
                      ? "Loan Agreement"
                      : isFreeTransfer
                        ? "Bosman Free Transfer"
                        : `Transfer Fee · ${formatTransferFee(offer.fee)}`}
                </span>
                <span className="text-[var(--text-faint)]">·</span>
                <span className="text-[var(--text-muted)]">
                  Tier {club.tier || 1} · {club.league || "Top Flight"}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-black tracking-tight text-[var(--text-primary)] leading-tight mt-0.5 truncate">
                {club.name} Boardroom
              </h2>
              <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 mt-0.5">
                <UserCheck className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                <span>
                  Manager{" "}
                  <span className="text-[var(--text-primary)] font-semibold">
                    {manager.name}
                  </span>
                </span>
              </p>
            </div>
          </div>

          {/* Right Cluster: 2-Step Indicator + Board Patience */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
            {/* Clean 2-Step Desk Indicator */}
            <div
              className="flex items-center border border-[var(--border-color)] rounded-lg overflow-hidden text-[11px] font-semibold"
              style={{ backgroundColor: "var(--bg-primary)" }}
            >
              <button
                type="button"
                onClick={() => phase === "SIGNING" && handleBackToNegotiation()}
                className={`px-3 py-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  phase === "NEGOTIATION"
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                }`}
                style={
                  phase === "NEGOTIATION"
                    ? { backgroundColor: "var(--theme-accent)" }
                    : undefined
                }
              >
                <span className="font-mono text-[10px] opacity-80">01</span>
                <span>Terms</span>
              </button>
              <div className="w-px h-5 bg-[var(--border-color)]" />
              <button
                type="button"
                disabled={!canProceedToSign && phase !== "SIGNING"}
                onClick={() => canProceedToSign && handleProceedToSign()}
                className={`px-3 py-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  phase === "SIGNING"
                    ? "text-white"
                    : canProceedToSign
                      ? "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                      : "text-[var(--text-faint)] cursor-not-allowed"
                }`}
                style={
                  phase === "SIGNING"
                    ? { backgroundColor: "var(--theme-accent)" }
                    : undefined
                }
              >
                <span className="font-mono text-[10px] opacity-80">02</span>
                <span>Signing Desk</span>
              </button>
            </div>

            {/* Crisp Board Patience Gauge */}
            <div
              className="border border-[var(--border-color)] rounded-lg px-3.5 py-2 min-w-[184px] flex flex-col gap-1"
              style={{ backgroundColor: "var(--bg-primary)" }}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-[var(--text-secondary)]">
                  Board Patience
                </span>
                <span className={`font-mono font-bold tabular-nums ${patienceTone.text}`}>
                  {boardPatience}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--bg-tertiary)] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${patienceTone.bar}`}
                  style={{ width: `${boardPatience}%` }}
                />
              </div>
              <span className="text-[10px] text-[var(--text-muted)]">
                {patienceTone.note}
              </span>
            </div>
          </div>
        </div>

        {/* Rivalry Notice Strip */}
        {offer.rivalryDetails && offer.rivalryDetails.isRival && (
          <div className="bg-rose-500/8 border-b border-rose-500/25 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-semibold">
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span className="uppercase tracking-wider font-mono text-[10px] font-bold">
                Arch-Rival Bid
              </span>
              <span className="text-[var(--text-faint)]">·</span>
              <span>{offer.rivalryDetails.derbyName}</span>
            </div>
            <div className="text-[11px] text-rose-700 dark:text-rose-300 font-mono">
              Fan Backlash:{" "}
              <span className="font-bold uppercase">
                {String(offer.fanBacklashRisk || "severe")}
              </span>
            </div>
          </div>
        )}

        {/* Homecoming Notice Strip */}
        {offer.homecomingDetails && offer.homecomingDetails.isFormerClub && (
          <div className="bg-amber-500/8 border-b border-amber-500/25 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-semibold">
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span className="uppercase tracking-wider font-mono text-[10px] font-bold">
                Homecoming Offer
              </span>
              <span className="text-[var(--text-faint)]">·</span>
              <span>Return to {offer.homecomingDetails.clubName}</span>
            </div>
            <div className="text-[11px] text-amber-800 dark:text-amber-300 font-mono tabular-nums">
              {offer.homecomingDetails.seasonsPlayed} Past Seasons ·{" "}
              {offer.homecomingDetails.trophiesWon} Trophies
            </div>
          </div>
        )}

        {/* Manager Dialogue Band */}
        <div
          className="px-4 sm:px-6 py-3.5 border-b border-[var(--border-color)] flex items-start gap-3"
          style={{ backgroundColor: "var(--bg-primary)" }}
        >
          <div
            className="w-9 h-9 rounded-lg border border-[var(--border-color)] flex-none flex items-center justify-center font-display font-bold text-sm text-[var(--theme-accent)]"
            style={{ backgroundColor: "var(--bg-secondary)" }}
          >
            {manager.name ? manager.name.charAt(0) : "M"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-bold uppercase tracking-wider text-[var(--theme-accent)]">
                {manager.name}
              </span>
              <span className="text-[var(--text-faint)]">·</span>
              <span className="font-mono text-[var(--text-muted)] tabular-nums">
                Round {counterCount + 1}
              </span>
            </div>
            <p className="text-[13px] text-[var(--text-primary)] mt-0.5 leading-relaxed font-serif italic">
              {boardDialogue}
            </p>
          </div>
        </div>

        {/* PHASE 1: NEGOTIATION TABLE */}
        {phase === "NEGOTIATION" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6 max-h-[62vh] overflow-y-auto custom-scrollbar">
            {/* Left Column: Terms & Clauses Controls (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Status Callout: Counter Accepted or Terms Mutually Agreed */}
              {canProceedToSign && (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/8 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                      {status === "COUNTER_ACCEPTED" ? (
                        <CheckCheck className="w-4 h-4" />
                      ) : (
                        <Handshake className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                        {status === "COUNTER_ACCEPTED"
                          ? "Counter-Offer Accepted by Board"
                          : "Terms Mutually Agreed"}
                      </h4>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5 tabular-nums">
                        {formatSalaryWeekly(wage)} ({formatSalaryYearly(wage)}) ·{" "}
                        {years} {years === 1 ? "Year" : "Years"} · {squadRole}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleProceedToSign}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-colors"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    <span>Open Signing Desk</span>
                  </button>
                </div>
              )}

              {/* Status Callout: Board Counter-Proposal Comparison */}
              {status === "BOARD_COUNTERED" && boardLastCounter && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/8 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-xs uppercase tracking-wider">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Revised Board Counter-Proposal</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
                    <div
                      className="p-3 rounded-lg border border-[var(--border-color)]"
                      style={{ backgroundColor: "var(--bg-primary)" }}
                    >
                      <span className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-muted)] block">
                        Your Demand
                      </span>
                      <span className="font-bold text-[var(--text-primary)] mt-0.5 block">
                        {formatSalaryWeekly(playerLastDemand?.wage || wage)} ·{" "}
                        {playerLastDemand?.years || years} Yrs
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">
                        Bonus:{" "}
                        {formatBonus(
                          playerLastDemand?.signingBonus ?? signingBonus,
                        )}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg border border-amber-500/40 bg-amber-500/10">
                      <span className="text-[10px] font-sans uppercase tracking-wider text-amber-800 dark:text-amber-300 font-semibold block">
                        Board Proposal
                      </span>
                      <span className="font-bold text-amber-900 dark:text-amber-200 mt-0.5 block">
                        {formatSalaryWeekly(boardLastCounter.wage)} ·{" "}
                        {boardLastCounter.years} Yrs
                      </span>
                      <span className="text-[10px] text-amber-800/85 dark:text-amber-300/85 block mt-0.5">
                        Bonus: {formatBonus(boardLastCounter.signingBonus)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Section 1: Salary & Contract Term */}
              <div
                className="rounded-xl border border-[var(--border-color)] p-4 space-y-4"
                style={{ backgroundColor: "var(--bg-secondary)" }}
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-color)]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                    <Euro className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                    <span>Salary &amp; Contract Term</span>
                  </h3>
                  <span className={`text-[11px] font-semibold ${wageDemandInfo.tone}`}>
                    {wageDemandInfo.label}
                  </span>
                </div>

                {/* Weekly Wage Control */}
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-xs text-[var(--text-muted)]">
                      Weekly Base Wage
                    </span>
                    <div className="text-right font-mono tabular-nums">
                      <span className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400 block leading-tight">
                        {formatSalaryWeekly(wage)}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] block">
                        {formatSalaryYearly(wage)} · {formatSalaryMonthly(wage)}
                      </span>
                    </div>
                  </div>

                  <input
                    type="range"
                    min={Math.max(1, Math.round(benchmarkWage * 0.3))}
                    max={Math.round(benchmarkWage * 2.5)}
                    step={wage > 100 ? 5 : 1}
                    value={wage}
                    disabled={status === "COLLAPSED"}
                    onChange={(e) => {
                      setWage(Number(e.target.value));
                      if (canProceedToSign) setStatus("INITIAL");
                    }}
                    className="w-full h-2 rounded cursor-pointer bg-[var(--bg-tertiary)]"
                    style={{ accentColor: "var(--theme-accent)" }}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                    <span className="font-mono tabular-nums">
                      Club Benchmark: {formatSalaryWeekly(benchmarkWage)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setWage(Math.max(1, wage - 5));
                          if (canProceedToSign) setStatus("INITIAL");
                        }}
                        disabled={status === "COLLAPSED"}
                        className="px-2.5 py-1 rounded-md border border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--theme-accent)] font-mono text-[11px] font-semibold cursor-pointer transition-colors"
                        style={{ backgroundColor: "var(--bg-primary)" }}
                      >
                        -5k
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWage(benchmarkWage);
                          if (canProceedToSign) setStatus("INITIAL");
                        }}
                        disabled={status === "COLLAPSED"}
                        className="px-2.5 py-1 rounded-md border border-[var(--theme-accent)]/50 text-[var(--theme-accent)] hover:bg-[var(--bg-primary)] font-semibold text-[11px] cursor-pointer transition-colors whitespace-nowrap"
                        style={{ backgroundColor: "var(--bg-primary)" }}
                      >
                        Benchmark
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWage(wage + 5);
                          if (canProceedToSign) setStatus("INITIAL");
                        }}
                        disabled={status === "COLLAPSED"}
                        className="px-2.5 py-1 rounded-md border border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--theme-accent)] font-mono text-[11px] font-semibold cursor-pointer transition-colors"
                        style={{ backgroundColor: "var(--bg-primary)" }}
                      >
                        +5k
                      </button>
                    </div>
                  </div>
                </div>

                {/* Contract Length Selector */}
                <div className="space-y-2.5 pt-3 border-t border-[var(--border-color)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                      <span>Contract Length</span>
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                      {getPolicyDescription()} · Expires June{" "}
                      {(state?.year || 2024) + years}
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((y) => {
                      const isSelected = years === y;
                      const isClubTarget = y === teamDemandedYears;
                      return (
                        <button
                          key={y}
                          type="button"
                          onClick={() => {
                            if (status !== "COLLAPSED") {
                              setYears(y);
                              if (canProceedToSign) setStatus("INITIAL");
                              if (playSound) playSound("tick");
                            }
                          }}
                          disabled={status === "COLLAPSED"}
                          className={`relative px-2 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? "border-[var(--theme-accent)] text-[var(--text-primary)]"
                              : isClubTarget
                                ? "border-amber-500/50 text-[var(--text-primary)] hover:border-[var(--theme-accent)]"
                                : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]"
                          }`}
                          style={{
                            backgroundColor: isSelected
                              ? "color-mix(in srgb, var(--theme-accent) 12%, var(--bg-primary))"
                              : "var(--bg-primary)",
                          }}
                        >
                          {isSelected && (
                            <Check
                              className="w-3.5 h-3.5 absolute top-2 right-2"
                              style={{ color: "var(--theme-accent)" }}
                            />
                          )}
                          <div className="text-xs font-bold tabular-nums">
                            {y} {y === 1 ? "Yr" : "Yrs"}
                          </div>
                          <div className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5 tabular-nums">
                            {isClubTarget ? "Club Target" : `Exp ${(state?.year || 2024) + y}`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Section 2: Squad Role & Signing Bonus */}
              <div
                className="rounded-xl border border-[var(--border-color)] p-4 space-y-4"
                style={{ backgroundColor: "var(--bg-secondary)" }}
              >
                <div className="pb-2.5 border-b border-[var(--border-color)]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                    <span>Squad Role &amp; Signing Bonus</span>
                  </h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { role: "Crucial Starter", sub: "Undisputed XI" },
                      { role: "Key Player", sub: "Regular starter" },
                      { role: "Rotation", sub: "Squad depth" },
                      { role: "Prospect", sub: "Development path" },
                    ] as const
                  ).map(({ role, sub }) => {
                    const active = squadRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setSquadRole(role);
                          if (canProceedToSign) setStatus("INITIAL");
                        }}
                        disabled={status === "COLLAPSED"}
                        className={`p-2.5 rounded-lg text-left border transition-colors cursor-pointer ${
                          active
                            ? "border-[var(--theme-accent)] text-[var(--text-primary)]"
                            : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]"
                        }`}
                        style={{
                          backgroundColor: active
                            ? "color-mix(in srgb, var(--theme-accent) 12%, var(--bg-primary))"
                            : "var(--bg-primary)",
                        }}
                      >
                        <div className="text-xs font-bold leading-snug text-[var(--text-primary)]">
                          {role}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                          {sub}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-[var(--border-color)] space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[var(--text-muted)]">
                      Upfront Signing-On Bonus
                    </span>
                    <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400 text-sm tabular-nums">
                      {formatBonus(signingBonus)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.round(wage * 10)}
                    step={10}
                    value={signingBonus}
                    disabled={status === "COLLAPSED"}
                    onChange={(e) => {
                      setSigningBonus(Number(e.target.value));
                      if (canProceedToSign) setStatus("INITIAL");
                    }}
                    className="w-full h-2 rounded cursor-pointer bg-[var(--bg-tertiary)]"
                    style={{ accentColor: "var(--theme-accent)" }}
                  />
                </div>
              </div>

              {/* Section 3: Performance Incentives & Release Clause */}
              <div
                className="rounded-xl border border-[var(--border-color)] p-4 space-y-3.5"
                style={{ backgroundColor: "var(--bg-secondary)" }}
              >
                <div className="pb-2.5 border-b border-[var(--border-color)]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                    <span>Incentives &amp; Buyout Clause</span>
                  </h3>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-xs">
                  <div
                    className="p-2.5 rounded-lg border border-[var(--border-color)]"
                    style={{ backgroundColor: "var(--bg-primary)" }}
                  >
                    <label className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                      Appearance
                    </label>
                    <div className="flex items-center gap-1.5 mt-1">
                      <input
                        type="number"
                        min={0}
                        max={20}
                        step={0.5}
                        value={appearanceBonus}
                        disabled={status === "COLLAPSED"}
                        onChange={(e) =>
                          setAppearanceBonus(Number(e.target.value))
                        }
                        className="w-16 bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] font-mono rounded px-2 py-1 text-xs tabular-nums"
                      />
                      <span className="text-[var(--text-muted)] text-[11px] font-mono">
                        {getCurrency()}k
                      </span>
                    </div>
                  </div>

                  <div
                    className="p-2.5 rounded-lg border border-[var(--border-color)]"
                    style={{ backgroundColor: "var(--bg-primary)" }}
                  >
                    <label className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                      Goal Bonus
                    </label>
                    <div className="flex items-center gap-1.5 mt-1">
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={goalBonus}
                        disabled={status === "COLLAPSED"}
                        onChange={(e) => setGoalBonus(Number(e.target.value))}
                        className="w-16 bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] font-mono rounded px-2 py-1 text-xs tabular-nums"
                      />
                      <span className="text-[var(--text-muted)] text-[11px] font-mono">
                        {getCurrency()}k
                      </span>
                    </div>
                  </div>

                  <div
                    className="p-2.5 rounded-lg border border-[var(--border-color)]"
                    style={{ backgroundColor: "var(--bg-primary)" }}
                  >
                    <label className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                      Assist Bonus
                    </label>
                    <div className="flex items-center gap-1.5 mt-1">
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={assistBonus}
                        disabled={status === "COLLAPSED"}
                        onChange={(e) => setAssistBonus(Number(e.target.value))}
                        className="w-16 bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] font-mono rounded px-2 py-1 text-xs tabular-nums"
                      />
                      <span className="text-[var(--text-muted)] text-[11px] font-mono">
                        {getCurrency()}k
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[var(--border-color)] space-y-2.5">
                  <label className="flex justify-between items-center cursor-pointer">
                    <span className="text-xs text-[var(--text-primary)] font-medium flex items-center gap-2">
                      <Shield className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                      <span>Include Release / Buyout Clause</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={hasReleaseClause}
                      disabled={status === "COLLAPSED"}
                      onChange={(e) => setHasReleaseClause(e.target.checked)}
                      className="w-4 h-4 cursor-pointer"
                      style={{ accentColor: "var(--theme-accent)" }}
                    />
                  </label>

                  {hasReleaseClause && (
                    <div
                      className="rounded-lg border border-[var(--border-color)] p-3 space-y-1.5"
                      style={{ backgroundColor: "var(--bg-primary)" }}
                    >
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[var(--text-muted)]">
                          Release Buyout Valuation
                        </span>
                        <span className="font-bold font-mono text-[var(--theme-accent)] text-sm tabular-nums">
                          {getCurrency()}
                          {releaseClause}M
                        </span>
                      </div>
                      <input
                        type="range"
                        min={Math.round(ovr * 0.8)}
                        max={Math.round(ovr * 3.5)}
                        step={5}
                        value={releaseClause}
                        disabled={status === "COLLAPSED"}
                        onChange={(e) =>
                          setReleaseClause(Number(e.target.value))
                        }
                        className="w-full h-2 rounded cursor-pointer bg-[var(--bg-tertiary)]"
                        style={{ accentColor: "var(--theme-accent)" }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Executive Financial Ledger & Agent Brief (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div
                className="rounded-xl border border-[var(--border-color)] p-4 sm:p-5 flex flex-col justify-between gap-4 flex-1"
                style={{ backgroundColor: "var(--bg-secondary)" }}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[var(--border-color)]">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--theme-accent)] font-bold">
                        Deal Sheet Ledger
                      </div>
                      <h4 className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                        Proposed Package Summary
                      </h4>
                    </div>
                    <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {formatBonus(totalGuaranteedK)} Total
                    </span>
                  </div>

                  {/* Clean Tabular Key-Value Ledger (Zero nested card clutter) */}
                  <dl className="divide-y divide-[var(--border-color)]/65 text-xs">
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-[var(--text-muted)]">Weekly Wage</dt>
                      <dd className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {formatSalaryWeekly(wage)}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-[var(--text-muted)]">Annual Gross</dt>
                      <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                        {formatSalaryYearly(wage)}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-[var(--text-muted)]">Contract Term</dt>
                      <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                        {years} {years === 1 ? "Season" : "Seasons"} (June{" "}
                        {(state?.year || 2024) + years})
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-[var(--text-muted)]">Squad Status</dt>
                      <dd className="font-semibold text-[var(--text-primary)]">
                        {squadRole}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-[var(--text-muted)]">Signing Bonus</dt>
                      <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                        {formatBonus(signingBonus)}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-[var(--text-muted)]">
                        Net Bonus (after {commissionPct}% fee)
                      </dt>
                      <dd className="font-mono font-semibold text-[var(--text-secondary)] tabular-nums">
                        {formatBonus(netSigningBonusK)}
                      </dd>
                    </div>
                    {hasReleaseClause && (
                      <div className="py-2 flex items-center justify-between gap-2">
                        <dt className="text-[var(--text-muted)]">
                          Release Clause
                        </dt>
                        <dd className="font-mono font-bold text-[var(--theme-accent)] tabular-nums">
                          {getCurrency()}
                          {releaseClause}M
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* Next Step Action or Agent Brief */}
                <div className="space-y-3 pt-2 border-t border-[var(--border-color)]">
                  {canProceedToSign && (
                    <button
                      type="button"
                      onClick={handleProceedToSign}
                      className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <PenTool className="w-3.5 h-3.5 shrink-0" />
                      <span>Proceed to Signing Desk</span>
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}

                  <div
                    className="rounded-lg border border-[var(--border-color)] p-3 space-y-1"
                    style={{ backgroundColor: "var(--bg-primary)" }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[var(--theme-accent)] uppercase tracking-wider truncate">
                        Agent {activeAgent.name}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                        {activeAgent.specializationName}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {getAgentAdvice()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PHASE 2: EXECUTIVE SIGNING DESK */}
        {phase === "SIGNING" && (
          <div
            ref={signingBodyRef}
            className="p-4 sm:p-6 max-h-[64vh] overflow-y-auto custom-scrollbar space-y-4"
          >
            {/* Status & Quick Proceed Bar */}
            <div
              className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                hasPlayerSigned && signatureDataUrl
                  ? "border-emerald-500/45 bg-emerald-500/8"
                  : "border-[var(--border-color)]"
              }`}
              style={
                hasPlayerSigned && signatureDataUrl
                  ? undefined
                  : { backgroundColor: "var(--bg-secondary)" }
              }
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={handleBackToNegotiation}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                  style={{ backgroundColor: "var(--bg-primary)" }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Terms</span>
                </button>
                <div className="text-xs min-w-0">
                  {hasPlayerSigned && signatureDataUrl ? (
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Deed signed — click Complete &amp; Proceed to finalize.
                      </span>
                    </span>
                  ) : (
                    <span className="font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5">
                      <PenTool className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                      <span>
                        Draw, auto-sign, or confirm your signature below.
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {hasPlayerSigned && signatureDataUrl && (
                <button
                  type="button"
                  onClick={() => handleFinalizeAgreement()}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                >
                  <span>Complete &amp; Proceed</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              )}
            </div>

            {/* Official Archival Contract Deed */}
            <div className="max-w-3xl mx-auto">
              <RealisticContractPaper
                clubName={club.name}
                clubLeague={club.league}
                playerName={player.name}
                playerPosition={player.position}
                contractLengthYears={years}
                roleAtClub={squadRole}
                weeklyWage={wage}
                yearlyWage={formatSalaryYearly(wage)}
                signingOnFee={signingBonus}
                releaseClause={hasReleaseClause ? releaseClause : null}
                transferFee={offer.fee}
                appearanceBonus={appearanceBonus}
                goalBonus={goalBonus}
                assistBonus={assistBonus}
                cleanSheetBonus={cleanSheetBonus}
                trophyBonus={trophyBonus}
                uclBonus={uclBonus}
                ballonDorBonus={ballonDorBonus}
                imageRightsPct={imageRightsPercent}
                sellOnPct={sellOnClause}
                agentCommissionPct={activeAgent.commissionPercent}
                agentName={activeAgent.name}
                contractType={
                  isExtension
                    ? "EXTENSION"
                    : offer.isLoan
                      ? "LOAN"
                      : isFreeTransfer
                        ? "FREE_TRANSFER"
                        : "TRANSFER"
                }
                effectiveDate={
                  state.isMidSeason
                    ? `January ${state.year}`
                    : `July ${state.year}`
                }
                seasonYear={state.year}
                isSigned={hasPlayerSigned && Boolean(signatureDataUrl)}
                savedSignature={player.savedSignature}
                signatureDataUrl={signatureDataUrl}
                onSignatureChange={(sigUrl) => {
                  setSignatureDataUrl(sigUrl);
                  if (!sigUrl) setHasPlayerSigned(false);
                }}
                onSign={(sigUrl) => {
                  setSignatureDataUrl(sigUrl);
                  setHasPlayerSigned(true);
                  if (playSound) playSound("success");
                  if (showToast) {
                    showToast(
                      "Signature affixed. Click Complete & Proceed to register your contract.",
                      "success",
                    );
                  }
                  window.requestAnimationFrame(() => {
                    signingBodyRef.current?.scrollTo({
                      top: signingBodyRef.current.scrollHeight,
                      behavior: "smooth",
                    });
                  });
                }}
                interactive={true}
                showHandsAndDesk={true}
                managerName={manager.name}
              />
            </div>

            {/* Clear Inline Completion Bar directly beneath the signed paper */}
            {hasPlayerSigned && signatureDataUrl && (
              <div className="max-w-3xl mx-auto rounded-xl border border-emerald-500/45 bg-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      Official Signature Verified
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {isExtension
                        ? `Ready to file your ${years}-year extension with ${club.name}.`
                        : `Ready to register personal terms and begin ${club.name}'s transfer completion.`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleFinalizeAgreement()}
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
                >
                  <span>
                    {isExtension
                      ? "Finalize Extension & Proceed"
                      : "Register Contract & Proceed"}
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Sticky Footer Action Bar */}
        <div
          className="px-4 sm:px-6 py-3.5 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: "var(--bg-secondary)" }}
        >
          <button
            type="button"
            onClick={() => onCancel(club.name)}
            disabled={hasPlayerSigned && phase === "SIGNING"}
            className="px-3.5 py-2 rounded-lg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-rose-700 dark:hover:text-rose-400 hover:border-rose-500/40 font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            Walk Away
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {phase === "NEGOTIATION" ? (
              <>
                {status === "INITIAL" && (
                  <>
                    <button
                      type="button"
                      onClick={handleAcceptOpeningOffer}
                      className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Accept Opening Terms</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCounterOffer}
                      className="px-4 py-2.5 rounded-lg text-white font-bold text-xs uppercase tracking-wider transition-opacity hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      style={{ backgroundColor: "var(--theme-accent)" }}
                    >
                      <TrendingUp className="w-4 h-4 shrink-0" />
                      <span>Submit Counter-Offer</span>
                    </button>
                  </>
                )}

                {status === "COUNTER_ACCEPTED" && (
                  <>
                    <button
                      type="button"
                      onClick={() => setStatus("INITIAL")}
                      className="px-3.5 py-2.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-semibold text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
                      style={{ backgroundColor: "var(--bg-primary)" }}
                    >
                      Adjust Terms
                    </button>
                    <button
                      type="button"
                      onClick={handleProceedToSign}
                      className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <PenTool className="w-4 h-4 shrink-0" />
                      <span>Proceed to Signing Desk</span>
                    </button>
                  </>
                )}

                {status === "BOARD_COUNTERED" && (
                  <>
                    <button
                      type="button"
                      onClick={handleAcceptBoardCounterOffer}
                      className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Accept Board Proposal</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCounterOffer}
                      className="px-4 py-2.5 rounded-lg text-white font-bold text-xs uppercase tracking-wider transition-opacity hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      style={{ backgroundColor: "var(--theme-accent)" }}
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      <span>Counter Again (Round {counterCount + 1})</span>
                    </button>
                  </>
                )}

                {status === "TERMS_AGREED" && (
                  <>
                    <button
                      type="button"
                      onClick={() => setStatus("INITIAL")}
                      className="px-3.5 py-2.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-semibold text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
                      style={{ backgroundColor: "var(--bg-primary)" }}
                    >
                      Reopen Terms
                    </button>
                    <button
                      type="button"
                      onClick={handleProceedToSign}
                      className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <PenTool className="w-4 h-4 shrink-0" />
                      <span>Proceed to Signing Desk</span>
                    </button>
                  </>
                )}

                {status === "COLLAPSED" && (
                  <button
                    type="button"
                    onClick={() => onCancel(club.name)}
                    className="px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Exit Boardroom
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleBackToNegotiation}
                  className="px-4 py-2.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-semibold text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: "var(--bg-primary)" }}
                >
                  Back to Terms
                </button>

                {!hasPlayerSigned || !signatureDataUrl ? (
                  <button
                    type="button"
                    onClick={() => {
                      const sig =
                        player.savedSignature || generateCursiveSignature();
                      if (sig) {
                        setSignatureDataUrl(sig);
                        setHasPlayerSigned(true);
                        if (playSound) playSound("success");
                        handleFinalizeAgreement(sig);
                      }
                    }}
                    className="px-5 py-2.5 rounded-lg text-white font-bold text-xs uppercase tracking-wider transition-opacity hover:opacity-90 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: "var(--theme-accent)" }}
                  >
                    <PenTool className="w-4 h-4 shrink-0" />
                    <span>Sign &amp; Register Contract</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleFinalizeAgreement()}
                    className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Complete &amp; Proceed</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(modalContent, document.body)
    : modalContent;
};
