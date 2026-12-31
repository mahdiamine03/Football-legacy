import { getCurrency } from "../utils/currency";
import React, { useState } from "react";
import { motion } from "motion/react";
import { JourneyState } from "../types";
import { Briefcase, Building, ChevronRight, Coins, Globe, Landmark, TrendingUp } from "lucide-react";
import { playSound } from "../utils/audio";

interface Props {
  state: JourneyState;
  onComplete: (finalWealth: number) => void;
}

const BUSINESS_OPPORTUNITIES = [
  {
    id: "luxury_real_estate",
    title: "Luxury Real Estate Portfolio",
    desc: "A safe haven for your wealth. Steady appreciation and rental yields across major global cities.",
    cost: 45000000,
    icon: Building,
    color: "bg-emerald-500",
    minReturn: 50000000,
    maxReturn: 75000000,
  },
  {
    id: "tech_startup",
    title: "Silicon Valley Tech Startup",
    desc: "High risk, high reward. Invest in the next big sports tech unicorn.",
    cost: 25000000,
    icon: Globe,
    color: "bg-blue-500",
    minReturn: 0,
    maxReturn: 120000000,
  },
  {
    id: "fashion_label",
    title: "Premium Fashion Label",
    desc: "Leverage your personal brand and reputation into a luxury clothing line.",
    cost: 15000000,
    icon: Briefcase,
    color: "bg-purple-500",
    minReturn: 5000000,
    maxReturn: 40000000,
  },
  {
    id: "esports_org",
    title: "Professional Esports Org",
    desc: "Buy into the rapidly growing competitive gaming scene with a premier team.",
    cost: 30000000,
    icon: Globe,
    color: "bg-indigo-500",
    minReturn: 10000000,
    maxReturn: 60000000,
  },
  {
    id: "football_club",
    title: "Buy a European Football Club",
    desc: "The ultimate dream. Become the majority owner of a historic professional club.",
    cost: 180000000,
    icon: Landmark,
    color: "bg-rose-500",
    minReturn: 120000000,
    maxReturn: 400000000,
  },
];

export const BusinessEmpirePanel: React.FC<Props> = ({ state, onComplete }) => {
  const [currentWealth, setCurrentWealth] = useState(state.money || 0);
  const [investments, setInvestments] = useState<string[]>([]);
  const [returns, setReturns] = useState<{ id: string; amount: number }[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [yearsPassed, setYearsPassed] = useState(0);

  const [didSimulate, setDidSimulate] = useState(false);

  const handleInvest = (opp: any) => {
    if (currentWealth >= opp.cost && !investments.includes(opp.id)) {
      playSound("click");
      setCurrentWealth((prev) => prev - opp.cost);
      setInvestments((prev) => [...prev, opp.id]);
    }
  };

  const simulateReturns = () => {
    playSound("milestone");
    setIsSimulating(true);
    let totalReturn = 0;
    const newReturns = investments.map((id) => {
      const opp = BUSINESS_OPPORTUNITIES.find((o) => o.id === id)!;
      // Add personal reputation modifier
      const repBonus = (state.reputation / 100) * (opp.maxReturn - opp.minReturn) * 0.2;
      const actualReturn = Math.floor(Math.random() * (opp.maxReturn - opp.minReturn + 1)) + opp.minReturn + repBonus;
      totalReturn += actualReturn;
      return { id, amount: actualReturn };
    });

    // Simulate 10 years passing
    let currentYear = 0;
    const interval = setInterval(() => {
      currentYear++;
      setYearsPassed(currentYear);
      if (currentYear >= 10) {
        clearInterval(interval);
        setReturns(newReturns);
        setCurrentWealth((prev) => prev + totalReturn);
        setIsSimulating(false);
        setDidSimulate(true);
      }
    }, 150);
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-2 relative z-10 h-full w-full">
      <div className="flex flex-col items-center w-full">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[var(--bg-tertiary)] border border-white/10 mb-6 ">
          <Briefcase className="w-4 h-4 text-emerald-600" />
          <span className="text-[10px] font-bold text-[var(--text-primary)]/70 uppercase tracking-[0.2em]">
            Executive Boardroom
          </span>
        </div>

        <h2 className="text-4xl md:text-5xl font-display tracking-wide uppercase font-black text-[var(--text-primary)] mb-2 uppercase tracking-tight text-center">
          Business Empire
        </h2>
        <p className="text-[var(--text-muted)] mb-8 max-w-lg text-xs md:text-sm text-center">
          Your playing days are over. It's time to build your post-career legacy. Invest your {(state.money || 0).toLocaleString()} career earnings into lucrative ventures.
        </p>

        <div className="flex items-center gap-6 mb-8 paper-bg border border-[var(--border-color)] p-6 rounded-md w-full max-w-2xl shadow-xl">
          <div className="flex-1 text-center border-r border-[var(--border-color)]">
            <p className="text-[var(--text-faint)] text-xs font-bold uppercase tracking-widest mb-1">Liquid Wealth</p>
            <p className="text-3xl font-display tracking-wide uppercase font-black text-emerald-600">{getCurrency()}{currentWealth.toLocaleString()}</p>
          </div>
          <div className="flex-1 text-center">
            <p className="text-[var(--text-faint)] text-xs font-bold uppercase tracking-widest mb-1">Investments</p>
            <p className="text-3xl font-display tracking-wide uppercase font-black text-[var(--text-primary)]">{investments.length}</p>
          </div>
        </div>

        {!isSimulating && !didSimulate && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-4xl mb-8">
            {BUSINESS_OPPORTUNITIES.map((opp) => {
              const isPurchased = investments.includes(opp.id);
              const canAfford = currentWealth >= opp.cost;
              const Icon = opp.icon;
              return (
                <button
                  key={opp.id}
                  onClick={() => handleInvest(opp)}
                  disabled={isPurchased || !canAfford}
                  className={`p-6 rounded-md border-2 text-left transition-all ${
                    isPurchased
                      ? "paper-darker border-[var(--border-color)] opacity-70"
                      : canAfford
                      ? "paper-darker border-[var(--border-color)] hover:border-[var(--border-color)] hover:paper-darker cursor-pointer"
                      : "paper-bg border-[var(--border-color)] opacity-50 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-sm ${opp.color} text-[var(--text-primary)]`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[var(--text-primary)] mb-1">{opp.title}</h3>
                      <p className="text-[var(--text-muted)] text-xs leading-relaxed mb-3">{opp.desc}</p>
                      <div className="flex items-center gap-2 text-sm font-black font-mono">
                        <span className={isPurchased ? "text-emerald-600" : canAfford ? "text-[var(--text-primary)]" : "text-[#b91c1c]"}>
                          {isPurchased ? "ACQUIRED" : `${getCurrency()}${opp.cost.toLocaleString()}`}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {isSimulating && (
          <div className="flex flex-col items-center justify-center py-12 w-full max-w-2xl">
            <TrendingUp className="w-16 h-16 text-emerald-600 animate-bounce mb-6" />
            <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Simulating 10 Years of Returns...</h3>
            <div className="w-full paper-darker h-4 rounded-sm overflow-hidden mt-4">
              <div 
                className="h-full bg-emerald-500 transition-all duration-150 ease-linear"
                style={{ width: `${(yearsPassed / 10) * 100}%` }}
              ></div>
            </div>
            <p className="text-[var(--text-muted)] mt-4 font-mono">Year {yearsPassed} / 10</p>
          </div>
        )}

        {didSimulate && (
          <div className="w-full max-w-4xl mb-8 space-y-4 animate-slideUp">
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4 text-center">10-Year Return on Investments</h3>
            {returns.map((ret) => {
              const opp = BUSINESS_OPPORTUNITIES.find((o) => o.id === ret.id)!;
              const isProfit = ret.amount > opp.cost;
              return (
                <div key={ret.id} className="paper-darker border border-[var(--border-color)] p-5 rounded-md flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-sm ${opp.color} text-[var(--text-primary)]`}>
                      <opp.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[var(--text-primary)]">{opp.title}</h4>
                      <p className="text-xs text-[var(--text-muted)]">Initial: {opp.cost.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className={`text-right font-mono font-black ${isProfit ? "text-emerald-600" : "text-[#b91c1c]"}`}>
                    <p>{getCurrency()}{ret.amount.toLocaleString()}</p>
                    <p className="text-xs">{isProfit ? "+" : ""} {(((ret.amount - opp.cost) / opp.cost) * 100).toFixed(1)}%</p>
                  </div>
                </div>
              );
            })}
            {returns.length === 0 && (
              <div className="text-center text-[var(--text-muted)] py-8 paper-darker rounded-md border border-[var(--border-color)]">
                You chose to live a quiet life and made no investments. Your wealth remains secure in the bank.
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end w-full max-w-5xl mx-auto mt-4 pb-8">
        {!didSimulate && !isSimulating ? (
          <button
            onClick={simulateReturns}
            className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-[var(--text-primary)] rounded-md font-bold shadow-lg transition-all"
          >
            Advance 10 Years
          </button>
        ) : didSimulate ? (
          <button
            onClick={() => onComplete(currentWealth)}
            className="px-10 py-5 bg-indigo-600 hover:bg-indigo-500 text-[var(--text-primary)] rounded-md font-bold shadow-lg transition-all flex items-center gap-2 group"
          >
            <span className="tracking-wide">Enter the Immortal Hall of Fame</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        ) : null}
      </div>
    </div>
  );
};
