import React, { useState, useEffect } from "react";
import { AgentCareerSave, AgentClient } from "../../types/agentCareer";
import { Club } from "../../types";
import {
  Clock,
  Flame,
  PhoneCall,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
  FileCheck,
  TrendingUp,
  DollarSign,
  Sparkles,
  Zap,
  ArrowRightLeft,
} from "lucide-react";
import ClubLogo from "../ClubLogo";

interface Props {
  saveState: AgentCareerSave;
  onClose: () => void;
  onCompleteTransfer: (
    clientId: string,
    toClub: Club,
    fee: number,
    wage: number,
    commission: number
  ) => void;
}

interface DeadlineBid {
  id: string;
  client: AgentClient;
  biddingClub: { name: string; league: string; budget: number };
  fee: number; // in Millions €
  wage: number; // in thousands €/week
  contractYears: number;
  urgency: "HIGH" | "PANIC" | "MEGA_OFFER";
  managerQuote: string;
  deadlineHoursLeft: number; // e.g. 8h, 4h, 1h
}

export const AgentDeadlineDayFrenzyModal: React.FC<Props> = ({
  saveState,
  onClose,
  onCompleteTransfer,
}) => {
  const activeClients = saveState.clients.filter((c) => c.status === "ACTIVE");

  // Deadline clock state (countdown from 12 to 0 hours remaining)
  const [hoursLeft, setHoursLeft] = useState<number>(12);
  const [minutesLeft, setMinutesLeft] = useState<number>(0);
  const [isTickActive, setIsTickActive] = useState<boolean>(true);

  // Incoming bids queue
  const [bids, setBids] = useState<DeadlineBid[]>([]);
  const [currentBidIndex, setCurrentBidIndex] = useState<number>(0);
  const [fabrizioTweets, setFabrizioTweets] = useState<string[]>([
    "🚨 EXCLUSIVE: Transfer Deadline Day begins! Agents across Europe in non-stop phone meetings. Massive moves brewing before 23:00 CET! ⏳",
  ]);

  // Current stage in the deal: "OFFER" | "PANIC_NEGOTIATE" | "MEDICAL" | "FAX_MACHINE" | "HERE_WE_GO"
  const [dealStage, setDealStage] = useState<
    "OFFER" | "PANIC_NEGOTIATE" | "MEDICAL" | "FAX_MACHINE" | "HERE_WE_GO"
  >("OFFER");

  const [counterFee, setCounterFee] = useState<number>(0);
  const [counterWage, setCounterWage] = useState<number>(0);
  const [agentBonusFee, setAgentBonusFee] = useState<number>(0);
  const [completedDealsCount, setCompletedDealsCount] = useState<number>(0);
  const [totalCommissionEarned, setTotalCommissionEarned] = useState<number>(0);
  const [transferredClientIds, setTransferredClientIds] = useState<string[]>([]);
  const [squeezeFeedback, setSqueezeFeedback] = useState<string | null>(null);

  // Generate realistic, tier-appropriate deadline bids based on user clients
  useEffect(() => {
    const eliteClubs = [
      { name: "Chelsea", league: "Premier League", budget: 120, minOvr: 78 },
      { name: "Paris Saint-Germain", league: "Ligue 1", budget: 140, minOvr: 80 },
      { name: "Manchester United", league: "Premier League", budget: 95, minOvr: 77 },
      { name: "Bayern Munich", league: "Bundesliga", budget: 90, minOvr: 80 },
      { name: "Real Madrid", league: "La Liga", budget: 130, minOvr: 82 },
      { name: "Arsenal", league: "Premier League", budget: 85, minOvr: 79 },
      { name: "Juventus", league: "Serie A", budget: 70, minOvr: 76 },
      { name: "Newcastle United", league: "Premier League", budget: 80, minOvr: 74 },
      { name: "Aston Villa", league: "Premier League", budget: 60, minOvr: 73 },
      { name: "Al-Hilal", league: "Saudi Pro League", budget: 150, minOvr: 75 },
    ];
    const developmentalClubs = [
      { name: "Brighton & Hove Albion", league: "Premier League", budget: 40, minOvr: 62 },
      { name: "Brentford", league: "Premier League", budget: 35, minOvr: 62 },
      { name: "Feyenoord", league: "Eredivisie", budget: 25, minOvr: 60 },
      { name: "Benfica", league: "Primeira Liga", budget: 45, minOvr: 64 },
      { name: "RB Leipzig", league: "Bundesliga", budget: 55, minOvr: 66 },
      { name: "Real Sociedad", league: "La Liga", budget: 35, minOvr: 65 },
      { name: "Atalanta", league: "Serie A", budget: 40, minOvr: 65 },
      { name: "Lille OSC", league: "Ligue 1", budget: 30, minOvr: 61 },
    ];

    const generated: DeadlineBid[] = [];

    activeClients.forEach((client, idx) => {
      const pool = client.ovr >= 76 ? eliteClubs : developmentalClubs;
      const eligible = pool.filter((c) => c.name.toLowerCase() !== (client.club?.name || "").toLowerCase());
      const start = idx % Math.max(1, eligible.length - 1);
      const suitors = eligible.slice(start, start + 2);

      suitors.forEach((suitor, sIdx) => {
        const premiumMultiplier = 1.12 + sIdx * 0.1;
        const baseValue = Math.max(0.8, client.marketValue || 1.5);
        const fee = Number(Math.max(0.8, baseValue * premiumMultiplier).toFixed(1));
        const wage = Math.max(Math.round((client.salary || 5) * 1.25), (client.salary || 5) + 4);

        generated.push({
          id: `bid_${client.id}_${suitor.name}`,
          client,
          biddingClub: suitor,
          fee,
          wage,
          contractYears: 5,
          urgency: sIdx === 0 ? "PANIC" : "MEGA_OFFER",
          managerQuote: `"We lost our starter to an ACL tear yesterday. We need ${client.name} immediately—we're prepared to move fast before midnight!"`,
          deadlineHoursLeft: Math.max(1, 10 - sIdx * 3),
        });
      });
    });

    setBids(generated);
    if (generated.length > 0) {
      const rate = (generated[0].client.agentCommissionCut || 10) / 100;
      setCounterFee(generated[0].fee);
      setCounterWage(generated[0].wage);
      setAgentBonusFee(Number((generated[0].fee * rate).toFixed(2)));
    }
  }, []);

  // Timer tick effect to create urgency
  useEffect(() => {
    if (!isTickActive || hoursLeft <= 0) return;

    const timer = setInterval(() => {
      setMinutesLeft((prevM) => {
        if (prevM <= 0) {
          setHoursLeft((prevH) => {
            if (prevH <= 1) {
              setIsTickActive(false);
              return 0;
            }
            return prevH - 1;
          });
          return 55;
        }
        return prevM - 5;
      });
    }, 2800);

    return () => clearInterval(timer);
  }, [isTickActive, hoursLeft]);

  const currentBid = bids[currentBidIndex];
  const currentCommissionRate = ((currentBid?.client?.agentCommissionCut || 10) / 100);

  const handleNextBid = () => {
    setSqueezeFeedback(null);
    // Find the next queued bid whose client has NOT already transferred this deadline day
    let nextIdx = currentBidIndex + 1;
    while (nextIdx < bids.length && transferredClientIds.includes(bids[nextIdx].client.id)) {
      nextIdx++;
    }
    if (nextIdx < bids.length) {
      const nextRate = (bids[nextIdx].client.agentCommissionCut || 10) / 100;
      setCurrentBidIndex(nextIdx);
      setDealStage("OFFER");
      setCounterFee(bids[nextIdx].fee);
      setCounterWage(bids[nextIdx].wage);
      setAgentBonusFee(Number((bids[nextIdx].fee * nextRate).toFixed(2)));
    } else {
      onClose();
    }
  };

  const handleStartPanicNegotiation = () => {
    setSqueezeFeedback(null);
    setDealStage("PANIC_NEGOTIATE");
    setFabrizioTweets((prev) => [
      `🚨 Talks progressing fast! ${currentBid.biddingClub.name} in direct contact with ${currentBid.client.name}'s agent. Crucial hours ahead! ⌛`,
      ...prev,
    ]);
  };

  const handleSubmitCounter = () => {
    if (!currentBid) return;
    const feeStretch = counterFee / Math.max(0.5, currentBid.fee);
    const wageStretch = counterWage / Math.max(1, currentBid.wage);
    const stretchPressure = (feeStretch - 1) + (wageStretch - 1) * 0.7;

    // Realistic boardroom pushback if squeezing very aggressively
    if (stretchPressure > 0.35 && Math.random() < 0.45) {
      const maxAcceptedFee = Number((currentBid.fee * 1.18).toFixed(1));
      const maxAcceptedWage = Math.round(currentBid.wage * 1.2);
      setCounterFee(Math.min(counterFee, maxAcceptedFee));
      setCounterWage(Math.min(counterWage, maxAcceptedWage));
      setSqueezeFeedback(
        `${currentBid.biddingClub.name} balked at your max demand! They countered at €${Math.min(counterFee, maxAcceptedFee)}M & €${Math.min(counterWage, maxAcceptedWage)}k/wk — submit again to seal.`
      );
      setFabrizioTweets((prev) => [
        `⚠️ TENSION! ${currentBid.biddingClub.name} pushing back on ${currentBid.client.name}'s final demands. Compromise package now on the table!`,
        ...prev,
      ]);
      return;
    }

    setSqueezeFeedback(null);
    setDealStage("MEDICAL");
    setFabrizioTweets((prev) => [
      `🟡 Verbal agreement reached! ${currentBid.biddingClub.name} to pay €${counterFee}M. Player booked for medical right now! ✈️🏥`,
      ...prev,
    ]);
  };

  const handleCompleteMedical = () => {
    setDealStage("FAX_MACHINE");
    setFabrizioTweets((prev) => [
      `📑 Medical PASSED with zero complications! Contracts being reviewed by lawyers. 20 minutes to deadline! ⏰📄`,
      ...prev,
    ]);
  };

  const handleLodgeContract = () => {
    if (!currentBid) return;
    // Guard against double-submitting the same client
    if (transferredClientIds.includes(currentBid.client.id)) {
      handleNextBid();
      return;
    }

    setDealStage("HERE_WE_GO");
    const commission = Number((counterFee * currentCommissionRate).toFixed(2));
    const contractEndYear = (saveState.currentYear || 2026) + (currentBid.contractYears || 5);
    setTransferredClientIds((prev) => [...prev, currentBid.client.id]);
    setCompletedDealsCount((prev) => prev + 1);
    setTotalCommissionEarned((prev) => Number((prev + commission).toFixed(2)));

    setFabrizioTweets((prev) => [
      `🚨💣 HERE WE GO! ${currentBid.client.name} to ${currentBid.biddingClub.name}, done deal! €${counterFee}M package agreed, contract until ${contractEndYear}. Paperwork signed just in time! ✍️🔴⚪`,
      ...prev,
    ]);

    const targetClubObj: Club = {
      id: `club_${currentBid.biddingClub.name.toLowerCase().replace(/\s+/g, "_")}`,
      name: currentBid.biddingClub.name,
      league: currentBid.biddingClub.league,
      reputation: currentBid.client.ovr >= 76 ? 86 : 76,
      tier: currentBid.client.ovr >= 76 ? 1 : 2,
    };

    onCompleteTransfer(
      currentBid.client.id,
      targetClubObj,
      counterFee,
      counterWage,
      commission
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4 animate-fade-in overflow-y-auto custom-scrollbar">
      <div className="paper-darker rounded-t-2xl sm:rounded-2xl border-2 border-rose-500/50 shadow-2xl max-w-4xl w-full p-4 sm:p-6 space-y-5 sm:space-y-6 animate-scale-up my-auto max-h-[94vh] overflow-y-auto">
        {/* Deadline Header Banner */}
        <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-rose-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-500 flex items-center justify-center animate-pulse shrink-0">
              <Clock className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-rose-600 text-white uppercase tracking-widest font-mono">
                  DEADLINE DAY LIVE
                </span>
                <span className="text-[10px] text-rose-600 dark:text-rose-400 font-bold uppercase tracking-wider animate-pulse">
                  WINDOW CLOSING TONIGHT
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)] mt-0.5">
                The 23:00 CET Transfer Countdown
              </h2>
            </div>
          </div>

          {/* Clock Display */}
          <div className="flex items-center justify-between sm:justify-start gap-4 bg-[var(--bg-primary)] px-4 py-2.5 rounded-xl border border-rose-500/30 w-full md:w-auto">
            <div className="text-left sm:text-center">
              <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] block">Time To Deadline</span>
              <span className="text-xl sm:text-2xl font-black font-mono tabular-nums text-rose-600 dark:text-rose-500">
                {String(hoursLeft).padStart(2, "0")}:{String(minutesLeft).padStart(2, "0")} CET
              </span>
            </div>
            <div className="h-8 w-[1px] bg-[var(--border-color)]" />
            <div className="text-right">
              <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] block">Deals Done</span>
              <span className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                {completedDealsCount} (€{totalCommissionEarned}M Comm.)
              </span>
            </div>
          </div>
        </div>

        {/* Fabrizio Romano Breaking Feed */}
        <div className="p-3.5 rounded-xl paper-bg border border-sky-500/30 flex items-start gap-3 text-xs">
          <div className="w-8 h-8 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center font-black shrink-0 text-sm">
            FR
          </div>
          <div className="space-y-1 w-full">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sky-400 flex items-center gap-1">
                Fabrizio Romano <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
              </span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">LIVE TICKER</span>
            </div>
            <p className="text-[var(--text-primary)] font-medium leading-relaxed">
              {fabrizioTweets[0]}
            </p>
          </div>
        </div>

        {/* Main Deal Stage Card */}
        {currentBid ? (
          <div className="space-y-4">
            {/* Offer Stage */}
            {dealStage === "OFFER" && (
              <div className="paper-bg rounded-2xl p-5 border border-[var(--border-color)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3">
                  <div className="flex items-center gap-3">
                    <ClubLogo clubName={currentBid.biddingClub.name} className="w-10 h-10" />
                    <div>
                      <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block font-mono">
                        🔥 URGENT DEADLINE BID RECEIVED
                      </span>
                      <h3 className="text-lg font-black text-[var(--text-primary)]">
                        {currentBid.biddingClub.name} want {currentBid.client.name}!
                      </h3>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 uppercase font-mono">
                    {currentBid.urgency.replace("_", " ")}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs italic text-[var(--text-secondary)]">
                  {currentBid.managerQuote}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                    <span className="text-[10px] text-[var(--text-muted)] block uppercase font-bold">Transfer Fee Offered</span>
                    <span className="text-xl font-black font-mono text-emerald-400">
                      €{currentBid.fee}M
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">
                      (Player Value: €{currentBid.client.marketValue}M)
                    </span>
                  </div>

                  <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                    <span className="text-[10px] text-[var(--text-muted)] block uppercase font-bold">Proposed Weekly Wage</span>
                    <span className="text-xl font-black font-mono text-amber-400">
                      €{currentBid.wage}k / wk
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">
                      (Current: €{currentBid.client.salary}k / wk)
                    </span>
                  </div>

                  <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                    <span className="text-[10px] text-[var(--text-muted)] block uppercase font-bold">
                      Agency {Math.round(currentCommissionRate * 100)}% Fee
                    </span>
                    <span className="text-xl font-black font-mono text-sky-400">
                      +€{(currentBid.fee * currentCommissionRate).toFixed(2)}M
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">
                      Direct cash to agency
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={handleNextBid}
                    className="min-h-[44px] py-3 px-4 rounded-xl paper-darker hover:paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    Reject Offer & Next Call
                  </button>

                  <button
                    onClick={handleStartPanicNegotiation}
                    className="min-h-[44px] py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black text-xs shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    <PhoneCall className="w-4 h-4" />
                    Open Frantic Talks & Counter
                  </button>
                </div>
              </div>
            )}

            {/* Panic Negotiation Counter Stage */}
            {dealStage === "PANIC_NEGOTIATE" && (
              <div className="paper-bg rounded-2xl p-5 border border-[var(--border-color)] space-y-4 animate-fade-in">
                <div className="border-b border-[var(--border-color)] pb-3">
                  <span className="text-[10px] font-bold text-amber-500 font-mono uppercase">
                    Stage 2 of 4: The Squeeze
                  </span>
                  <h3 className="text-lg font-black text-[var(--text-primary)]">
                    Squeeze {currentBid.biddingClub.name} For Every Cent
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    They are desperate with hours to go. You have immense leverage to demand premium fees and personal bonuses.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span>Demanded Transfer Fee:</span>
                      <span className="font-mono text-emerald-400 font-black text-sm">
                        €{counterFee}M
                      </span>
                    </div>
                    <input
                      type="range"
                      min={currentBid.fee}
                      max={Number(Math.max(currentBid.fee + 0.5, currentBid.fee * 1.35).toFixed(1))}
                      step={currentBid.fee < 10 ? 0.2 : 1}
                      value={counterFee}
                      onChange={(e) => setCounterFee(Number(e.target.value))}
                      className="w-full accent-rose-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span>Demanded Player Salary:</span>
                      <span className="font-mono text-amber-400 font-black text-sm">
                        €{counterWage}k / wk
                      </span>
                    </div>
                    <input
                      type="range"
                      min={currentBid.wage}
                      max={Math.max(currentBid.wage + 5, Math.round(currentBid.wage * 1.4))}
                      step={currentBid.wage < 25 ? 1 : 5}
                      value={counterWage}
                      onChange={(e) => setCounterWage(Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>
                </div>

                {squeezeFeedback && (
                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-300 text-xs font-bold">
                    {squeezeFeedback}
                  </div>
                )}

                <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-between text-xs font-mono">
                  <span>Projected Agency Commission ({Math.round(currentCommissionRate * 100)}%):</span>
                  <span className="text-base font-black text-sky-400">
                    €{(counterFee * currentCommissionRate).toFixed(2)}M
                  </span>
                </div>

                <button
                  onClick={handleSubmitCounter}
                  className="w-full py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Submit Counter & Push For Medical
                </button>
              </div>
            )}

            {/* Medical Test Stage */}
            {dealStage === "MEDICAL" && (
              <div className="paper-bg rounded-2xl p-6 border border-[var(--border-color)] space-y-5 text-center animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto animate-bounce">
                  <FileCheck className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-[var(--text-primary)]">
                    Rapid Medical Underway at Training Ground
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto mt-1">
                    Cardio scans, MRI knee checks, and blood tests fast-tracked in the final hour before deadline.
                  </p>
                </div>

                <div className="max-w-md mx-auto p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400 text-left space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Cardiac & VO2 Max: Elite Grade A</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Ligament Scans: Passed With Flying Colors</span>
                  </div>
                </div>

                <button
                  onClick={handleCompleteMedical}
                  className="py-3 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all inline-flex items-center gap-2"
                >
                  Medical Cleared! Proceed To Official Registration
                </button>
              </div>
            )}

            {/* Fax Machine & TMS Lodgement Stage */}
            {dealStage === "FAX_MACHINE" && (
              <div className="paper-bg rounded-2xl p-6 border border-amber-500/40 space-y-5 text-center animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center mx-auto">
                  <Zap className="w-8 h-8 animate-pulse" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-rose-500 font-mono uppercase">
                    23:00 CET DEADLINE APPROACHING
                  </span>
                  <h3 className="text-xl font-black text-[var(--text-primary)] mt-0.5">
                    Submitting FIFA TMS & League Contract Forms
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto mt-1">
                    Both clubs, legal counsel, and the FA must electronically lodge the deal sheet before the stroke of midnight.
                  </p>
                </div>

                <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] max-w-md mx-auto text-xs text-left space-y-2 font-mono">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Selling Club:</span>
                    <span className="font-bold text-[var(--text-primary)]">{currentBid.client.club?.name || "Free Agent"} [SIGNED]</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Buying Club:</span>
                    <span className="font-bold text-[var(--text-primary)]">{currentBid.biddingClub.name} [SIGNED]</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Total Package:</span>
                    <span className="font-bold text-emerald-400">€{counterFee}M Fee / €{counterWage}k pw</span>
                  </div>
                </div>

                <button
                  onClick={handleLodgeContract}
                  className="py-3.5 px-8 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/20 transition-all inline-flex items-center gap-2"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Stamp & Lodge Documents (Seal Deal!)
                </button>
              </div>
            )}

            {/* HERE WE GO Celebration Stage */}
            {dealStage === "HERE_WE_GO" && (
              <div className="paper-bg rounded-2xl p-6 border-2 border-emerald-500/60 space-y-5 text-center animate-scale-up">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/30">
                  <Sparkles className="w-10 h-10" />
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-black text-emerald-400 uppercase tracking-widest font-mono">
                    OFFICIAL CLUB ANNOUNCEMENT
                  </span>
                  <h3 className="text-2xl font-black text-[var(--text-primary)]">
                    {currentBid.client.name} Signs for {currentBid.biddingClub.name}!
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] max-w-lg mx-auto">
                    The biggest deadline day blockbuster of the window is officially completed! You earned massive prestige and a staggering agency cut.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 max-w-md mx-auto text-xs">
                  <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                    <span className="text-[10px] text-[var(--text-muted)] block uppercase font-bold">Transfer Record</span>
                    <span className="text-lg font-black text-emerald-400 font-mono">€{counterFee}M</span>
                  </div>
                  <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                    <span className="text-[10px] text-[var(--text-muted)] block uppercase font-bold">Agency Commission</span>
                    <span className="text-lg font-black text-amber-400 font-mono">+€{(counterFee * currentCommissionRate).toFixed(2)}M</span>
                  </div>
                </div>

                <button
                  onClick={handleNextBid}
                  className="min-h-[44px] py-3 px-8 rounded-xl bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-90 font-black text-xs shadow-lg transition-all"
                >
                  Continue Deadline Day Operations
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="p-8 text-center text-[var(--text-muted)] space-y-3">
            <p className="text-sm font-bold">No further incoming calls on deadline day.</p>
            <button
              onClick={onClose}
              className="min-h-[44px] py-2.5 px-6 rounded-xl bg-[var(--bg-tertiary)] hover:bg-[var(--bg-quaternary)] text-[var(--text-primary)] border border-[var(--border-color)] font-bold text-xs"
            >
              Exit Deadline Day
            </button>
          </div>
        )}

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)] text-xs text-[var(--text-muted)]">
          <span>Call Queue: {currentBidIndex + 1} of {bids.length}</span>
          <button
            onClick={onClose}
            className="min-h-[44px] px-2 hover:text-[var(--text-primary)] transition-colors font-bold"
          >
            Close Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
