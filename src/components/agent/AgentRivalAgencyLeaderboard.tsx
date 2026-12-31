import { makeUniqueId } from "../../utils/uniqueId";
import React, { useState, useEffect } from "react";
import {
  AgentCareerSave,
  AgentClient,
  AgentProfileState,
  CompetingAgencyProfile,
  RivalAgentState,
} from "../../types/agentCareer";
import { Club } from "../../types";
import { CLUBS } from "../../data/db";
import { SEPTEMBER_2026_ROSTER } from "../../data/september2026Roster";
import {
  generateProceduralPlayer,
  generateRealisticContract,
} from "../../engine/AgentCareerEngine";
import { respondToRivalThreat } from "../../engine/AgentPhase3Engine";
import { formatPersonalityTag } from "../../engine/IndustryCharactersEngine";
import {
  Trophy,
  Star,
  ShieldAlert,
  Award,
  Users,
  DollarSign,
  TrendingUp,
  Briefcase,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  Sparkles,
  ChevronRight,
  Shield,
  Eye,
  UserPlus,
} from "lucide-react";
import ClubLogo from "../ClubLogo";

interface Props {
  agent: AgentProfileState;
  clients: AgentClient[];
  rivals: RivalAgentState[];
  currentYear?: number;
  poachCooldowns?: Record<string, number>;
  saveState?: AgentCareerSave;
  onUpdateSave?: (next: AgentCareerSave) => void;
  onPoachClientSuccess?: (newClient: AgentClient, rivalAgencyName: string) => void;
  onPoachFailed?: (targetId: string, rivalAgencyName: string, targetName: string) => void;
  onDefendClient?: (clientId: string, bonusCost: number, trustGain: number) => void;
}

interface RivalClientTarget {
  id: string;
  name: string;
  age: number;
  position: string;
  ovr: number;
  clubName: string;
  marketValue: number;
  currentWage: number;
  yearsLeft: number;
  unhappyReason: string;
  poachDifficulty: "EASY" | "MEDIUM" | "HARD";
}

const resolveRealClub = (clubName: string): Club => {
  const norm = clubName.trim().toLowerCase();
  const exact = CLUBS.find((c) => c.name.toLowerCase() === norm);
  if (exact) return exact;
  const partial = CLUBS.find(
    (c) => c.name.toLowerCase().includes(norm) || norm.includes(c.name.toLowerCase())
  );
  if (partial) return partial;
  return {
    id: `club_${norm.replace(/\s+/g, "_")}`,
    name: clubName,
    league: "European Top Flight",
    reputation: 79,
    tier: 2,
  };
};

export const AgentRivalAgencyLeaderboard: React.FC<Props> = ({
  agent,
  clients,
  rivals,
  currentYear = 2026,
  poachCooldowns = {},
  saveState,
  onUpdateSave,
  onPoachClientSuccess,
  onPoachFailed,
  onDefendClient,
}) => {
  const activeClients = clients.filter((c) => c.status === "ACTIVE");
  const totalUserClientValue = activeClients.reduce((acc, c) => acc + c.marketValue, 0);

  const [selectedRival, setSelectedRival] = useState<any | null>(null);
  const [poachModalTarget, setPoachModalTarget] = useState<RivalClientTarget | null>(null);
  const [poachPitch, setPoachPitch] = useState<string>("TRANSFER");
  const [poachResult, setPoachResult] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const phase3Agencies = saveState?.competingAgencies || [];
  const phase3RivalAgents = saveState?.rivalIndividualAgents || [];
  const activeMarketThreats = (saveState?.rivalMarketThreats || []).filter((t) => t.status === "ACTIVE");

  const handleThreatAction = (
    threatId: string,
    action: "MATCH_TERMS" | "RENEW_BOND" | "PITCH_CLUB_LINK" | "CONCEDE",
  ) => {
    if (!saveState || !onUpdateSave) return;
    const res = respondToRivalThreat(saveState, threatId, action);
    onUpdateSave(res.updatedSave);
    setFeedback(res.message);
    setTimeout(() => setFeedback(null), 5000);
  };

  useEffect(() => {
    if (!selectedRival && !poachModalTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (poachModalTarget) setPoachModalTarget(null);
        else if (selectedRival) setSelectedRival(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedRival, poachModalTarget]);

  // Generate representable clients from real DB roster for Phase 3 agencies, with legacy fallback
  const getRivalClients = (agencyName: string, profile?: CompetingAgencyProfile): RivalClientTarget[] => {
    const existingNames = new Set(clients.map((c) => c.name.trim().toLowerCase()));
    if (profile && profile.notableClientIds.length > 0) {
      const dbTargets: RivalClientTarget[] = [];
      for (const pid of profile.notableClientIds.slice(0, 4)) {
        const dbPlayer = SEPTEMBER_2026_ROSTER.find((p) => p.name === pid);
        if (!dbPlayer || existingNames.has(dbPlayer.name.trim().toLowerCase())) continue;
        dbTargets.push({
          id: `sep26_${dbPlayer.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
          name: dbPlayer.name,
          age: dbPlayer.ageSep2026,
          position: dbPlayer.position,
          ovr: dbPlayer.ovr,
          clubName: dbPlayer.club,
          marketValue: Math.max(1, Number((dbPlayer.marketValue || 5).toFixed(1))),
          currentWage: Math.max(2, Math.round(dbPlayer.weeklyWage || 12)),
          yearsLeft: Math.max(1, dbPlayer.contractYearsLeft || 2),
          unhappyReason: `Seeking stronger European pathway and sharper commercial terms than ${profile.name} currently delivers.`,
          poachDifficulty: dbPlayer.ovr >= 82 ? "HARD" : dbPlayer.ovr >= 74 ? "MEDIUM" : "EASY",
        });
      }
      if (dbTargets.length > 0) return dbTargets;
    }
    let baseList: RivalClientTarget[] = [];

    if (agencyName.includes("Gestifute") || agencyName.includes("Mendes")) {
      baseList = [
        {
          id: "rc_1",
          name: "Diogo Ferreira",
          age: 21,
          position: "RW",
          ovr: 81,
          clubName: "Benfica",
          marketValue: 38,
          currentWage: 45,
          yearsLeft: 2,
          unhappyReason: "Wants immediate move to Premier League; feels Mendes is prioritizing older superstars.",
          poachDifficulty: "MEDIUM",
        },
        {
          id: "rc_2",
          name: "Goncalo Ramos Jr.",
          age: 23,
          position: "ST",
          ovr: 83,
          clubName: "Sporting CP",
          marketValue: 48,
          currentWage: 60,
          yearsLeft: 1,
          unhappyReason: "Contract expiring next summer; agency hasn't secured agreed buyout terms.",
          poachDifficulty: "EASY",
        },
      ];
    } else if (agencyName.includes("Stellar") || agencyName.includes("Barnett")) {
      baseList = [
        {
          id: "rc_3",
          name: "Declan Evans",
          age: 20,
          position: "CM",
          ovr: 79,
          clubName: "Aston Villa",
          marketValue: 32,
          currentWage: 35,
          yearsLeft: 3,
          unhappyReason: "Desires higher commercial brand exposure and European spotlight.",
          poachDifficulty: "MEDIUM",
        },
        {
          id: "rc_4",
          name: "Harvey Thorne",
          age: 19,
          position: "LB",
          ovr: 77,
          clubName: "Brighton",
          marketValue: 24,
          currentWage: 25,
          yearsLeft: 1,
          unhappyReason: "Stuck on academy youth wage while playing regular first team minutes.",
          poachDifficulty: "EASY",
        },
      ];
    } else {
      baseList = [
        {
          id: "rc_5",
          name: "Luka Novak",
          age: 22,
          position: "CAM",
          ovr: 80,
          clubName: "RB Leipzig",
          marketValue: 35,
          currentWage: 50,
          yearsLeft: 2,
          unhappyReason: "Frustrated with current agent's cut and lack of Champions League suitor interest.",
          poachDifficulty: "MEDIUM",
        },
        {
          id: "rc_6",
          name: "Mateo Pellegrini",
          age: 21,
          position: "CB",
          ovr: 79,
          clubName: "Atalanta",
          marketValue: 29,
          currentWage: 38,
          yearsLeft: 1,
          unhappyReason: "Seeking top-tier Serie A move after breakout defensive campaign.",
          poachDifficulty: "EASY",
        },
      ];
    }

    // Add a dynamic season-specific target so rival rosters stay fresh across 20+ seasons
    const seasonSeed = currentYear - 2026;
    if (seasonSeed > 0) {
      const dynFirst = ["Tiago", "Enzo", "Kieran", "Florian", "Xavi", "Kenan", "Nico", "Rayan"];
      const dynLast = ["Varela", "Cardozo", "Gallagher", "Brandt", "Simons", "Yildiz", "Paz", "Cherki"];
      const agencyHash = agencyName.length;
      const dynName = `${dynFirst[(seasonSeed + agencyHash) % dynFirst.length]} ${dynLast[(seasonSeed * 3 + agencyHash) % dynLast.length]}`;
      baseList.push({
        id: `rc_dyn_${currentYear}_${agencyHash}`,
        name: dynName,
        age: 19 + (seasonSeed % 4),
        position: ["ST", "CAM", "RW", "CM"][(seasonSeed + agencyHash) % 4],
        ovr: 78 + (seasonSeed % 6),
        clubName: ["Porto", "Ajax", "Borussia Dortmund", "Monaco"][(seasonSeed + agencyHash) % 4],
        marketValue: 28 + (seasonSeed % 6) * 5,
        currentWage: 35 + (seasonSeed % 5) * 8,
        yearsLeft: 1 + (seasonSeed % 2),
        unhappyReason: "Looking for an ambitious agency to broker a move to a Champions League contender.",
        poachDifficulty: seasonSeed % 2 === 0 ? "EASY" : "MEDIUM",
      });
    }

    return baseList.filter((t) => !existingNames.has(t.name.trim().toLowerCase()));
  };

  // Check if any user clients are currently at risk of being poached
  const clientsAtRisk = activeClients.filter(
    (c) => c.trustWithAgent < 45 || c.contract.yearsLeft <= 1 || c.emotionalState === "Unhappy"
  );

  // Combine user agency with Phase 3 competing agencies (or legacy rivals) and sort by value/reputation
  const userReputation = saveState?.reputationBreakdown?.overall ?? agent.reputation;
  const rivalRows = phase3Agencies.length > 0
    ? phase3Agencies.map((ca) => ({
        id: ca.id,
        name: `${ca.hqCity}, ${ca.hqCountry}`,
        agencyName: ca.name,
        avatarIcon: ca.tier === "MAJOR_INTERNATIONAL" ? "🏛️" : ca.tier === "RECOGNIZED_INTERNATIONAL" ? "🌐" : "🏢",
        reputationStars: Math.max(1, Math.min(5, Math.round(ca.reputation / 20))),
        clientCount: ca.clientCount,
        totalClientValue: ca.totalClientValueM,
        specialization: ca.specialisations.join(" · "),
        isUser: false,
        relationship: `Influence ${ca.negotiationInfluence}/100 · €${ca.financialStrengthM}M`,
        notableClients: ca.notableClientIds
          .map((pid) => SEPTEMBER_2026_ROSTER.find((p) => p.name === pid)?.name || pid)
          .filter((n): n is string => Boolean(n))
          .slice(0, 3),
        philosophy: `${ca.businessHistory.join(" ")} Operating in ${ca.operatingRegions.join(", ")}.`,
        phase3Profile: ca,
      }))
    : rivals.map((r) => ({
        id: r.id,
        name: r.name,
        agencyName: r.agencyName,
        avatarIcon: r.avatarIcon,
        reputationStars: r.reputationStars,
        clientCount: r.clientCount,
        totalClientValue: r.totalClientValue,
        specialization: r.specialization,
        isUser: false,
        relationship: r.relationshipWithUser,
        notableClients: r.notableClients,
        philosophy: r.specialization || "Global transfer empire & ruthless boardroom negotiators.",
        phase3Profile: undefined as CompetingAgencyProfile | undefined,
      }));

  const allAgencies = [
    {
      id: "user_agency",
      name: `${saveState?.agencyBranding?.headquartersCity || "HQ"} · ${agent.name}`,
      agencyName: agent.agencyName,
      avatarIcon: "⭐",
      reputationStars: Math.max(1, Math.min(5, Math.round(userReputation / 20))),
      clientCount: activeClients.length,
      totalClientValue: totalUserClientValue,
      specialization: agent.identityTitle,
      isUser: true,
      relationship: `You (Rep ${userReputation}/100)`,
      notableClients: activeClients.slice(0, 3).map((c) => c.name),
      philosophy: "Player-first personalized career architect & commercial powerhouse.",
      phase3Profile: undefined as CompetingAgencyProfile | undefined,
    },
    ...rivalRows,
  ].sort((a, b) => b.totalClientValue - a.totalClientValue);

  const handleExecutePoach = () => {
    if (!poachModalTarget || !selectedRival) return;
    if ((poachCooldowns[poachModalTarget.id] || 0) > 0) return;

    let successChance = 0.55;
    if (poachModalTarget.poachDifficulty === "EASY") successChance = 0.85;
    if (poachModalTarget.poachDifficulty === "HARD") successChance = 0.35;

    // Pitch modifiers
    if (poachPitch === "WAGES" && poachModalTarget.unhappyReason.toLowerCase().includes("wage")) {
      successChance += 0.2;
    }
    if (poachPitch === "TRANSFER" && poachModalTarget.unhappyReason.toLowerCase().includes("move")) {
      successChance += 0.2;
    }

    const roll = Math.random();
    if (roll <= successChance) {
      // Success!
      setPoachResult("SUCCESS");

      const realClub = resolveRealClub(poachModalTarget.clubName);

      const basePlayer = generateProceduralPlayer(currentYear, {
        forcedPosition: poachModalTarget.position,
        forcedAge: poachModalTarget.age,
      });

      const fullContract = generateRealisticContract(poachModalTarget.ovr, poachModalTarget.age, realClub.tier || 1);
      fullContract.wage = poachModalTarget.currentWage;
      fullContract.yearsLeft = poachModalTarget.yearsLeft;

      const newClient: AgentClient = {
        ...basePlayer,
        id: `poached_${Date.now()}_${poachModalTarget.id}`,
        name: poachModalTarget.name,
        club: realClub,
        contract: fullContract,
        salary: poachModalTarget.currentWage,
        marketValue: poachModalTarget.marketValue,
        ovr: poachModalTarget.ovr,
        potential: Math.min(94, poachModalTarget.ovr + 6),
        form: "good",
        peakAge: 27,
        retireAge: 35,
        personality: "Ambitious",
        personalityTraits: {
          ambition: 85,
          loyalty: 60,
          moneyMotivation: 75,
          patience: 50,
          riskTaking: 65,
          professionalism: 80,
          ego: 70,
          familyImportance: 80,
          pressureHandling: 75,
          mediaPersonality: "Charismatic",
        },
        emotionalState: "Ecstatic",
        trustStage: "New Relationship",
        playingStyle: "Dynamic Playmaker",
        careerGoals: ["Win UEFA Champions League", "Become National Team Starter"],
        trustWithAgent: 75,
        happiness: 85,
        relationshipStatus: "Loyal",
        promises: [
          {
            id: makeUniqueId("prom_poach"),
            type:
              poachPitch === "TRANSFER"
                ? "TRANSFER_MOVE"
                : poachPitch === "WAGES"
                ? "HIGH_SALARY"
                : "BRAND_SPONSORSHIP",
            targetYear: currentYear + 1,
            status: "PENDING",
          },
        ],
        seasons: [],
        transferHistory: [],
        injuryHistory: [],
        trophyCabinet: [],
        awardsWon: [],
        endorsements: [],
        developmentPlan: "BALANCED",
        isRealPlayer: false,
        discoveredYear: currentYear,
        signedWithAgentYear: currentYear,
        agentCommissionCut: 10,
        status: "ACTIVE",
      };

      if (onPoachClientSuccess) {
        onPoachClientSuccess(newClient, selectedRival.agencyName);
      }

      setFeedback(
        `💥 SENSATIONAL COUP! ${poachModalTarget.name} has officially fired ${selectedRival.agencyName} and signed with ${agent.agencyName}!`
      );
      setTimeout(() => setFeedback(null), 6000);
    } else {
      // Failed — trigger cooldown and escalate rival hostility
      setPoachResult("FAILED");
      if (onPoachFailed) {
        onPoachFailed(poachModalTarget.id, selectedRival.agencyName, poachModalTarget.name);
      }
      setFeedback(
        `❌ Poaching attempt leaked! ${selectedRival.agencyName} found out, locked ${poachModalTarget.name} down for 30 days, and declared fierce rivalry.`
      );
      setTimeout(() => setFeedback(null), 5000);
    }
  };

  return (
    <div id="rival-agencies-view" className="space-y-6">
      {/* Header */}
      <div className="p-5 sm:p-6 rounded-2xl paper-darker border border-[var(--border-color)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 uppercase tracking-widest font-mono">
              GLOBAL POWER STRUGGLE
            </span>
          </div>
          <h2 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2 mt-1">
            <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-400" /> Super-Agent Leaderboard & Rival Warfare
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Track agency market valuation, monitor rival maneuvers, poach disgruntled stars from competitors, and defend your own talent.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="paper-bg px-4 py-2.5 rounded-xl border border-[var(--border-color)] text-right">
            <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Your Global Standing</span>
            <span className="text-sm font-black text-amber-700 dark:text-amber-400 font-mono tabular-nums">
              Rank #{allAgencies.findIndex((a) => a.isUser) + 1} in the World
            </span>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-md">
          <Sparkles className="w-4 h-4 shrink-0" />
          {feedback}
        </div>
      )}

      {/* Phase 3: Active Rival Market Threats (Client Poaching & Prospect Contests) */}
      {activeMarketThreats.length > 0 && saveState && onUpdateSave && (
        <div className="border border-rose-500/40 bg-rose-500/8 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Active Rival Agent Approaches ({activeMarketThreats.length})
            </h4>
            <span className="text-[11px] font-mono text-[var(--text-secondary)]">
              Respond directly to protect mandates & prospects
            </span>
          </div>
          <div className="space-y-2.5">
            {activeMarketThreats.map((threat) => (
              <div key={threat.id} className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[var(--text-primary)]">
                      {threat.playerName} · {threat.clubName}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                      {threat.rivalAgentName} ({threat.rivalAgencyName}) · Offered {threat.commissionOfferedPct}% fee · {threat.threatLevel} PRIORITY
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                    {Math.max(0, threat.expiresDay - (saveState.daysAdvanced || 0))}d left
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">{threat.rivalOfferSummary}</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleThreatAction(threat.id, "MATCH_TERMS")}
                    className="px-3 py-1.5 text-[11px] font-bold bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
                  >
                    Match {threat.commissionOfferedPct}% Fee
                  </button>
                  <button
                    type="button"
                    onClick={() => handleThreatAction(threat.id, "RENEW_BOND")}
                    className="px-3 py-1.5 text-[11px] font-semibold border border-[var(--border-color)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    Personal Trust Summit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleThreatAction(threat.id, "PITCH_CLUB_LINK")}
                    className="px-3 py-1.5 text-[11px] font-semibold border border-[var(--border-color)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    Pitch Club Network
                  </button>
                  <button
                    type="button"
                    onClick={() => handleThreatAction(threat.id, "CONCEDE")}
                    className="px-3 py-1.5 text-[11px] font-semibold border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    Concede
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Agency Defense Warnings (If Any) */}
      {clientsAtRisk.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-rose-700 dark:text-rose-400 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-500" />
              Intelligence Warning: Rival Agents Sniffing Around Your Roster ({clientsAtRisk.length})
            </h4>
            <span className="text-[10px] text-rose-700 dark:text-rose-400 font-mono">Low Trust / Expiring Contracts</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {clientsAtRisk.map((client) => {
              const canAffordDefense = agent.funds >= 25000;
              return (
                <div
                  key={client.id}
                  className="p-3 rounded-xl paper-bg border border-rose-500/30 flex items-center justify-between text-xs gap-2"
                >
                  <div>
                    <span className="font-bold text-[var(--text-primary)] block">{client.name}</span>
                    <span className="text-[10px] text-[var(--text-muted)] font-mono tabular-nums">
                      Trust: {client.trustWithAgent}% • {client.contract.yearsLeft}y left
                    </span>
                  </div>
                  <button
                    disabled={!canAffordDefense}
                    title={canAffordDefense ? "Host crisis summit (-€25,000, +15 trust)" : "Requires €25,000 in agency funds"}
                    onClick={() => {
                      if (!canAffordDefense) {
                        setFeedback("Insufficient agency funds: defending a client requires €25,000.");
                        setTimeout(() => setFeedback(null), 4000);
                        return;
                      }
                      if (onDefendClient) {
                        onDefendClient(client.id, 25, 15);
                        setFeedback(`🛡️ Hosted luxury dinner & crisis summit with ${client.name} (-€25k)! Trust boosted by +15, rival agents repelled!`);
                        setTimeout(() => setFeedback(null), 4000);
                      }
                    }}
                    className={`px-3 min-h-[44px] py-2 rounded-lg border font-bold text-xs transition-colors shrink-0 ${
                      canAffordDefense
                        ? "bg-rose-500/20 hover:bg-rose-500/30 border-rose-500/40 text-rose-700 dark:text-rose-300"
                        : "bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-muted)] opacity-60 cursor-not-allowed"
                    }`}
                  >
                    Defend Client (-€25k)
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="paper-darker border border-[var(--border-color)] rounded-2xl p-5 overflow-hidden shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
          <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
            Click any rival agency to inspect their talent & launch covert poaching operations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[var(--text-muted)] border-b border-[var(--border-color)] uppercase tracking-wider text-[10px]">
                <th className="pb-3 px-3">Rank</th>
                <th className="pb-3 px-3">Agency & Principal</th>
                <th className="pb-3 px-3">Prestige</th>
                <th className="pb-3 px-3">Clients</th>
                <th className="pb-3 px-3">Total Value</th>
                <th className="pb-3 px-3">Notable Clients</th>
                <th className="pb-3 px-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)] font-medium">
              {allAgencies.map((agency, idx) => (
                <tr
                  key={agency.id}
                  onClick={() => !agency.isUser && setSelectedRival(agency)}
                  className={`transition-colors cursor-pointer ${
                    agency.isUser
                      ? "bg-amber-500/10 ring-1 ring-inset ring-amber-500/50 font-bold cursor-default"
                      : "hover:paper-bg"
                  }`}
                >
                  <td className="py-4 px-3">
                    <span
                      className={`font-mono text-sm font-black ${
                        idx === 0
                          ? "text-amber-600 dark:text-amber-400"
                          : idx === 1
                          ? "text-[var(--text-secondary)]"
                          : idx === 2
                          ? "text-amber-700 dark:text-amber-500"
                          : "text-[var(--text-muted)]"
                      }`}
                    >
                      #{idx + 1}
                    </span>
                  </td>

                  <td className="py-4 px-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{agency.avatarIcon}</span>
                      <div>
                        <span
                          className={`block font-bold text-sm ${
                            agency.isUser ? "text-amber-700 dark:text-amber-400" : "text-[var(--text-primary)]"
                          }`}
                        >
                          {agency.agencyName}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">{agency.name}</span>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-3">
                    <div className="flex items-center gap-0.5 text-amber-500 dark:text-amber-400">
                      {Array.from({ length: agency.reputationStars }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-500 dark:fill-amber-400" />
                      ))}
                    </div>
                  </td>

                  <td className="py-4 px-3 font-mono tabular-nums text-[var(--text-secondary)]">
                    {agency.clientCount} Players
                  </td>

                  <td className="py-4 px-3 font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                    €{agency.totalClientValue.toFixed(1)}M
                  </td>

                  <td className="py-4 px-3 text-[var(--text-muted)] text-[11px]">
                    <div>
                      {agency.notableClients.length > 0
                        ? agency.notableClients.join(", ")
                        : "Developing Talents"}
                    </div>
                    {agency.phase3Profile?.recentMoveSummary && (
                      <div className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                        {agency.phase3Profile.financialHealth ? `${agency.phase3Profile.financialHealth} · ` : ""}
                        {agency.phase3Profile.recentMoveSummary}
                      </div>
                    )}
                  </td>

                  <td className="py-4 px-3">
                    {agency.isUser ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                        You
                      </span>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRival(agency);
                        }}
                        className="px-3 min-h-[44px] py-1.5 rounded-lg paper-bg hover:border-amber-500/50 border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-amber-500" />
                        Inspect
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Phase 3: Rival Individual Agents Directory (Personalities, Club Ties & Persistent Memory) */}
      {phase3RivalAgents.length > 0 && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
              <Users className="w-4 h-4 text-[var(--accent-primary)]" />
              Active Rival Individual Agents ({phase3RivalAgents.length})
            </div>
            <span className="text-[11px] font-mono text-[var(--text-secondary)]">
              Independent personalities, commission models &amp; interaction memory
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-[var(--border-color)]">
            {phase3RivalAgents.map((ra) => (
              <div key={ra.id} className="p-4 bg-[var(--bg-primary)] space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-[var(--text-primary)]">
                      {ra.name} · <span className="text-[var(--accent-primary)]">{ra.agencyName}</span>
                    </div>
                    <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                      {formatPersonalityTag(ra.personality)} · Rep {ra.reputation} · Fee {ra.commissionDiscountPct}% · Relation {ra.relationshipWithUser}/100
                    </div>
                  </div>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  Speciality: <strong className="text-[var(--text-primary)]">{ra.speciality}</strong> · Clubs: {ra.clubConnections.join(", ")}
                </div>
                {ra.memoryLog.length > 0 && (
                  <div className="text-[11px] font-mono text-[var(--text-muted)] border-t border-[var(--border-color)] pt-1.5">
                    Memory: {ra.memoryLog[0].summary}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rival Agency Inspection Drawer / Modal */}
      {selectedRival && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4 animate-fade-in">
          <div className="paper-darker rounded-t-3xl sm:rounded-2xl border border-[var(--border-color)] shadow-2xl max-w-2xl w-full p-5 sm:p-6 space-y-5 animate-scale-up max-h-[92vh] overflow-y-auto pb-safe">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedRival.avatarIcon}</span>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 font-mono">
                    Rival Intelligence Dossier
                  </span>
                  <h3 className="text-xl font-black text-[var(--text-primary)]">
                    {selectedRival.agencyName}
                  </h3>
                  <span className="text-xs text-[var(--text-muted)]">
                    {selectedRival.phase3Profile
                      ? `${selectedRival.phase3Profile.hqCity}, ${selectedRival.phase3Profile.hqCountry} · ${selectedRival.phase3Profile.employeeCount} Staff · Influence ${selectedRival.phase3Profile.negotiationInfluence}/100`
                      : `Led by ${selectedRival.name}`}
                  </span>
                </div>
              </div>

              <div className="text-right font-mono tabular-nums">
                <span className="text-[10px] text-[var(--text-muted)] block uppercase">Portfolio Value</span>
                <span className="text-base font-black text-emerald-700 dark:text-emerald-400">
                  €{selectedRival.totalClientValue.toFixed(1)}M
                </span>
              </div>
            </div>

            {/* Agency Philosophy & Club Relationships */}
            <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] text-xs text-[var(--text-secondary)] space-y-2">
              <div>
                <strong className="text-[var(--text-primary)] block mb-1">Agency M.O. &amp; Track Record:</strong>
                {selectedRival.philosophy}
              </div>
              {selectedRival.phase3Profile && (
                <div className="pt-2 border-t border-[var(--border-color)] flex flex-wrap gap-3 text-[11px] font-mono">
                  <span>Capital: €{selectedRival.phase3Profile.financialStrengthM}M</span>
                  <span>·</span>
                  <span>
                    Key Club Ties:{" "}
                    {selectedRival.phase3Profile.clubRelationships
                      .map((cr: any) => `${cr.clubName} (${cr.strength})`)
                      .join(", ")}
                  </span>
                </div>
              )}
            </div>

            {/* Targetable Clients */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />
                  Targetable Clients (Poaching Opportunities)
                </h4>
                <span className="text-[10px] text-amber-700 dark:text-amber-400 font-mono">Tap up disgruntled stars</span>
              </div>

              <div className="space-y-2">
                {getRivalClients(selectedRival.agencyName, selectedRival.phase3Profile).map((target) => {
                  const cooldownDays = poachCooldowns[target.id] || 0;
                  return (
                    <div
                      key={target.id}
                      className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] hover:border-amber-500/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-black text-sm text-[var(--text-primary)]">{target.name}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 font-mono tabular-nums">
                            {target.ovr} OVR • {target.position}
                          </span>
                          <span className="text-[10px] text-[var(--text-muted)]">{target.clubName}</span>
                        </div>
                        <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 italic">
                          "{target.unhappyReason}"
                        </p>
                      </div>

                      <button
                        disabled={cooldownDays > 0}
                        onClick={() => {
                          setPoachModalTarget(target);
                          setPoachResult(null);
                        }}
                        className={`px-3.5 min-h-[44px] py-2 rounded-xl font-black text-xs shrink-0 flex items-center justify-center gap-1.5 ${
                          cooldownDays > 0
                            ? "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)] opacity-70 cursor-not-allowed"
                            : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-md shadow-amber-500/20"
                        }`}
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        {cooldownDays > 0 ? `Cooldown (${cooldownDays}d)` : "Approach Player"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => setSelectedRival(null)}
              className="w-full min-h-[44px] py-2.5 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              Close Dossier
            </button>
          </div>
        </div>
      )}

      {/* Poaching Negotiation Pitch Modal */}
      {poachModalTarget && selectedRival && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4 animate-fade-in">
          <div className="paper-darker rounded-t-3xl sm:rounded-2xl border-2 border-amber-500/60 shadow-2xl max-w-lg w-full p-5 sm:p-6 space-y-5 animate-scale-up max-h-[92vh] overflow-y-auto pb-safe">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3 gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-500 font-mono">
                  Covert Midnight Meeting
                </span>
                <h3 className="text-xl font-black text-[var(--text-primary)]">
                  Poach {poachModalTarget.name}
                </h3>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-amber-600 dark:text-amber-400 font-mono shrink-0">
                {poachModalTarget.poachDifficulty} DIFFICULTY
              </span>
            </div>

            <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] text-xs space-y-1">
              <span className="text-[var(--text-muted)] block">Current Representation:</span>
              <span className="font-bold text-[var(--text-primary)]">{selectedRival.agencyName}</span>
              <p className="text-rose-600 dark:text-rose-400 text-[11px] pt-1">
                Player frustration: "{poachModalTarget.unhappyReason}"
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--text-primary)] block">
                Select Your Core Pitch Strategy:
              </label>

              <div className="space-y-2">
                {[
                  {
                    id: "TRANSFER",
                    title: "Guarantee European Blockbuster Move",
                    desc: "Promise an immediate priority transfer to an elite Champions League side.",
                  },
                  {
                    id: "WAGES",
                    title: "Mega-Wage Contract Renegotiation",
                    desc: "Pledge to extract 50%+ salary hike or activate their release buyout.",
                  },
                  {
                    id: "COMMERCIAL",
                    title: "Global Commercial & Boot Deal Retainer",
                    desc: "Promise signature Nike/Adidas boot deal and billboard campaigns.",
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setPoachPitch(opt.id)}
                    className={`w-full p-3 min-h-[44px] rounded-xl border text-left transition-all ${
                      poachPitch === opt.id
                        ? "bg-amber-500/15 border-amber-500 shadow-md"
                        : "paper-bg hover:border-[var(--theme-accent)] border-[var(--border-color)]"
                    }`}
                  >
                    <span className="font-black text-xs text-[var(--text-primary)] block">
                      {opt.title}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] mt-0.5 block">
                      {opt.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {poachResult === "SUCCESS" && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold text-center">
                🎉 Pitch Accepted! Player fired their agent and signed with you!
              </div>
            )}

            {poachResult === "FAILED" && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs font-bold text-center">
                ❌ Pitch Rejected! Player decided to remain loyal for now.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setPoachModalTarget(null)}
                className="min-h-[44px] py-3 px-4 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-muted)]"
              >
                Cancel & Withdraw
              </button>

              <button
                onClick={handleExecutePoach}
                disabled={poachResult === "SUCCESS" || poachResult === "FAILED"}
                className="min-h-[44px] py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-4 h-4" />
                Deliver Poaching Pitch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
