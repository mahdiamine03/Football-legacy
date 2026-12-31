import { getCurrency } from "../utils/currency";
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Stethoscope,
  Activity,
  CheckCircle2,
  Heart,
  Dumbbell,
  Sparkles,
  Mic,
  Shirt,
  Building2,
  Award,
  ChevronRight,
  FileText,
  Flame,
  Globe,
  Share2,
  Check,
  Zap,
  Info,
  Calendar,
  DollarSign,
  UserCheck,
  ShieldCheck,
  MapPin,
  Clock,
  Lock
} from "lucide-react";
import { Club, Manager, ContractDetails, JourneyState, CustomPlayer } from "../types";
import { ClubLogo } from "./ClubLogo";
import { RealisticContractPaper } from "./RealisticContractPaper";
import { generateInterestedTeams } from "../utils/generateInterestedTeams";
import { buildTransferSocialPosts } from "../engine/JourneyEngine";
import {
  formatSalaryYearly,
  formatSalaryMonthly,
  formatSalaryWeekly,
  formatTransferFee,
} from "../utils/contractFormatter";
import { getRivalryInfo, getHomecomingInfo } from "../data/clubRivalries";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  targetClub: Club;
  targetManager: Manager;
  contractDetails: ContractDetails;
  transferFee: number; // in millions
  weeklyWage: number; // in thousands /wk
  isLoan?: boolean;
  signedSignatureUrl?: string | null;
  onSaveSignature?: (signatureDataUrl: string) => void;
  onCompleteSaga: (chosenShirtNumber: number, mediaQuote: string, updatedState: JourneyState) => void;
  playSound?: (sound: string) => void;
  showToast?: (msg: string, type?: "success" | "warning" | "info" | "error") => void;
}

export const TransferSagaModal: React.FC<Props> = ({
  player,
  state,
  targetClub,
  targetManager,
  contractDetails,
  transferFee,
  weeklyWage,
  isLoan,
  signedSignatureUrl,
  onSaveSignature,
  onCompleteSaga,
  playSound,
  showToast
}) => {
  // Transfer Schedule Dates based on current window (Summer: July / Winter: Jan)
  const isJan = Boolean(state.isMidSeason);
  const monthStr = isJan ? "January" : "July";
  const yearStr = state.year;

  const scheduledDates = {
    termsAgreed: `${monthStr} 2, ${yearStr}`,
    medicalCheck: `${monthStr} 4, ${yearStr}`,
    visaPermit: `${monthStr} 6, ${yearStr}`,
    contractSigning: `${monthStr} 8, ${yearStr}`,
    stadiumUnveiling: `${monthStr} 10, ${yearStr}`
  };

  // 5 Pipeline Stages: "TALKS" | "MEDICAL" | "PERMIT" | "CONTRACT" | "UNVEILING"
  const [currentPhase, setCurrentPhase] = useState<"TALKS" | "MEDICAL" | "PERMIT" | "CONTRACT" | "UNVEILING">("TALKS");

  // Medical Check States
  const [cardiacDone, setCardiacDone] = useState(false);
  const [vo2maxDone, setVo2maxDone] = useState(false);
  const [mriDone, setMriDone] = useState(false);
  const [bloodworkDone, setBloodworkDone] = useState(false);
  const [permitApproved, setPermitApproved] = useState(false);

  // Contract Deed Signing State (pre-populated if signed at Boardroom Signing Desk)
  const [contractSigUrl, setContractSigUrl] = useState<string | null>(
    signedSignatureUrl || player.savedSignature || null,
  );
  const [contractSigned, setContractSigned] = useState<boolean>(
    Boolean(signedSignatureUrl),
  );
  const activeAgentName = state.currentAgent?.name || "Your Agent";

  // Unveiling States
  const [chosenShirtNumber, setChosenShirtNumber] = useState<number>(() => {
    const preferred = Number(player.preferredNumber || player.shirtNumber || 7);
    return preferred > 0 && preferred < 100 ? preferred : 10;
  });

  const availableShirtNumbers = [7, 9, 10, 11, 14, 17, 19, 21, 22, 23, 77, 88, 99];

  const rivalryDetails = getRivalryInfo(state.club?.name || "", targetClub.name);
  const homecomingDetails = getHomecomingInfo(targetClub.name, state);

  const mediaQuotesOptions = React.useMemo(() => {
    if (rivalryDetails && rivalryDetails.isRival) {
      return [
        `"I know this transfer shocks many people, but my ambition is to win trophies here with ${targetClub.name}."`,
        `"Football is professional. I gave everything to my previous club, but today my heart and focus belong to ${targetClub.name}."`,
        `"I am prepared for the derby hostility. The boos will only fuel my hunger to score on the pitch."`,
        `"Joining ${targetClub.name} gives me the tactical platform I need to reach the very pinnacle of world football."`,
      ];
    }
    if (homecomingDetails && homecomingDetails.isFormerClub) {
      return [
        `"I always promised myself I would come back. It feels like stepping back into my true footballing home."`,
        `"I left ${targetClub.name} as a boy; I return as an experienced leader ready to bring this club back to glory."`,
        `"The supporters here never stopped supporting me. I am back to finish what we started."`,
        `"Putting on this shirt again brings back so many unforgettable memories. Let's win trophies together."`,
      ];
    }
    return [
      `"It is an immense honor to wear the colors of ${targetClub.name}. I came here to win every trophy."`,
      `"The manager's tactical vision convinced me immediately. I will leave my soul on the pitch for the fans."`,
      `"This is a massive step forward in my career. I can't wait to play at ${targetClub.stadiumName || "our home ground"}."`,
      `"I respect the rich history of ${targetClub.name} and I am ready to write the next chapter of my legacy."`
    ];
  }, [rivalryDetails, homecomingDetails, targetClub.name, targetClub.stadiumName]);

  const [selectedQuote, setSelectedQuote] = useState<string>(mediaQuotesOptions[0]);

  const allMedicalPassed = cardiacDone && vo2maxDone && mriDone && bloodworkDone;

  const handleRunAllMedical = () => {
    if (playSound) playSound("tick");
    setCardiacDone(true);
    setVo2maxDone(true);
    setMriDone(true);
    setBloodworkDone(true);
    if (showToast) showToast("🩺 Scheduled Medical examination passed with 100% clearance certificate!", "success");
  };

  const handleFinalizeTransfer = () => {
    if (playSound) playSound("trophy");

    if (contractSigUrl && onSaveSignature) {
      onSaveSignature(contractSigUrl);
    }

    const commissionPct =
      contractDetails.agentCommissionPercent ??
      state.currentAgent?.commissionPercent ??
      0;
    const netBonusK = Math.round(
      (contractDetails.signingBonus || 0) * (1 - commissionPct / 100),
    );
    const addedMoney = netBonusK * 1000;
    const formattedFeeLabel = formatTransferFee(transferFee, "Free Transfer");
    let historyMsg = isLoan
      ? `Completed loan transfer to ${targetClub.name} wearing #${chosenShirtNumber} on ${scheduledDates.stadiumUnveiling}.`
      : `OFFICIALLY TRANSFERRED: Unveiled as ${targetClub.name}'s new No.${chosenShirtNumber} on ${scheduledDates.stadiumUnveiling} (${formattedFeeLabel}, ${formatSalaryYearly(weeklyWage)}).`;

    let fansRel = 70;
    if (rivalryDetails && rivalryDetails.isRival) {
      historyMsg = `[${rivalryDetails.derbyName.toUpperCase()} CONTROVERSY] Transferred from ${state.club.name} to arch-rivals ${targetClub.name} on ${scheduledDates.stadiumUnveiling} (${formattedFeeLabel}). Unveiled as No.${chosenShirtNumber}.`;
      fansRel = 75;
    } else if (homecomingDetails && homecomingDetails.isFormerClub) {
      historyMsg = `[HOMECOMING] Re-signed for former club ${targetClub.name} on ${scheduledDates.stadiumUnveiling} (${formattedFeeLabel}, No.${chosenShirtNumber}).`;
      fansRel = Math.min(100, 85 + (homecomingDetails.trophiesWon || 0) * 5);
    }

    const transferPosts = buildTransferSocialPosts(player, state.year, targetClub, {
      clubTier: targetClub.tier,
      league: targetClub.league,
      clubReputation: targetClub.reputation,
      ovr: state.ovr,
      fans: state.fans,
      reputation: state.reputation,
      stage: isLoan ? "loan" : "transfer",
      fromClubName: state.club?.name,
      transferFee,
      weeklyWage,
      shirtNumber: chosenShirtNumber,
      mediaQuote: selectedQuote,
      isRivalMove: Boolean(rivalryDetails?.isRival),
      isHomecoming: Boolean(homecomingDetails?.isFormerClub),
      contractYears: isLoan ? 1 : contractDetails.yearsLeft || 3,
    });

    const existingFeed = (state.socialFeed || []).filter(
      (p) => (state.careerSeasons?.length || 0) > 0 || (p.id !== "init_fabrizio" && p.id !== "init_club_fans"),
    );

    const updatedState: JourneyState = {
      ...state,
      club: targetClub,
      parentClub: isLoan ? state.club : undefined,
      manager: targetManager,
      currentWage: weeklyWage,
      contractYearsLeft: isLoan ? 1 : contractDetails.yearsLeft || 3,
      contractDetails,
      shirtNumber: chosenShirtNumber,
      squadRole: contractDetails.squadRole || "Key Player",
      money: state.money + addedMoney,
      morale: Math.min(100, state.morale + 15),
      managerRel: 75,
      fansRel,
      teammatesRel: 65,
      hasSignedThisSeason: true,
      signedContractPeriod: { year: state.year, isMidSeason: Boolean(state.isMidSeason) },
      contractLockoutMonthsRemaining: 6,
      contractSignedDate: scheduledDates.contractSigning,
      interestedClubs: [], // Removed for 6 months after signing
      historyEvents: [...state.historyEvents, historyMsg],
      socialFeed: [...transferPosts, ...existingFeed].slice(0, 30),
    };

    if (updatedState.pendingTransfer) delete updatedState.pendingTransfer;
    if (updatedState.futureTransfer) delete updatedState.futureTransfer;
    if (updatedState.pendingNegotiation) delete updatedState.pendingNegotiation;

    onCompleteSaga(chosenShirtNumber, selectedQuote, updatedState);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/80 overflow-y-auto font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-4xl paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] my-auto pb-safe"
      >
        {/* Header: Transfer Saga Banner */}
        <div className="paper-darker p-5 sm:p-6 border-b border-[var(--border-color)] relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="p-3 bg-indigo-500/15 border border-indigo-500/30 rounded-xl text-indigo-600 dark:text-indigo-400 shrink-0">
                <Building2 className="w-8 h-8" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30 font-bold flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-amber-600 dark:text-amber-400" /> Scheduled Transfer Pipeline
                  </span>
                  {isLoan && (
                    <span className="text-[10px] font-mono uppercase tracking-widest bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded border border-amber-500/30 font-bold">
                      Loan Agreement
                    </span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-display tracking-wide uppercase mt-1 truncate">
                  {targetClub.name} Football Club
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Manager: <span className="text-[var(--text-primary)] font-bold">{targetManager.name}</span> · Fee: <span className="text-emerald-700 dark:text-emerald-400 font-mono font-bold">{isLoan ? "Loan Deal" : formatTransferFee(transferFee, "Free Transfer")}</span> · Salary: <span className="text-emerald-700 dark:text-emerald-400 font-mono font-bold">{formatSalaryYearly(weeklyWage)}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <ClubLogo clubName={targetClub.name} year={state.year} className="w-12 h-12 drop-shadow-lg" />
            </div>
          </div>

          {/* 5-Step Real Life Transfer Schedule Timeline */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-2 border-t border-[var(--border-color)] pt-4">
            {/* Step 1: Terms */}
            <button
              type="button"
              onClick={() => setCurrentPhase("TALKS")}
              className={`min-h-[44px] p-2 rounded-xl border text-left text-[11px] font-bold cursor-pointer transition-all ${
                currentPhase === "TALKS"
                  ? "bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-indigo-200 shadow-md"
                  : "bg-[var(--bg-primary)] border-[var(--border-color)] text-emerald-700 dark:text-emerald-400"
              }`}
            >
              <div className="flex items-center justify-between text-[9px] uppercase font-mono text-[var(--text-muted)] mb-0.5">
                <span>Day 1</span>
                <span>{scheduledDates.termsAgreed}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">1. Terms Agreed</span>
              </div>
            </button>

            {/* Step 2: Medical */}
            <button
              type="button"
              onClick={() => setCurrentPhase("MEDICAL")}
              className={`min-h-[44px] p-2 rounded-xl border text-left text-[11px] font-bold cursor-pointer transition-all ${
                currentPhase === "MEDICAL"
                  ? "bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-indigo-200 shadow-md"
                  : allMedicalPassed
                  ? "bg-[var(--bg-primary)] border-[var(--border-color)] text-emerald-700 dark:text-emerald-400"
                  : "bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-secondary)]"
              }`}
            >
              <div className="flex items-center justify-between text-[9px] uppercase font-mono text-[var(--text-muted)] mb-0.5">
                <span>Day 3</span>
                <span>{scheduledDates.medicalCheck}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <Stethoscope className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                <span className="truncate">2. Medical Check</span>
              </div>
            </button>

            {/* Step 3: Work Permit */}
            <button
              type="button"
              disabled={!allMedicalPassed}
              onClick={() => allMedicalPassed && setCurrentPhase("PERMIT")}
              className={`min-h-[44px] p-2 rounded-xl border text-left text-[11px] font-bold transition-all ${
                currentPhase === "PERMIT"
                  ? "bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-indigo-200 shadow-md"
                  : permitApproved
                  ? "bg-[var(--bg-primary)] border-[var(--border-color)] text-emerald-700 dark:text-emerald-400 cursor-pointer"
                  : allMedicalPassed
                  ? "bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-primary)] cursor-pointer"
                  : "bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-faint)] opacity-50 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center justify-between text-[9px] uppercase font-mono text-[var(--text-muted)] mb-0.5">
                <span>Day 5</span>
                <span>{scheduledDates.visaPermit}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span className="truncate">3. Visa & Permit</span>
              </div>
            </button>

            {/* Step 4: Contract Signing */}
            <button
              type="button"
              disabled={!permitApproved}
              onClick={() => permitApproved && setCurrentPhase("CONTRACT")}
              className={`min-h-[44px] p-2 rounded-xl border text-left text-[11px] font-bold transition-all ${
                currentPhase === "CONTRACT"
                  ? "bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-indigo-200 shadow-md"
                  : permitApproved
                  ? "bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-primary)] cursor-pointer"
                  : "bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-faint)] opacity-50 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center justify-between text-[9px] uppercase font-mono text-[var(--text-muted)] mb-0.5">
                <span>Day 7</span>
                <span>{scheduledDates.contractSigning}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <FileText className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="truncate">4. Signing</span>
              </div>
            </button>

            {/* Step 5: Unveiling */}
            <button
              type="button"
              disabled={!permitApproved || !contractSigned}
              onClick={() => permitApproved && contractSigned && setCurrentPhase("UNVEILING")}
              className={`col-span-2 sm:col-span-1 min-h-[44px] p-2 rounded-xl border text-left text-[11px] font-bold transition-all ${
                currentPhase === "UNVEILING"
                  ? "bg-emerald-600/20 border-emerald-500 text-emerald-700 dark:text-emerald-200 shadow-md"
                  : permitApproved && contractSigned
                  ? "bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-primary)] cursor-pointer"
                  : "bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-faint)] opacity-50 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center justify-between text-[9px] uppercase font-mono text-[var(--text-muted)] mb-0.5">
                <span>Day 9</span>
                <span>{scheduledDates.stadiumUnveiling}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <Mic className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                <span className="truncate">5. Unveiling</span>
              </div>
            </button>
          </div>
        </div>

        {/* Dynamic Body Content according to Phase */}
        <div className="p-5 sm:p-7 space-y-6 overflow-y-auto flex-1">
          {/* PHASE 1: TERMS AGREED */}
          {currentPhase === "TALKS" && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Scheduled Date · {scheduledDates.termsAgreed}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mt-1">
                    Stage 1: Agreement Reached Between Clubs
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {activeAgentName} finalized the transfer terms with {targetClub.name}. The next scheduled step is your physical medical examination at {targetClub.name} Training Grounds on {scheduledDates.medicalCheck}.
                  </p>
                </div>
              </div>

              {/* Scheduled Transfer Calendar Summary Card */}
              <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Official Transfer Timeline & Appointments
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="p-3 paper-bg border border-[var(--border-color)] rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-1">
                    <div>
                      <div className="font-bold text-[var(--text-primary)]">1. Fee & Term Agreement</div>
                      <div className="text-[10px] text-[var(--text-muted)]">Boardroom execution of financial release</div>
                    </div>
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono font-bold shrink-0">{scheduledDates.termsAgreed} ✓</span>
                  </div>
                  <div className="p-3 paper-bg border border-[var(--border-color)] rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-1">
                    <div>
                      <div className="font-bold text-[var(--text-primary)]">2. Medical Examination & Fitness Tests</div>
                      <div className="text-[10px] text-[var(--text-muted)]">Sports Science Lab & Cardiovascular Clinic</div>
                    </div>
                    <span className="text-amber-700 dark:text-amber-400 font-mono font-bold shrink-0">Scheduled: {scheduledDates.medicalCheck}</span>
                  </div>
                  <div className="p-3 paper-bg border border-[var(--border-color)] rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-1">
                    <div>
                      <div className="font-bold text-[var(--text-primary)]">3. FA Work Permit & Governing Body Registration</div>
                      <div className="text-[10px] text-[var(--text-muted)]">International clearance & league registration</div>
                    </div>
                    <span className="text-[var(--text-muted)] font-mono shrink-0">Scheduled: {scheduledDates.visaPermit}</span>
                  </div>
                  <div className="p-3 paper-bg border border-[var(--border-color)] rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-1">
                    <div>
                      <div className="font-bold text-[var(--text-primary)]">4. Official Kit Presentation & Press Unveiling</div>
                      <div className="text-[10px] text-[var(--text-muted)]">Stadium photo shoot & media press conference</div>
                    </div>
                    <span className="text-[var(--text-muted)] font-mono shrink-0">Scheduled: {scheduledDates.stadiumUnveiling}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setCurrentPhase("MEDICAL")}
                  className="w-full sm:w-auto min-h-[44px] px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  Proceed to Scheduled Medical ({scheduledDates.medicalCheck}) 🩺
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* PHASE 2: MEDICAL & PHYSICAL CHECK */}
          {currentPhase === "MEDICAL" && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400 shrink-0">
                    <Stethoscope className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-rose-500/15 text-rose-700 dark:text-rose-300 rounded text-[10px] font-mono font-bold">
                        📅 Appointment Date: {scheduledDates.medicalCheck}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider mt-0.5">
                      {targetClub.name} Medical Center
                    </h4>
                    <p className="text-xs text-[var(--text-muted)]">
                      Chief Doctor: Dr. Stefano Rossi • Standard medical clearance required before registration.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleRunAllMedical}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  Pass Full Battery
                </button>
              </div>

              {/* 4 Medical Diagnostics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  onClick={() => {
                    if (playSound) playSound("tick");
                    setCardiacDone(true);
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                    cardiacDone
                      ? "bg-emerald-500/10 border-emerald-500/40 shadow-md"
                      : "bg-[var(--bg-primary)] border-[var(--border-color)] hover:border-indigo-500/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider">
                      <Heart className="w-4 h-4" /> 1. ECG & Cardiac Output
                    </div>
                    {cardiacDone && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {cardiacDone
                      ? "✓ Resting HR: 48 bpm. High stroke volume & zero cardiovascular risk."
                      : "Click to run electro-cardiogram scan on heart output."}
                  </p>
                </div>

                <div
                  onClick={() => {
                    if (playSound) playSound("tick");
                    setVo2maxDone(true);
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                    vo2maxDone
                      ? "bg-emerald-500/10 border-emerald-500/40 shadow-md"
                      : "bg-[var(--bg-primary)] border-[var(--border-color)] hover:border-indigo-500/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-xs uppercase tracking-wider">
                      <Dumbbell className="w-4 h-4" /> 2. VO2 Max Treadmill Test
                    </div>
                    {vo2maxDone && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {vo2maxDone
                      ? "✓ VO2 Max: 68.4 ml/kg/min — Elite athletic cardiovascular capacity."
                      : "Click to run high-intensity aerobic treadmill test."}
                  </p>
                </div>

                <div
                  onClick={() => {
                    if (playSound) playSound("tick");
                    setMriDone(true);
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                    mriDone
                      ? "bg-emerald-500/10 border-emerald-500/40 shadow-md"
                      : "bg-[var(--bg-primary)] border-[var(--border-color)] hover:border-indigo-500/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-bold text-xs uppercase tracking-wider">
                      <Activity className="w-4 h-4" /> 3. Knee & Joint MRI
                    </div>
                    {mriDone && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {mriDone
                      ? "✓ Knee joints & ACL pristine. Zero structural strain detected."
                      : "Click to perform high-resolution MRI on knees & hamstrings."}
                  </p>
                </div>

                <div
                  onClick={() => {
                    if (playSound) playSound("tick");
                    setBloodworkDone(true);
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                    bloodworkDone
                      ? "bg-emerald-500/10 border-emerald-500/40 shadow-md"
                      : "bg-[var(--bg-primary)] border-[var(--border-color)] hover:border-indigo-500/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider">
                      <ShieldCheck className="w-4 h-4" /> 4. Bloodwork & Metabolic Panel
                    </div>
                    {bloodworkDone && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {bloodworkDone
                      ? "✓ Metabolic markers optimal. Hydration & lactate recovery certified."
                      : "Click to draw blood panel and evaluate metabolic markers."}
                  </p>
                </div>
              </div>

              {/* Clearance Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div className="text-xs text-[var(--text-muted)]">
                  Status: {allMedicalPassed ? (
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold">100% Medical Clearance Certificate Signed ✓</span>
                  ) : (
                    <span className="text-amber-700 dark:text-amber-400 font-semibold">Complete all 4 tests to receive clearance certificate</span>
                  )}
                </div>

                <button
                  disabled={!allMedicalPassed}
                  onClick={() => {
                    if (playSound) playSound("milestone");
                    setCurrentPhase("PERMIT");
                  }}
                  className={`w-full sm:w-auto min-h-[44px] px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all ${
                    allMedicalPassed
                      ? "bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
                      : "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)] cursor-not-allowed"
                  }`}
                >
                  Proceed to League Visa & Permit ({scheduledDates.visaPermit}) 🌐
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* PHASE 3: WORK PERMIT & LEAGUE CLEARANCE */}
          {currentPhase === "PERMIT" && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-sky-500/15 border border-sky-500/30 flex items-center justify-center mx-auto text-sky-600 dark:text-sky-400">
                  <Globe className="w-8 h-8" />
                </div>
                <div>
                  <span className="px-2 py-0.5 bg-sky-500/15 text-sky-700 dark:text-sky-300 rounded text-[10px] font-mono font-bold">
                    📅 Processing Date: {scheduledDates.visaPermit}
                  </span>
                  <h3 className="text-xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
                    Football Association & Work Permit Clearance
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] max-w-lg mx-auto mt-1">
                    International Transfer Certificate (ITC) and League player registration submitted by {targetClub.name}.
                  </p>
                </div>

                <div className="p-4 paper-bg border border-[var(--border-color)] rounded-xl max-w-md mx-auto space-y-2 text-left text-xs">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[var(--text-muted)]">Governing Body:</span>
                    <span className="font-bold text-[var(--text-primary)]">FIFA & FA Registration Office</span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[var(--text-muted)]">Work Visa Status:</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">APPROVED ✓</span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[var(--text-muted)]">International Clearance:</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">GRANTED ✓</span>
                  </div>
                </div>

                {!permitApproved ? (
                  <button
                    onClick={() => {
                      if (playSound) playSound("success");
                      setPermitApproved(true);
                      if (showToast) showToast("🌐 League registration & work permit officially granted!", "success");
                    }}
                    className="min-h-[44px] px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-sky-600/20"
                  >
                    Authorize League Registration Seal ✍️
                  </button>
                ) : (
                  <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-700 dark:text-emerald-300 font-bold text-xs inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Registration Complete! Ready for Boardroom Contract Sign-off
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  disabled={!permitApproved}
                  onClick={() => setCurrentPhase("CONTRACT")}
                  className={`w-full sm:w-auto min-h-[44px] px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all ${
                    permitApproved
                      ? "bg-amber-600 hover:bg-amber-500 text-white cursor-pointer"
                      : "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)] cursor-not-allowed"
                  }`}
                >
                  <span>Proceed to Boardroom Signing ({scheduledDates.contractSigning})</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </motion.div>
          )}

          {/* PHASE 4: BOARDROOM CONTRACT SIGNING */}
          {currentPhase === "CONTRACT" && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div
                className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  contractSigned && contractSigUrl
                    ? "bg-emerald-500/8 border-emerald-500/35"
                    : "bg-amber-500/8 border-amber-500/35"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  {contractSigned && contractSigUrl ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <FileText className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Stage 4 · {scheduledDates.contractSigning}
                    </div>
                    <h4 className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                      {contractSigned && contractSigUrl
                        ? "Contract Deed Countersigned & Ready"
                        : "Executive Boardroom Signing Session"}
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {contractSigned && contractSigUrl
                        ? `Your signature is already affixed to ${targetClub.name}'s official deed. Review below or continue directly to the stadium unveiling.`
                        : `Affix your signature to the binding legal contract alongside manager ${targetManager.name} and club executives.`}
                    </p>
                  </div>
                </div>
                {contractSigned && contractSigUrl && (
                  <button
                    type="button"
                    onClick={() => setCurrentPhase("UNVEILING")}
                    className="shrink-0 min-h-[40px] px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Proceed to Unveiling</span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>

              <RealisticContractPaper
                clubName={targetClub.name}
                clubLeague={targetClub.league}
                playerName={player.name}
                playerPosition={player.position}
                contractLengthYears={isLoan ? 1 : contractDetails.yearsLeft || 3}
                roleAtClub={contractDetails.squadRole}
                weeklyWage={weeklyWage}
                yearlyWage={formatSalaryYearly(weeklyWage)}
                signingOnFee={contractDetails.signingBonus}
                releaseClause={contractDetails.releaseClause}
                transferFee={transferFee}
                appearanceBonus={contractDetails.appearanceBonus}
                goalBonus={contractDetails.goalBonus}
                assistBonus={contractDetails.assistBonus}
                cleanSheetBonus={contractDetails.cleanSheetBonus}
                trophyBonus={contractDetails.trophyBonus}
                uclBonus={contractDetails.uclBonus}
                ballonDorBonus={contractDetails.ballonDorBonus}
                imageRightsPct={contractDetails.imageRightsPercent}
                sellOnPct={contractDetails.sellOnClause}
                agentCommissionPct={contractDetails.agentCommissionPercent}
                agentName={activeAgentName}
                contractType={
                  isLoan ? "LOAN" : transferFee <= 0 ? "FREE_TRANSFER" : "TRANSFER"
                }
                effectiveDate={scheduledDates.contractSigning}
                seasonYear={state.year}
                isSigned={contractSigned && Boolean(contractSigUrl)}
                savedSignature={player.savedSignature}
                signatureDataUrl={contractSigUrl}
                onSignatureChange={(sig) => {
                  setContractSigUrl(sig);
                  if (!sig) setContractSigned(false);
                }}
                interactive={true}
                showHandsAndDesk={true}
                managerName={targetManager.name}
                onSign={(sigUrl) => {
                  setContractSigUrl(sigUrl);
                  setContractSigned(true);
                  if (onSaveSignature) onSaveSignature(sigUrl);
                  if (playSound) playSound("success");
                  if (showToast) showToast("Official contract deed countersigned and filed.", "success");
                }}
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div className="text-xs text-[var(--text-muted)]">
                  {contractSigned && contractSigUrl ? (
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      Contract deed signed and registered with the league.
                    </span>
                  ) : (
                    <span className="text-amber-700 dark:text-amber-400 font-semibold">
                      Draw or apply your cursive signature on the deed above to continue.
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={!contractSigned || !contractSigUrl}
                  onClick={() => setCurrentPhase("UNVEILING")}
                  className="w-full sm:w-auto min-h-[44px] px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-45 disabled:cursor-not-allowed font-bold text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  style={{ borderRadius: "var(--btn-radius, 8px)" }}
                >
                  <span>Proceed to Stadium Unveiling ({scheduledDates.stadiumUnveiling})</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </motion.div>
          )}

          {/* PHASE 5: KIT UNVEILING & MEDIA PRESS CONFERENCE */}
          {currentPhase === "UNVEILING" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="paper-darker border border-purple-500/35 rounded-2xl p-5 text-center space-y-2">
                <span className="px-3 py-1 bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30 rounded-full text-xs font-bold uppercase tracking-widest inline-flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /> Stadium Unveiling Date: {scheduledDates.stadiumUnveiling}
                </span>
                <h3 className="text-2xl font-black text-[var(--text-primary)] font-display tracking-tight uppercase">
                  Welcome to {targetClub.name}!
                </h3>
                <p className="text-xs text-[var(--text-secondary)] max-w-lg mx-auto">
                  Thousands of fans have gathered in the stadium. Select your jersey shirt number and deliver your inaugural media quote to the world press.
                </p>
              </div>

              {/* Shirt Number Picker */}
              <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-5 space-y-3">
                <h4 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2">
                  <Shirt className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Choose Your Official Squad Shirt Number
                </h4>
                <div className="flex flex-wrap gap-2">
                  {availableShirtNumbers.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        if (playSound) playSound("tick");
                        setChosenShirtNumber(num);
                      }}
                      className={`w-11 h-11 rounded-xl font-black text-sm flex items-center justify-center transition-all cursor-pointer ${
                        chosenShirtNumber === num
                          ? "bg-emerald-500 text-slate-950 scale-110 shadow-lg shadow-emerald-500/30 ring-2 ring-emerald-400"
                          : "paper-bg text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-color)]"
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              {/* Media Quote Selection */}
              <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-5 space-y-3">
                <h4 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2">
                  <Mic className="w-4 h-4 text-purple-600 dark:text-purple-400" /> Select Press Conference Headline Quote
                </h4>
                <div className="space-y-2">
                  {mediaQuotesOptions.map((quote, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedQuote(quote)}
                      className={`w-full text-left min-h-[44px] p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        selectedQuote === quote
                          ? "bg-purple-500/15 border-purple-500/50 text-[var(--text-primary)] font-semibold"
                          : "paper-bg border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {quote}
                    </button>
                  ))}
                </div>
              </div>

              {/* Finalize Button */}
              <button
                type="button"
                onClick={handleFinalizeTransfer}
                className="w-full min-h-[48px] py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Award className="w-4 h-4 shrink-0" />
                <span>Complete Transfer &amp; Unveil as {targetClub.name} #{chosenShirtNumber}</span>
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
