import {
  AgentCareerSave,
  AgentClient,
  AgentClubProfile,
  AgentClubRelationshipLevel,
  CareerImpactAnalysisData,
  ClubNegotiationPersonality,
  FreeAgentClientRecord,
  HistoricalTransferLogRecord,
  ScoutedProspect,
  TransferOfferItem,
  TransferRumorItem,
  TransferRumorStage,
  TransferWindowStatus,
} from "../types/agentCareer";
import { Club } from "../types";
import {
  getSeptember2026FreeAgents,
  getSeptember2026WorldRumors,
} from "../data/september2026Roster";
import { computeUnifiedMarketValueM } from "./WorldEvolutionEngine";
import { getCountryForLeague, isReserveOrBTeam, isYouthLeagueName } from "../utils/clubUtils";

let _transferUidSeq = 0;
function nextTransferUid(prefix: string): string {
  _transferUidSeq += 1;
  return `${prefix}_${Date.now().toString(36)}_${_transferUidSeq.toString(36)}`;
}

export function getAgentClubRelationshipLevel(val: number): AgentClubRelationshipLevel {
  if (val >= 88) return "Partner";
  if (val >= 65) return "Preferred";
  if (val >= 40) return "Trusted";
  if (val >= 15) return "Known";
  if (val >= -15) return "Unknown";
  return "Unfriendly";
}

/**
 * Dynamic Player Market Value Engine
 * Calculates player market valuation in Euros (€) based on:
 * - Age (peak 24-28, youth wonderkid multiplier)
 * - Current OVR & Potential
 * - Position scarcity (ST, Winger premium)
 * - Contract duration remaining
 * - Commercial value & international caps
 */
export function calculateDynamicMarketValue(params: {
  age: number;
  ovr: number;
  potential: number;
  position: string;
  clubTier?: number;
  contractYearsLeft?: number;
  goalsLastSeason?: number;
  assistsLastSeason?: number;
  injuryCount?: number;
}): number {
  const { age, ovr, potential, position, clubTier = 1, contractYearsLeft = 3, goalsLastSeason = 0, assistsLastSeason = 0, injuryCount = 0 } = params;
  const valM = computeUnifiedMarketValueM({
    age,
    ovr,
    potential,
    position,
    divisionLevel: clubTier,
    contractYearsLeft,
    goalsLastSeason,
    assistsLastSeason,
    injuryCount,
  });
  return Math.max(50000, Math.round((valM * 1_000_000) / 50000) * 50000);
}

/**
 * Generate Dynamic Transfer Rumors across media outlets
 */
export function generateTransferRumors(
  saveStateOrClients: AgentCareerSave | AgentClient[],
  clubProfiles?: AgentClubProfile[],
  startYear?: number
): TransferRumorItem[] {
  const rumors: TransferRumorItem[] = [];
  const clients = Array.isArray(saveStateOrClients) ? saveStateOrClients : saveStateOrClients.clients || [];
  const year = Array.isArray(saveStateOrClients) ? startYear || 2026 : saveStateOrClients.currentYear || 2026;

  const mediaOutlets = [
    { name: "Sky Sports Transfer Centre", reliability: "Tier 1 Verified" as const },
    { name: "Fabrizio Romano Live", reliability: "Tier 1 Verified" as const },
    { name: "L'Équipe Insider", reliability: "Continental Insider" as const },
    { name: "BILD Sport Express", reliability: "Continental Insider" as const },
    { name: "Football Insider Social", reliability: "Social Media Speculation" as const },
  ];

  const targetClubsPool = [
    "Real Madrid",
    "Manchester City",
    "Arsenal",
    "Bayern Munich",
    "Paris Saint-Germain",
    "FC Barcelona",
    "Borussia Dortmund",
    "Brighton & Hove Albion",
    "Juventus",
    "Inter Milan",
    "Aston Villa",
    "Newcastle United",
  ];

  clients.forEach((client, idx) => {
    if (client.status === "ACTIVE") {
      const media = mediaOutlets[idx % mediaOutlets.length];
      const destination = targetClubsPool[(idx * 3 + 2) % targetClubsPool.length];
      
      let stage: TransferRumorStage = "Rumor Sparks";
      if (client.contract.yearsLeft <= 1) stage = "Club Interest";
      if (client.happiness < 50) stage = "Agent Contact";

      const estFee = calculateDynamicMarketValue({
        age: client.age,
        ovr: client.ovr,
        potential: client.potential,
        position: client.position,
        contractYearsLeft: client.contract.yearsLeft,
      });

      if (destination !== client.club.name) {
        rumors.push({
          id: nextTransferUid(`rumor_client_${client.id}_${idx}`),
          playerName: client.name,
          fromClub: client.club.name,
          toClub: destination,
          rumorStage: stage,
          estimatedFee: estFee,
          mediaSource: media.name,
          reliability: media.reliability,
          urgency: client.contract.yearsLeft <= 1 ? "High" : "Medium",
          agentFuelled: false,
        });
      }
    }
  });

  // Add grounded world rumors for the current football calendar
  const worldRumors = getSeptember2026WorldRumors(year);
  rumors.push(...worldRumors);

  return rumors;
}

/**
 * Generate Transfer & Loan Offers for Represented Clients
 */
export function generateClubOffersForClients(
  saveStateOrClients: AgentCareerSave | AgentClient[],
  clubProfiles?: AgentClubProfile[],
  startYear?: number
): TransferOfferItem[] {
  const offers: TransferOfferItem[] = [];
  const clients = Array.isArray(saveStateOrClients) ? saveStateOrClients : saveStateOrClients.clients || [];
  const year = Array.isArray(saveStateOrClients) ? startYear || 2026 : saveStateOrClients.currentYear || 2026;

  let buyingClubs: Partial<Club>[] = clubProfiles && clubProfiles.length > 0 
    ? clubProfiles.map(c => ({
        name: c.clubName,
        league: c.league,
        tier: c.tier,
        reputation: c.reputation
      }))
    : [
        { name: "Borussia Dortmund", league: "Bundesliga", tier: 1, reputation: 86 },
        { name: "Brighton & Hove Albion", league: "Premier League", tier: 1, reputation: 81 },
        { name: "FC Porto", league: "Primeira Liga", tier: 1, reputation: 82 },
        { name: "RB Leipzig", league: "Bundesliga", tier: 1, reputation: 84 },
        { name: "Aston Villa", league: "Premier League", tier: 1, reputation: 83 },
        { name: "Sunderland", league: "EFL Championship", tier: 2, reputation: 72 },
        { name: "FC St. Pauli", league: "Bundesliga", tier: 2, reputation: 74 },
      ];

  clients.forEach((client) => {
    if (client.status === "ACTIVE") {
      // Find suitable clubs based on OVR & upward ambition
      const suitableClubs = buyingClubs.filter(
        (c) =>
          c.name !== client.club.name &&
          c.reputation &&
          c.reputation >= Math.max(58, client.ovr - 6) &&
          c.reputation <= Math.min(96, client.ovr + 16),
      );
      const shuffledClubs = [...suitableClubs].sort(() => 0.5 - Math.random());

      // 1. Permanent Transfer Offers (multi-club bidding war for hot/expiring/high-OVR clients)
      if (client.ovr >= 64 || client.contract.yearsLeft <= 1) {
        const isHotCommodity =
          client.form === "hot" ||
          client.ovr >= 78 ||
          (client.age <= 21 && client.potential >= 84) ||
          client.contract.yearsLeft <= 1;
        const desiredOfferCount = isHotCommodity ? Math.min(2, Math.max(1, shuffledClubs.length)) : 1;

        for (let i = 0; i < desiredOfferCount; i++) {
          const targetClub =
            shuffledClubs[i] ||
            buyingClubs.find((c) => c.name !== client.club.name) ||
            buyingClubs[0];
          const mktVal = calculateDynamicMarketValue({
            age: client.age,
            ovr: client.ovr,
            potential: client.potential,
            position: client.position,
            contractYearsLeft: client.contract.yearsLeft,
          });

          // Competing second bidder drives price up (+12% bidding war premium)
          const bidWarMult = i > 0 ? 1.12 : 1.0;
          const expiryDiscount = client.contract.yearsLeft <= 1 ? 0.72 : 1.12;
          const fee = Math.round(mktVal * expiryDiscount * bidWarMult);
          const wageMult = i > 0 ? 1.42 : (targetClub.reputation || 75) > (client.club.reputation || 70) ? 1.35 : 1.22;
          const proposedWage = Math.max(1, Math.round((client.salary || 1) * wageMult));

          const careerImpact: CareerImpactAnalysisData = {
            moneyRating: Math.min(100, Math.round((proposedWage / Math.max(1, client.salary)) * 55)),
            developmentRating: targetClub.reputation && targetClub.reputation > client.club.reputation ? 88 : 68,
            playingTimeRating: client.ovr >= 78 ? 85 : client.ovr >= 70 ? 74 : 60,
            championsLeague: (targetClub.reputation || 0) >= 84,
            growthVelocityMultiplier:
              targetClub.name === "Borussia Dortmund" ||
              targetClub.name === "Brighton & Hove Albion" ||
              targetClub.name === "RB Leipzig" ||
              targetClub.name === "Ajax"
                ? 1.3
                : 1.1,
            riskLevel: client.ovr < 72 && (targetClub.reputation || 0) > 85 ? "High" : "Low",
            shortTermFinancials: `+€${Math.max(1, proposedWage - client.salary).toLocaleString()}k/wk Salary Increase`,
            longTermDevelopment:
              i > 0
                ? "Bidding War Leverage — Competing Club Pushing Higher Package"
                : targetClub.reputation && targetClub.reputation > client.club.reputation
                  ? "Step up to higher competition tier"
                  : "Solid first team foundation",
            verdictText:
              i > 0
                ? "Rival Suitor Entered Bidding War — Strong Negotiation Leverage"
                : targetClub.reputation && targetClub.reputation > client.club.reputation
                  ? "Strong Career Progression — High Potential Upside"
                  : "Financially Lucrative Move",
          };

          offers.push({
            id: nextTransferUid(`offer_transfer_${client.id}_${i}`),
            clientId: client.id,
            clientName: client.name,
            fromClub: client.club.name,
            toClub: targetClub as Club,
            transferFee: fee,
            proposedWage,
            contractYears: client.age >= 32 ? 2 : 4,
            squadRole: client.ovr >= 80 ? "Crucial Starter" : client.ovr >= 72 ? "Key Player" : "Rotation",
            signingBonus: Math.round(proposedWage * (i > 0 ? 8 : 6)),
            releaseClause: Math.round(fee * 1.75),
            isLoan: false,
            careerImpact,
            offerExpiresDays: i > 0 ? 4 : 7,
          });
        }
      }

      // 2. Loan Deal for Young Prospects needing minutes
      if (client.age <= 21 && client.ovr < 76) {
        const lowerRepClubs = buyingClubs.filter(
          (c) => c.name !== client.club.name && c.reputation && c.reputation <= 76,
        );
        const shuffledLower = [...lowerRepClubs].sort(() => 0.5 - Math.random());
        const loanClub =
          shuffledLower.length > 0 ? shuffledLower[0] : buyingClubs[buyingClubs.length - 1];
        const careerImpact: CareerImpactAnalysisData = {
          moneyRating: 50,
          developmentRating: 92,
          playingTimeRating: 95,
          championsLeague: false,
          growthVelocityMultiplier: 1.45,
          riskLevel: "Low",
          shortTermFinancials: "Same base salary guaranteed by parent & loan club split",
          longTermDevelopment: "+45% Growth Acceleration with Guaranteed Starting Minutes",
          verdictText: "Ideal Loan Move to Accelerate First Team Development",
        };

        offers.push({
          id: nextTransferUid(`offer_loan_${client.id}`),
          clientId: client.id,
          clientName: client.name,
          fromClub: client.club.name,
          toClub: loanClub as Club,
          transferFee: 500000,
          proposedWage: client.salary,
          contractYears: 1,
          squadRole: "Crucial Starter",
          signingBonus: 0,
          releaseClause: null,
          isLoan: true,
          loanDurationMonths: 12,
          wageSplitPercent: 70,
          buyOptionFee: Math.round(client.marketValue * 1.4 * 1000000),
          recallClause: true,
          careerImpact,
          offerExpiresDays: 5,
        });
      }
    }
  });

  return offers;
}

/**
 * Generate a dramatic Deadline Day twist (panic bid, rival gazump, or release clause trigger)
 * as the final hours tick down in the transfer window.
 */
export function generateDeadlineDayTwist(
  clients: AgentClient[],
  clubProfiles: AgentClubProfile[],
  hoursRemaining: number,
): {
  headline: string;
  offer: TransferOfferItem | null;
  leverageMultiplier: number;
} {
  const active = clients.filter((c) => c.status === "ACTIVE");
  if (active.length === 0) {
    return {
      headline: "Quiet final hour across the continent — no active bids for your roster.",
      offer: null,
      leverageMultiplier: 1.0,
    };
  }

  const targetClient =
    active.find((c) => c.form === "hot" || c.contract.yearsLeft <= 1) ||
    active[Math.floor(Math.random() * active.length)];

  // Panic multiplier intensifies during the final 4 hours of Deadline Day
  const panicMult = hoursRemaining <= 3 ? 1.32 : hoursRemaining <= 6 ? 1.2 : 1.12;
  const baseVal = calculateDynamicMarketValue({
    age: targetClient.age,
    ovr: targetClient.ovr,
    potential: targetClient.potential,
    position: targetClient.position,
    clubTier: targetClient.club?.tier || 1,
    contractYearsLeft: targetClient.contract.yearsLeft,
  });
  const panicFee = Math.round(baseVal * panicMult);
  const panicFeeM = panicFee / 1_000_000;

  const isEuroLeague = (leagueName: string) => {
    const c = (getCountryForLeague(leagueName) || "").toLowerCase();
    return [
      "england", "spain", "italy", "germany", "france", "portugal", "netherlands", "belgium",
      "scotland", "turkey", "austria", "switzerland", "greece", "poland", "croatia", "serbia",
      "denmark", "norway", "sweden", "czechia", "czech republic", "ukraine", "romania", "hungary",
      "slovakia", "slovenia", "bulgaria", "finland", "ireland", "wales", "russia", "iceland",
    ].includes(c);
  };
  const targetIsEuro = isEuroLeague(targetClient.club?.league || "");
  const targetRep = Math.max(targetClient.club?.reputation || 70, targetClient.ovr);
  const maxRepGap = targetClient.ovr >= 82 ? 10 : 12;
  const estMinWage = Math.max(1, (targetClient.salary || 2) * 0.9);

  const suitors = (clubProfiles || []).filter((cp) => {
    if (!cp || cp.clubName === targetClient.club.name) return false;
    if (isReserveOrBTeam(cp.clubName) || isYouthLeagueName(cp.league || "")) return false;
    if (Math.abs((cp.reputation || 70) - targetRep) > maxRepGap) return false;
    // Prevent cross-continent unrealistic release-clause bids (e.g. J1 club bidding €22M for a Beşiktaş star)
    if (targetIsEuro && !isEuroLeague(cp.league || "") && panicFeeM >= 10) return false;
    if (!targetIsEuro && isEuroLeague(cp.league || "") && targetClient.ovr < 78 && panicFeeM >= 10) return false;
    // Transfer & wage budget affordability checks (supports both raw € and €M budget shapes)
    const rawBudget = Number((cp as any).transferBudget || 0);
    if (rawBudget > 0) {
      const budgetM = rawBudget > 5000 ? rawBudget / 1_000_000 : rawBudget;
      if (budgetM < panicFeeM * 0.9) return false;
    }
    const rawWageBudget = Number((cp as any).wageBudget || 0);
    if (rawWageBudget > 0) {
      const wageBudgetK = rawWageBudget > 5000 ? rawWageBudget / 1000 : rawWageBudget;
      if (wageBudgetK < estMinWage) return false;
    }
    return true;
  });
  const suitor =
    suitors.length > 0
      ? suitors[Math.floor(Math.random() * suitors.length)]
      : {
          clubName: "Borussia Dortmund",
          league: "Bundesliga",
          tier: 1,
          reputation: 86,
        };

  const panicWage = Math.max(2, Math.round((targetClient.salary || 2) * (1.25 + (12 - hoursRemaining) * 0.03)));

  const twistLabels = [
    `DEADLINE DAY GAZUMP: ${suitor.clubName} table a frantic €${(panicFee / 1000000).toFixed(1)}M late bid for ${targetClient.name} with ${hoursRemaining}h left!`,
    `PANIC BID IN FINAL ${hoursRemaining}H: ${suitor.clubName} lose their primary target and pivot urgently to ${targetClient.name} (€${panicWage}k/wk)!`,
    `RELEASE-CLAUSE WATCH: ${suitor.clubName} call your office directly to push through ${targetClient.name}'s paperwork before the window slams shut!`,
  ];

  const offer: TransferOfferItem = {
    id: nextTransferUid(`offer_deadline_${targetClient.id}`),
    clientId: targetClient.id,
    clientName: targetClient.name,
    fromClub: targetClient.club.name,
    toClub: {
      name: suitor.clubName,
      league: suitor.league,
      tier: suitor.tier,
      reputation: suitor.reputation,
    } as Club,
    transferFee: panicFee,
    proposedWage: panicWage,
    contractYears: targetClient.age >= 32 ? 2 : 4,
    squadRole: targetClient.ovr >= 78 ? "Crucial Starter" : "Key Player",
    signingBonus: Math.round(panicWage * 10),
    releaseClause: Math.round(panicFee * 1.85),
    isLoan: false,
    careerImpact: {
      moneyRating: 94,
      developmentRating: 82,
      playingTimeRating: 84,
      championsLeague: (suitor.reputation || 0) >= 84,
      growthVelocityMultiplier: 1.2,
      riskLevel: hoursRemaining <= 2 ? "High" : "Moderate",
      shortTermFinancials: `Deadline Day Premium: +${Math.round((panicMult - 1) * 100)}% Fee & Signing Bonus`,
      longTermDevelopment: "Immediate high-visibility squad role on panic deadline move",
      verdictText: `Urgent ${hoursRemaining}h Deadline Offer — High Agent Commission Leverage`,
    },
    offerExpiresDays: 1,
  };

  return {
    headline: twistLabels[hoursRemaining % twistLabels.length],
    offer,
    leverageMultiplier: panicMult,
  };
}

/**
 * Generate Initial Unsigned Free Agents Pool (Grounded for September 2026)
 */
export function generateFreeAgentPool(_year: number): FreeAgentClientRecord[] {
  return getSeptember2026FreeAgents();
}

/**
 * Process Historical Transfer Log entry
 */
export function processHistoricalTransferLog(
  saveState: AgentCareerSave,
  dealRecord: HistoricalTransferLogRecord
): AgentCareerSave {
  const currentHistory = saveState.historicalTransfers || [];
  const updatedHistory = [dealRecord, ...currentHistory];

  const agent = saveState.agent;
  const currentStats = {
    totalCommissionsEarned: 0,
    totalTransferValueNegotiated: 0,
    totalWagesNegotiated: 0,
    totalTrophiesWon: 0,
    ballonDorsWon: 0,
    goldenBoysWon: 0,
    playersDiscovered: 0,
    transfersCompleted: 0,
    biggestDeal: null,
    ...(agent?.careerStats || {}),
  };

  const updatedStats = {
    ...currentStats,
    transfersCompleted: currentStats.transfersCompleted + 1,
    totalTransferValueNegotiated: currentStats.totalTransferValueNegotiated + Math.round((dealRecord.fee || 0) / 1000000),
    totalCommissionsEarned: currentStats.totalCommissionsEarned + Math.round((dealRecord.agentCommission || 0) / 1000),
  };

  if (!updatedStats.biggestDeal || dealRecord.fee > updatedStats.biggestDeal.fee) {
    updatedStats.biggestDeal = {
      playerName: dealRecord.playerName,
      fromClub: dealRecord.fromClub,
      toClub: dealRecord.toClub,
      fee: dealRecord.fee,
      year: dealRecord.year,
    };
  }

  return {
    ...saveState,
    agent: {
      ...agent,
      careerStats: updatedStats,
    },
    historicalTransfers: updatedHistory,
  };
}
