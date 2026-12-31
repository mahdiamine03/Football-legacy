import { makeUniqueId } from "../../utils/uniqueId";
import React, { useState } from "react";
import { AgentClient, AgentProfileState, ClubNegotiationPersonality } from "../../types/agentCareer";
import { Club, ContractDetails } from "../../types";
import {
  DollarSign,
  Shield,
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  Target,
  Sparkles,
  TrendingUp,
  Zap,
  ArrowRightLeft,
  X,
  FileCheck,
  RotateCcw,
  Check,
  ChevronRight,
  Award,
  Users,
  Scale,
  Handshake,
  Flame,
  Info,
  Sliders,
} from "lucide-react";
import ClubLogo from "../ClubLogo";
import {
  AGENCY_TIER_RANK,
  LICENSE_TIER_SPECS,
  evaluateTransferImpact,
  evaluatePlayerOfferDecision,
} from "../../engine/AgentCareerEngine";

interface Props {
  client: AgentClient;
  targetClub: Club;
  agent: AgentProfileState;
  currentYear?: number;
  onClose: () => void;
  onCompleteNegotiation: (updatedClient: AgentClient, agentCommissionEarned: number) => void;
}

export type NegotiationPhaseStatus =
  | "IN_PROGRESS"
  | "BOARD_COUNTERED"
  | "TERMS_AGREED"
  | "REJECTED"
  | "WALKED_AWAY";

export interface BoardCounterOffer {
  counterWage: number;
  counterYears: number;
  counterRole: ContractDetails["squadRole"];
  counterSigningBonus: number;
  counterReleaseClause: number | null;
  counterGoalBonus: number;
  counterCleanSheetBonus: number;
  agentCommissionCut: number;
  reason: string;
  concessionNote: string;
  directorMood: "Firm" | "Conciliatory" | "Stiff" | "Aggressive";
  ultimatumPossible: boolean;
}

export const AgentBoardroomNegotiationModal: React.FC<Props> = ({
  client,
  targetClub,
  agent,
  currentYear = 2026,
  onClose,
  onCompleteNegotiation,
}) => {
  const isTransfer = (client.club?.name || "") !== (targetClub?.name || "");
  const licenseSpec = LICENSE_TIER_SPECS[agent.agencyTier] || LICENSE_TIER_SPECS.LOCAL;
  const commissionCap = licenseSpec.commissionCap;
  const tierRank = AGENCY_TIER_RANK[agent.agencyTier] || 1;
  const clubTrust = agent.clubRelationships?.[targetClub?.name || ""] ?? 50;

  // Agent Strategy
  const [negotiationStrategy, setNegotiationStrategy] = useState<"Aggressive" | "Balanced" | "Loyal">("Balanced");

  // Proposed contract terms
  const [wage, setWage] = useState(
    isTransfer
      ? Math.max(2, Math.round(client.salary * 1.25))
      : Math.max(2, Math.round(client.salary * 1.15))
  );
  const [years, setYears] = useState(4);
  const [role, setRole] = useState<ContractDetails["squadRole"]>(
    client.ovr >= 84 ? "Crucial Starter" : client.ovr >= 79 ? "Key Player" : "Rotation"
  );
  const [signingBonus, setSigningBonus] = useState(Math.round(wage * 4));
  const [releaseClause, setReleaseClause] = useState<number | null>(
    Math.round(client.marketValue * 1.6 * 10) / 10
  );
  const [goalBonus, setGoalBonus] = useState(Math.max(1, Math.round(wage * 0.15)));
  const [cleanSheetBonus, setCleanSheetBonus] = useState(Math.max(1, Math.round(wage * 0.1)));
  const [agentCommissionCut, setAgentCommissionCut] = useState(
    Math.min(commissionCap, Math.max(3, client.agentCommissionCut || commissionCap))
  );

  // Dynamic Board State & Personality
  const clubPersonality: ClubNegotiationPersonality =
    targetClub.tier === 1
      ? "Big Spender"
      : targetClub.reputation > 85
      ? "Wage Structure Protector"
      : targetClub.reputation > 75
      ? "Anti-Release Clause"
      : "Bonus Heavy";

  const initialPatience = Math.max(
    52,
    Math.min(
      92,
      54 + (tierRank - 1) * 7 + Math.round((agent.reputation || 15) * 0.14) + Math.round((clubTrust - 50) * 0.25)
    )
  );
  const [patience, setPatience] = useState(initialPatience);
  const [round, setRound] = useState(1);
  const [status, setStatus] = useState<NegotiationPhaseStatus>("IN_PROGRESS");

  // Rich Multi-Clause Board Counter-Offer holding state
  const [boardCounterData, setBoardCounterData] = useState<BoardCounterOffer | null>(null);

  const directorName = `${targetClub?.name || "Club"} Sporting Director`;

  // Club-to-Club Transfer / Loan Deal Structure
  const [dealMode, setDealMode] = useState<"PERMANENT" | "LOAN">("PERMANENT");
  const [transferFee, setTransferFee] = useState<number>(
    Math.max(0.5, Number((client.marketValue * 1.05).toFixed(1)))
  );
  const [performanceAddOns, setPerformanceAddOns] = useState<number>(
    Math.max(0, Number((client.marketValue * 0.15).toFixed(1)))
  );
  const [sellOnPercent, setSellOnPercent] = useState<number>(10);
  const [paymentStructure, setPaymentStructure] = useState<"UPFRONT" | "2_INSTALLMENTS" | "3_INSTALLMENTS">("2_INSTALLMENTS");
  const [loanWageSplit, setLoanWageSplit] = useState<number>(75);
  const [loanBuyOption, setLoanBuyOption] = useState<number>(
    Math.max(1, Number((client.marketValue * 1.15).toFixed(1)))
  );

  // Career Impact & Independent Player Evaluation Gate
  const careerImpact = evaluateTransferImpact(client, targetClub, wage, role);
  const playerEvaluation = evaluatePlayerOfferDecision({
    client,
    targetClubName: targetClub?.name || "New Club",
    targetClubTier: targetClub.tier || 2,
    targetClubReputation: targetClub.reputation || 70,
    targetLeague: targetClub.league || "Domestic League",
    offeredWage: wage,
    offeredYears: years,
    squadRole: role,
    releaseClause: releaseClause || 0,
    signingBonus,
    isLoan: isTransfer && dealMode === "LOAN",
  });

  const [dialogue, setDialogue] = useState<{ speaker: "BOARD" | "AGENT" | "CLIENT"; text: string }[]>([
    {
      speaker: "BOARD",
      text: isTransfer
        ? `"Welcome to negotiations. As a ${clubPersonality} club, we expect disciplined numbers for ${client.name} — we do not overpay."`
        : `"We value ${client.name}, but our board maintains a strict wage structure. Show us a realistic extension proposal."`,
    },
  ]);

  // Dynamic ZOPA (Zone of Possible Agreement) computation — tightened ceilings
  const clubTier = targetClub.tier || 2;
  const maxAffordableWage = Math.max(
    8,
    clubTier === 1 ? client.ovr * 3.1 : clubTier === 2 ? client.ovr * 1.9 : client.ovr * 1.05
  );

  const computeZOPA = () => {
    const wageRatio = wage / maxAffordableWage;
    let score = 84 + Math.round((clubTrust - 50) * 0.18) + (tierRank - 1) * 3;

    if (wageRatio > 1.25) score -= 48;
    else if (wageRatio > 1.1) score -= 32;
    else if (wageRatio > 1.0) score -= 18;
    else if (wageRatio < 0.85) score += 6;

    if (agentCommissionCut > commissionCap - 1) score -= 6;
    if (agentCommissionCut > 10) score -= 8;
    if (releaseClause && releaseClause < client.marketValue * 1.45) {
      if (clubPersonality === "Anti-Release Clause") score -= 26;
      else score -= 12;
    }
    if (clubPersonality === "Wage Structure Protector" && wageRatio > 0.96) score -= 22;
    if (clubPersonality === "Big Spender" && wageRatio <= 1.15) score += 8;
    if (tierRank === 1 && targetClub.tier === 1) score -= 12;

    const clamped = Math.max(5, Math.min(96, Math.round(score)));
    if (clamped >= 75) {
      return { score: clamped, label: "Favorable Zone (High Accord)", color: "text-emerald-400", bg: "bg-emerald-500" };
    }
    if (clamped >= 50) {
      return { score: clamped, label: "Bargaining Range (Compromise Likely)", color: "text-amber-400", bg: "bg-amber-500" };
    }
    if (clamped >= 25) {
      return { score: clamped, label: "Stiff Resistance (Friction Expected)", color: "text-orange-400", bg: "bg-orange-500" };
    }
    return { score: clamped, label: "Impasse Risk (Talks Strained)", color: "text-rose-400", bg: "bg-rose-500" };
  };

  const zopa = computeZOPA();

  // Client whisper reaction in boardroom
  const getClientWhisper = () => {
    if (status === "TERMS_AGREED") {
      return `"Boss, these contract numbers look incredible. Ready whenever you are to sign!"`;
    }
    if (status === "BOARD_COUNTERED") {
      if (client.ovr >= 82) {
        return `"Boss, don't let them undervalue me. Either split the difference or trade for heavy bonuses!"`;
      }
      return `"What do you reckon, Boss? Should we take their counter-offer or propose a 50/50 compromise?"`;
    }
    if (patience < 35) {
      return `"Easy Boss, their Sporting Director looks like he's about to slam his briefcase shut..."`;
    }
    if (wage > client.salary * 1.4) {
      return `"I love the ambition, Boss! Push for that bag, but keep us in the race."`;
    }
    return `"I trust your negotiation strategy, Boss. Let's get the best package possible."`;
  };

  const handleApplyTactic = (tactic: "LEVERAGE" | "RIVAL_BID" | "INCENTIVES" | "COMPROMISE") => {
    if (status !== "IN_PROGRESS" && status !== "BOARD_COUNTERED") return;

    if (tactic === "LEVERAGE") {
      setPatience((p) => Math.max(10, p - 10));
      setDialogue((d) => [
        ...d,
        {
          speaker: "AGENT",
          text: `"Look at ${client.name}'s performance rating and output. He is performing at an elite level and deserves top-tier terms."`,
        },
        {
          speaker: "BOARD",
          text: `"We respect his quality, but we must protect our squad structure. We can increase performance bonuses."`,
        },
      ]);
    } else if (tactic === "RIVAL_BID") {
      // Bluffing without reputation is easily called out by experienced Sporting Directors
      const bluffSuccessThreshold = (agent.reputation || 15) < 50 ? 0.68 : 0.42;
      const risk = Math.random() > bluffSuccessThreshold;
      if (risk) {
        setPatience((p) => Math.max(8, p - 18));
        setDialogue((d) => [
          ...d,
          {
            speaker: "AGENT",
            text: `"We have received inquiries from rival clubs willing to pay higher wages if we don't agree today."`,
          },
          {
            speaker: "BOARD",
            text: `"We won't be held hostage, but we are prepared to adjust our guaranteed base wage slightly."`,
          },
        ]);
      } else {
        setPatience((p) => Math.max(4, p - 32));
        setDialogue((d) => [
          ...d,
          {
            speaker: "AGENT",
            text: `"Match rival market bids or we walk out of this room."`,
          },
          {
            speaker: "BOARD",
            text: `"We know the market and we know your agency's reach — calling a bluff in our boardroom is a mistake. Our patience is nearly gone."`,
          },
        ]);
      }
    } else if (tactic === "INCENTIVES") {
      setPatience((p) => Math.min(100, p + 12));
      setWage((w) => Math.max(2, Math.round(w * 0.92)));
      setGoalBonus((g) => Math.round(g * 1.3));
      setDialogue((d) => [
        ...d,
        {
          speaker: "AGENT",
          text: `"We are willing to lower our base weekly wage in exchange for elevated trophy and performance bonuses."`,
        },
        {
          speaker: "BOARD",
          text: `"This performance-contingent structure aligns with our club policy. Very reasonable approach."`,
        },
      ]);
    } else if (tactic === "COMPROMISE") {
      setPatience((p) => Math.min(100, p + 8));
      setDialogue((d) => [
        ...d,
        {
          speaker: "AGENT",
          text: `"We want a deal that benefits all parties. Let's find common ground on contract duration and squad roles."`,
        },
        {
          speaker: "BOARD",
          text: `"We appreciate your balanced approach. We are closer to finding an accord."`,
        },
      ]);
    }
  };

  const handleSubmitCounter = () => {
    if (status !== "IN_PROGRESS" && status !== "BOARD_COUNTERED") return;

    let patienceDrain = 16;
    if (negotiationStrategy === "Aggressive") patienceDrain += 12;
    if (wage > maxAffordableWage * 1.15) patienceDrain += 18;
    if (agentCommissionCut > commissionCap - 1) patienceDrain += 5;
    if (clubPersonality === "Wage Structure Protector" && wage > maxAffordableWage * 0.98) patienceDrain += 14;
    if (clubPersonality === "Anti-Release Clause" && releaseClause && releaseClause < client.marketValue * 2) patienceDrain += 14;

    const newPatience = patience - patienceDrain;
    setPatience(Math.max(0, newPatience));
    setRound((r) => r + 1);

    if (newPatience <= 0) {
      setStatus("REJECTED");
      setBoardCounterData(null);
      setDialogue((d) => [
        ...d,
        {
          speaker: "BOARD",
          text: `"These financial demands exceed our wage structure. Talks have officially collapsed. Good day."`,
        },
      ]);
      return;
    }

    const isReasonableWage = wage <= maxAffordableWage * 1.04;
    const isReasonableCommission = agentCommissionCut <= commissionCap;
    const acceptChance = Math.min(0.68, 0.34 + (clubTrust - 50) * 0.005 + (tierRank - 1) * 0.06);

    if (isReasonableWage && isReasonableCommission && Math.random() < acceptChance) {
      // Board Accepts the Proposal!
      setStatus("TERMS_AGREED");
      setBoardCounterData(null);
      setDialogue((d) => [
        ...d,
        {
          speaker: "BOARD",
          text: `"We have reviewed your revised terms and accept this proposal! Please review the agreement documentation below to execute the signature."`,
        },
        {
          speaker: "CLIENT",
          text: `"Boss, thank you for securing these terms! When you're ready, let's sign the deal!"`,
        },
      ]);
    } else {
      // Board makes a rich Multi-Clause Counter-Offer!
      let counterWage = Math.round(wage * 0.88);
      let counterSigningBonus = Math.round(signingBonus * 0.85);
      let counterYears = years;
      let counterRole = role;
      let counterGoalBonus = Math.round(goalBonus * 1.3);
      let counterCleanSheetBonus = Math.round(cleanSheetBonus * 1.2);
      let counterReleaseClause = releaseClause;
      let reason = "";
      let concessionNote = "";
      let directorMood: "Firm" | "Conciliatory" | "Stiff" | "Aggressive" = "Firm";

      if (clubPersonality === "Wage Structure Protector") {
        counterWage = Math.min(Math.round(maxAffordableWage * 1.02), Math.round(wage * 0.84));
        counterSigningBonus = Math.round(signingBonus * 1.15);
        reason = `Our strict wage ceiling forbids €${wage}k/wk, but we have raised the signing bonus to €${counterSigningBonus}k to compensate ${client.name}.`;
        concessionNote = `Capped weekly wage; elevated signing bonus (+€${Math.round(counterSigningBonus - signingBonus)}k).`;
        directorMood = "Stiff";
      } else if (clubPersonality === "Anti-Release Clause") {
        counterWage = Math.round(wage * 0.95);
        counterReleaseClause = null;
        reason = releaseClause
          ? `We refuse exit clauses. We will match €${counterWage}k/wk, provided you eliminate the €${releaseClause}M release clause so we protect our asset.`
          : `We can stretch to €${counterWage}k/wk, provided we keep the deal strictly free of any buyout clause.`;
        concessionNote = `Higher wage concession in exchange for waiving release clause.`;
        directorMood = "Firm";
      } else if (clubPersonality === "Bonus Heavy") {
        counterWage = Math.round(wage * 0.82);
        counterGoalBonus = Math.round(goalBonus * 1.55);
        counterCleanSheetBonus = Math.round(cleanSheetBonus * 1.45);
        reason = `We operate on performance meritocracy. We offer €${counterWage}k/wk base wage with massive goal and match bonus multipliers.`;
        concessionNote = `Base wage shifted to performance bonuses (+55% goal bonus).`;
        directorMood = "Conciliatory";
      } else if (clubPersonality === "Big Spender") {
        counterWage = Math.round(wage * 0.94);
        counterYears = Math.max(4, years);
        counterRole = "Crucial Starter";
        reason = `We can meet €${counterWage}k/wk, but we expect a committed ${counterYears}-year agreement and ${counterRole} accountability.`;
        concessionNote = `High wage conceded; demands long term commitment (${counterYears} yrs).`;
        directorMood = "Aggressive";
      } else {
        reason = `We cannot meet €${wage}k/wk base wage under our current budget. We offer €${counterWage}k/wk with upgraded incentives.`;
        concessionNote = `Adjusted base wage closer to squad median.`;
        directorMood = "Firm";
      }

      const counterOffer: BoardCounterOffer = {
        counterWage,
        counterYears,
        counterRole,
        counterSigningBonus,
        counterReleaseClause,
        counterGoalBonus,
        counterCleanSheetBonus,
        agentCommissionCut: Math.min(commissionCap, agentCommissionCut),
        reason,
        concessionNote,
        directorMood,
        ultimatumPossible: round >= 2 || patience < 50,
      };

      setBoardCounterData(counterOffer);
      setStatus("BOARD_COUNTERED");

      setDialogue((d) => [
        ...d,
        {
          speaker: "BOARD",
          text: `"${reason}"`,
        },
      ]);
    }
  };

  // 1. Accept Board Counter terms directly -> moves to TERMS_AGREED
  const handleAcceptBoardCounter = () => {
    if (!boardCounterData) return;
    setWage(boardCounterData.counterWage);
    setYears(boardCounterData.counterYears);
    setRole(boardCounterData.counterRole);
    setSigningBonus(boardCounterData.counterSigningBonus);
    setReleaseClause(boardCounterData.counterReleaseClause);
    setGoalBonus(boardCounterData.counterGoalBonus);
    setCleanSheetBonus(boardCounterData.counterCleanSheetBonus);
    setAgentCommissionCut(boardCounterData.agentCommissionCut);
    setStatus("TERMS_AGREED");
    setDialogue((d) => [
      ...d,
      {
        speaker: "AGENT",
        text: `"We accept your counter-proposal of €${boardCounterData.counterWage}k/wk. We are ready to review the contract paperwork."`,
      },
      {
        speaker: "BOARD",
        text: `"Excellent. The contract has been drawn up for signature."`,
      },
    ]);
  };

  // 2. Propose 50/50 Compromise (Split the difference)
  const handleSplitDifferenceCounter = () => {
    if (!boardCounterData) return;
    const midWage = Math.round((wage + boardCounterData.counterWage) / 2);
    const midBonus = Math.round((signingBonus + boardCounterData.counterSigningBonus) / 2);
    setWage(midWage);
    setSigningBonus(midBonus);
    setPatience((p) => Math.min(100, p + 10)); // Restores board respect

    setRound((r) => r + 1);

    // High chance of immediate agreement when splitting difference; otherwise board nudges slightly lower
    if (Math.random() > 0.25 || midWage <= maxAffordableWage * 1.05) {
      setStatus("TERMS_AGREED");
      setBoardCounterData(null);
      setDialogue((d) => [
        ...d,
        {
          speaker: "AGENT",
          text: `"Let's split the difference: €${midWage}k/wk base wage and €${midBonus}k signing bonus. A fair deal for both sides."`,
        },
        {
          speaker: "BOARD",
          text: `"That is a constructive compromise. We accept these revised terms!"`,
        },
        {
          speaker: "CLIENT",
          text: `"Brilliant negotiating, Boss! That's a great outcome for all of us."`,
        },
      ]);
    } else {
      const finalNudgeWage = Math.max(boardCounterData.counterWage, midWage - 3);
      setBoardCounterData({
        ...boardCounterData,
        counterWage: finalNudgeWage,
        counterSigningBonus: midBonus,
        reason: `You're close, but €${midWage}k/wk still stretches our cap. Meet us at €${finalNudgeWage}k/wk and we sign immediately.`,
        directorMood: "Conciliatory",
      });
      setStatus("BOARD_COUNTERED");
      setDialogue((d) => [
        ...d,
        {
          speaker: "AGENT",
          text: `"Let's split the difference: €${midWage}k/wk base wage and €${midBonus}k signing bonus."`,
        },
        {
          speaker: "BOARD",
          text: `"Almost there—shave €${midWage - finalNudgeWage}k/wk off the base to €${finalNudgeWage}k/wk and we'll shake hands right now."`,
        },
      ]);
    }
  };

  // 3. Incentive Swap (Lower Wage, Higher Bonuses)
  const handleIncentiveSwapCounter = () => {
    if (!boardCounterData) return;
    const acceptedWage = boardCounterData.counterWage;
    const boostedGoal = Math.round(boardCounterData.counterGoalBonus * 1.35);
    const boostedCleanSheet = Math.round(boardCounterData.counterCleanSheetBonus * 1.25);
    setWage(acceptedWage);
    setGoalBonus(boostedGoal);
    setCleanSheetBonus(boostedCleanSheet);
    setPatience((p) => Math.min(100, p + 15)); // Board loves wage protection!
    setRound((r) => r + 1);

    setStatus("TERMS_AGREED");
    setDialogue((d) => [
      ...d,
      {
        speaker: "AGENT",
        text: `"We will accept your €${acceptedWage}k/wk base wage to protect your wage structure, provided you raise the goal bonus to €${boostedGoal}k."`,
      },
      {
        speaker: "BOARD",
        text: `"We respect your flexibility. A performance-driven agreement is ideal for our board. Terms agreed!"`,
      },
      {
        speaker: "CLIENT",
        text: `"I back myself to hit those bonus milestones, Boss. Let's do it!"`,
      },
    ]);
  };

  // 4. Release Clause Trade
  const handleReleaseClauseTrade = () => {
    if (!boardCounterData) return;
    const wageGain = 12;
    const newWage = boardCounterData.counterWage + wageGain;
    setWage(newWage);
    setReleaseClause(null);
    setPatience((p) => Math.min(100, p + 12));
    setRound((r) => r + 1);

    setStatus("TERMS_AGREED");
    setDialogue((d) => [
      ...d,
      {
        speaker: "AGENT",
        text: `"We will agree to waive the buyout release clause completely in return for €${newWage}k/wk base wage."`,
      },
      {
        speaker: "BOARD",
        text: `"Securing ${client.name} long-term with zero exit clause is worth the extra €${wageGain}k/wk. We have a deal!"`,
      },
    ]);
  };

  // 5. Final High-Stakes Ultimatum
  const handleHighStakesUltimatum = () => {
    setRound((r) => r + 1);
    const success = Math.random() > 0.45;

    if (success) {
      setStatus("TERMS_AGREED");
      setDialogue((d) => [
        ...d,
        {
          speaker: "AGENT",
          text: `"This is our final offer: €${wage}k/wk with our requested package. Take it or we terminate talks now."`,
        },
        {
          speaker: "BOARD",
          text: `"You drive a hard bargain, but we cannot afford to lose ${client.name}. We accept your ultimatum."`,
        },
        {
          speaker: "CLIENT",
          text: `"Incredible, Boss! You stared them down and won!"`,
        },
      ]);
    } else {
      setStatus("REJECTED");
      setPatience(0);
      setDialogue((d) => [
        ...d,
        {
          speaker: "AGENT",
          text: `"Take our terms or we walk right now."`,
        },
        {
          speaker: "BOARD",
          text: `"Nobody issues ultimatums to our board. Talks are terminated. Leave the boardroom."`,
        },
        {
          speaker: "CLIENT",
          text: `"Damn... that was a big gamble, Boss."`,
        },
      ]);
    }
  };

  // 6. User decides to adjust and counter back to the board
  const handleModifyAndCounterBack = () => {
    if (boardCounterData) {
      setWage(boardCounterData.counterWage);
      setGoalBonus(boardCounterData.counterGoalBonus);
    }
    setStatus("IN_PROGRESS");
    setBoardCounterData(null);
    setDialogue((d) => [
      ...d,
      {
        speaker: "AGENT",
        text: `"We are modifying our proposal based on your feedback. Review our revised package."`,
      },
    ]);
  };

  // Finalize signature: Executed ONLY when both Board AND Independent Player Evaluation Gate approve
  const handleFinalizeSignedDeal = () => {
    if (!playerEvaluation.accepted) {
      setStatus("REJECTED");
      setDialogue((d) => [
        ...d,
        {
          speaker: "CLIENT",
          text: playerEvaluation.playerQuote,
        },
      ]);
      return;
    }

    const updatedContract: ContractDetails = {
      wage,
      yearsLeft: years,
      totalYears: years,
      squadRole: role,
      signingBonus,
      goalBonus,
      assistBonus: Math.round(goalBonus * 0.7),
      cleanSheetBonus,
      trophyBonus: Math.round(wage * 8),
      releaseClause,
      agentCommissionPercent: agentCommissionCut,
      loyaltyBonus: Math.round(wage * 4),
    };

    const effectiveTransferVal = dealMode === "LOAN" ? transferFee * 0.25 : transferFee + performanceAddOns * 0.5;
    const agencyCommissionEarned = Math.round(
      (signingBonus * 1000 * (agentCommissionCut / 100)) +
        (isTransfer ? effectiveTransferVal * 1000000 * (Math.min(agentCommissionCut, 10) / 200) : 0)
    );

    const updatedMarketValue = Math.max(
      client.marketValue,
      Number((client.marketValue * (wage > client.salary ? 1.12 : 1.04)).toFixed(1))
    );

    const newTimelineEvent = {
      id: makeUniqueId("tl_deal"),
      year: currentYear,
      age: client.age,
      club: targetClub?.name || "New Club",
      title: isTransfer
        ? `Transferred to ${targetClub?.name || "New Club"}`
        : `Signed ${years}-Year Contract Extension`,
      description: isTransfer
        ? `Completed move from ${client.club?.name || "Free Agent"} to ${targetClub?.name || "New Club"} on €${wage}k/wk (${role}).`
        : `Signed renewed ${years}-year deal with ${targetClub?.name || "New Club"} worth €${wage}k/wk (${role}).`,
      category: (isTransfer ? "TRANSFER" : "CONTRACT") as "TRANSFER" | "CONTRACT",
      icon: isTransfer ? "✈️" : "✍️",
    };

    const updatedClient: AgentClient = {
      ...client,
      club: targetClub,
      salary: wage,
      marketValue: updatedMarketValue,
      contract: updatedContract,
      demandedWageIncrease: false,
      transferListed: false,
      emotionalState: "Happy",
      trustWithAgent: Math.min(100, client.trustWithAgent + (isTransfer ? 8 : 6)),
      happiness: Math.min(100, client.happiness + (isTransfer ? 10 : 8)),
      relationshipStatus: client.trustWithAgent + (isTransfer ? 8 : 6) >= 75 ? "Loyal" : client.relationshipStatus,
      agentCommissionCut: Math.min(commissionCap, agentCommissionCut),
      timelineEvents: [newTimelineEvent, ...(client.timelineEvents || [])],
      transferHistory: isTransfer
        ? [
            ...client.transferHistory,
            {
              year: currentYear,
              fromClub: client.club?.name || "Free Agent",
              toClub: targetClub?.name || "New Club",
              fee: client.marketValue,
              wage,
            },
          ]
        : client.transferHistory,
    };

    onCompleteNegotiation(updatedClient, agencyCommissionEarned);
  };

  // Commission preview calculation
  const previewAgencyEarnings = Math.round(
    (signingBonus * 1000 * (agentCommissionCut / 100)) +
      (isTransfer ? client.marketValue * 1000000 * 0.05 : 0)
  );

  return (
    <div
      id="boardroom-negotiation-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-5xl paper-darker border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl shadow-2xl text-[var(--text-primary)] overflow-hidden flex flex-col max-h-[92dvh] pb-safe">
        {/* Header */}
        <div className="p-4 sm:p-5 paper-bg border-b border-[var(--border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ClubLogo clubName={targetClub?.name || "New Club"} className="w-12 h-12 shrink-0" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)]">
                  Boardroom Negotiations: <span className="text-amber-500">{targetClub?.name || "New Club"}</span>
                </h2>
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                  {clubPersonality}
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md paper-darker border border-[var(--border-color)] text-[var(--text-muted)] font-mono tabular-nums">
                  Round {round} • Trust {clubTrust}% • Cap {commissionCap}%
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Representing <strong className="text-[var(--text-primary)]">{client.name}</strong> ({client.position}, OVR {client.ovr}) •{" "}
                <span className={isTransfer ? "text-amber-600 dark:text-amber-400 font-bold" : "text-emerald-600 dark:text-emerald-400 font-bold"}>
                  {isTransfer ? "Club Transfer Deal" : "Contract Extension"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            {/* Board Patience Meter */}
            <div className="paper-darker px-3 py-2 rounded-xl border border-[var(--border-color)] flex items-center gap-3">
              <div>
                <span className="text-[9px] text-[var(--text-muted)] uppercase block font-bold">Board Patience</span>
                <span
                  className={`text-xs sm:text-sm font-black font-mono ${
                    patience > 50 ? "text-emerald-600 dark:text-emerald-400" : patience > 25 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {patience}%
                </span>
              </div>
              <div className="w-16 sm:w-20 paper-bg rounded-full h-2 overflow-hidden border border-[var(--border-color)]">
                <div
                  className={`h-full transition-all duration-300 ${
                    patience > 50 ? "bg-emerald-500" : patience > 25 ? "bg-amber-500" : "bg-rose-500"
                  }`}
                  style={{ width: `${patience}%` }}
                />
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-color)] transition-colors"
              title="Leave Room"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Contract Offer Configuration & Counter-Offer Suite */}
          <div className="lg:col-span-7 space-y-4">
            {/* ZONE OF POSSIBLE AGREEMENT (ZOPA) GAUGE */}
            <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-amber-500" />
                  Zone of Possible Agreement (ZOPA)
                </span>
                <span className={`font-mono font-bold ${zopa.color}`}>
                  {zopa.score}% • {zopa.label}
                </span>
              </div>
              <div className="w-full paper-bg rounded-full h-2 overflow-hidden border border-[var(--border-color)]">
                <div
                  className={`h-full transition-all duration-300 ${zopa.bg}`}
                  style={{ width: `${zopa.score}%` }}
                />
              </div>
            </div>

            {/* BOARD COUNTER-OFFER SUITE (WHEN BOARD COUNTERS) */}
            {status === "BOARD_COUNTERED" && boardCounterData && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500/50 space-y-3.5 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-black text-sm">
                    <ArrowRightLeft className="w-4 h-4 animate-pulse" />
                    Official Board Counter-Proposal Received!
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Director Mood: {boardCounterData.directorMood}
                  </span>
                </div>

                <p className="text-xs text-[var(--text-primary)] leading-relaxed italic bg-amber-500/5 p-2.5 rounded-xl border border-amber-500/20">
                  "{boardCounterData.reason}"
                </p>

                {/* Side-by-Side Clause Comparison */}
                <div className="grid grid-cols-3 gap-2 text-xs paper-darker p-3 rounded-xl border border-[var(--border-color)]">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-[var(--text-muted)] block uppercase">Terms Clause</span>
                    <span className="text-[11px] font-bold block text-[var(--text-secondary)]">Weekly Base Wage</span>
                    <span className="text-[11px] font-bold block text-[var(--text-secondary)]">Sign-On Bonus</span>
                    <span className="text-[11px] font-bold block text-[var(--text-secondary)]">Contract Duration</span>
                    <span className="text-[11px] font-bold block text-[var(--text-secondary)]">Squad Role</span>
                    <span className="text-[11px] font-bold block text-[var(--text-secondary)]">Release Clause</span>
                  </div>
                  <div className="space-y-1 text-center border-l border-r border-[var(--border-color)] px-1">
                    <span className="text-[10px] font-bold text-[var(--text-muted)] block uppercase">Your Ask</span>
                    <span className="text-[11px] font-mono font-bold block text-slate-300">€{wage}k/wk</span>
                    <span className="text-[11px] font-mono font-bold block text-slate-300">€{signingBonus}k</span>
                    <span className="text-[11px] font-bold block text-slate-300">{years} Yrs</span>
                    <span className="text-[11px] font-bold block text-slate-300">{role}</span>
                    <span className="text-[11px] font-bold block text-slate-300">{releaseClause ? `€${releaseClause}M` : "None"}</span>
                  </div>
                  <div className="space-y-1 text-center">
                    <span className="text-[10px] font-bold text-amber-400 block uppercase">Board Counter</span>
                    <span className="text-[11px] font-mono font-black block text-emerald-400">€{boardCounterData.counterWage}k/wk</span>
                    <span className="text-[11px] font-mono font-black block text-amber-300">€{boardCounterData.counterSigningBonus}k</span>
                    <span className="text-[11px] font-bold block text-amber-300">{boardCounterData.counterYears} Yrs</span>
                    <span className="text-[11px] font-bold block text-amber-300">{boardCounterData.counterRole}</span>
                    <span className="text-[11px] font-bold block text-amber-300">{boardCounterData.counterReleaseClause ? `€${boardCounterData.counterReleaseClause}M` : "None"}</span>
                  </div>
                </div>

                {/* Counter Tactical Action Grid */}
                <div className="space-y-2 pt-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                    Strategic Counter Actions:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* Action 1: Accept Board Terms */}
                    <button
                      onClick={handleAcceptBoardCounter}
                      className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Check className="w-4 h-4" />
                      Accept Board Counter (€{boardCounterData.counterWage}k/wk)
                    </button>

                    {/* Action 2: Split the Difference (50/50 Compromise) */}
                    <button
                      onClick={handleSplitDifferenceCounter}
                      className="py-2.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      title="Proposes the exact midpoint between your ask and board counter"
                    >
                      <Scale className="w-4 h-4 text-amber-400" />
                      Split the Difference (€{Math.round((wage + boardCounterData.counterWage) / 2)}k/wk)
                    </button>

                    {/* Action 3: Incentive Swap */}
                    <button
                      onClick={handleIncentiveSwapCounter}
                      className="py-2.5 px-3 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      title="Takes lower base wage in exchange for +35% goal bonus"
                    >
                      <Zap className="w-4 h-4 text-indigo-400" />
                      Incentive Swap (Lower Wage, +35% Bonus)
                    </button>

                    {/* Action 4: Release Clause Trade */}
                    {releaseClause && (
                      <button
                        onClick={handleReleaseClauseTrade}
                        className="py-2.5 px-3 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                        title="Waive buyout clause for +€12k/wk base wage"
                      >
                        <Shield className="w-4 h-4 text-emerald-400" />
                        Waive Clause Trade (+€12k/wk)
                      </button>
                    )}

                    {/* Action 5: Final Ultimatum */}
                    {boardCounterData.ultimatumPossible && (
                      <button
                        onClick={handleHighStakesUltimatum}
                        className="py-2.5 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Flame className="w-4 h-4 text-rose-400" />
                        High-Stakes Final Ultimatum
                      </button>
                    )}

                    {/* Action 6: Custom Sliders Tweak */}
                    <button
                      onClick={handleModifyAndCounterBack}
                      className="py-2.5 px-3 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      Tweak Sliders & Counter Back
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TERMS AGREED BANNER (STAGE 2: REVIEW & CONFIRM SIGNING) */}
            {status === "TERMS_AGREED" && (
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/50 space-y-4 shadow-xl">
                <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400 font-black text-base">
                  <FileCheck className="w-5 h-5 shrink-0" />
                  Formal Contract Terms Agreed by Board & Client!
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Talks have succeeded. The agreement has not been officially executed yet. Carefully inspect the finalized terms below before committing signatures:
                </p>

                {/* Finalized Summary Card */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 paper-darker p-3.5 rounded-xl border border-[var(--border-color)] text-xs">
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block font-bold">Weekly Wage</span>
                    <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">€{wage}k/wk</span>
                    <span className="text-[9px] text-[var(--text-muted)] block">€{((wage * 52) / 1000).toFixed(2)}M/yr</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block font-bold">Contract Term</span>
                    <span className="font-mono font-black text-[var(--text-primary)]">{years} Years</span>
                    <span className="text-[9px] text-[var(--text-muted)] block">{role}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block font-bold">Signing Bonus</span>
                    <span className="font-mono font-black text-amber-600 dark:text-amber-400">€{signingBonus}k</span>
                    <span className="text-[9px] text-[var(--text-muted)] block">Clause: {releaseClause ? `€${releaseClause}M` : "None"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block font-bold">Agency Payout</span>
                    <span className="font-mono font-black text-indigo-600 dark:text-indigo-400">€{(previewAgencyEarnings / 1000).toFixed(1)}k</span>
                    <span className="text-[9px] text-[var(--text-muted)] block">{agentCommissionCut}% Cut</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
                  <button
                    id="btn-sign-contract-confirmed"
                    onClick={handleFinalizeSignedDeal}
                    className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] active:scale-95"
                  >
                    <CheckCircle2 className="w-5 h-5 text-slate-950" />
                    Sign Contract & Finalize Deal
                  </button>

                  <button
                    onClick={() => setStatus("IN_PROGRESS")}
                    className="w-full sm:w-auto py-3 px-4 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
                    Reconsider / Tweak Terms
                  </button>
                </div>
              </div>
            )}

            {/* CLUB-TO-CLUB TRANSFER / LOAN STRUCTURE (Multi-Party Separation) */}
            {isTransfer && (
              <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    1. Club-to-Club Deal Structure ({client.club?.name || "Free Agent"} → {targetClub?.name || "New Club"})
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setDealMode("PERMANENT")}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                        dealMode === "PERMANENT"
                          ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600"
                          : "paper-bg text-[var(--text-muted)] border-[var(--border-color)]"
                      }`}
                    >
                      Permanent Transfer
                    </button>
                    <button
                      type="button"
                      onClick={() => setDealMode("LOAN")}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                        dealMode === "LOAN"
                          ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600"
                          : "paper-bg text-[var(--text-muted)] border-[var(--border-color)]"
                      }`}
                    >
                      Loan Agreement
                    </button>
                  </div>
                </div>

                {dealMode === "PERMANENT" ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
                    <div>
                      <label className="text-[10px] text-[var(--text-muted)] block mb-1">
                        Transfer Fee (€{transferFee}M)
                      </label>
                      <input
                        type="range"
                        min={0.5}
                        max={Math.max(10, Math.round(client.marketValue * 2.5))}
                        step={0.5}
                        value={transferFee}
                        onChange={(e) => setTransferFee(Number(e.target.value))}
                        className="w-full accent-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[var(--text-muted)] block mb-1">
                        Add-Ons (€{performanceAddOns}M)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(5, Math.round(client.marketValue * 0.6))}
                        step={0.5}
                        value={performanceAddOns}
                        onChange={(e) => setPerformanceAddOns(Number(e.target.value))}
                        className="w-full accent-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[var(--text-muted)] block mb-1">
                        Sell-On Clause ({sellOnPercent}%)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={25}
                        step={5}
                        value={sellOnPercent}
                        onChange={(e) => setSellOnPercent(Number(e.target.value))}
                        className="w-full accent-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[var(--text-muted)] block mb-1">
                        Payment Terms
                      </label>
                      <select
                        value={paymentStructure}
                        onChange={(e) => setPaymentStructure(e.target.value as any)}
                        className="w-full p-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-[11px] text-[var(--text-primary)]"
                      >
                        <option value="UPFRONT">100% Upfront</option>
                        <option value="2_INSTALLMENTS">2 Annual Installments</option>
                        <option value="3_INSTALLMENTS">3 Annual Installments</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
                    <div>
                      <label className="text-[10px] text-[var(--text-muted)] block mb-1">
                        Receiving Club Wage Coverage ({loanWageSplit}%)
                      </label>
                      <input
                        type="range"
                        min={30}
                        max={100}
                        step={5}
                        value={loanWageSplit}
                        onChange={(e) => setLoanWageSplit(Number(e.target.value))}
                        className="w-full accent-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[var(--text-muted)] block mb-1">
                        Optional Buy Clause (€{loanBuyOption}M)
                      </label>
                      <input
                        type="range"
                        min={0.5}
                        max={Math.max(10, Math.round(client.marketValue * 2))}
                        step={0.5}
                        value={loanBuyOption}
                        onChange={(e) => setLoanBuyOption(Number(e.target.value))}
                        className="w-full accent-emerald-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Negotiation Strategy Selector */}
            <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] space-y-2">
              <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase block">
                {isTransfer ? "2. Club-to-Player & Agent Negotiation Strategy" : "Agent Negotiation Strategy"}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "Aggressive", label: "Aggressive", desc: "Max wage demands" },
                  { id: "Balanced", label: "Balanced", desc: "Optimal compromise" },
                  { id: "Loyal", label: "Loyal & Stable", desc: "Protect relationships" },
                ].map((strat) => (
                  <button
                    key={strat.id}
                    onClick={() => setNegotiationStrategy(strat.id as any)}
                    disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                    className={`p-2.5 rounded-lg text-left border transition-all ${
                      negotiationStrategy === strat.id
                        ? "bg-amber-500 text-slate-950 font-black border-amber-400 shadow-sm"
                        : "paper-bg text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="text-xs block font-bold">{strat.label}</span>
                    <span className="text-[9px] opacity-80 block">{strat.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Financial & Contract Controls */}
            <div className="space-y-3.5 paper-darker p-4 rounded-xl border border-[var(--border-color)]">
              {/* Wage Slider */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1">
                  <span className="text-[var(--text-secondary)] font-bold">Weekly Base Wage</span>
                  <span className="text-amber-500 font-mono font-black text-sm">€{wage}k/wk</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={Math.max(40, Math.round(Math.max(client.salary * 2.3, maxAffordableWage * 1.35)))}
                  step={client.salary < 20 ? 1 : 5}
                  value={wage}
                  disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                  onChange={(e) => setWage(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] mt-1">
                  <span>Current: €{client.salary}k/wk</span>
                  <span className="font-mono">Annualized: €{((wage * 52) / 1000).toFixed(2)}M/yr</span>
                </div>
              </div>

              {/* Length & Role */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Contract Duration
                  </label>
                  <select
                    value={years}
                    disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-primary)] text-xs font-medium focus:outline-none focus:border-amber-500"
                  >
                    {[1, 2, 3, 4, 5].map((y) => (
                      <option key={y} value={y}>
                        {y} {y === 1 ? "Year" : "Years"}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Guaranteed Squad Role
                  </label>
                  <select
                    value={role}
                    disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-primary)] text-xs font-medium focus:outline-none focus:border-amber-500"
                  >
                    <option value="Crucial Starter">Crucial Starter</option>
                    <option value="Key Player">Key Player</option>
                    <option value="Rotation">Rotation</option>
                    <option value="Prospect">Prospect</option>
                  </select>
                </div>
              </div>

              {/* Signing Bonus & Release Clause */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Sign-On Bonus (€k)
                  </label>
                  <input
                    type="number"
                    value={signingBonus}
                    disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                    onChange={(e) => setSigningBonus(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-primary)] text-xs font-mono focus:outline-none focus:border-amber-500"
                  >
                  </input>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Release Clause (€M)
                  </label>
                  <input
                    type="number"
                    value={releaseClause || 0}
                    disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                    onChange={(e) => setReleaseClause(Number(e.target.value) || null)}
                    className="w-full px-3 py-2 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-primary)] text-xs font-mono focus:outline-none focus:border-amber-500"
                  >
                  </input>
                </div>
              </div>

              {/* Agency Commission Cut */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1">
                  <span className="text-[var(--text-secondary)] font-bold">
                    Agency Commission Cut (FFAR Cap: {commissionCap}%)
                  </span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-mono tabular-nums font-bold">
                    {Math.min(agentCommissionCut, commissionCap)}% (€{(previewAgencyEarnings / 1000).toFixed(1)}k Est.)
                  </span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={commissionCap}
                  step={1}
                  value={Math.min(agentCommissionCut, commissionCap)}
                  disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                  onChange={(e) => setAgentCommissionCut(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Tactical Playbook */}
            <div>
              <h4 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
                Boardroom Tactics
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleApplyTactic("LEVERAGE")}
                  disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                  className="p-2.5 rounded-lg paper-bg hover:bg-[var(--bg-tertiary)] disabled:opacity-50 text-left text-xs border border-[var(--border-color)] transition-colors"
                >
                  <span className="font-bold block text-[var(--text-primary)]">Leverage Match Form</span>
                  <span className="text-[10px] text-[var(--text-muted)]">Cite elite rating stats</span>
                </button>
                <button
                  onClick={() => handleApplyTactic("RIVAL_BID")}
                  disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                  className="p-2.5 rounded-lg paper-bg hover:bg-[var(--bg-tertiary)] disabled:opacity-50 text-left text-xs border border-[var(--border-color)] transition-colors"
                >
                  <span className="font-bold block text-rose-600 dark:text-rose-400">Threaten Rival Offer</span>
                  <span className="text-[10px] text-[var(--text-muted)]">High risk, high wage gain</span>
                </button>
                <button
                  onClick={() => handleApplyTactic("INCENTIVES")}
                  disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                  className="p-2.5 rounded-lg paper-bg hover:bg-[var(--bg-tertiary)] disabled:opacity-50 text-left text-xs border border-[var(--border-color)] transition-colors"
                >
                  <span className="font-bold block text-emerald-600 dark:text-emerald-400">Shift to Performance Bonus</span>
                  <span className="text-[10px] text-[var(--text-muted)]">Restores board patience</span>
                </button>
                <button
                  onClick={() => handleApplyTactic("COMPROMISE")}
                  disabled={status === "TERMS_AGREED" || status === "REJECTED"}
                  className="p-2.5 rounded-lg paper-bg hover:bg-[var(--bg-tertiary)] disabled:opacity-50 text-left text-xs border border-[var(--border-color)] transition-colors"
                >
                  <span className="font-bold block text-sky-600 dark:text-sky-400">Diplomatic Compromise</span>
                  <span className="text-[10px] text-[var(--text-muted)]">Smooth board progress</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Career Impact Prediction, Client Whisper & Dialogue */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-3.5">
            {/* Career Impact Prediction Card */}
            <div className="p-4 rounded-xl paper-darker border border-amber-500/30 bg-amber-500/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Career Impact Prediction
                </span>
                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                  {careerImpact.recommendationPercent}% Fit
                </span>
              </div>
              <p className="text-xs text-[var(--text-primary)] font-semibold">
                Short-Term: <strong className="text-emerald-600 dark:text-emerald-400">{careerImpact.shortTermGain}</strong>
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Long-Term Risk: <strong className="text-rose-600 dark:text-rose-400">{careerImpact.longTermRisk}</strong>
              </p>
            </div>

            {/* Client Real-Time Whisper Card */}
            {/* Independent Player Evaluation Gate */}
            <div
              className={`p-3 rounded-xl paper-darker border space-y-2 ${
                playerEvaluation.accepted
                  ? "border-emerald-500/35 bg-emerald-500/5"
                  : "border-rose-500/40 bg-rose-500/5"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex items-center gap-1.5 text-[10px] font-extrabold uppercase ${
                    playerEvaluation.accepted
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Player Decision Gate ({client.name})
                </span>
                <span className="text-xs font-mono font-black tabular-nums text-[var(--text-primary)]">
                  {playerEvaluation.score}/100 · {playerEvaluation.accepted ? "Will Sign" : "Will Reject"}
                </span>
              </div>
              <p className="text-xs text-[var(--text-primary)] italic leading-relaxed font-medium">
                {playerEvaluation.playerQuote}
              </p>
              <div className="space-y-1 pt-1 border-t border-[var(--border-color)]">
                {playerEvaluation.factors.slice(0, 4).map((f) => (
                  <div key={f.label} className="flex items-center justify-between text-[11px] gap-2">
                    <span className="text-[var(--text-secondary)] truncate">{f.label}</span>
                    <span
                      className={`font-mono font-bold tabular-nums shrink-0 ${
                        f.positive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {f.impact > 0 ? `+${f.impact}` : f.impact}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Boardroom Dialogue Stream */}
            <div className="flex-1 flex flex-col">
              <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <MessageSquare className="w-4 h-4 text-indigo-500" /> Boardroom Dialogue
              </h3>

              <div className="h-48 sm:h-52 p-3.5 rounded-xl paper-darker border border-[var(--border-color)] overflow-y-auto space-y-2.5 text-xs">
                {dialogue.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-lg border ${
                      msg.speaker === "BOARD"
                        ? "paper-bg border-[var(--border-color)] text-[var(--text-secondary)]"
                        : msg.speaker === "AGENT"
                        ? "bg-amber-500/10 border-amber-500/30 text-[var(--text-primary)] ml-4"
                        : "bg-emerald-500/10 border-emerald-500/30 text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="font-bold block text-[10px] uppercase tracking-wider mb-0.5 text-[var(--text-muted)]">
                      {msg.speaker === "BOARD" ? directorName : msg.speaker === "AGENT" ? agent.name : client.name}
                    </span>
                    <p className="leading-relaxed">{msg.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              {status === "IN_PROGRESS" && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="submit-counter-btn"
                    onClick={handleSubmitCounter}
                    className="p-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5"
                  >
                    Submit Proposal (Round {round})
                  </button>
                  <button
                    onClick={onClose}
                    className="p-3 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] font-semibold text-xs border border-[var(--border-color)] transition-colors"
                  >
                    Walk Away
                  </button>
                </div>
              )}

              {status === "TERMS_AGREED" && (
                <button
                  id="finalize-deal-btn"
                  onClick={handleFinalizeSignedDeal}
                  className="w-full p-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01]"
                >
                  <CheckCircle2 className="w-5 h-5 text-slate-950" /> Sign Contract & Finalize Deal
                </button>
              )}

              {status === "REJECTED" && (
                <button
                  onClick={onClose}
                  className="w-full p-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-600 dark:text-rose-300 border border-rose-500/40 font-bold text-xs transition-colors"
                >
                  Talks Collapsed — Return to Office
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
