import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CustomPlayer } from "../types";
import { ClubLogo } from "./ClubLogo";
import { PlayerAvatar } from "./PlayerAvatar";
import { playSound } from "../utils/audio";
import { getGameStorage } from "../utils/storage";
import { getNationFlagUrl } from "../utils/logos";
import { generateInterestedTeams } from "../utils/generateInterestedTeams";
import { calculateOvr } from "../utils/ovrSystem";
import { formatSalaryYearly, formatSalaryWeekly } from "../utils/contractFormatter";
import { 
  Trophy, 
  Sparkles, 
  Shield, 
  Zap, 
  Star, 
  FileText, 
  CheckCircle2, 
  ChevronRight, 
  Award, 
  Target, 
  PenTool, 
  Users, 
  Flame, 
  Radio, 
  Activity, 
  TrendingUp,
  MapPin,
  Flag,
  FastForward
} from "lucide-react";

const getFlagEmoji = (nationName: string) => {
  const flags: Record<string, string> = {
    England: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    Spain: "🇪🇸",
    Germany: "🇩🇪",
    France: "🇫🇷",
    Italy: "🇮🇹",
    Brazil: "🇧🇷",
    Argentina: "🇦🇷",
    Portugal: "🇵🇹",
    Netherlands: "🇳🇱",
    Belgium: "🇧🇪",
    USA: "🇺🇸",
    Japan: "🇯🇵",
    "South Korea": "🇰🇷",
    Nigeria: "🇳🇬",
    Morocco: "🇲🇦",
  };
  return flags[nationName] || "🏳️";
};

interface CareerIntroProps {
  player: CustomPlayer;
  year: number;
  onComplete: (selectedOffer: any) => void;
}

export const CareerIntro: React.FC<CareerIntroProps> = ({ player, year, onComplete }) => {
  const [step, setStep] = useState(0);
  const [cinematicIndex, setCinematicIndex] = useState(0);
  
  const introStory = player.backstory === "Wonderkid" 
    ? "A prodigy born with the ball at his feet. The scouts have whispered your name in dark corridors for years. Now, the world awaits your arrival on the biggest stage."
    : player.backstory === "Hard Worker"
    ? "Not the most naturally gifted, but nobody works harder. You've fought for every opportunity, training under floodlights while others slept. Your relentless drive has finally caught the attention of professional scouts."
    : player.backstory === "Journeyman Prospect"
    ? "You've bounced around academies, never quite finding a home. Some doubted your potential, but you refused to give up. This trial is your last, best chance to prove you belong."
    : player.backstory === "Late Bloomer"
    ? "While others were signed at 16, you developed later. Overlooked and underestimated, you've quietly honed your skills in the shadows. Suddenly, you're the player everyone wants."
    : "Your story begins here. A raw talent with dreams of footballing glory. The journey from unknown prospect to global icon starts with a single step.";

  const cinematicTexts = (() => {
    switch (player.backstory) {
      case "Wonderkid":
        return [
           "Born with the world at your feet...",
           "Whispers in elite academies across the continent...",
           "The immense weight of generational potential...",
           "Now, the floodlights illuminate the pitch...",
           "Every legend starts somewhere."
        ];
      case "Hard Worker":
        return [
           "First to arrive at 6 AM, last to leave at dusk...",
           "Blood, sweat, and endless tactical repetition...",
           "No shortcuts. No handouts. Only sacrifice...",
           "Your moment under the spotlight has finally arrived...",
           "Every legend starts somewhere."
        ];
      case "Journeyman Prospect":
        return [
           "Rejected by three clubs, but never broken...",
           "A nomad seeking a dressing room to call home...",
           "One last roll of the dice on the trial pitch...",
           "Everything you've ever dreamt of is on the line...",
           "Every legend starts somewhere."
        ];
      case "Late Bloomer":
        return [
           "Overlooked in the youth drafts for years...",
           "Quiet patience honing technical perfection in the shadows...",
           "A spark finally igniting in amateur leagues...",
           "Now, the professional scouts cannot look away...",
           "Every legend starts somewhere."
        ];
      default:
        return [
          "The scent of freshly cut grass in the crisp morning air...",
          "Lacing up worn boots in a quiet dressing room...",
          "The distant roar of an awakening stadium crowd...",
          "A single white ball resting on the center spot...",
          "Every legend starts somewhere."
        ];
    }
  })();

  const [contracts, setContracts] = useState<any[]>([]);
  const [trialProgress, setTrialProgress] = useState(0);
  const [trialEvent, setTrialEvent] = useState("Warming up on the touchline under the scout's eyes...");
  const [trialPerformance, setTrialPerformance] = useState<{ 
    rating: number; 
    goals: number; 
    assists: number;
    keyPasses: number;
    dribbles: number;
    highlights: string[];
    selectedOffer?: any;
  } | null>(null);

  useEffect(() => {
    if (step === 0) {
      if (cinematicIndex < cinematicTexts.length) {
        const t = setTimeout(() => setCinematicIndex(prev => prev + 1), 2400);
        return () => clearTimeout(t);
      } else {
        const t = setTimeout(() => {
          playSound("milestone");
          setStep(1);
        }, 1800);
        return () => clearTimeout(t);
      }
    }
  }, [step, cinematicIndex]);
  
  const getInitialAge = (backstory?: string) => {
    switch (backstory) {
      case "Wonderkid": return 17;
      case "Hard Worker": return 19;
      case "Journeyman Prospect": return 20;
      case "Late Bloomer": return 21;
      default: return 18;
    }
  };
  const initialAge = getInitialAge(player.backstory);

  // Trial Simulation Engine Events
  useEffect(() => {
    if (step === 2.5) {
      const trialEvents = [
        "12' - Warming up on the touchline as head scouts take their seats...",
        "24' - Match 1: Silky first touch turns your marker inside out!",
        "38' - Match 1: Threaded eye-of-the-needle pass opens up the defense!",
        "51' - Match 2: Powerful 25-yard volley tests the keeper's gloves!",
        "65' - Match 2: High pressing forces a turnover near the box!",
        "78' - Match 3: Dazzling footwork draws a foul in a dangerous area!",
        "89' - Match 3: Unstoppable curling strike into the top corner!",
        "Full Time - Scouts are furiously filling out their evaluation forms."
      ];
      if (trialProgress < trialEvents.length) {
        setTrialEvent(trialEvents[trialProgress]);
        playSound("tick");
        const isFastSim = getGameStorage().getItem("fast_sim") === "true";
        const t = setTimeout(() => {
          setTrialProgress(prev => prev + 1);
        }, isFastSim ? 150 : 1100);
        return () => clearTimeout(t);
      } else {
        let baseRating = 6.8;
        if (player.backstory === "Wonderkid") baseRating += 1.2;
        if (player.backstory === "Late Bloomer") baseRating += 0.5;
        
        const rating = Math.min(9.8, Math.max(5.5, baseRating + Math.random() * 2));
        const goals = player.position?.includes("ST") || player.position?.includes("RW") || player.position?.includes("LW") 
          ? Math.floor(Math.random() * 3) + 1 
          : Math.floor(Math.random() * 2);
        const assists = Math.floor(Math.random() * 3);
        const keyPasses = Math.floor(Math.random() * 5) + 2;
        const dribbles = Math.floor(Math.random() * 6) + 3;

        const highlights = [
          "Curling 25-yard effort crashing off the crossbar",
          "Pinpoint 40-yard cross field diagonal ball",
          "Crucial defensive recovery run to stop a counter-attack"
        ];
        
        setTrialPerformance({
          rating,
          goals,
          assists,
          keyPasses,
          dribbles,
          highlights
        });
        
        const initialOvr = calculateOvr(player.attributes, player.position || "ST");
        
        // Mock state to feed into generateInterestedTeams
        const mockState: any = {
          ovr: initialOvr,
          reputation: 40,
          currentWage: 5,
          year: player.startYear || 2024,
          club: { id: "none", league: "none" },
        };
        
        const generatedClubs = generateInterestedTeams(mockState, player);
        
        // Take up to 3 clubs
        const offers = generatedClubs.slice(0, 3).map((offer, idx) => {
          const colors = [
            "from-slate-800 to-slate-900",
            "from-blue-900 to-slate-900",
            "from-emerald-900 to-slate-900",
            "from-purple-900 to-slate-900"
          ];
          return {
            name: offer.club.name,
            league: offer.club.league,
            tier: offer.club.tier,
            wage: offer.estimatedWage,
            role: offer.expectedRole,
            manager: offer.club.manager || { name: "Manager", style: "Balanced" },
            perk: offer.expectedRole.includes("Star") ? "Guaranteed 90 Mins Every Match" : "+15% Attribute Growth Speed",
            color: colors[idx % colors.length],
            club: offer.club
          };
        });

        // If for some reason no clubs were returned, provide a fallback
        if (offers.length === 0) {
          offers.push({
            name: "Local FC",
            league: "National Tier 4",
            tier: 4,
            wage: 3,
            role: "Key Starter",
            manager: { name: "Coach Harris", style: "Direct Counter" },
            perk: "Guaranteed 90 Mins Every Match",
            color: "from-slate-800 to-slate-900",
            club: {
              id: "local_fc",
              name: "Local FC",
              league: "National Tier 4",
              tier: 4,
              reputation: 45,
              manager: { name: "Coach Harris", style: "Direct Counter" },
            }
          });
        }
        
        setContracts(offers);
        playSound("milestone");
        setTimeout(() => setStep(3), 1000);
      }
    }
  }, [step, trialProgress]);

  const handleSkipCinematic = () => {
    playSound("click");
    setStep(1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-[var(--bg-primary)] px-2.5 sm:px-6 overflow-y-auto py-3 sm:py-6">
      {/* Background cinematic mesh overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
      
      <AnimatePresence mode="wait">
        {/* Step 0: Atmospheric Cinematic Prelude */}
        {step === 0 && (
          <motion.div
            key="cinematic"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center w-full max-w-4xl h-full flex flex-col items-center justify-center relative py-12"
          >
            {/* Skip Button */}
            <button
              onClick={handleSkipCinematic}
              className="absolute top-4 right-4 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[var(--text-muted)] hover:text-[var(--text-primary)] px-4 py-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] transition-colors cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" /> Fast-Forward Intro
            </button>

            <AnimatePresence mode="wait">
              {cinematicIndex < cinematicTexts.length - 1 ? (
                <motion.div
                  key={cinematicIndex}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className="flex flex-col items-center px-6"
                >
                  <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent mb-8"></div>
                  <h2 className="text-2xl sm:text-4xl font-serif font-medium tracking-wide text-[var(--text-secondary)] italic max-w-3xl leading-relaxed">
                    "{cinematicTexts[cinematicIndex]}"
                  </h2>
                  <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent mt-8"></div>
                </motion.div>
              ) : cinematicIndex === cinematicTexts.length - 1 ? (
                <motion.div
                  key="final"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.4, ease: "easeOut" }}
                  className="flex flex-col items-center"
                >
                  <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent mb-8"></div>
                  <span className="text-xs font-black uppercase tracking-[0.4em] text-amber-500 mb-4 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 fill-amber-500" /> A New Football Saga Begins
                  </span>
                  <h1 className="text-5xl sm:text-8xl font-display uppercase font-black tracking-[0.2em] text-[var(--text-primary)] mb-6 drop-shadow-2xl leading-none">
                    Football<br/>Legacy
                  </h1>
                  <h2 className="text-lg sm:text-2xl font-serif tracking-widest text-[var(--text-secondary)] italic mb-10 max-w-2xl px-4">
                    "{cinematicTexts[cinematicIndex]}"
                  </h2>
                  <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Cinematic Progress Dots */}
            <div className="absolute bottom-8 flex gap-2">
              {cinematicTexts.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    idx === cinematicIndex
                      ? "w-8 bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]"
                      : "w-2 bg-[var(--border-color)]"
                  }`}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Step 1: Confidential Scout Dossier & Origin */}
        {step === 1 && (
          <motion.div
            key="origin"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl w-full paper-bg border border-[var(--border-color)] p-4 sm:p-12 text-center shadow-2xl relative overflow-hidden rounded-2xl my-auto"
          >
            <div className="absolute top-0 right-0 bg-red-600/10 text-red-500 text-[9px] font-black uppercase tracking-[0.3em] px-4 py-2 border-b border-l border-red-500/20 rounded-bl-xl flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> CONFIDENTIAL SCOUTING DOSSIER #01
            </div>

            <div className="mb-8 text-center mt-2">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-muted)] border border-[var(--border-color)] px-4 py-1.5 rounded-full bg-[var(--bg-secondary)] inline-flex items-center gap-1.5">
                <Radio className="w-3 h-3 text-indigo-500" /> Origin Story Arc
              </span>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center text-left mb-8">
              {/* Left Column: Player Avatar Card */}
              <div className="md:col-span-5 paper-darker border border-[var(--border-color)] p-6 rounded-2xl text-center relative shadow-lg">
                <div className="w-36 h-36 mx-auto mb-3 relative">
                  <div className="absolute inset-0 rounded-full bg-indigo-500/10 blur-md"></div>
                  <PlayerAvatar
                    playerName={player.name}
                    avatarOpts={player.avatar}
                    nationName={player.nation}
                    size={144}
                    className="mx-auto drop-shadow-xl relative z-10"
                  />
                </div>

                <h3 className="text-2xl font-black font-display uppercase tracking-wider text-[var(--text-primary)]">
                  {player.name}
                </h3>

                <div className="flex items-center justify-center gap-3 mt-2 text-xs font-bold text-[var(--text-muted)]">
                  <span className="flex items-center gap-1.5">
                    <img src={getNationFlagUrl(player.nation || "")} alt={player.nation} className="w-5 h-3.5 object-cover rounded shadow-xs" /> {player.nation}
                  </span>
                  <span>•</span>
                  <span>{player.position}</span>
                  <span>•</span>
                  <span>Age {initialAge}</span>
                </div>

                <div className="mt-4 pt-4 border-t border-[var(--border-color)] grid grid-cols-2 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                    <p className="text-[9px] font-black text-[var(--text-muted)] uppercase">Foot</p>
                    <p className="text-xs font-black text-[var(--text-primary)]">{player.preferredFoot || "Right"}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                    <p className="text-[9px] font-black text-[var(--text-muted)] uppercase">Archetype</p>
                    <p className="text-xs font-black text-indigo-500 truncate">{player.archetype || "Balanced"}</p>
                  </div>
                </div>
              </div>

              {/* Right Column: Scout Notes */}
              <div className="md:col-span-7 space-y-4">
                <div className="p-6 paper-darker border border-[var(--border-color)] rounded-2xl relative shadow-sm">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-2 block flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" /> Backstory: {player.backstory}
                  </span>
                  <p className="text-sm sm:text-base text-[var(--text-secondary)] font-serif italic leading-relaxed">
                    "{introStory}"
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs space-y-2">
                  <p className="font-black text-indigo-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Target className="w-4 h-4" /> Scouting Assessment
                  </p>
                  <p className="text-[var(--text-secondary)] font-medium">
                    Raw physical capabilities and high technical ceiling. Needs professional match intensity to refine tactical positioning and decision-making under pressure.
                  </p>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => {
                playSound("click");
                setStep(2);
              }} 
              className="w-full sm:w-auto px-10 py-4 font-black text-xs sm:text-sm uppercase tracking-[0.2em] text-[var(--bg-primary)] bg-[var(--text-primary)] rounded-xl transition-all hover:bg-indigo-600 hover:text-white hover:scale-105 active:scale-95 shadow-xl flex items-center justify-center gap-3 mx-auto group"
            >
              <span>Proceed to Open Trials</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        )}

        {/* Step 2: Open Trial Pitch Entrance */}
        {step === 2 && (
          <motion.div
            key="trial-intro"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-2xl w-full text-center paper-bg border border-[var(--border-color)] p-8 sm:p-12 rounded-2xl shadow-2xl my-auto"
          >
            <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-6 text-emerald-500 shadow-inner">
              <Activity className="w-10 h-10 animate-pulse" />
            </div>

            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500 border border-emerald-500/30 px-4 py-1.5 rounded-full bg-emerald-500/10 inline-block mb-4">
              Trial Grounds • Stadium Field #04
            </span>

            <h2 className="text-4xl sm:text-6xl font-black font-display uppercase tracking-widest text-[var(--text-primary)] mb-4">
              Open Trials
            </h2>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] mb-8 font-serif italic max-w-xl mx-auto leading-relaxed">
              300 unassigned prospects. 12 elite scouts taking notes in the grandstand. Three 30-minute matches to prove your place in professional football.
            </p>

            <div className="p-4 paper-darker border border-[var(--border-color)] rounded-xl mb-8 grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <p className="text-[9px] font-black uppercase text-[var(--text-muted)]">Scouts Present</p>
                <p className="font-black text-sm text-[var(--text-primary)]">12 League Scouts</p>
              </div>
              <div>
                <p className="text-[9px] font-black uppercase text-[var(--text-muted)]">Tier Levels</p>
                <p className="font-black text-sm text-indigo-500">Tier 4 - Tier 2</p>
              </div>
              <div>
                <p className="text-[9px] font-black uppercase text-[var(--text-muted)]">Pitch Condition</p>
                <p className="font-black text-sm text-emerald-500">Pristine Grass</p>
              </div>
            </div>

            <button 
              onClick={() => {
                playSound("whistle");
                setStep(2.5);
              }} 
              className="w-full sm:w-auto px-12 py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] font-black uppercase tracking-[0.2em] text-sm transition-all rounded-xl shadow-xl hover:bg-indigo-600 hover:text-white hover:scale-105 active:scale-95"
            >
              Step onto the Pitch
            </button>
          </motion.div>
        )}

        {/* Step 2.5: Interactive Trial Simulation Engine */}
        {step === 2.5 && (
          <motion.div
            key="trial-event"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-xl w-full text-center paper-bg border border-[var(--border-color)] p-8 sm:p-12 rounded-2xl shadow-2xl my-auto"
          >
            <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto mb-8 shadow-lg"></div>

            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-500 mb-2 block">
              Match Simulation Engine Active
            </span>

            <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] font-mono mb-6 min-h-[60px] flex items-center justify-center leading-snug px-4">
              {trialEvent}
            </h3>

            {/* Scout Excitement Meter */}
            <div className="w-full bg-[var(--bg-secondary)] h-3 rounded-full overflow-hidden border border-[var(--border-color)] p-0.5">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 via-amber-500 to-emerald-500 rounded-full transition-all duration-1000 ease-linear shadow-sm" 
                style={{ width: `${(trialProgress / 8) * 100}%` }}
              ></div>
            </div>

            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] mt-3">
              Scout Interest Level: {Math.round((trialProgress / 8) * 100)}%
            </p>
          </motion.div>
        )}

        {/* Step 3: Official Trial Performance Evaluation */}
        {step === 3 && trialPerformance && (
          <motion.div
            key="trial-result"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl w-full paper-bg border border-[var(--border-color)] p-6 sm:p-12 text-center shadow-2xl rounded-2xl my-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-[10px] font-black uppercase tracking-[0.25em] mb-4">
              <CheckCircle2 className="w-3.5 h-3.5" /> Official Trial Certificate
            </div>

            <h2 className="text-3xl sm:text-5xl font-black font-display uppercase text-[var(--text-primary)] tracking-widest mb-8">
              Trial Evaluation
            </h2>
            
            {/* Key Performance Indicators */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <div className="p-6 paper-darker border border-[var(--border-color)] rounded-xl text-center shadow-sm hover:border-indigo-500 transition-colors">
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.2em] mb-2 font-bold">Match Rating</p>
                <p className="text-4xl sm:text-5xl font-black text-indigo-500 font-mono">{trialPerformance.rating.toFixed(1)}</p>
              </div>
              <div className="p-6 paper-darker border border-[var(--border-color)] rounded-xl text-center shadow-sm hover:border-amber-500 transition-colors">
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.2em] mb-2 font-bold">Goals Scored</p>
                <p className="text-4xl sm:text-5xl font-black text-amber-500 font-mono">{trialPerformance.goals}</p>
              </div>
              <div className="p-6 paper-darker border border-[var(--border-color)] rounded-xl text-center shadow-sm hover:border-emerald-500 transition-colors">
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.2em] mb-2 font-bold">Assists</p>
                <p className="text-4xl sm:text-5xl font-black text-emerald-500 font-mono">{trialPerformance.assists}</p>
              </div>
              <div className="p-6 paper-darker border border-[var(--border-color)] rounded-xl text-center shadow-sm hover:border-sky-500 transition-colors">
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.2em] mb-2 font-bold">Key Passes</p>
                <p className="text-4xl sm:text-5xl font-black text-sky-500 font-mono">{trialPerformance.keyPasses}</p>
              </div>
            </div>
            
            {/* Head Scout Notebook */}
            <div className="p-6 border border-[var(--border-color)] mb-8 text-left bg-[var(--bg-secondary)] rounded-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500"></div>
              <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-[var(--text-muted)] mb-2 pl-3 flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-indigo-500" /> Lead Scout Observation
              </p>
              <p className="font-serif text-base sm:text-lg text-[var(--text-primary)] italic leading-relaxed pl-3">
                {trialPerformance.rating > 8.0 
                  ? '"An absolute revelation on the turf. High composure, vision, and ruthless finishing under pressure. Must offer a professional contract immediately before rival scouts intervene."' 
                  : trialPerformance.rating > 7.0 
                  ? '"Solid technical foundation with great decision-making under high press. Demonstrates strong potential and willingness to work for the squad."' 
                  : '"Raw physical talent with glimpses of brilliance. Shows the raw tools required to develop into a solid professional."'}
              </p>
            </div>
            
            <button 
              onClick={() => {
                playSound("click");
                setStep(4);
              }} 
              className="w-full sm:w-auto px-12 py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] font-black uppercase tracking-[0.2em] text-sm transition-all rounded-xl shadow-xl hover:bg-indigo-600 hover:text-white hover:scale-105 active:scale-95"
            >
              Review Contract Offers ({contracts.length})
            </button>
          </motion.div>
        )}

        {/* Step 4: The Signing Desk (Choose Your Club) */}
        {step === 4 && (
          <motion.div
            key="contracts"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-5xl w-full my-auto"
          >
            <div className="text-center mb-8">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-muted)] border border-[var(--border-color)] px-4 py-1.5 rounded-full bg-[var(--bg-secondary)] inline-block mb-3">
                The Decision • Signing Desk
              </span>
              <h2 className="text-3xl sm:text-5xl font-black font-display uppercase text-[var(--text-primary)] tracking-widest">
                Professional Contract Offers
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {contracts.map((offer, i) => (
                <div 
                  key={i} 
                  className="paper-bg border border-[var(--border-color)] rounded-2xl p-6 flex flex-col items-center text-center shadow-lg hover:shadow-2xl hover:border-indigo-500 hover:-translate-y-1 transition-all relative overflow-hidden group"
                >
                  {/* Top Badge */}
                  <div className="absolute top-3 right-3 text-[9px] font-black uppercase tracking-widest bg-indigo-500/10 text-indigo-500 px-2.5 py-1 rounded-full border border-indigo-500/20">
                    Tier {offer.tier}
                  </div>

                  <div className="w-20 h-20 mb-4 paper-darker rounded-2xl border border-[var(--border-color)] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-300">
                    <ClubLogo clubName={offer.name} year={year} className="w-12 h-12 object-contain" />
                  </div>
                  
                  <h3 className="text-xl font-black font-display uppercase tracking-wider text-[var(--text-primary)] mb-1">
                    {offer.name}
                  </h3>
                  <p className="text-[var(--text-muted)] text-[10px] font-bold uppercase tracking-[0.2em] mb-6">
                    {offer.league}
                  </p>
                  
                  <div className="w-full text-left space-y-3 mb-6 text-xs">
                    <div className="flex justify-between items-center pb-2 border-b border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] font-bold">Squad Role:</span>
                      <span className="font-black text-[var(--text-primary)]">{offer.role}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] font-bold">Annual Salary:</span>
                      <span className="font-black text-emerald-500 font-mono">{formatSalaryYearly(offer.wage)}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)] font-bold">Tactics:</span>
                      <span className="font-bold text-[var(--text-secondary)]">{offer.manager.style}</span>
                    </div>
                    <div className="pt-1">
                      <p className="text-[9px] uppercase font-black text-amber-500">Club Advantage:</p>
                      <p className="text-[11px] font-medium text-[var(--text-secondary)]">{offer.perk}</p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => {
                      playSound("click");
                      setTrialPerformance((prev: any) => ({ ...prev, selectedOffer: offer }));
                      setStep(5);
                    }} 
                    className="w-full py-3.5 bg-[var(--text-primary)] text-[var(--bg-primary)] font-black uppercase text-xs tracking-[0.2em] hover:bg-indigo-600 hover:text-white transition-all duration-300 mt-auto rounded-xl shadow-md"
                  >
                    Sign Official Contract
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Step 5: Official Club Unveiling Press Conference */}
        {step === 5 && trialPerformance && trialPerformance.selectedOffer && (
          <motion.div
            key="arrival"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-3xl w-full paper-bg border border-[var(--border-color)] p-8 sm:p-14 shadow-2xl rounded-2xl relative overflow-hidden my-auto"
          >
            {/* Background Crest Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
              <ClubLogo clubName={trialPerformance.selectedOffer.name} year={year} className="w-80 h-80 blur-sm" />
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-[10px] font-black uppercase tracking-[0.25em] mb-6 relative z-10">
              <Radio className="w-3.5 h-3.5 animate-pulse" /> Official Club Announcement
            </div>

            {/* Player Avatar in Club Kit */}
            <div className="w-32 h-32 mx-auto mb-6 relative z-10">
              <PlayerAvatar
                playerName={player.name}
                avatarOpts={player.avatar}
                clubName={trialPerformance.selectedOffer.name}
                nationName={player.nation}
                size={128}
                className="mx-auto drop-shadow-2xl"
              />
            </div>
            
            <h2 className="text-4xl sm:text-6xl font-black font-display uppercase text-[var(--text-primary)] tracking-widest mb-2 relative z-10">
              The Unveiling
            </h2>

            <p className="text-xs font-black uppercase tracking-[0.2em] text-indigo-500 mb-6 relative z-10">
              {trialPerformance.selectedOffer.name} • {trialPerformance.selectedOffer.league}
            </p>
            
            <p className="text-base sm:text-lg text-[var(--text-secondary)] font-serif italic mb-8 leading-relaxed relative z-10 max-w-xl mx-auto">
              The flashbulbs are ringing in the press room. Manager <span className="font-bold text-[var(--text-primary)] not-italic">{trialPerformance.selectedOffer.manager.name}</span> hands you your shirt.<br/><br/>
              "We're delighted to secure {player.name}. The journey begins today."
            </p>

            <button 
              onClick={() => {
                playSound("whistle");
                onComplete(trialPerformance.selectedOffer);
              }} 
              className="w-full sm:w-auto px-12 py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] font-black uppercase tracking-[0.2em] text-xs sm:text-sm transition-all rounded-xl shadow-xl hover:bg-indigo-600 hover:text-white hover:scale-105 active:scale-95 relative z-10 flex items-center justify-center gap-3 mx-auto"
            >
              <span>Enter Club Facilities</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
