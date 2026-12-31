import { CustomPlayer, JourneyState, Club } from "../types";
import { RAW_PLAYERS } from "./players";
import { CLUBS } from "./db";
import { sample, MANAGERS } from "../engine/SimulationEngine";
import { generateContextualOffer, ContextualOffer } from "./worldContext";
import { generateVastDynamicScenario, getEraMediaOutlets, getEraSponsors } from "./dynamicScenarios";
import { formatSalaryYearly, formatMoneyRaw } from "../utils/contractFormatter";
import { getGameStorage } from "../utils/storage";
import { calculateOvr } from "../utils/ovrSystem";

export interface JourneyChoice {
  text: string;
  effectText: string;
  onChoose: (state: JourneyState) => JourneyState;
  riskReward?: "Safe & Steady" | "High Risk / High Reward" | "Calculated Ambition" | "Controversial & Bold" | "Selfless Leadership";
  tag?: string;
  category?: string;
  agentCounsel?: string;
}

export interface JourneyScenario {
  id: string;
  title: string;
  description: string;
  imageType:
    | "press"
    | "dressing_room"
    | "pitch"
    | "manager"
    | "transfer"
    | "social"
    | "medical"
    | "training"
    | "contract"
    | "media";
  category?: "Tactical Dilemma" | "Locker Room & Chemistry" | "Manager Relationship" | "Media & Press Headline" | "Agent & Boardroom" | "Personal Lifestyle & Ethics" | "Sponsor & Commercial" | "Training & Physicality" | "Decisive Matchday Climax" | "Goalkeeper Climax";
  urgency?: "Normal" | "Crucial" | "Controversial" | "High Stakes";
  contextPill?: string;
  choices: JourneyChoice[];
  customData?: any;
}

// Huge database of scenario fragments
const JOURNALISTS = [
  "Fabrizio Romano",
  "David Ornstein",
  "Gianluca Di Marzio",
  "Gerard Romero",
  "Julien Laurens",
];

export const base_generateTransferOffers = (
  state: JourneyState,
  isForcedTransfer: boolean = false,
  player: CustomPlayer,
): JourneyScenario => {
  if (state.parentClub) {
    // End of loan!
    const loanClub = state.club;
    const parent = state.parentClub;

    // Check if the loan club wants to sign the player permanently
    const lastSeasonRating =
      state.careerSeasons.length > 0
        ? state.careerSeasons[state.careerSeasons.length - 1].averageRating
        : 6.5;
    const wantsToSign =
      lastSeasonRating > 7.2 || (lastSeasonRating > 6.8 && Math.random() < 0.5);

    const choices: JourneyChoice[] = [
      {
        text: `Return to parent team (${parent.name})`,
        effectText: `Return to your base contract. Reset team chemistry.`,
        onChoose: (s) => {
          const newS = { ...s };
          delete newS.parentClub;
          const fallbackMgr = sample(MANAGERS);
          return {
            ...newS,
            club: parent,
            manager: parent.manager?.name
              ? {
                  name: parent.manager.name,
                  style: parent.manager.style || fallbackMgr.style,
                  weight: (parent.manager as any).weight || fallbackMgr.weight,
                }
              : fallbackMgr,
            teammatesRel: 50,
            historyEvents: [
              ...s.historyEvents,
              `Returned to ${parent.name} after a loan spell.`,
            ],
          };
        },
      },
    ];

    if (wantsToSign) {
      choices.push({
        text: `${loanClub.name} offer permanent contract`,
        effectText: `The club was impressed and wants to buy you. Sign a permanent 3-year deal. +15 Fans Relation.`,
        onChoose: (s) => {
          const newS = { ...s };
          delete newS.parentClub;
          return {
            ...newS,
            contractYearsLeft: 3,
            hasSignedThisSeason: true,
            signedContractPeriod: { year: s.year, isMidSeason: Boolean(s.isMidSeason) },
            contractLockoutMonthsRemaining: 6,
            fansRel: Math.min(100, s.fansRel + 15),
            historyEvents: [
              ...s.historyEvents,
              `Signed permanently for ${loanClub.name} on a 3-year deal following a highly successful loan.`,
            ],
          };
        },
      });
    } else {
      choices.push({
        text: `Beg ${loanClub.name} to sign you (Risk)`,
        effectText: `Try to force a permanent move. 50% chance of rejection leading to -20 Morale.`,
        onChoose: (s) => {
          const newS = { ...s };
          delete newS.parentClub;
          const success = Math.random() < 0.5;
          if (success) {
            return {
              ...newS,
              fansRel: Math.min(100, s.fansRel + 5),
              historyEvents: [
                ...s.historyEvents,
                `Managed to secure a permanent deal at ${loanClub.name} despite an underwhelming spell.`,
              ],
            };
          } else {
            return {
              ...newS,
              club: parent,
              manager: sample(MANAGERS),
              teammatesRel: 40,
              reputation: Math.max(0, s.reputation - 5),
              historyEvents: [
                ...s.historyEvents,
                `Rejected by ${loanClub.name}. Returned to ${parent.name} with dented pride.`,
              ],
            };
          }
        },
      });
    }

    return {
      id: "loan_return_" + state.year,
      title: "End of Loan Spell",
      description: wantsToSign
        ? `Your loan spell at ${loanClub.name} was a massive success! \n\n${parent.name} is waiting for your return, but ${loanClub.name} has tabled a permanent transfer bid. What will you do?`
        : `Your loan spell at ${loanClub.name} has concluded. \n\nThey haven't made a formal offer to keep you. You are expected back at your parent club ${parent.name}.`,
      imageType: "transfer",
      choices,
    };
  }

  if (state.hasSignedThisSeason) {
    return {
      id: "transfer_locked_" + state.year,
      title: "Contract Locked - Season Underway",
      description: `You signed a professional contract with ${state.club.name} for the ${state.year} season. Under FIFA regulations and your contract terms, you cannot transfer to another team until next season.`,
      imageType: "training",
      choices: [
        {
          text: `Focus on your commitments with ${state.club.name}`,
          effectText: `Prepare for the matches ahead.`,
          onChoose: (s) => s,
        },
      ],
    };
  }

  // Check if One-Club Man policy is active
  const isOneClubMan =
    getGameStorage().getItem("career_loyalty_mode") === "one_club_man" ||
    (player as any)?.careerLoyaltyMode === "one_club_man";

  if (isOneClubMan && !isForcedTransfer) {
    return {
      id: "one_club_extension_" + state.year,
      title: "🛡️ One-Club Loyalty Contract Extension",
      description: `As a committed One-Club Legend at ${state.club.name}, the board and fans revere your unwavering loyalty. You have been offered a long-term contract extension with team captaincy privileges and improved terms.`,
      imageType: "contract",
      choices: [
        {
          text: `Sign Long-Term Extension at ${state.club.name}`,
          effectText: `+20 Fans Relation, +15 Loyalty, Board Extension, Captaincy Armband`,
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 20),
            managerRel: Math.min(100, s.managerRel + 15),
            historyEvents: [
              ...s.historyEvents,
              `Pledged long-term career loyalty to ${s.club.name}, signing a landmark contract extension.`,
            ],
          }),
        },
      ],
    };
  }

  // Only trigger unsolicited transfer interest if player has truly outgrown club stature, is unhappy/benched, or explicitly requested a transfer
  const clubRep = state.club?.reputation || 75;
  const playerOvr = state.ovr || (player ? calculateOvr(player.attributes, player.position) : 70) || 70;
  const isSettledHappy =
    state.managerRel >= 55 &&
    state.fansRel >= 58 &&
    state.teammatesRel >= 55 &&
    (state.morale ?? 70) >= 55;
  const outgrownClub =
    clubRep < 88 &&
    playerOvr >= clubRep + (state.club?.tier === 1 ? 10 : 8);
  const unhappy = state.managerRel < 40 || state.fansRel < 35;
  const recentTransferDemand = state.historyEvents[state.historyEvents.length - 1] === "Handed in a formal transfer request.";
  const recentlySigned = (state.contractLockoutMonthsRemaining || 0) > 0;

  if (
    !isForcedTransfer &&
    !recentTransferDemand &&
    (recentlySigned || (!unhappy && (!outgrownClub || (isSettledHappy && Math.random() < 0.7)) && Math.random() < 0.88))
  ) {
    return generateOffSeasonScenario(state, player);
  }

  const numOffers = Math.min(
    5,
    Math.max(
      2,
      Math.floor((Math.max(state.reputation, state.ovr || 50) / 100) * 4) + (Math.random() >= 0.5 ? 2 : 1),
    ),
  );

  const offers: ContextualOffer[] = [];
  let attempts = 0;
  const rejectedSet = new Set(state.rejectedOffers || []);
  while (offers.length < numOffers && attempts < 35) {
    attempts++;
    const excludeIds = offers.map((o) => o.club.id);
    const offer = generateContextualOffer(state, excludeIds, player?.position);
    if (offer && !offers.find((x) => x.club.id === offer.club.id) && !rejectedSet.has(offer.club.name)) {
      offers.push(offer);
    }
  }

  // Only trigger a dramatic "Transfer Request" if player explicitly asked for one, or has expired contract with low happiness
  const isTransferRequestDrama =
    (Boolean((state as any).isForcingTransfer) || (state.contractYearsLeft === 0 && state.fansRel < 40)) &&
    !isForcedTransfer &&
    state.careerSeasons.length > 0;

  if (isTransferRequestDrama && offers.length > 0) {
    const choices: JourneyChoice[] = offers.map((offer) => ({
      text: `Submit Transfer Request to join ${offer.club.name}`,
      effectText: `-20 Teammates Chemistry (Viewed as a traitor), +15 Reputation | Settle contract with ${offer.club.name}`,
      onChoose: (s) => ({
        ...s,
        teammatesRel: Math.max(10, s.teammatesRel - 20),
        reputation: Math.min(100, s.reputation + 15),
        historyEvents: [
          ...s.historyEvents,
          `Legally submitted a formal Transfer Request to force a move from ${s.club.name}.`,
        ],
        pendingNegotiation: {
          club: offer.club,
          manager: offer.manager,
          fee: offer.fee || 0,
          wage: offer.wageBonus || 0,
          isLoan: offer.isLoan,
          situationContext: `Your extreme, disruptive Transfer Request was approved. Teammates are alienated, but you achieved your seat. ${offer.situationContext}`,
        },
      }),
    }));

    if ((state.agentLevel || 1) >= 3) {
      // Super Agent choice
      offers.forEach((offer) => {
        choices.push({
          text: `💎 SUPER AGENT JORGE: "Let me leak a false narrative. You stay clean, we get you to ${offer.club.name}."`,
          effectText: `- $500k Agent Fee | No Chemistry/Fan Loss | Settle contract with ${offer.club.name}`,
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 500000),
            reputation: Math.min(100, s.reputation + 25),
            historyEvents: [
              ...s.historyEvents,
              `Agent Jorge successfully engineered a "clean" exit to ${offer.club.name} without damaging your public image.`,
            ],
            pendingNegotiation: {
              club: offer.club,
              manager: offer.manager,
              fee: offer.fee || 0,
              wage: offer.wageBonus || 0,
              isLoan: offer.isLoan,
              situationContext: `Jorge ran a masterclass PR campaign. You arrive at ${offer.club.name} looking like the victim of your previous club's ambition. ${offer.situationContext}`,
            },
          }),
        });
      });
    }

    choices.push({
      text: `Withdraw Request: Commit absolute Legacy Loyalty to ${state.club.name}`,
      effectText: `+20 Fans Relation (Legacy boost), +15 Teammates Chemistry (Dressing room hero), +5 Manager Trust`,
      onChoose: (s) => ({
        ...s,
        fansRel: Math.min(100, s.fansRel + 20),
        teammatesRel: Math.min(100, s.teammatesRel + 15),
        managerRel: Math.min(100, s.managerRel + 5),
        historyEvents: [
          ...s.historyEvents,
          `Rejected transfer calls to commit his legacy loyalty to ${state.club.name}.`,
        ],
      }),
    });

    return {
      id: "transfer_request_drama_" + state.year,
      title: "🚨 TRANSFER CROSSROADS • Agent's Ultimatum",
      description: `Your agent, Jorge, calls you into his private office. "Listen to me, kid. Speculation has reached a boiling point. I've got formal term sheets on my desk. If you want out, I can submit the Transfer Request today, but it will burn bridges with the fans and the dressing room."\n\nDo you push a formal request to force a transfer, or tear up the papers to build a legendary legacy here?`,
      imageType: "transfer",
      customData: { offers },
      choices,
    };
  }

  const choices: JourneyChoice[] = offers.map((offer) => ({
    text: offer.isLoan
      ? `Agent Jorge: "Let's enter loan talks with ${offer.club.name}."`
      : `Agent Jorge: "Let's negotiate with ${offer.club.name}."`,
    effectText: `Enter contract negotiations with ${offer.club.name}. Jorge will handle the initial wage talks.`,
    onChoose: (s) => ({
      ...s,
      pendingNegotiation: {
        club: offer.club,
        manager: offer.manager,
        fee: offer.fee || 0,
        wage: offer.wageBonus || 0,
        isLoan: offer.isLoan,
        situationContext: offer.situationContext,
      },
    }),
  }));

  choices.push({
    text: `Agent Jorge: "We're staying at ${state.club.name}. Ignore the offers."`,
    effectText: `+10 Fans Relation (Legacy), +5 Manager Relation`,
    onChoose: (s) => ({
      ...s,
      fansRel: Math.min(100, s.fansRel + 10),
      managerRel: Math.min(100, s.managerRel + 5),
      historyEvents: [
        ...s.historyEvents,
        `Rejected offers to remain loyal to ${state.club.name}.`,
      ],
    }),
  });

  let offerDescriptions =
    offers.length > 0
      ? offers.map((o) => `${o.club.name}:\n${o.description}`).join("\n\n")
      : `Agent Jorge calls: "The transfer window is open, but no serious offers have materialized. Keep your head down and perform, we're staying put for now."`;

  return {
    id: "transfer_window_" + state.year,
    title: "Transfer Window • Agent Meeting",
    description:
      offers.length > 0
        ? `Your agent Jorge sits across the desk. "The market is moving, and we have several concrete offers on the table. It's not just about the money, each club presents a unique situation."`
        : offerDescriptions,
    imageType: "transfer",
    choices,
    customData: { offers },
  };
};

export const base_generateNegotiationScenario = (
  state: JourneyState,
  player: CustomPlayer,
): JourneyScenario => {
  const neg = state.pendingNegotiation!;

  const baseWage = neg.wage;
  const isLoan = !!neg.isLoan;

  const generateRealisticShirtNumber = (s: JourneyState, p: CustomPlayer) => {
    // Stick with their current number if possible
    if (Math.random() < 0.7 && s.shirtNumber && s.shirtNumber <= 40)
      return s.shirtNumber;
      
    const pos = p.position || "ST";
      
    // High reputation players get more iconic numbers but mix it up based on position
    if (s.reputation > 85) {
      if (Math.random() < 0.5 && s.shirtNumber && s.shirtNumber <= 11) return s.shirtNumber;
      
      if (pos === "GK") return sample([1, 13, 16, 22, 12, 25, 33]);
      if (pos.includes("CB")) return sample([2, 3, 4, 5, 6, 15, 23, 24]);
      if (pos.includes("B")) return sample([2, 3, 12, 18, 22, 24, 33]); // LB, RB, LWB, RWB
      if (pos.includes("M") && !pos.includes("W")) return sample([5, 6, 8, 4, 14, 16, 17, 21]); // CDM, CM, CAM, RM, LM
      if (pos.includes("W") || pos === "RM" || pos === "LM") return sample([7, 11, 17, 18, 19, 20]); // LW, RW
      
      return sample([7, 8, 9, 10, 11, 14, 17, 19, 21, 22, 23, 26]);
    }
    
    // Normal squad numbers
    if (pos === "GK") return sample([12, 13, 16, 22, 25, 26, 30, 31, 32, 33, 40]);
    if (pos.includes("CB") || pos.includes("B")) return sample([12, 14, 15, 16, 22, 24, 25, 26, 27, 28, 30, 31, 33, 34]);
    if (pos.includes("M")) return sample([14, 15, 16, 18, 20, 21, 23, 24, 25, 26, 28, 29, 32, 34]);
    
    return sample([12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 39, 45, 99]);
  };

  const choices: JourneyChoice[] = [
    {
      text: `Agent Jorge: "We demand maximum salary on a short 2-year deal."`,
      effectText: `2-Year Contract • +Huge Money (${formatSalaryYearly(Math.floor(baseWage * 1.5))}), -10 Manager Relation, -10 Fans Relation, reset Team Chemistry to 35%`,
      onChoose: (s) => {
        const newS = { ...s };
        delete newS.pendingNegotiation;
        return {
          ...newS,
          pendingTransfer: { isTransfer: true, transferInfo: { fee: neg.fee, wage: Math.floor(baseWage * 1.5) }, club: neg.club, manager: neg.manager },
          futureTransfer: {
            club: neg.club,
            manager: neg.manager,
            wage: Math.floor(baseWage * 1.5),
            fee: neg.fee,
            date: s.isMidSeason ? `July 1st, ${s.year}` : `Immediate`,
            seasonYear: s.isMidSeason ? s.year + 1 : s.year,
            managerRel: 40,
            fansRel: 40,
            teammatesRel: 35,
            isLoan: isLoan,
            contractLength: isLoan ? 1 : 2
          },
          money: s.money + Math.floor(baseWage * 1.5) * 1000 * 5, // 5 weeks signing bonus
          historyEvents: [
            ...s.historyEvents,
            isLoan
              ? `Joined ${neg.club.name} on a 1-year loan, with Jorge demanding massive wages.`
              : `Transferred to ${neg.club.name} on a 2-year lucrative deal negotiated by Agent Jorge.`,
          ],
        };
      },
    },
    {
      text: `Agent Jorge: "We agree on a standard 3-year key player contract."`,
      effectText: `3-Year Contract • Standard Salary (${formatSalaryYearly(baseWage)}), +15 Manager Relation, reset Team Chemistry to 55%`,
      onChoose: (s) => {
        const newS = { ...s };
        delete newS.pendingNegotiation;
        return {
          ...newS,
          pendingTransfer: { isTransfer: true, transferInfo: { fee: neg.fee, wage: baseWage }, club: neg.club, manager: neg.manager },
          futureTransfer: {
            club: neg.club,
            manager: neg.manager,
            wage: baseWage,
            fee: neg.fee,
            date: s.isMidSeason ? `July 1st, ${s.year}` : `Immediate`,
            seasonYear: s.isMidSeason ? s.year + 1 : s.year,
            managerRel: 65,
            fansRel: 50,
            teammatesRel: 55,
            isLoan: isLoan,
            contractLength: isLoan ? 1 : 3
          },
          money: s.money + baseWage * 1000 * 5, // 5 weeks signing bonus
          historyEvents: [
            ...s.historyEvents,
            isLoan
              ? `Joined ${neg.club.name} on a 1-year loan for playing time.`
              : `Transferred to ${neg.club.name} on a 3-year contract as a key player.`,
          ],
        };
      },
    },
    {
      text: `Agent Jorge: "Sign a long-term 5-year commitment and win the fans over."`,
      effectText: `5-Year Contract • Reduced Salary (${formatSalaryYearly(Math.floor(baseWage * 0.7))}), +25 Fans Relation, reset Team Chemistry to 70%`,
      onChoose: (s) => {
        const newS = { ...s };
        delete newS.pendingNegotiation;
        return {
          ...newS,
          pendingTransfer: { isTransfer: true, transferInfo: { fee: neg.fee, wage: Math.floor(baseWage * 0.7) }, club: neg.club, manager: neg.manager },
          futureTransfer: {
            club: neg.club,
            manager: neg.manager,
            wage: Math.floor(baseWage * 0.7),
            fee: neg.fee,
            date: s.isMidSeason ? `July 1st, ${s.year}` : `Immediate`,
            seasonYear: s.isMidSeason ? s.year + 1 : s.year,
            managerRel: 55,
            fansRel: 75,
            teammatesRel: 70,
            isLoan: isLoan,
            contractLength: isLoan ? 1 : 5
          },
          money: s.money + Math.floor(baseWage * 0.7) * 1000 * 5, // 5 weeks signing bonus
          historyEvents: [
            ...s.historyEvents,
            isLoan
              ? `Joined ${neg.club.name} on a 1-year loan, sacrificing wages.`
              : `Transferred to ${neg.club.name} on a 5-year long-term deal taking a pay cut.`,
          ],
        };
      },
    },
    {
      text: `Reject Contract Offer: Walk away and stay at ${state.club.name}`,
      effectText: `Cancel transfer negotiations with ${neg.club.name}. Remain at ${state.club.name}. +15 Fans Relation (Loyalty), +10 Manager Trust`,
      onChoose: (s) => {
        const newS = { ...s };
        delete newS.pendingNegotiation;
        delete (newS as any).pendingTransfer;
        delete (newS as any).futureTransfer;
        return {
          ...newS,
          fansRel: Math.min(100, (s.fansRel || 50) + 15),
          managerRel: Math.min(100, (s.managerRel || 50) + 10),
          historyEvents: [
            ...s.historyEvents,
            `Turned down contract negotiations with ${neg.club.name} to remain at ${s.club.name}.`,
          ],
        };
      },
    },
  ];

  return {
    id: "contract_negotiation_" + state.year,
    title: `Contract Talks with ${neg.club.name}`,
    description: `You are sitting at the table with the director of football for ${neg.club.name} and manager ${neg.manager.name}.\n\nThe framework of the deal is in place. How aggressively do you want your agent to push for personal terms? What is your priority?`,
    imageType: "manager",
    choices,
  };
};

export const base_generateOffSeasonScenario = (
  state: JourneyState,
  player: CustomPlayer,
): JourneyScenario => {
  const pos = player.position || "ST";
  let iconicNum1 = 10;
  let iconicNum2 = 9;
  let iconicRole1 = "playmaker";
  let iconicRole2 = "goalscorer";

  if (pos === "GK") {
    iconicNum1 = 1;
    iconicNum2 = 13;
    iconicRole1 = "starting goalkeeper";
    iconicRole2 = "cup goalkeeper";
  } else if (pos.includes("CB")) {
    iconicNum1 = 4;
    iconicNum2 = 5;
    iconicRole1 = "defensive leader";
    iconicRole2 = "commanding centre-back";
  } else if (pos === "LB" || pos === "LWB") {
    iconicNum1 = 3;
    iconicNum2 = 12;
    iconicRole1 = "first-choice left back";
    iconicRole2 = "dynamic full back";
  } else if (pos === "RB" || pos === "RWB") {
    iconicNum1 = 2;
    iconicNum2 = 22;
    iconicRole1 = "first-choice right back";
    iconicRole2 = "dynamic full back";
  } else if (pos.includes("M") && !pos.includes("W")) {
    iconicNum1 = 8;
    iconicNum2 = 6;
    iconicRole1 = "box-to-box maestro";
    iconicRole2 = "midfield anchor";
  } else if (pos.includes("W") || pos === "RM" || pos === "LM") {
    iconicNum1 = 11;
    iconicNum2 = 7;
    iconicRole1 = "flying winger";
    iconicRole2 = "iconic winger";
  }

  const events = [
    {
      title: "Summer Sponsor Tour",
      desc: `${sample(getEraSponsors(state.year))} wants you to headline a massive promotional tour in Asia during your scheduled summer break.`,
      c1: "Accept the tour for the massive payout",
      c1Effect: "+Huge Money, +10 Reputation, -20 Fitness",
      c1Do: (s: JourneyState) => ({
        ...s,
        money: s.money + 500000,
        reputation: Math.min(100, s.reputation + 10),
        fitness: Math.max(0, s.fitness - 20),
      }),
      c2: "Decline to rest and prepare for the season",
      c2Effect: "+20 Fitness, -Sponsor Relations",
      c2Do: (s: JourneyState) => ({
        ...s,
        fitness: Math.min(100, s.fitness + 20),
      }),
    },
    {
      title: "Vacation Controversy",
      desc: `Pictures leak of you partying wildly in Ibiza with celebrities. Fans are questioning your dedication ahead of pre-season.`,
      c1: "Post training videos to prove you are working hard",
      c1Effect: "+10 Fans Rel, -5 Morale",
      c1Do: (s: JourneyState) => ({
        ...s,
        fansRel: Math.min(100, s.fansRel + 10),
        morale: Math.max(0, s.morale - 5),
      }),
      c2: "Own it and say you deserve a break",
      c2Effect: "-15 Fans Rel, +10 Morale",
      c2Do: (s: JourneyState) => ({
        ...s,
        fansRel: Math.max(0, s.fansRel - 15),
        morale: Math.min(100, s.morale + 10),
      }),
    },
    {
      title: "Off-Season Training Camp",
      desc: `An elite performance coach invites you to an intense, isolated training camp in the mountains away from the media.`,
      c1: "Attend the camp",
      c1Effect: "+20 Fitness, +5 Morale, -Money",
      c1Do: (s: JourneyState) => ({
        ...s,
        fitness: Math.min(100, s.fitness + 20),
        morale: Math.min(100, s.morale + 5),
        money: Math.max(0, s.money - 50000),
      }),
      c2: "Stay home and do normal pre-season",
      c2Effect: "+5 Fitness",
      c2Do: (s: JourneyState) => ({
        ...s,
        fitness: Math.min(100, s.fitness + 5),
      }),
    },
    {
      title: "Contract Renewal Talks",
      desc: `The club wants to tie you down to a new long-term deal ahead of the season to ward off interest from rivals.`,
      c1: "Sign the extension immediately out of loyalty",
      c1Effect: "+20 Fans Rel, +10 Manager Rel, +20% Wage Increase",
      c1Do: (s: JourneyState) => ({
        ...s,
        fansRel: Math.min(100, s.fansRel + 20),
        managerRel: Math.min(100, s.managerRel + 10),
        currentWage: Math.floor((s.currentWage || 10) * 1.2),
        money: s.money + 100000, // Small signing bonus
      }),
      c2: "Hold out for a much bigger contract",
      c2Effect: "-15 Manager Rel, -10 Fans Rel, +50% Wage Increase",
      c2Do: (s: JourneyState) => ({
        ...s,
        managerRel: Math.max(0, s.managerRel - 15),
        fansRel: Math.max(0, s.fansRel - 10),
        currentWage: Math.floor((s.currentWage || 10) * 1.5),
        money: s.money + 300000, // Large signing bonus
      }),
    },
    ...(state.shirtNumber !== iconicNum1 && state.shirtNumber !== iconicNum2 && Math.random() < 0.15
      ? [
          {
            title: "Pre-Season Shirt Number Selection",
            desc: `Pre-season squad rosters are being finalized. The head kit manager asks if you want to switch to a classic ${iconicRole1}/${iconicRole2} number or stick with your current digit.`,
            c1: `Claim the Number ${iconicNum1} Shirt`,
            c1Effect: `Set jersey to #${iconicNum1}, +15 Morale, higher expectations`,
            c1Do: (s: JourneyState) => ({
              ...s,
              shirtNumber: iconicNum1,
              morale: Math.min(100, s.morale + 15),
              historyEvents: [
                ...s.historyEvents,
                `Requested and was granted the prestigious No. ${iconicNum1} ${iconicRole1} jersey for the upcoming campaign.`,
              ],
            }),
            c2: `Choose the Number ${iconicNum2} Shirt`,
            c2Effect: `Set jersey to #${iconicNum2}, +10 Morale, +5 Reputation`,
            c2Do: (s: JourneyState) => ({
              ...s,
              shirtNumber: iconicNum2,
              morale: Math.min(100, s.morale + 10),
              reputation: Math.min(100, s.reputation + 5),
              historyEvents: [
                ...s.historyEvents,
                `Claimed the No. ${iconicNum2} ${iconicRole2} shirt for the upcoming season.`,
              ],
            }),
          },
          {
            title: `The Famous Number ${iconicNum2} Jersey Offer`,
            desc: `Following a high-profile teammates departure, the manager offers you the vacant historic Number ${iconicNum2} shirt. Accept the honor or remain modest.`,
            c1: `Accept the Legendary No. ${iconicNum2} Shirt`,
            c1Effect: `Set jersey to #${iconicNum2}, +10 Fans Relation, +10 Morale`,
            c1Do: (s: JourneyState) => ({
              ...s,
              shirtNumber: iconicNum2,
              fansRel: Math.min(100, s.fansRel + 10),
              morale: Math.min(100, s.morale + 10),
              historyEvents: [
                ...s.historyEvents,
                `Accepted the legendary No. ${iconicNum2} shirt, cementing status as a potential club icon.`,
              ],
            }),
            c2: "Decline and keep your current jersey",
            c2Effect: "+15 Teammates Relation, +10 Fans Relation (Loyal & humble)",
            c2Do: (s: JourneyState) => ({
              ...s,
              teammatesRel: Math.min(100, s.teammatesRel + 15),
              fansRel: Math.min(100, s.fansRel + 10),
              historyEvents: [
                ...s.historyEvents,
                `Modestly declined to change shirts, choosing to build an empire wearing No. ${s.shirtNumber || 17}.`,
              ],
            }),
          },
        ]
      : []),
  ];

  const ev = sample(events);
  return {
    id: "off_season_" + Math.random(),
    title: ev.title,
    description: ev.desc,
    imageType: "social",
    choices: [
      { text: ev.c1, effectText: ev.c1Effect, onChoose: ev.c1Do },
      { text: ev.c2, effectText: ev.c2Effect, onChoose: ev.c2Do },
      {
        text: "Submit a formal Transfer Request",
        effectText:
          "Forces the club to listen to offers. -30 Fans Relation, -30 Manager Relation.",
        onChoose: (s: JourneyState) => ({
          ...s,
          fansRel: Math.max(0, s.fansRel - 30),
          managerRel: Math.max(0, s.managerRel - 30),
          isForcingTransfer: true,
          historyEvents: [
            ...s.historyEvents,
            `Handed in a transfer request during the off-season to force a move from ${s.club.name}.`,
          ],
        }),
      },
    ],
  };
};

export const base_generateRandomScenario = (
  player: CustomPlayer,
  state: JourneyState,
): JourneyScenario => {
  return generateVastDynamicScenario(player, state);
};

const _unused_generateRandomScenario = (
  player: CustomPlayer,
  state: JourneyState,
): JourneyScenario => {
  const r = Math.random();
  const journalist = sample(JOURNALISTS);
  const eraMedia = getEraMediaOutlets(state.year);
  const media = sample(eraMedia);
  const eraSponsors = getEraSponsors(state.year);
  const sponsor = sample(eraSponsors);

  // Pool of dynamic scenarios
  const scenarios: (() => JourneyScenario)[] = [
    // 0. Shock Transfer Request
    () => {
      let targetClubs = CLUBS.filter((c) => c.name !== state.club.name);
      if (targetClubs.length === 0) targetClubs = CLUBS;
      const targetClub = sample(targetClubs);
      const targetManager = sample(MANAGERS) || state.manager;
      const signingBonus = Math.round(
        targetClub.reputation * 1500 + state.reputation * 3000,
      );

      return {
        id: "mid_season_transfer_request",
        title: "🚨 Shock Transfer Request",
        description: `Your phone rings at midnight. Your agent reveals that ${targetClub.name} (${targetClub.league}) has submitted a formal buyout offer matching your clause! Their head coach, ${targetManager.name}, has requested an immediate video call to offer a key starting spot.`,
        imageType: "transfer",
        choices: [
          {
            text: `Accept and transfer to ${targetClub.name}`,
            effectText: `Join ${targetClub.name} under ${targetManager.name}. Receive +${formatMoneyRaw(signingBonus)} Signing Bonus, +12 Reputation | -25 Team Chem, -20 Fans Rel (Rebuilding integration)`,
            onChoose: (s) => ({
              ...s,
              club: targetClub,
              manager: targetManager,
              money: s.money + signingBonus,
              teammatesRel: Math.max(10, s.teammatesRel - 25),
              fansRel: Math.max(10, s.fansRel - 20),
              reputation: Math.min(100, s.reputation + 12),
              historyEvents: [
                ...s.historyEvents,
                `Stunned the fans with an unexpected mid-season transfer to ${targetClub.name} under manager ${targetManager.name}.`,
              ],
            }),
          },
          {
            text: `Pledge your loyalty and stay at ${state.club.name}`,
            effectText: `Reject the bid. +20 Fans Rel, +15 Teammates Rel, +10 Manager Rel (Fans hail you as a local icon!)`,
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 20),
              teammatesRel: Math.min(100, s.teammatesRel + 15),
              managerRel: Math.min(100, s.managerRel + 10),
              historyEvents: [
                ...s.historyEvents,
                `Publicly rejected a major buyout transfer offer from ${targetClub.name} to remain with ${state.club.name}.`,
              ],
            }),
          },
        ],
      };
    },
    // 1. Manager Conflict
    () => ({
      id: "manager_conflict",
      title: "Training Ground Bust-up",
      description: `During a heated tactical drill, ${state.manager.name} singles you out in front of the whole squad, questioning your work rate.`,
      imageType: "manager",
      choices: [
        {
          text: "Argue back and defend yourself",
          effectText:
            "-15 Manager Relation, +5 Morale, -5 Fans Relation (Leaked)",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 15),
            morale: Math.min(100, s.morale + 5),
            fansRel: Math.max(0, s.fansRel - 5),
          }),
        },
        {
          text: "Put your head down and work harder",
          effectText: "+15 Manager Relation, -5 Morale, +5 Fitness",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 15),
            morale: Math.max(0, s.morale - 5),
            fitness: Math.min(100, s.fitness + 5),
          }),
        },
      ],
    }),
    // 2. Press Rumor
    () => ({
      id: "press_rumor",
      title: "Transfer Rumors Swirl",
      description: `${journalist} from ${media} reports that you are unhappy at ${state.club.name} and pushing for an exit. The fans are furious online.`,
      imageType: "social",
      choices: [
        {
          text: "Release a statement denying it",
          effectText: "+15 Fans Relation, -5 Manager Relation (distraction)",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 15),
            managerRel: Math.max(0, s.managerRel - 5),
          }),
        },
        {
          text: "Stay silent and let your agent handle it",
          effectText: "-10 Fans Relation, +Reputation",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.max(0, s.fansRel - 10),
            reputation: Math.min(100, s.reputation + 2),
          }),
        },
        {
          text: "Like the post to stir the pot",
          effectText: "-20 Fans Relation, -20 Manager Relation, +10 Reputation",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.max(0, s.fansRel - 20),
            managerRel: Math.max(0, s.managerRel - 20),
            reputation: Math.min(100, s.reputation + 10),
          }),
        },
      ],
    }),
    // 4. Training Ground Hamstring Tightness
    () => ({
      id: "injury_scare",
      title: "Training Ground Muscle Tightness",
      description: `During the final high-intensity sprint block of training ahead of a crowded fixture month at ${state.club.name}, you feel a sharp pull in your hamstring.`,
      imageType: "medical",
      choices: [
        {
          text: "Push through the final session to prove your toughness to the boss",
          effectText: "+10 Manager Rel, +8 Morale, -18 Fitness (High Injury Risk)",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            morale: Math.min(100, s.morale + 8),
            fitness: Math.max(0, s.fitness - 18),
            latestScenarioOutcome: `You gritted your teeth through the session. ${state.manager.name} admired your resilience, though the physios warned your hamstring is red-lining.`,
          }),
        },
        {
          text: "Shut it down immediately and head straight to the physio room",
          effectText: "+10 Fitness, +4 Manager Rel (Smart Pro), -4 Aura",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 10),
            managerRel: Math.min(100, s.managerRel + 4),
            aura: Math.max(0, (s.aura || 30) - 4),
            latestScenarioOutcome: `Smart load management. The medical team caught the tightness early, keeping you fresh and injury-free for the upcoming matches.`,
          }),
        },
      ],
    }),
    // 5. Captaincy
    () => ({
      id: "captain_decision",
      title: "The Armband",
      description: `The club captain is injured. ${state.manager.name} pulls you into the office and offers you the armband for the next run of games.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Accept the responsibility",
          effectText: "+15 Morale, +Reputation, Pressure increased",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 15),
            reputation: Math.min(100, s.reputation + 5),
            historyEvents: [
              ...s.historyEvents,
              `Captained ${state.club.name} for the first time.`,
            ],
          }),
        },
        {
          text: "Politely decline, let a veteran take it",
          effectText: "+10 Teammates Rel, -5 Manager Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 10),
            managerRel: Math.max(0, s.managerRel - 5),
          }),
        },
      ],
    }),
    // 6. Mentorship
    () => {
      const clubPlayers = RAW_PLAYERS.filter(
        (p: any) => p.club === state.club.name,
      );
      const mentor =
        clubPlayers.length > 0
          ? sample(clubPlayers).name
          : `An aging ${state.club.name} club legend`;
      return {
        id: "mentorship_offer",
        title: "Veteran Mentorship",
        description: `${mentor} approaches you after training, offering to take you under their wing and teach you the dark arts of the game.`,
        imageType: "training",
        choices: [
          {
            text: "Absorb everything they have to teach",
            effectText:
              "+10 Teammates Rel, +5 Reputation, -5 Fitness (Extra training)",
            onChoose: (s) => ({
              ...s,
              teammatesRel: Math.min(100, s.teammatesRel + 10),
              reputation: Math.min(100, s.reputation + 5),
              fitness: Math.max(0, s.fitness - 5),
              historyEvents: [...s.historyEvents, `Mentored by ${mentor}.`],
            }),
          },
          {
            text: "Respectfully decline, you walk your own path",
            effectText: "+5 Morale, -10 Teammates Rel",
            onChoose: (s) => ({
              ...s,
              morale: Math.min(100, s.morale + 5),
              teammatesRel: Math.max(0, s.teammatesRel - 10),
            }),
          },
        ],
      };
    },
    // 7. Rival Arrival
    () => {
      const allPlayers = RAW_PLAYERS.filter(
        (p: any) => p.type === player.archetype,
      );
      const rival =
        allPlayers.length > 0
          ? sample(allPlayers).name
          : `a massive marquee player`;
      return {
        id: "positional_rival",
        title: "New Signing Threats",
        description: `${state.club.name} has just signed ${rival}, who plays exactly in your position. They expect to start immediately.`,
        imageType: "press",
        choices: [
          {
            text: "Welcome them publicly, but vow to fight for your spot",
            effectText: "+10 Fans Rel, +5 Morale, Increased pressure",
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 10),
              morale: Math.min(100, s.morale + 5),
            }),
          },
          {
            text: "Knock on the manager's door and demand assurances",
            effectText: "-15 Manager Rel, -5 Teammates Rel",
            onChoose: (s) => ({
              ...s,
              managerRel: Math.max(0, s.managerRel - 15),
              teammatesRel: Math.max(0, s.teammatesRel - 5),
            }),
          },
          {
            text: "Instantly hand in a transfer request",
            effectText:
              "-30 Fans Rel, -20 Manager Rel, Forces transfer next window",
            onChoose: (s) => ({
              ...s,
              fansRel: Math.max(0, s.fansRel - 30),
              managerRel: Math.max(0, s.managerRel - 20),
              morale: Math.max(0, s.morale - 20),
            }),
          },
        ],
      };
    },
    // 8. Dressing Room Split
    () => ({
      id: "dressing_room_split",
      title: "Locker Room Faction",
      description: `The dressing room has split into factions over a dispute regarding ${state.manager.name}'s tactics. The domestic players and the foreign stars are at odds.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Side against the manager with the star players",
          effectText: "+20 Teammates Rel, -30 Manager Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 20),
            managerRel: Math.max(0, s.managerRel - 30),
          }),
        },
        {
          text: "Back the manager publicly",
          effectText: "+30 Manager Rel, -20 Teammates Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 30),
            teammatesRel: Math.max(0, s.teammatesRel - 20),
          }),
        },
        {
          text: "Play peacemaker and unite the squad",
          effectText: "+10 Morale, +10 Fans Rel",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 10),
            fansRel: Math.min(100, s.fansRel + 10),
            historyEvents: [
              ...s.historyEvents,
              `Resolved a dressing room crisis at ${state.club.name}.`,
            ],
          }),
        },
      ],
    }),
    // 9. Big Rivalry Match
    () => ({
      id: "derby_match",
      title: "The Great Derby",
      description: `It's the week of the biggest rivalry match of the season. The local press is trying to provoke you, and fans have gathered outside the training ground demanding a win.`,
      imageType: "press",
      choices: [
        {
          text: "Stir the pot: Make a controversial statement against your rivals",
          effectText: "+20 Fans Rel, -10 Manager Rel, +10 Reputation",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 20),
            managerRel: Math.max(0, s.managerRel - 10),
            reputation: Math.min(100, s.reputation + 10),
          }),
        },
        {
          text: "Stay professional and focus solely on training",
          effectText: "+10 Manager Rel, +5 Morale",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            morale: Math.min(100, s.morale + 5),
          }),
        },
      ],
    }),
    // 10. Schedule Congestion
    () => ({
      id: "schedule_congestion",
      title: "Fixture Congestion",
      description: `December has arrived with brutally congested fixtures. You are feeling the physical toll, playing every 3 days. ${state.manager.name} asks if you need a rest.`,
      imageType: "medical",
      choices: [
        {
          text: "Refuse to rest, you want to play every minute",
          effectText: "+15 Manager Rel, -25 Fitness (High risk of injury)",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 15),
            fitness: Math.max(0, s.fitness - 25),
          }),
        },
        {
          text: "Accept a spot on the bench for the next cup game",
          effectText: "+25 Fitness, -5 Fans Rel",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 25),
            fansRel: Math.max(0, s.fansRel - 5),
          }),
        },
      ],
    }),
    // 11. Fan Criticism
    () => ({
      id: "fan_criticism",
      title: "Under Fire",
      description: `After a rocky spell of team results, a vocal section of ${state.club.name} supporters have begun questioning your recent form on call-in shows and fan forums.`,
      imageType: "social",
      choices: [
        {
          text: "Apologize on social media and promise to do better",
          effectText: "+15 Fans Rel, -10 Morale",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 15),
            morale: Math.max(0, s.morale - 10),
          }),
        },
        {
          text: "Use the booing as fuel to work harder in silence",
          effectText: "+15 Morale, -5 Fans Rel",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 15),
            fansRel: Math.max(0, s.fansRel - 5),
          }),
        },
        {
          text: "Lash out in a post-match interview",
          effectText: "-30 Fans Rel, -20 Manager Rel, -10 Reputation",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.max(0, s.fansRel - 30),
            managerRel: Math.max(0, s.managerRel - 20),
            reputation: Math.max(0, s.reputation - 10),
          }),
        },
      ],
    }),
    // 12. Contract Stall
    () => ({
      id: "contract_stall",
      title: "Contract Negotiations Stall",
      description: `Your contract is running down and the club's latest offer is far below your expectations. Your agent suggests going public.`,
      imageType: "manager",
      choices: [
        {
          text: "Leak the breakdown to the press to force their hand",
          effectText: "-15 Manager Rel, -20 Fans Rel, +10 Reputation",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 15),
            fansRel: Math.max(0, s.fansRel - 20),
            reputation: Math.min(100, s.reputation + 10),
          }),
        },
        {
          text: "Fire your agent and deal with the club directly",
          effectText: "+20 Manager Rel, +10 Fans Rel, -Massive Wages Future",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
            fansRel: Math.min(100, s.fansRel + 10),
            historyEvents: [
              ...s.historyEvents,
              `Fired agent over contract dispute.`,
            ],
          }),
        },
        {
          text: "Wait patiently and let your football do the talking",
          effectText: "+10 Morale, +5 Fitness",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 10),
            fitness: Math.min(100, s.fitness + 5),
          }),
        },
      ],
    }),
    // 13. Nightclub Incident
    () => ({
      id: "nightclub_incident",
      title: "Spotted Out Late",
      description: `Photos have emerged of you leaving a nightclub at 3 AM just two days before a crucial league match. The tabloids are having a field day.`,
      imageType: "social",
      choices: [
        {
          text: "Issue a sincere public apology and accept the club fine",
          effectText: "+5 Manager Rel (from low), -Money, -10 Reputation",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, Math.max(0, s.managerRel + 5)),
            money: Math.max(0, s.money - 100000),
            reputation: Math.max(0, s.reputation - 10),
          }),
        },
        {
          text: "Claim the photos are old and attack the media",
          effectText: "-20 Fans Rel, -10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.max(0, s.fansRel - 20),
            managerRel: Math.max(0, s.managerRel - 10),
          }),
        },
        {
          text: "Score a hat-trick next game and cup your ears to the press",
          effectText: "+20 Reputation, -10 Manager Rel, +15 Fans Rel",
          onChoose: (s) => ({
            ...s,
            reputation: Math.min(100, s.reputation + 20),
            managerRel: Math.max(0, s.managerRel - 10),
            fansRel: Math.min(100, s.fansRel + 15),
          }),
        },
      ],
    }),
    // (Live match penalty drama moved to KEY_MATCH phase for chronological realism)
    // 15. Change in System
    () => ({
      id: "tactical_shift",
      title: "Formation Change",
      description: `${state.manager.name} decides to completely overhaul the tactical system. Your preferred position is no longer in the starting XI plan.`,
      imageType: "manager",
      choices: [
        {
          text: "Adapt your game and learn the new role",
          effectText: "+20 Manager Rel, -10 Fitness (Learning new role)",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
            fitness: Math.max(0, s.fitness - 10),
          }),
        },
        {
          text: "Complain to the board about the manager's tactics",
          effectText: "-30 Manager Rel, -10 Teammates Rel, +5 Morale",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 30),
            teammatesRel: Math.max(0, s.teammatesRel - 10),
            morale: Math.min(100, s.morale + 5),
          }),
        },
      ],
    }),
    // 16. National Team Friction
    () => ({
      id: "national_team_friction",
      title: "Club vs Country Row",
      description: `You have picked up a minor knock. ${state.club.name} wants you to withdraw from the national team squad, but your country desperately needs you for qualifiers.`,
      imageType: "medical",
      choices: [
        {
          text: "Withdraw from the national squad to focus on club duties",
          effectText:
            "+20 Manager Rel, +15 Fitness, -20 Reputation (Nationally)",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
            fitness: Math.min(100, s.fitness + 15),
            reputation: Math.max(0, s.reputation - 20),
          }),
        },
        {
          text: "Fly out and play for your country regardless",
          effectText: "-20 Manager Rel, -20 Fitness, +15 Reputation",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 20),
            fitness: Math.max(0, s.fitness - 20),
            reputation: Math.min(100, s.reputation + 15),
          }),
        },
      ],
    }),
    // 17. Charity Event vs. Rest
    () => ({
      id: "charity_vs_rest",
      title: "Philanthropic Duties",
      description: `A local children's hospital has invited you to a major fundraising gala. Unfortunately, it's the night before an early morning tactical session for a big match.`,
      imageType: "press",
      choices: [
        {
          text: "Attend the charity gala to support the community",
          effectText: "+20 Fans Rel, +10 Reputation, -10 Fitness",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 20),
            reputation: Math.min(100, s.reputation + 10),
            fitness: Math.max(0, s.fitness - 10),
          }),
        },
        {
          text: "Politely decline and send a large donation instead",
          effectText: "-Money, +10 Fitness, +5 Reputation",
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 50000),
            fitness: Math.min(100, s.fitness + 10),
            reputation: Math.min(100, s.reputation + 5),
          }),
        },
      ],
    }),
    // 18. Teammate Feud
    () => ({
      id: "teammate_feud",
      title: "Training Pitch Brawl",
      description: `A heavy tackle in training leads to a shoving match with a senior team member. The squad is watching to see how you react.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Stand your ground and don't back down",
          effectText: "+15 Morale, -20 Teammates Rel, -10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 15),
            teammatesRel: Math.max(0, s.teammatesRel - 20),
            managerRel: Math.max(0, s.managerRel - 10),
          }),
        },
        {
          text: "Walk away and diffuse the situation",
          effectText: "+15 Manager Rel, +10 Teammates Rel, -5 Morale",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 15),
            teammatesRel: Math.min(100, s.teammatesRel + 10),
            morale: Math.max(0, s.morale - 5),
          }),
        },
      ],
    }),
    // 19. Content Creator Callout
    () => ({
      id: "content_creator_callout",
      title: "Viral Criticism",
      description: `A massive football YouTuber has just dropped a 20-minute video heavily criticizing your recent performances. It's trending #1.`,
      imageType: "social",
      choices: [
        {
          text: "Reply with a cryptic, passive-aggressive tweet",
          effectText: "-10 Fans Rel, +15 Reputation, -5 Manager Rel",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.max(0, s.fansRel - 10),
            reputation: Math.min(100, s.reputation + 15),
            managerRel: Math.max(0, s.managerRel - 5),
          }),
        },
        {
          text: "Ignore it entirely and stay off socials",
          effectText: "+10 Morale, +5 Manager Rel",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 10),
            managerRel: Math.min(100, s.managerRel + 5),
          }),
        },
        {
          text: "Invite them to the training ground for a challenge",
          effectText: "+25 Fans Rel, +20 Reputation, -10 Fitness",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 25),
            reputation: Math.min(100, s.reputation + 20),
            fitness: Math.max(0, s.fitness - 10),
          }),
        },
      ],
    }),
    // 20. Title Race Pressure
    () => ({
      id: "title_race_pressure",
      title: "Squeaky Bum Time",
      description: `It's the business end of the season. The media is doubting whether your team has the mentality to win the silverware. The pressure in the dressing room is palpable.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Call a players-only meeting to rally the troops",
          effectText: "+20 Teammates Rel, +15 Morale, +Reputation",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 20),
            morale: Math.min(100, s.morale + 15),
            reputation: Math.min(100, s.reputation + 5),
          }),
        },
        {
          text: "Keep your head down and focus strictly on your own game",
          effectText: "+20 Fitness, +10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 20),
            managerRel: Math.min(100, s.managerRel + 10),
          }),
        },
      ],
    }),
    // 21. Dressing Room Leak
    () => ({
      id: "dressing_room_leak",
      title: "Mole in the Camp",
      description: `Tactics for the upcoming derby have been leaked to the press. The manager is furious and searching for the culprit. A teammate privately confides they did it by accident.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Cover for your teammate and say nothing",
          effectText: "+20 Teammates Rel, -10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 20),
            managerRel: Math.max(0, s.managerRel - 10),
          }),
        },
        {
          text: "Report them to the manager in private",
          effectText: "+20 Manager Rel, -20 Teammates Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
            teammatesRel: Math.max(0, s.teammatesRel - 20),
          }),
        },
      ],
    }),
    // (Live derby match aggression moved to KEY_MATCH phase for chronological realism)
    // 23. Wage Discrepancy
    () => ({
      id: "wage_discrepancy",
      title: "Financial Frustration",
      description: `A new signing has just arrived earning triple your wages, despite you being the star player. Your agent suggests kicking up a fuss.`,
      imageType: "press",
      choices: [
        {
          text: "Publicly demand parity with the new signing",
          effectText: "-20 Fans Rel, -15 Manager Rel, Potentially +Money",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.max(0, s.fansRel - 20),
            managerRel: Math.max(0, s.managerRel - 15),
            money: s.money + 200000,
          }),
        },
        {
          text: "Refuse to cause unrest and accept your current deal",
          effectText: "+15 Manager Rel, +10 Fans Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 15),
            fansRel: Math.min(100, s.fansRel + 10),
          }),
        },
      ],
    }),
    // 24. Charity Tournament
    () => ({
      id: "charity_tournament",
      title: "Legends Pro-Am",
      description: `During an international break gap, you are invited to play in an unofficial charity 5-a-side tournament with legends of the game. It violates your contract's injury clauses.`,
      imageType: "social",
      choices: [
        {
          text: "Play anyway in disguise/under the radar",
          effectText: "+15 Morale, -20 Manager Rel (If caught), -10 Fitness",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 15),
            managerRel: Math.max(0, s.managerRel - 20),
            fitness: Math.max(0, s.fitness - 10),
          }),
        },
        {
          text: "Obey the club and stay home",
          effectText: "+10 Manager Rel, +10 Fitness",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            fitness: Math.min(100, s.fitness + 10),
          }),
        },
      ],
    }),
    // 25. New Position Request
    () => ({
      id: "new_position_request",
      title: "Tactical Experiment",
      description: `The team is suffering an injury crisis. The manager pulls you aside and asks you to play entirely out of position (e.g. striker playing wing-back) for a crucial cup tie.`,
      imageType: "manager",
      choices: [
        {
          text: "Accept the role and do it for the team",
          effectText:
            "+25 Teammates Rel, +20 Manager Rel, -15 Morale (frustration)",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 25),
            managerRel: Math.min(100, s.managerRel + 20),
            morale: Math.max(0, s.morale - 15),
          }),
        },
        {
          text: "Refuse, stating you can only help the team in your best role",
          effectText: "-30 Manager Rel, -10 Teammates Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 30),
            teammatesRel: Math.max(0, s.teammatesRel - 10),
          }),
        },
      ],
    }),
    () => ({
      id: "fan_backlash",
      title: "Fan Backlash",
      description: `After a string of poor performances, a group of ultras intercept your car outside the training ground demanding answers.`,
      imageType: "social",
      choices: [
        {
          text: "Get out and talk to them respectfully",
          effectText: "+20 Fans Rel, +5 Manager Rel",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 20),
            managerRel: Math.min(100, s.managerRel + 5),
          }),
        },
        {
          text: "Drive away and let security handle it",
          effectText: "-15 Fans Rel, +5 Morale",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.max(0, s.fansRel - 15),
            morale: Math.min(100, s.morale + 5),
          }),
        },
      ],
    }),
    // 26. Multi-Season Arch-Rival Showdown
    () => ({
      id: "arch_rival_mind_games",
      title: "Arch-Rival Mind Games",
      description: `Your fiercest positional rival in the league publicly downplays your achievements in a headline interview ahead of this weekend's top-of-the-table clash, claiming you only shine against weaker opposition.`,
      imageType: "press",
      category: "Media & Press Headline",
      urgency: "High Stakes",
      choices: [
        {
          text: "Fire back in the press and guarantee a masterclass on the pitch",
          effectText: "+15 Aura, +15 Fans Rel, +10 Morale, -5 Manager Rel",
          onChoose: (s) => ({
            ...s,
            aura: Math.min(100, (s.aura || 0) + 15),
            fansRel: Math.min(100, s.fansRel + 15),
            morale: Math.min(100, s.morale + 10),
            managerRel: Math.max(0, s.managerRel - 5),
            historyEvents: [
              ...s.historyEvents,
              `Engaged in a high-stakes public war of words with a league arch-rival ahead of the derby.`,
            ],
          }),
        },
        {
          text: "Pin the quote to the dressing room locker and let your boots talk",
          effectText: "+15 Manager Rel, +15 Teammates Rel, +10 Fitness",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 15),
            teammatesRel: Math.min(100, s.teammatesRel + 15),
            fitness: Math.min(100, s.fitness + 10),
            historyEvents: [
              ...s.historyEvents,
              `Used a rival's public disrespect as fuel to unite the dressing room.`,
            ],
          }),
        },
      ],
    }),
    // 27. Captaincy & Locker-Room Leadership Summit
    () => ({
      id: "captaincy_leadership_council",
      title: "The Captain's Armband & Squad Council",
      description: `With the club facing a defining stretch of fixtures, the manager and senior squad members look to you to set the standard in the dressing room and represent the players in board bonuses talks.`,
      imageType: "dressing_room",
      category: "Locker Room & Chemistry",
      urgency: "Crucial",
      choices: [
        {
          text: "Step up as Captain-in-Waiting and negotiate win bonuses for the whole squad",
          effectText: "+25 Teammates Rel, +15 Fans Rel, +10 Reputation",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 25),
            fansRel: Math.min(100, s.fansRel + 15),
            reputation: Math.min(100, s.reputation + 10),
            historyEvents: [
              ...s.historyEvents,
              `Assumed dressing-room leadership at ${s.club.name}, earning universal respect from teammates.`,
            ],
          }),
        },
        {
          text: "Back the manager's strict tactical discipline over squad complaints",
          effectText: "+20 Manager Rel, +10 Morale, -10 Teammates Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
            morale: Math.min(100, s.morale + 10),
            teammatesRel: Math.max(0, s.teammatesRel - 10),
          }),
        },
      ],
    }),
    // 28. January Window Contract & Release Clause Stand-Off
    () => ({
      id: "january_clause_standoff",
      title: "Winter Window Boardroom Stand-Off",
      description: `Continental giants are circling in January. The club board approaches your camp offering an immediate loyalty bonus if you agree to raise your release clause, while your agent advises keeping your options open.`,
      imageType: "contract",
      category: "Agent & Boardroom",
      urgency: "High Stakes",
      choices: [
        {
          text: "Sign the loyalty pact and pocket the immediate signing bonus",
          effectText: "+€250,000 Cash, +15 Fans Rel, +15 Manager Rel",
          onChoose: (s) => ({
            ...s,
            money: (s.money || 0) + 250000,
            fansRel: Math.min(100, s.fansRel + 15),
            managerRel: Math.min(100, s.managerRel + 15),
            historyEvents: [
              ...s.historyEvents,
              `Signed a mid-season loyalty pact with ${s.club.name}, rejecting winter exit speculation.`,
            ],
          }),
        },
        {
          text: "Refuse to raise the buyout clause to keep summer transfer leverage",
          effectText: "+15 Aura, +Interested Clubs Leverage, -15 Manager Rel",
          onChoose: (s) => ({
            ...s,
            aura: Math.min(100, (s.aura || 0) + 15),
            managerRel: Math.max(0, s.managerRel - 15),
            historyEvents: [
              ...s.historyEvents,
              `Refused to increase release clause at ${s.club.name}, putting European suitors on high alert.`,
            ],
          }),
        },
      ],
    }),
    () => ({
      id: "teammate_rivalry",
      title: "Dressing Room Rivalry",
      description: `The club's other star player feels overshadowed by you and begins freezing you out during matches, refusing to pass.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Confront them privately",
          effectText: "+10 Teammates Rel, -5 Morale",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 10),
            morale: Math.max(0, s.morale - 5),
          }),
        },
        {
          text: "Freeze them out back",
          effectText: "-15 Teammates Rel, -10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.max(0, s.teammatesRel - 15),
            managerRel: Math.max(0, s.managerRel - 10),
          }),
        },
        {
          text: "Complain to the manager",
          effectText: "+10 Manager Rel, -20 Teammates Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            teammatesRel: Math.max(0, s.teammatesRel - 20),
          }),
        },
      ],
    }),
    () => ({
      id: "club_takeover",
      title: "Billionaire Takeover",
      description: `A consortium of billionaires buys ${state.club.name}. They promise huge signings, but your starting spot might suddenly be under threat by massive new arrivals.`,
      imageType: "press",
      choices: [
        {
          text: "Welcome the ambition",
          effectText: "+15 Manager Rel, +5 Reputation",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 15),
            reputation: Math.min(100, s.reputation + 5),
          }),
        },
        {
          text: "Demand assurances about your future",
          effectText: "-10 Manager Rel, -5 Fans Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 10),
            fansRel: Math.max(0, s.fansRel - 5),
          }),
        },
      ],
    }),
    () => ({
      id: "tax_allegations",
      title: "Tax Evasion Rumors",
      description: `Off-field drama! Papers allege you and your agent have been hiding image rights revenue. It's a massive distraction.`,
      imageType: "social",
      choices: [
        {
          text: "Settle immediately out of court",
          effectText: "-$5M Money, +10 Morale",
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 5000000),
            morale: Math.min(100, s.morale + 10),
          }),
        },
        {
          text: "Fight the allegations in court",
          effectText: "-20 Morale, -10 Form, +Reputation",
          onChoose: (s) => ({
            ...s,
            morale: Math.max(0, s.morale - 20),
            reputation: Math.min(100, s.reputation + 5),
          }),
        },
      ],
    }),
    () => ({
      id: "international_fallout",
      title: "National Team Fallout",
      description: `Your national team manager publicly criticizes your commitment to the country after you missed a friendly due to minor fatigue.`,
      imageType: "press",
      choices: [
        {
          text: "Apologize and pledge commitment",
          effectText: "-10 Morale, +15 Fans Rel",
          onChoose: (s) => ({
            ...s,
            morale: Math.max(0, s.morale - 10),
            fansRel: Math.min(100, s.fansRel + 15),
          }),
        },
        {
          text: "Retire from international duty",
          effectText: "-30 Reputation, +25 Fitness, -20 Fans Rel",
          onChoose: (s) => ({
            ...s,
            reputation: Math.max(0, s.reputation - 30),
            fitness: Math.min(100, s.fitness + 25),
            fansRel: Math.max(0, s.fansRel - 20),
          }),
        },
      ],
    }),
    () => ({
      id: "manager_sacked",
      title: "Manager Sacked",
      description: `${state.manager.name} has been sacked after a poor run of form. An interim manager steps in with entirely new tactics.`,
      imageType: "manager",
      choices: [
        {
          text: "Adapt to the new philosophy",
          effectText: "+20 Manager Rel, -10 Form",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
          }),
        },
        {
          text: "Stick to what you know best",
          effectText: "-20 Manager Rel, +10 Morale",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 20),
            morale: Math.min(100, s.morale + 10),
          }),
        },
      ],
    }),
    () => ({
      id: "youth_prodigy_threat",
      title: "The Wonderkid",
      description: `A 16-year-old academy phenom makes his debut in your position, scores a hat-trick, and the media demands he starts over you.`,
      imageType: "press",
      choices: [
        {
          text: "Take him under your wing",
          effectText: "+20 Teammates Rel, -5 Manager Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 20),
            managerRel: Math.max(0, s.managerRel - 5),
          }),
        },
        {
          text: "Double your training intensity to keep your spot",
          effectText: "+15 Manager Rel, -15 Fitness",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 15),
            fitness: Math.max(0, s.fitness - 15),
          }),
        },
      ],
    }),
    () => ({
      id: "documentary_crew",
      title: "All or Nothing Camera Crew",
      description: `A major streaming platform is filming a documentary at the club. They want you as the main focal point, mic'd up at all times.`,
      imageType: "press",
      choices: [
        {
          text: "Embrace the cameras",
          effectText: "+20 Reputation, -15 Teammates Rel",
          onChoose: (s) => ({
            ...s,
            reputation: Math.min(100, s.reputation + 20),
            teammatesRel: Math.max(0, s.teammatesRel - 15),
          }),
        },
        {
          text: "Keep them out of the dressing room",
          effectText: "+15 Teammates Rel, -10 Fans Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 15),
            fansRel: Math.max(0, s.fansRel - 10),
          }),
        },
      ],
    }),
    () => ({
      id: "homesickness",
      title: "Homesick",
      description: `Living in a new city away from family is taking a toll. Your performances are dipping and the press is noticing your unhappy body language.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Request extra time off to visit home",
          effectText: "+20 Morale, -15 Manager Rel",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 20),
            managerRel: Math.max(0, s.managerRel - 15),
          }),
        },
        {
          text: "Bury yourself in football",
          effectText: "-20 Morale, +15 Manager Rel",
          onChoose: (s) => ({
            ...s,
            morale: Math.max(0, s.morale - 20),
            managerRel: Math.min(100, s.managerRel + 15),
          }),
        },
      ],
    }),
    () => ({
      id: "stadium_protests",
      title: "Training Ground Supporter Protests",
      description: `Disgruntled ${state.club.name} supporters have gathered outside the training ground gates protesting club ownership, chanting for senior players to come out and listen to their concerns.`,
      imageType: "social",
      choices: [
        {
          text: "Walk out to the gates and speak calmly with fan representatives",
          effectText: "+15 Fans Rel, +8 Reputation, -6 Manager Rel (Board Unhappy)",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 15),
            reputation: Math.min(100, s.reputation + 8),
            managerRel: Math.max(0, s.managerRel - 6),
            latestScenarioOutcome: `Supporters applauded your courage for listening directly at the gates, though club executives frowned at players stepping into boardroom politics.`,
          }),
        },
        {
          text: "Keep focus strictly inside the training facility and stay out of board politics",
          effectText: "+8 Manager Rel, +5 Morale, -6 Fans Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 8),
            morale: Math.min(100, s.morale + 5),
            fansRel: Math.max(0, s.fansRel - 6),
            latestScenarioOutcome: `You stayed locked in on training pitch preparation, earning quiet appreciation from the coaching staff while fans wished for a stronger public voice.`,
          }),
        },
      ],
    }),
    () => ({
      id: "dietitian_conflict",
      title: "Strict Diet Regime",
      description: `The new club dietitian bans all your favorite pre-match meals and enforces an extreme, flavorless micro-nutrient plan.`,
      imageType: "medical",
      choices: [
        {
          text: "Follow it strictly",
          effectText: "+15 Fitness, -15 Morale",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 15),
            morale: Math.max(0, s.morale - 15),
          }),
        },
        {
          text: "Sneak in junk food",
          effectText: "+10 Morale, -20 Fitness (Caught)",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 10),
            fitness: Math.max(0, s.fitness - 20),
          }),
        },
      ],
    }),
    () => ({
      id: "charity_foundation",
      title: "Your Own Foundation",
      description: `Your agent suggests it's time to launch your own charitable foundation. It requires a significant upfront financial and time commitment.`,
      imageType: "press",
      choices: [
        {
          text: "Launch it with big fanfare",
          effectText: "-$1M Money, +25 Reputation, +15 Fans Rel",
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 1000000),
            reputation: Math.min(100, s.reputation + 25),
            fansRel: Math.min(100, s.fansRel + 15),
          }),
        },
        {
          text: "Not right now, focus on football",
          effectText: "+10 Morale",
          onChoose: (s) => ({ ...s, morale: Math.min(100, s.morale + 10) }),
        },
      ],
    }),
    () => ({
      id: "tactical_leak",
      title: "Tactical Leak",
      description: `A journalist publishes your team's exact starting XI and set-piece routines hours before a massive derby. The manager suspects a mole in the dressing room.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Stay quiet and focus on the match",
          effectText: "+5 Morale, -5 Manager Rel",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 5),
            managerRel: Math.max(0, s.managerRel - 5),
          }),
        },
        {
          text: "Call a players-only meeting to root out the rat",
          effectText: "+15 Teammates Rel, +10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 15),
            managerRel: Math.min(100, s.managerRel + 10),
          }),
        },
      ],
    }),
    () => ({
      id: "saudi_temptation",
      title: "The Megabid",
      description: `A massive, world-record contract offer arrives from a club in an emerging league trying to grow its profile. The money is astronomical.`,
      imageType: "press",
      choices: [
        {
          text: "Reject it outright. Legacy over money.",
          effectText: "+30 Fans Rel, -10 Morale (missed payout)",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 30),
            morale: Math.max(0, s.morale - 10),
          }),
        },
        {
          text: "Use it to negotiate a bigger contract here",
          effectText: "+Money, -20 Fans Rel, -10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            money: s.money + 5000000,
            fansRel: Math.max(0, s.fansRel - 20),
            managerRel: Math.max(0, s.managerRel - 10),
          }),
        },
      ],
    }),
    () => ({
      id: "influencer_scandal",
      title: "Partying Before Matchday",
      description: `A prominent social media influencer posts a video of you allegedly partying at 3 AM, two days before a cup final. It's heavily edited, but looks bad.`,
      imageType: "social",
      choices: [
        {
          text: "Deny and threaten legal action",
          effectText: "+10 Fans Rel, -10 Morale",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 10),
            morale: Math.max(0, s.morale - 10),
          }),
        },
        {
          text: "Apologize for the distraction and score in the final",
          effectText: "+15 Reputation, +10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            reputation: Math.min(100, s.reputation + 15),
            managerRel: Math.min(100, s.managerRel + 10),
          }),
        },
      ],
    }),
    () => ({
      id: "boot_malfunction",
      title: "Prototype Boot Split in Training",
      description: `During match-week sprint drills, your brand-new ${sponsor} prototype boot rips open at the soleplate, causing an awkward slip in front of club photographers.`,
      imageType: "medical",
      choices: [
        {
          text: `Demand a custom re-engineered pair publicly from ${sponsor}`,
          effectText: "+10 Fans Rel, +8 Aura, -$150k Sponsor Fine",
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 150000),
            fansRel: Math.min(100, s.fansRel + 10),
            aura: Math.min(100, (s.aura || 30) + 8),
            latestScenarioOutcome: `Your blunt critique forced ${sponsor} to fly out engineers overnight—costing a small contractual breach penalty, but earning instant respect from fans.`,
          }),
        },
        {
          text: "Handle it quietly with their equipment lab and joke about it in training",
          effectText: "+10 Reputation, +6 Morale, +5 Fitness (Quick Fix)",
          onChoose: (s) => ({
            ...s,
            reputation: Math.min(100, s.reputation + 10),
            morale: Math.min(100, s.morale + 6),
            fitness: Math.min(100, s.fitness + 5),
            latestScenarioOutcome: `${sponsor} quietly delivered three reinforced custom pairs the next morning and thanked you for your professionalism.`,
          }),
        },
      ],
    }),
    // (Duplicate penalty_dispute & tunnel derby_day_fever moved to KEY_MATCH phase)
    () => ({
      id: "agent_fraud",
      title: "Agent Malpractice",
      description: `You discover your long-time agent has been skimming off the top of your commercial deals for years without your knowledge.`,
      imageType: "press",
      choices: [
        {
          text: "Fire him and sue publicly",
          effectText: "-10 Morale, +10 Reputation, +$1M (recovered)",
          onChoose: (s) => ({
            ...s,
            morale: Math.max(0, s.morale - 10),
            reputation: Math.min(100, s.reputation + 10),
            money: s.money + 1000000,
          }),
        },
        {
          text: "Keep it quiet and part ways amicably",
          effectText: "+5 Morale",
          onChoose: (s) => ({ ...s, morale: Math.min(100, s.morale + 5) }),
        },
      ],
    }),
    () => ({
      id: "position_change",
      title: "The False Nine Experiment",
      description: `The manager wants to completely change the system and play you out of position to accommodate a new signing.`,
      imageType: "manager",
      choices: [
        {
          text: "Embrace the new role",
          effectText: "+20 Manager Rel, -10 Form",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
          }),
        },
        {
          text: "Refuse to change your position",
          effectText: "-30 Manager Rel, +10 Form",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 30),
          }),
        },
      ],
    }),
    () => ({
      id: "unauthorized_interview",
      title: "The Unauthorized Interview",
      description: `You gave a candid interview back home criticizing your club's ambition. It was supposed to be off-the-record, but it just went viral.`,
      imageType: "social",
      choices: [
        {
          text: "Claim you were mistranslated",
          effectText: "-15 Reputation, +10 Fans Rel",
          onChoose: (s) => ({
            ...s,
            reputation: Math.max(0, s.reputation - 15),
            fansRel: Math.min(100, s.fansRel + 10),
          }),
        },
        {
          text: "Stand by your quotes",
          effectText: "-30 Manager Rel, -20 Fans Rel, +10 Morale",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 30),
            fansRel: Math.max(0, s.fansRel - 20),
            morale: Math.min(100, s.morale + 10),
          }),
        },
      ],
    }),
    () => ({
      id: "fashion_week",
      title: "Paris Fashion Week",
      description: `You've been invited to walk the runway at a major fashion show the day before a cup tie against lower-league opposition.`,
      imageType: "press",
      choices: [
        {
          text: "Attend the fashion show",
          effectText: "+20 Reputation, -15 Manager Rel",
          onChoose: (s) => ({
            ...s,
            reputation: Math.min(100, s.reputation + 20),
            managerRel: Math.max(0, s.managerRel - 15),
          }),
        },
        {
          text: "Decline to focus on the match",
          effectText: "+5 Manager Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 5),
          }),
        },
      ],
    }),
    () => ({
      id: "crypto_rugpull_temptation",
      title: "Solana Coin Endorsement",
      description: `A fast-scale crypto venture offers you $600k up-front to post an endorsement selfie for '$GOATCOIN' to your 12M followers, but analysts say it looks like a rug-pull.`,
      imageType: "social",
      choices: [
        {
          text: "Promote the coin and bank the wealth",
          effectText: "+$600k Cash, -25 Fans Rel, -10 Reputation",
          onChoose: (s) => ({
            ...s,
            money: s.money + 600000,
            fansRel: Math.max(0, s.fansRel - 25),
            reputation: Math.max(0, s.reputation - 10),
          }),
        },
        {
          text: "Refuse the deal. Protect the fanbase",
          effectText: "+15 Fans Rel, +5 Reputation",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 15),
            reputation: Math.min(100, s.reputation + 5),
          }),
        },
      ],
    }),
    () => ({
      id: "voting_lobbyist",
      title: "The Ballon d'Or Lobbyist",
      description: `A senior editor from France Football hints that if you grant him exclusive private box access for his family all season, he will heavily bias their regional player ratings in your favor.`,
      imageType: "press",
      choices: [
        {
          text: "Acquiesce to his request and hook him up",
          effectText: "+15 Reputation, -15k Cash, -5 Teammates Rel (Rumors)",
          onChoose: (s) => ({
            ...s,
            reputation: Math.min(100, s.reputation + 15),
            money: Math.max(0, s.money - 15000),
            teammatesRel: Math.max(0, s.teammatesRel - 5),
          }),
        },
        {
          text: "Politely refuse the corrupt advantage",
          effectText: "+15 Morale, +10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 15),
            managerRel: Math.min(100, s.managerRel + 10),
          }),
        },
      ],
    }),
    // (Live match armband_emergency moved to KEY_MATCH phase for chronological realism)
    () => ({
      id: "liver_biohacking_diet",
      title: "Celeb Chef Bio-Hacking Diet",
      description: `Your new private chef highly suggests a hyper-extreme, high-intensity raw liver and organic beef bone-marrow diet to optimize muscle glycogen synthesis.`,
      imageType: "medical",
      choices: [
        {
          text: "Commit 100% to the raw liver routine",
          effectText: "+22 Fitness, -12 Morale",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 22),
            morale: Math.max(0, s.morale - 12),
          }),
        },
        {
          text: "Refuse. Cheat-days and standard recovery only",
          effectText: "+15 Morale, -5 Fitness",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 15),
            fitness: Math.max(0, s.fitness - 5),
          }),
        },
      ],
    }),
    () => ({
      id: "midnight_negotiations",
      title: "Midnight Negotiations",
      description: `Your agent calls you at 2:00 AM. A rival top European club is desperate for a deadline day loan and has placed a staggering cash bonus offer on the table. However, it means abruptly abandoning your current teammates.`,
      imageType: "transfer",
      choices: [
        {
          text: "Accept the massive quick payday transfer loan.",
          effectText:
            "-30 Fans Rel, -30 Teammates Rel, +500K Money, +Reputation",
          onChoose: (s) => ({
            ...s,
            money: s.money + 500000,
            fansRel: Math.max(0, s.fansRel - 30),
            teammatesRel: Math.max(0, s.teammatesRel - 30),
            reputation: Math.min(100, s.reputation + 10),
          }),
        },
        {
          text: "Turn down the money and stay loyal.",
          effectText: "+30 Fans Rel, +20 Teammates Rel, -Money Opportunity",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 30),
            teammatesRel: Math.min(100, s.teammatesRel + 20),
          }),
        },
      ],
    }),
    () => ({
      id: "managerial_masterclass",
      title: "Tactical Evolution",
      description: `The manager wants to reinvent your playstyle entirely, shifting you from your natural instincts to a highly rigid, defensively-minded anchor role to balance the team's structure.`,
      imageType: "manager",
      choices: [
        {
          text: "Embrace the rigid system.",
          effectText:
            "+25 Manager Rel, -20 Fans Rel (boring play), +15 Fitness",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 25),
            fansRel: Math.max(0, s.fansRel - 20),
            fitness: Math.min(100, s.fitness + 15),
          }),
        },
        {
          text: "Rebel and stick to your natural attacking flair.",
          effectText: "-25 Manager Rel, +20 Fans Rel, +15 Morale",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 25),
            fansRel: Math.min(100, s.fansRel + 20),
            morale: Math.min(100, s.morale + 15),
          }),
        },
      ],
    }),
    () => ({
      id: "young_prodigy",
      title: "The Young Contender",
      description: `A 16-year-old academy wonderkid has just been promoted to the senior squad and plays exactly in your position. The media is hyping them up as your immediate successor.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Take them under your wing as a mentor.",
          effectText:
            "+20 Manager Rel, +15 Teammates Rel, -10 Morale (feeling older)",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
            teammatesRel: Math.min(100, s.teammatesRel + 15),
            morale: Math.max(0, s.morale - 10),
          }),
        },
        {
          text: "Put them in their place with harsh physical tackles in training.",
          effectText: "-20 Manager Rel, +15 Morale, -10 Teammates Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 20),
            morale: Math.min(100, s.morale + 15),
            teammatesRel: Math.max(0, s.teammatesRel - 10),
          }),
        },
      ],
    }),
    () => ({
      id: "tactical_video_clash",
      title: "Video Analysis Session",
      description: `In a full squad meeting, the computing analyst plays a slow-motion video showing you failing to track back and lazily walking during a critical opposition transition. ${state.manager.name} pauses the clip and stares directly at you.`,
      imageType: "manager",
      choices: [
        {
          text: "Accept the criticism, apologize, and commit to more physical trackbacks.",
          effectText: "+15 Manager Rel, -10 Morale, +5 Fitness",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 15),
            morale: Math.max(0, s.morale - 10),
            fitness: Math.min(100, s.fitness + 5),
          }),
        },
        {
          text: "Defend your style: State you save your energy for crucial clinical finishes.",
          effectText: "-25 Manager Rel, +10 Morale, -10 Teammates Rel",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 25),
            morale: Math.min(100, s.morale + 10),
            teammatesRel: Math.max(0, s.teammatesRel - 10),
          }),
        },
      ],
    }),
    () => ({
      id: "fashion_capsule_collab",
      title: "Luxury Fashion Capsule",
      description: `A supreme high-end French luxury house contacts your agent proposing a highly exclusive custom streetwear capsule designed in your name. Promotion requires travelling to Paris during a tight three-day midweek training gap.`,
      imageType: "social",
      choices: [
        {
          text: "Accept the luxury collaboration for immense commercial power.",
          effectText:
            "+$1.5M Cash, +25 Reputation, -15 Fitness due to non-stop travel",
          onChoose: (s) => ({
            ...s,
            money: s.money + 1500000,
            reputation: Math.min(100, s.reputation + 25),
            fitness: Math.max(0, s.fitness - 15),
          }),
        },
        {
          text: "Decline to prioritize recovery and focus on upcoming league fixtures.",
          effectText: "+12 Fitness, +8 Manager Rel, +5 Fans Rel",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 12),
            managerRel: Math.min(100, s.managerRel + 8),
            fansRel: Math.min(100, s.fansRel + 5),
          }),
        },
      ],
    }),
    () => ({
      id: "contract_stall_agent",
      title: "Contract Negotiations Stall",
      description: `Your agent reports that ${state.club.name} is stalling on offering you an improved contract, despite your breathtaking performances this season. Your agent suggests going public.`,
      imageType: "transfer",
      choices: [
        {
          text: "Instruct agent to leak interest from a massive rival club to force the issue.",
          effectText: "+15 Reputation, -20 Manager Rel",
          onChoose: (s) => ({
            ...s,
            reputation: Math.min(100, s.reputation + 15),
            managerRel: Math.max(0, s.managerRel - 20),
          }),
        },
        {
          text: "Wait patiently, sack your impatient agent, and focus entirely on football.",
          effectText: "+10 Manager Rel, +15 Morale",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            morale: Math.min(100, s.morale + 15),
          }),
        },
      ],
    }),
    () => ({
      id: "academy_wonderkid_threat",
      title: "The Young Pretender",
      description: `A dazzling 17-year-old wonderkid from the ${state.club.name} academy playing in your exact position has been tearing up reserve matches. Pundits are already tipping him as your future successor.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Take him under your wing as a mentor, accepting shared minutes.",
          effectText: "+25 Teammates Rel, +10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 25),
            managerRel: Math.min(100, s.managerRel + 10),
          }),
        },
        {
          text: "Freeze him out completely and assert your absolute dominance in training.",
          effectText: "+20 Morale, -25 Teammates Rel",
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 20),
            teammatesRel: Math.max(0, s.teammatesRel - 25),
          }),
        },
      ],
    }),
    () => ({
      id: "medical_cup_final_risk",
      title: "Cup Final Injury Gamble",
      description: `You feel a horrifying twinge in your hamstring two days before the biggest cup match of the season. The head physician says playing could risk a catastrophic 3-month tear.`,
      imageType: "medical",
      choices: [
        {
          text: "Demand painkillers and ruthlessly play through the agony.",
          effectText: "+30 Fans Rel, -35 Fitness (Extreme Injury Risk)",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 30),
            fitness: Math.max(0, s.fitness - 35),
          }),
        },
        {
          text: "Swallow your pride, heed the medics, and sit out the final match.",
          effectText: "+25 Fitness, -20 Fans Rel",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 25),
            fansRel: Math.max(0, s.fansRel - 20),
          }),
        },
      ],
    }),
    () => ({
      id: "manager_tactical_clash",
      title: "Rigid Tactical System",
      description: `${state.manager.name} brings you into the office. He wants you to completely abandon your attacking flair to fit his new ultra-rigid defensive block system. It suppresses everything you are good at.`,
      imageType: "manager",
      choices: [
        {
          text: "Swallow your ego, adapt your game, and become a system player.",
          effectText: "+30 Manager Rel, -20 Reputation (Fewer Highlights)",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 30),
            reputation: Math.max(0, s.reputation - 20),
          }),
        },
        {
          text: "Rebel entirely. Play your own natural, expansive game on the pitch.",
          effectText: "+25 Reputation, -40 Manager Rel (High Risk of Benching)",
          onChoose: (s) => ({
            ...s,
            reputation: Math.min(100, s.reputation + 25),
            managerRel: Math.max(0, s.managerRel - 40),
          }),
        },
      ],
    }),
    () => ({
      id: "food_poisoning_scare",
      title: "Dining Room Emergency",
      description: `An official team-bonding dinner at an upscale local spot triggers a mass food-poisoning outbreak across the squad. Several key players are hospitalised. The club doctors are panicking before tomorrow's massive match.`,
      imageType: "medical",
      choices: [
        {
          text: "Insist on starting and play through the physical agony.",
          effectText: "+25 Manager Rel, +20 Fans Rel, -30 Fitness, -20 Morale",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 25),
            fansRel: Math.min(100, s.fansRel + 20),
            fitness: Math.max(0, s.fitness - 30),
            morale: Math.max(0, s.morale - 20),
          }),
        },
        {
          text: "Heed the medical staff advice and sit this fixture out to fully recover.",
          effectText: "+15 Fitness, -10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 15),
            managerRel: Math.max(0, s.managerRel - 10),
          }),
        },
      ],
    }),
    () => ({
      id: "transfer_meeting_leak",
      title: "Secret Agent Dinner Photograph",
      description: `A blurry, late-night photograph is circulating on social media showing your agent dining in a private room with the Sporting Director of your bitterest league rivals. Fans are hyper-reactive and calling you a traitor online.`,
      imageType: "social",
      choices: [
        {
          text: "Issue an immediate, passionate public reaffirmation of your club loyalty.",
          effectText: "+25 Fans Rel, -10 Teammates Rel (feel played by agent)",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 25),
            teammatesRel: Math.max(0, s.teammatesRel - 10),
          }),
        },
        {
          text: "Stay completely silent and let the transfer rumors build leverage for negotiations.",
          effectText: "-15 Fans Rel, -10 Manager Rel, +10 Reputation",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.max(0, s.fansRel - 15),
            managerRel: Math.max(0, s.managerRel - 10),
            reputation: Math.min(100, s.reputation + 10),
          }),
        },
      ],
    }),
    () => ({
      id: "legendary_number_ten",
      title: "Passing of the #10 Kit",
      description: `The club's aging legendary standard-bearer announces his upcoming retirement. Following an emotionally charged morning drill, he hands you his iconic number '10' kit in the locker room, proposing you succeed his mantle.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Accept the prestigious #10 and the massive pressure.",
          effectText:
            "+25 Reputation, +15 Morale, -10 Form due to monumental pressure",
          onChoose: (s) => ({
            ...s,
            reputation: Math.min(100, s.reputation + 25),
            morale: Math.min(100, s.morale + 15),
          }),
        },
        {
          text: "Politely refuse out of deep respect, keeping your current number.",
          effectText: "+20 Teammates Rel, +10 Fans Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 20),
            fansRel: Math.min(100, s.fansRel + 10),
          }),
        },
      ],
    }),
    // (Live 89th-minute fair_play_moral_dilemma moved to KEY_MATCH phase for chronological realism)
    () => ({
      id: "set_piece_hierarchy_dispute",
      title: "Set-Piece Taker Hierarchy",
      description: `During final match-prep at ${state.club.name}, the coaching staff posts the updated penalty and direct free-kick list. A senior teammate expects to stay first-choice, but your recent shooting numbers in training have been extraordinary.`,
      imageType: "training",
      choices: [
        {
          text: "Challenge him to a 10-shot sudden-death shootout in front of the squad to settle it fairly.",
          effectText: "+12 Aura, +10 Morale, +8 Manager Rel, -6 Teammates Rel",
          onChoose: (s) => ({
            ...s,
            aura: Math.min(100, (s.aura || 30) + 12),
            morale: Math.min(100, s.morale + 10),
            managerRel: Math.min(100, s.managerRel + 8),
            teammatesRel: Math.max(0, s.teammatesRel - 6),
            historyEvents: [...s.historyEvents, `Won primary set-piece duties in a training ground shootout.`],
          }),
        },
        {
          text: "Propose splitting duties: you take direct free-kicks while he keeps penalties.",
          effectText: "+15 Teammates Rel, +8 Manager Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 15),
            managerRel: Math.min(100, s.managerRel + 8),
          }),
        },
      ],
    }),
    () => ({
      id: "european_away_night_hostility",
      title: "Hostile Continental Away Night",
      description: `Ahead of a massive midweek floodlit clash, ultras gather outside the team hotel with flares and drums at 2:00 AM, while local newspapers print scathing caricatures of ${state.club.name}'s squad.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Use the hostility as fuel: gather the starting XI for a players-only siege-mentality meeting.",
          effectText: "+15 Teammates Rel, +12 Morale, +10 Manager Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 15),
            morale: Math.min(100, s.morale + 12),
            managerRel: Math.min(100, s.managerRel + 10),
            historyEvents: [...s.historyEvents, `Rallied the squad during a hostile away trip.`],
          }),
        },
        {
          text: "Put on noise-cancelling headphones, visualize your first touch, and let your boots silence the stadium.",
          effectText: "+10 Fitness, +10 Aura, +5 Morale",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 10),
            aura: Math.min(100, (s.aura || 30) + 10),
            morale: Math.min(100, s.morale + 5),
          }),
        },
      ],
    }),
    () => ({
      id: "data_analyst_xg_debate",
      title: "The xG & Analytics Debate",
      description: `${state.club.name}'s head of performance analytics calls you into the video suite with heatmaps showing that cutting out low-percentage long-range efforts could boost your goal conversion by 18%.`,
      imageType: "manager",
      choices: [
        {
          text: "Embrace the data: refine your shot selection to high-value zones inside the box.",
          effectText: "+15 Manager Rel, +8 Reputation",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 15),
            reputation: Math.min(100, s.reputation + 8),
          }),
        },
        {
          text: "Back your natural instinct: great goals aren't scored by spreadsheets.",
          effectText: "+12 Fans Rel, +12 Aura, -6 Manager Rel",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 12),
            aura: Math.min(100, (s.aura || 30) + 12),
            managerRel: Math.max(0, s.managerRel - 6),
          }),
        },
      ],
    }),
    () => ({
      id: "academy_wonderkid_shadow",
      title: "The 17-Year-Old Prodigy",
      description: `A fearless 17-year-old academy graduate has been promoted to first-team training at ${state.club.name} and openly tells reporters that you are his footballing idol.`,
      imageType: "dressing_room",
      choices: [
        {
          text: "Take him under your wing for extra 1-on-1 finishing and positional drills after training.",
          effectText: "+18 Teammates Rel, +10 Fans Rel, +8 Manager Rel",
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 18),
            fansRel: Math.min(100, s.fansRel + 10),
            managerRel: Math.min(100, s.managerRel + 8),
            historyEvents: [...s.historyEvents, `Mentored the club's breakout academy wonderkid.`],
          }),
        },
        {
          text: "Remind him in training that nobody gets a free pass at this level—make him earn every yard.",
          effectText: "+12 Manager Rel, +10 Aura, +5 Morale",
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 12),
            aura: Math.min(100, (s.aura || 30) + 10),
            morale: Math.min(100, s.morale + 5),
          }),
        },
      ],
    }),
    () => ({
      id: "boot_sponsor_prototype_test",
      title: "Custom Signature Boot Prototype",
      description: `Nike's design lab flies engineers to ${state.club.name}'s training complex with an ultra-lightweight carbon-plate signature boot built around your foot scan, asking you to debut it this weekend.`,
      imageType: "social",
      choices: [
        {
          text: "Debut the custom signature boots immediately under the stadium lights.",
          effectText: "+15 Aura, +10 Fans Rel, +8 Morale",
          onChoose: (s) => ({
            ...s,
            aura: Math.min(100, (s.aura || 30) + 15),
            fansRel: Math.min(100, s.fansRel + 10),
            morale: Math.min(100, s.morale + 8),
          }),
        },
        {
          text: "Break them in gradually over two weeks of training to avoid any blister or ankle risk.",
          effectText: "+10 Fitness, +8 Manager Rel",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 10),
            managerRel: Math.min(100, s.managerRel + 8),
          }),
        },
      ],
    }),
    // (Tunnel confrontation derby_tunnel_mind_games consolidated into KEY_MATCH)
    () => ({
      id: "winter_recovery_cryo_protocol",
      title: "Mid-Season Recovery Protocol",
      description: `With fixtures piling up every three days in ${state.club.name}'s calendar, the medical staff offers a specialized sleep, cryotherapy, and nutrition block if you skip mid-week media appearances.`,
      imageType: "medical",
      choices: [
        {
          text: "Commit 100% to the recovery chamber and nutrition regimen.",
          effectText: "+18 Fitness, +8 Manager Rel, -5 Fans Rel",
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 18),
            managerRel: Math.min(100, s.managerRel + 8),
            fansRel: Math.max(0, s.fansRel - 5),
          }),
        },
        {
          text: "Fulfill the supporter & broadcast events while doing light pool recovery.",
          effectText: "+12 Fans Rel, +8 Aura, +5 Fitness",
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 12),
            aura: Math.min(100, (s.aura || 30) + 8),
            fitness: Math.min(100, s.fitness + 5),
          }),
        },
      ],
    }),
  ];

  const availableScenarios = scenarios
    .map((factory) => factory())
    .filter((s) => !state.usedScenarios.includes(s.id));

  let chosenScenario: JourneyScenario;
  if (availableScenarios.length > 0) {
    chosenScenario = sample(availableScenarios);
  } else {
    chosenScenario = scenarios[0](); // Fallback if all used
  }

  // Wrap the choices to record the used scenario
  chosenScenario.choices = chosenScenario.choices.map((choice) => ({
    ...choice,
    onChoose: (s: JourneyState) => {
      const newState = choice.onChoose(s);
      newState.usedScenarios = [...newState.usedScenarios, chosenScenario.id];
      return newState;
    },
  }));

  return chosenScenario;
};

export const adjustStringForEra = (text: string, year: number): string => {
  if (!text) return text;

  // Era-appropriate replacements to preserve world-immersion
  const pre1980Journalists = [
    "Hugh McIlvanney",
    "Gianni Brera",
    "Brian Glanville",
    "Mario Filho",
    "Jean Eskenazi",
  ];
  const pre2000Journalists = [
    "Jimmy Hill",
    "Brian Moore",
    "Don Balón Expert",
    "Bob Wilson",
    "Gazzetta Correspondent",
  ];

  const pre1980Outlets = [
    "The Morning Chronicle",
    "L'Equipe",
    "La Gazzetta dello Sport",
    "The Daily Mail",
    "BBC Radio",
    "France Football",
    "The Times",
  ];
  const pre2000Outlets = [
    "La Gazzetta dello Sport",
    "Marca",
    "L'Equipe",
    "World Soccer",
    "BBC Grandstand",
    "Match of the Day",
    "Corriere dello Sport",
  ];

  const pre1980Brands = ["Umbro", "Puma", "Adidas", "Mitre", "Bukta"];
  const pre2000Brands = [
    "Adidas",
    "Puma",
    "Umbro",
    "Lotto",
    "Kappa",
    "Diadora",
    "Reebok",
  ];

  const jModern = [
    "Fabrizio Romano",
    "David Ornstein",
    "Gianluca Di Marzio",
    "Gerard Romero",
    "Julien Laurens",
  ];
  const oModern = [
    "The Athletic",
    "Marca",
    "L'Equipe",
    "Sky Sports",
    "BBC Sport",
    "Gazzetta dello Sport",
  ];
  const bModern = ["Nike", "Adidas", "Puma", "New Balance", "Under Armour"];

  let newText = text;

  if (year < 1980) {
    jModern.forEach((name, i) => {
      newText = newText.replace(
        new RegExp(name, "gi"),
        pre1980Journalists[i % pre1980Journalists.length],
      );
    });
    oModern.forEach((name, i) => {
      newText = newText.replace(
        new RegExp(name, "gi"),
        pre1980Outlets[i % pre1980Outlets.length],
      );
    });
    bModern.forEach((name, i) => {
      newText = newText.replace(
        new RegExp(name, "gi"),
        pre1980Brands[i % pre1980Brands.length],
      );
    });

    newText = newText
      .replace(/TikTok/gi, "local newsreel")
      .replace(/Instagram/gi, "Sunday sports dailies")
      .replace(/social [Mm]edia/g, "morning newspaper press")
      .replace(/social media/gi, "morning newspaper press")
      .replace(/online/gi, "in the printed press")
      .replace(/YouTube/gi, "televised broadcast")
      .replace(/YouTuber/gi, "TV/Radio presenter")
      .replace(/video/gi, "match newsreel")
      .replace(/smartphone/gi, "local telephone")
      .replace(/phone/gi, "telephone")
      .replace(/iPhone/gi, "telegram")
      .replace(/Netflix/gi, "cinema hall")
      .replace(/prime [Vv]ideo/g, "regional news broadcast")
      .replace(/prime video/gi, "regional news broadcast")
      .replace(/streamer/gi, "radio broadcast announcer")
      .replace(/camera [Cc]rew/g, "press photographers and reporters")
      .replace(/camera crew/gi, "press photographers and reporters")
      .replace(/All or Nothing Camera Crew/gi, "The Press Photographers")
      .replace(/VAR/gi, "the referee's sole judgement")
      .replace(/Twitter/gi, "The sports bulletin")
      .replace(/posts direct messages/gi, "writes a private bulletin letter")
      .replace(/direct messages/gi, "private telegrams")
      .replace(/DM/g, "letter")
      .replace(/influencer/gi, "society columnist")
      .replace(/viral/gi, "widely discussed");
  } else if (year < 2000) {
    jModern.forEach((name, i) => {
      newText = newText.replace(
        new RegExp(name, "gi"),
        pre2000Journalists[i % pre2000Journalists.length],
      );
    });
    oModern.forEach((name, i) => {
      newText = newText.replace(
        new RegExp(name, "gi"),
        pre2000Outlets[i % pre2000Outlets.length],
      );
    });
    bModern.forEach((name, i) => {
      newText = newText.replace(
        new RegExp(name, "gi"),
        pre2000Brands[i % pre2000Brands.length],
      );
    });

    newText = newText
      .replace(/TikTok/gi, "tabloid gossip column")
      .replace(/Instagram/gi, "talk radio show")
      .replace(/social media/gi, "television and radio press")
      .replace(/online/gi, "in area of sports bulletins")
      .replace(/YouTube/gi, "television")
      .replace(/YouTuber/gi, "TV Pundit")
      .replace(/video/gi, "VHS tape highlight")
      .replace(/smartphone/gi, "car telephone")
      .replace(/iPhone/gi, "mobile telephone")
      .replace(/Netflix/gi, "Satellite TV channel")
      .replace(/streamer/gi, "sports commentator")
      .replace(/VAR/gi, "referee's linesmen")
      .replace(/Twitter/gi, "radio talk-back")
      .replace(/influencer/gi, "columnist");
  }

  // General historical cup mapping (UCL founded in 1992, before was European Cup)
  if (year < 1992) {
    newText = newText
      .replace(/Champions League/gi, "European Champions Cup")
      .replace(/UCL/gi, "European Cup");
  }

  return newText;
};

export const adjustScenarioForEra = (
  scenario: JourneyScenario,
  year: number,
): JourneyScenario => {
  if (!scenario) return scenario;

  // Infer default category if missing
  let inferredCategory = scenario.category;
  if (!inferredCategory) {
    if (scenario.imageType === "press" || scenario.imageType === "media") {
      inferredCategory = "Media & Press Headline";
    } else if (scenario.imageType === "manager") {
      inferredCategory = "Manager Relationship";
    } else if (scenario.imageType === "dressing_room") {
      inferredCategory = "Locker Room & Chemistry";
    } else if (scenario.imageType === "training" || scenario.imageType === "medical") {
      inferredCategory = "Training & Physicality";
    } else if (scenario.imageType === "contract" || scenario.imageType === "transfer") {
      inferredCategory = "Agent & Boardroom";
    } else if (scenario.imageType === "social") {
      inferredCategory = "Personal Lifestyle & Ethics";
    } else {
      inferredCategory = "Tactical Dilemma";
    }
  }

  // Infer urgency
  let inferredUrgency = scenario.urgency || "Crucial";

  return {
    ...scenario,
    category: inferredCategory,
    urgency: inferredUrgency,
    title: adjustStringForEra(scenario.title, year),
    description: adjustStringForEra(scenario.description, year),
    choices: (scenario.choices || []).map((choice, idx) => {
      let inferredRisk = choice.riskReward;
      if (!inferredRisk) {
        const lowerText = (choice.text + " " + (choice.effectText || "")).toLowerCase();
        if (lowerText.includes("bench") || lowerText.includes("fine") || lowerText.includes("risk") || lowerText.includes("controversy") || lowerText.includes("demand") || lowerText.includes("refuse")) {
          inferredRisk = "High Risk / High Reward";
        } else if (lowerText.includes("apologize") || lowerText.includes("team") || lowerText.includes("accept") || lowerText.includes("respect") || lowerText.includes("support")) {
          inferredRisk = "Selfless Leadership";
        } else if (lowerText.includes("focus") || lowerText.includes("train") || lowerText.includes("quiet") || lowerText.includes("safe")) {
          inferredRisk = "Safe & Steady";
        } else if (idx === 0) {
          inferredRisk = "Calculated Ambition";
        } else {
          inferredRisk = "Safe & Steady";
        }
      }

      return {
        ...choice,
        riskReward: inferredRisk,
        text: adjustStringForEra(choice.text, year),
        effectText: adjustStringForEra(choice.effectText, year),
        onChoose: (s) => {
          const res = choice.onChoose(s);
          if (res.latestScenarioOutcome) {
            res.latestScenarioOutcome = adjustStringForEra(
              res.latestScenarioOutcome,
              year,
            );
          }
          if (res.historyEvents) {
            res.historyEvents = res.historyEvents.map((evt) =>
              adjustStringForEra(evt, year),
            );
          }
          return res;
        },
      };
    }),
  };
};

export const generateTransferOffers = (
  state: JourneyState,
  isForcedTransfer: boolean = false,
  player: CustomPlayer,
): JourneyScenario => {
  return adjustScenarioForEra(
    base_generateTransferOffers(state, isForcedTransfer, player),
    state.year,
  );
};

export const generateNegotiationScenario = (
  state: JourneyState,
  player: CustomPlayer,
): JourneyScenario => {
  return adjustScenarioForEra(
    base_generateNegotiationScenario(state, player),
    state.year,
  );
};

export const generateOffSeasonScenario = (
  state: JourneyState,
  player: CustomPlayer,
): JourneyScenario => {
  return adjustScenarioForEra(
    base_generateOffSeasonScenario(state, player),
    state.year,
  );
};

export const generateRandomScenario = (
  player: CustomPlayer,
  state: JourneyState,
): JourneyScenario => {
  return adjustScenarioForEra(
    base_generateRandomScenario(player, state),
    state.year,
  );
};

export const base_generatePressConferenceScenario = (
  player: CustomPlayer,
  state: JourneyState,
): JourneyScenario => {
  const isWin = Math.random() > 0.5;
  const journalist = sample(JOURNALISTS) || "Local Journalist";
  const eraMedia = getEraMediaOutlets(state.year);
  const outlet = sample(eraMedia) || "The Press";
  
  let questions = [
    `"The team looked ${isWin ? "clinical and ruthless" : "frustrated"} out there today. How much of that comes down to your personal role on the pitch?"`,
    `"There has been constant debate on television about the manager's tactical system. How comfortable do you feel in this setup?"`,
    `"Supporters in the stands chanted your name all afternoon. What does that connection with the ${state.club.name} faithful mean to you?"`,
    `"You've carried huge expectations this season. Does the pressure of being the focal point sharpen your game or weigh on you?"`,
    `"Tactical analysts noted how closely the opposition marked you today—sometimes with two or three defenders. How do you adapt?"`,
    `"Every transfer window brings fresh speculation about your long-term future. Where is your head at right now?"`,
    `"The dressing room standards at ${state.club.name} are notoriously demanding. Who sets the tone behind closed doors?"`,
    `"After a high-intensity 90 minutes like today, what separates the good players from true era-defining legends?"`,
    `"Pundits have been comparing your statistical output this campaign to some of the greatest seasons in club history. Do you follow the numbers?"`,
    `"When the match is locked on a knife-edge in the final ten minutes, what goes through your mind when the ball drops to your feet?"`,
  ];

  if (state.age <= 22 && (state.ovr || 0) >= 82) {
    questions.push(`"Everyone is calling you the standout young phenomenon in world football right now. How are you handling the global spotlight?"`);
    questions.push(`"At just ${state.age} years old, you're already deciding big matches. How high is your ultimate ceiling?"`);
  }

  if (state.age >= 32) {
    questions.push(`"At ${state.age}, your football intelligence looks sharper than ever. How have you evolved your game to stay at the top?"`);
    questions.push(`"Younger players in the squad look up to your professionalism. Do you see yourself as an on-pitch coach now?"`);
  }

  if (state.wonBallonDor || (state.ovr || 0) >= 90) {
    questions.push(`"As one of the undisputed standard-bearers of world football, how do you keep finding new mountains to climb?"`);
    questions.push(`"Opposing managers spend their entire week building a cage around you. Do you relish being the ultimate target?"`);
  }

  if ((state.club.tier || 4) === 1 && state.wonUcl) {
    questions.push(`"Having already tasted European glory with ${state.club.name}, what drives this squad to build a true dynasty?"`);
  }

  const question = sample(questions);

  return {
    id: `press_conf_${state.year}_${Math.random()}`,
    title: "Post-Match Press Conference",
    description: `The camera shutters click across the press auditorium as you take your seat beside the club crest backdrop. ${journalist} from ${outlet} raises the microphone:\n\n${question}`,
    imageType: "press",
    choices: [
      {
        text: `"I live for the biggest moments. Give me the ball when it matters most and I'll deliver." (Showman & Icon)`,
        effectText: `+15 Aura, +10 Fans Rel, +8 Morale, -8 Teammates Rel`,
        onChoose: (s) => ({
          ...s,
          aura: Math.min(100, (s.aura || 0) + 15),
          fansRel: Math.min(100, s.fansRel + 10),
          morale: Math.min(100, s.morale + 8),
          teammatesRel: Math.max(0, s.teammatesRel - 8),
          historyEvents: [...s.historyEvents, `Delivered a box-office quote in the post-match press conference.`],
        }),
      },
      {
        text: `"Every credit belongs to my teammates and the coaching staff—we fight for the badge together." (Leader)`,
        effectText: `+15 Teammates Rel, +12 Manager Rel, +6 Fans Rel`,
        onChoose: (s) => ({
          ...s,
          teammatesRel: Math.min(100, s.teammatesRel + 15),
          managerRel: Math.min(100, s.managerRel + 12),
          fansRel: Math.min(100, s.fansRel + 6),
          historyEvents: [...s.historyEvents, `Praised the squad and coaching staff in a composed post-match interview.`],
        }),
      },
      {
        text: `"Break down the tactical phases—our spacing between the lines and pressing triggers won us the game." (Tactician)`,
        effectText: `+14 Manager Rel, +8 Reputation, +5 Teammates Rel`,
        onChoose: (s) => ({
          ...s,
          managerRel: Math.min(100, s.managerRel + 14),
          reputation: Math.min(100, s.reputation + 8),
          teammatesRel: Math.min(100, s.teammatesRel + 5),
        }),
      },
      {
        text: `"Job done today, but my focus is already 100% on the recovery table and our next fixture." (Relentless Pro)`,
        effectText: `+8 Fitness, +8 Manager Rel, +5 Morale`,
        onChoose: (s) => ({
          ...s,
          fitness: Math.min(100, s.fitness + 8),
          managerRel: Math.min(100, s.managerRel + 8),
          morale: Math.min(100, s.morale + 5),
        }),
      },
    ],
  };
};

export const generatePressConferenceScenario = (
  player: CustomPlayer,
  state: JourneyState,
): JourneyScenario => {
  return adjustScenarioForEra(
    base_generatePressConferenceScenario(player, state),
    state.year,
  );
};
