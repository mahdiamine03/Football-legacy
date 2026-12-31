import { getCurrency } from "../utils/currency";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { JourneyState, CustomPlayer, TrainingAutomationConfig } from "../types";
import { ScrollableTabs } from "./ScrollableTabs";
import { WeakFootTrainingHub } from "./WeakFootTrainingHub";
import { PlaystyleEvolutionHub } from "./PlaystyleEvolutionHub";
import { PositionRetrainingHub } from "./PositionRetrainingHub";
import { MedicalCenterHub } from "./MedicalCenterHub";
import { calculateOvr } from "../utils/ovrSystem";
import { MASTER_PLAYSTYLE_TRAITS } from "../utils/playstyleEngine";
import { getCompatibleRetrainingPositions, calculatePositionSuitability } from "../utils/positionEngine";
import {
  PRE_SEASON_AP_BUDGET,
  MID_SEASON_AP_BUDGET,
  getTrainingAutomationConfig,
  getAutoFocusOptions,
  executeAutoTrainingSession,
} from "../engine/TrainingAutomationEngine";
import {
  Dumbbell,
  Brain,
  Activity,
  ArrowUpRight,
  Zap,
  Target,
  Users,
  CheckCircle,
  Flame,
  Shield,
  ShieldCheck,
  Compass,
  Award,
  Crown,
  FastForward,
  Coins,
  Check,
  Info,
  X,
  HeartPulse,
  TrendingUp,
  Footprints,
  Dna,
  Stethoscope,
  Star,
  Sparkles,
  SlidersHorizontal,
  Play,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Props {
  player: CustomPlayer;
  setPlayer: React.Dispatch<React.SetStateAction<CustomPlayer>>;
  state: JourneyState;
  setState: React.Dispatch<React.SetStateAction<JourneyState>>;
  prepPointsLeft: number;
  setPrepPointsLeft: React.Dispatch<React.SetStateAction<number>>;
  playSound: (sound: string) => void;
}

interface DrillEffectNotification {
  id: string;
  drillId: string;
  text: string;
  subtext?: string;
  color: string;
}

interface Regimen {
  id: string;
  title: string;
  icon: React.ReactNode;
  desc: string;
  cost: number;
  fitnessCost: number;
  boost: number;
  managerBoost: number;
  attributes: string[];
  color: string;
  bg: string;
  toastColor: string;
  category: string;
  badgeText?: string;
  isTraitSpecialty?: boolean;
}

export const TrainingHub: React.FC<Props> = ({
  player,
  setPlayer,
  state,
  setState,
  prepPointsLeft,
  setPrepPointsLeft,
  playSound,
}) => {
  const [trainingTab, setTrainingTab] = useState<"ap" | "weakfoot" | "playstyles" | "positions" | "private" | "medical">("ap");
  const [apCategoryFilter, setApCategoryFilter] = useState<"all" | "club" | "tactical" | "special" | "recovery">("all");
  const [activeEffects, setActiveEffects] = useState<DrillEffectNotification[]>([]);
  const [drillUsage, setDrillUsage] = useState<Record<string, number>>({});
  const [sessionGains, setSessionGains] = useState<{ attrs: number; fitnessUsed: number; managerBoost: number }>({
    attrs: 0,
    fitnessUsed: 0,
    managerBoost: 0,
  });
  const [lastTrainedId, setLastTrainedId] = useState<string | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [autoNotice, setAutoNotice] = useState<string | null>(null);

  const autoConfig = getTrainingAutomationConfig(state);
  const maxAp = state.isMidSeason ? MID_SEASON_AP_BUDGET : PRE_SEASON_AP_BUDGET;

  const updateAutoConfig = (patch: Partial<TrainingAutomationConfig>) => {
    playSound("click");
    setState((s) => ({
      ...s,
      trainingAutomation: {
        ...getTrainingAutomationConfig(s),
        ...patch,
      },
    }));
  };

  const handleSelectAutoRetrainTarget = (targetPos: string) => {
    playSound("click");
    if (!targetPos) {
      setPlayer((p) => ({
        ...p,
        positionRetraining: p.positionRetraining
          ? { ...p.positionRetraining, isRetrainingActive: false }
          : undefined,
      }));
      return;
    }
    const suit = calculatePositionSuitability(player, targetPos);
    const projOvr = calculateOvr(player.attributes, targetPos);
    const existingProg =
      player.positionRetraining?.targetPosition === targetPos
        ? player.positionRetraining.progress
        : 0;
    setPlayer((p) => ({
      ...p,
      positionRetraining: {
        targetPosition: targetPos,
        progress: existingProg,
        matchesTrained:
          p.positionRetraining?.targetPosition === targetPos
            ? p.positionRetraining.matchesTrained
            : 0,
        suitabilityScore: suit.suitabilityScore,
        projectedOvr: projOvr,
        isRetrainingActive: true,
      },
    }));
  };

  const handleRunAutoTrainingNow = () => {
    if (prepPointsLeft <= 0) {
      playSound("fail");
      return;
    }
    const result = executeAutoTrainingSession(player, state, prepPointsLeft, autoConfig);
    if (result.apSpent <= 0) {
      playSound("fail");
      return;
    }
    playSound(
      result.unlockedPlaystyles.length > 0 || result.weakFootUpgraded || result.ovrDelta > 0
        ? "achievement"
        : "level_up",
    );
    setPlayer(result.updatedPlayer);
    setState(result.updatedState);
    setPrepPointsLeft((prev) => Math.max(0, prev - result.apSpent));
    const totalAttrDelta = Object.values(result.attributeGains).reduce((acc, v) => acc + v, 0);
    setSessionGains((prev) => ({
      attrs: prev.attrs + totalAttrDelta,
      fitnessUsed: prev.fitnessUsed,
      managerBoost: prev.managerBoost + result.apSpent,
    }));
    const headline =
      result.ovrDelta > 0
        ? `Auto-Training complete (${result.apSpent} AP) · +${result.ovrDelta} OVR!`
        : `Auto-Training complete (${result.apSpent} AP allocated)`;
    setAutoNotice(headline);
    setTimeout(() => setAutoNotice(null), 3200);
  };

  // Helper function for diminishing returns on attribute growth
  const calculateDiminishedAttributeGain = (
    currentVal: number,
    baseBoost: number,
    timesTrainedThisDrill: number,
    currentFitness: number
  ) => {
    let drillMult = 1.0;
    let isAdapted = false;
    if (timesTrainedThisDrill === 1) {
      drillMult = 0.5;
      isAdapted = true;
    } else if (timesTrainedThisDrill >= 2) {
      drillMult = 0.25;
      isAdapted = true;
    }

    let platMult = 1.0;
    let isPlat = false;
    if (currentVal >= 92) {
      platMult = 0.25;
      isPlat = true;
    } else if (currentVal >= 85) {
      platMult = 0.5;
      isPlat = true;
    } else if (currentVal >= 78) {
      platMult = 0.75;
    }

    let fatigueMult = 1.0;
    let isFatigued = false;
    if (currentFitness < 45) {
      fatigueMult = 0.5;
      isFatigued = true;
    }

    const rawBoost = baseBoost * drillMult * platMult * fatigueMult;
    let netGain = Math.floor(rawBoost);
    const remainder = rawBoost - netGain;
    if (remainder > 0 && Math.random() < remainder) {
      netGain += 1;
    }

    if (currentVal >= 99) {
      netGain = 0;
    } else if (currentVal + netGain > 99) {
      netGain = 99 - currentVal;
    }

    return { netGain, isPlat, isFatigued, isAdapted };
  };

  const specialistHiresMap = state.specialistHiresThisSeason || {};
  const totalPrivateHiresThisSeason = Object.values(specialistHiresMap).reduce((a, b) => a + b, 0);

  const privateSpecialists = [
    {
      id: "olympic_sprint_coach",
      title: "Olympic Sprint & Speed Specialist",
      desc: "Hire a dedicated Olympic track coach for 1-on-1 biomechanical sprint refinement.",
      cost: 75000,
      apCost: 1,
      fitnessCost: 12,
      maxHiresPerSeason: 1,
      icon: <FastForward className="w-5 h-5 text-amber-400" />,
      boostText: "+1-2 Pace, Acceleration & Agility (Costs 1 AP • Max 1/Season)",
      attributes: ["pace", "acceleration", "agility"],
      boostPerAttr: 2,
    },
    {
      id: "striker_masterclass",
      title: "Legendary Striker & Finishing Masterclass",
      desc: "Private target practice and clinical finishing sessions with a retired legend.",
      cost: 100000,
      apCost: 1,
      fitnessCost: 12,
      maxHiresPerSeason: 1,
      icon: <Target className="w-5 h-5 text-rose-400" />,
      boostText: "+1-2 Finishing, Shot Power & Long Shots (Costs 1 AP • Max 1/Season)",
      attributes: ["finishing", "shotPower", "longShots"],
      boostPerAttr: 2,
    },
    {
      id: "tactical_vision_mind",
      title: "Tactical Vision & Composure Mind Coach",
      desc: "Cognitive VR headset training to read defensive lines and stay ultra-composed under high press.",
      cost: 85000,
      apCost: 1,
      fitnessCost: 8,
      maxHiresPerSeason: 1,
      icon: <Brain className="w-5 h-5 text-sky-400" />,
      boostText: "+1-2 Vision, Passing & Composure (Costs 1 AP • Max 1/Season)",
      attributes: ["vision", "passing", "composure"],
      boostPerAttr: 2,
    },
    {
      id: "defensive_beast_trainer",
      title: "Defensive Beast & Physical Conditioning",
      desc: "Heavy strength conditioning, upper-body muscle density, and tackling mechanics.",
      cost: 90000,
      apCost: 1,
      fitnessCost: 14,
      maxHiresPerSeason: 1,
      icon: <Shield className="w-5 h-5 text-emerald-400" />,
      boostText: "+1-2 Tackling, Strength & Jumping (Costs 1 AP • Max 1/Season)",
      attributes: ["tackling", "strength", "jumping"],
      boostPerAttr: 2,
    },
    {
      id: "cryo_recovery_chamber",
      title: "Cryotherapy & Hyperbaric Recovery Chamber",
      desc: "Sub-zero recovery chamber treatment to eliminate fatigue and recover +35% Match Fitness.",
      cost: 35000,
      apCost: 0,
      fitnessCost: -35,
      maxHiresPerSeason: 1,
      icon: <Activity className="w-5 h-5 text-cyan-400" />,
      boostText: "⚡ Restores +35% Match Fitness (Max 1/Season)",
      isRecovery: true,
    },
    {
      id: "carbon_tech_boots",
      title: "Carbon Precision Boots & GPS Tech Vest",
      desc: "Custom molded carbon-fiber boots with smart sensors to optimize touch, curve, and shot accuracy.",
      cost: 50000,
      apCost: 0,
      fitnessCost: 0,
      maxHiresPerSeason: 1,
      icon: <Footprints className="w-5 h-5 text-amber-400" />,
      boostText: "+2 Ball Control & Curve Equipment Gear (Max 1/Season)",
      attributes: ["ballControl", "curve"],
      boostPerAttr: 2,
      isEquipment: true,
    },
  ];

  const pos = (player.position || "ST").toUpperCase();
  const playerTraits = player.traits || [];
  const archetype = player.archetype || "Balanced";

  // Helper to determine position category
  const isAttacker = ["ST", "CF", "FW", "ATTACKER"].includes(pos);
  const isWinger = ["RW", "LW", "RM", "LM", "WF"].includes(pos);
  const isAttackingMid = ["CAM", "AM", "SS"].includes(pos);
  const isCentralMid = ["CM", "MID"].includes(pos);
  const isDefensiveMid = ["CDM", "DM"].includes(pos);
  const isDefender = ["CB", "LB", "RB", "LWB", "RWB", "DEF"].includes(pos);
  const isGoalkeeper = ["GK"].includes(pos);

  // Dynamic Position-Based Drills
  const getPositionDrills = (): Regimen[] => {
    if (isGoalkeeper) {
      return [
        {
          id: "gk_shot_stopping",
          title: "Point-Blank Reflex & Diving",
          icon: <Zap className="w-5 h-5 text-amber-500" />,
          desc: "Rapid-fire reaction saves against deflected shots and diving across the goal line.",
          cost: 1,
          fitnessCost: 12,
          boost: 2,
          managerBoost: 2,
          attributes: ["gkReflexes", "gkDiving", "reactions"],
          color: "border-amber-500/30",
          bg: "bg-amber-500/5",
          toastColor: "text-amber-400 bg-amber-950/90 border-amber-500/50",
          category: "GK Reaction",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "gk_cross_claiming",
          title: "High Cross Claiming & Box Command",
          icon: <Shield className="w-5 h-5 text-sky-500" />,
          desc: "Punching and catching high aerial crosses under physical pressure from attackers.",
          cost: 1,
          fitnessCost: 10,
          boost: 2,
          managerBoost: 3,
          attributes: ["gkHandling", "gkPositioning", "jumping"],
          color: "border-sky-500/30",
          bg: "bg-sky-500/5",
          toastColor: "text-sky-400 bg-sky-950/90 border-sky-500/50",
          category: "GK Command",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "gk_distribution",
          title: "Sweeper Distribution & Goal Kicks",
          icon: <Compass className="w-5 h-5 text-emerald-500" />,
          desc: "Side-volley launches, sweeping outside the 18-yard box, and launching counter-attacks.",
          cost: 1,
          fitnessCost: 8,
          boost: 2,
          managerBoost: 3,
          attributes: ["gkKicking", "passing", "vision"],
          color: "border-emerald-500/30",
          bg: "bg-emerald-500/5",
          toastColor: "text-emerald-400 bg-emerald-950/90 border-emerald-500/50",
          category: "GK Distribution",
          badgeText: `POSITION: ${pos}`,
        },
      ];
    }

    if (isWinger) {
      return [
        {
          id: "wing_dribbling",
          title: "High-Speed Wing Dribbling & Stepovers",
          icon: <FastForward className="w-5 h-5 text-amber-500" />,
          desc: "Touchline dribbling, stepovers, and explosive cut-backs to bypass fullback press.",
          cost: 1,
          fitnessCost: 14,
          boost: 2,
          managerBoost: 2,
          attributes: ["dribbling", "agility", "pace", "ballControl"],
          color: "border-amber-500/30",
          bg: "bg-amber-500/5",
          toastColor: "text-amber-400 bg-amber-950/90 border-amber-500/50",
          category: "Winger Dribble",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "whip_crossing",
          title: "Whip Crossing & Far-Post Delivery",
          icon: <Compass className="w-5 h-5 text-indigo-500" />,
          desc: "Curving near-post whips and pulled-back cutbacks to arriving central strikers.",
          cost: 1,
          fitnessCost: 10,
          boost: 2,
          managerBoost: 3,
          attributes: ["crossing", "curve", "vision"],
          color: "border-indigo-500/30",
          bg: "bg-indigo-500/5",
          toastColor: "text-indigo-400 bg-indigo-950/90 border-indigo-500/50",
          category: "Crossing Clinic",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "inverted_curler",
          title: "Inside-Forward Curved Shooting",
          icon: <Target className="w-5 h-5 text-rose-500" />,
          desc: "Cutting inside onto the dominant foot and bending curling strikes into the far top corner.",
          cost: 1,
          fitnessCost: 12,
          boost: 2,
          managerBoost: 2,
          attributes: ["longShots", "curve", "finishing"],
          color: "border-rose-500/30",
          bg: "bg-rose-500/5",
          toastColor: "text-rose-400 bg-rose-950/90 border-rose-500/50",
          category: "Inverted Finish",
          badgeText: `POSITION: ${pos}`,
        },
      ];
    }

    if (isAttackingMid) {
      return [
        {
          id: "line_breaking_passes",
          title: "Line-Breaking Through Ball Masterclass",
          icon: <Compass className="w-5 h-5 text-sky-500" />,
          desc: "Thread-the-needle passing drills, weight of pass calibration, and unlocking low block defenses.",
          cost: 1,
          fitnessCost: 10,
          boost: 2,
          managerBoost: 4,
          attributes: ["passing", "vision", "ballControl"],
          color: "border-sky-500/30",
          bg: "bg-sky-500/5",
          toastColor: "text-sky-400 bg-sky-950/90 border-sky-500/50",
          category: "Playmaking",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "edge_box_shooting",
          title: "Edge-of-Box Curled Long Shots",
          icon: <Zap className="w-5 h-5 text-amber-500" />,
          desc: "First-time strikes from outside the 18-yard box and composure when surrounded by defenders.",
          cost: 1,
          fitnessCost: 12,
          boost: 2,
          managerBoost: 2,
          attributes: ["longShots", "finishing", "composure"],
          color: "border-amber-500/30",
          bg: "bg-amber-500/5",
          toastColor: "text-amber-400 bg-amber-950/90 border-amber-500/50",
          category: "Long Shooting",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "pocket_turn_drive",
          title: "Pocket-Space Footwork & Drive",
          icon: <FastForward className="w-5 h-5 text-indigo-500" />,
          desc: "Receiving on the half-turn in crowded central spaces and driving forward into attacking zones.",
          cost: 1,
          fitnessCost: 11,
          boost: 2,
          managerBoost: 2,
          attributes: ["agility", "dribbling", "reactions"],
          color: "border-indigo-500/30",
          bg: "bg-indigo-500/5",
          toastColor: "text-indigo-400 bg-indigo-950/90 border-indigo-500/50",
          category: "Agility & Turn",
          badgeText: `POSITION: ${pos}`,
        },
      ];
    }

    if (isCentralMid) {
      return [
        {
          id: "rondo_dictation",
          title: "Rondo & Midfield Dictation Workshop",
          icon: <Brain className="w-5 h-5 text-emerald-500" />,
          desc: "High-speed rondo, tempo control, and short-to-long switching to control game rhythm.",
          cost: 1,
          fitnessCost: 10,
          boost: 2,
          managerBoost: 3,
          attributes: ["passing", "vision", "ballControl"],
          color: "border-emerald-500/30",
          bg: "bg-emerald-500/5",
          toastColor: "text-emerald-400 bg-emerald-950/90 border-emerald-500/50",
          category: "Midfield Control",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "box_to_box_engine",
          title: "Box-to-Box Stamina & Physical Duels",
          icon: <Dumbbell className="w-5 h-5 text-rose-500" />,
          desc: "Relentless box-to-box shuttle runs combined with long-range shooting and physical tackles.",
          cost: 1,
          fitnessCost: 16,
          boost: 2,
          managerBoost: 2,
          attributes: ["stamina", "strength", "longShots"],
          color: "border-rose-500/30",
          bg: "bg-rose-500/5",
          toastColor: "text-rose-400 bg-rose-950/90 border-rose-500/50",
          category: "Engine Work",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "transition_interceptions",
          title: "Transition Interceptions & Counter-Press",
          icon: <Shield className="w-5 h-5 text-indigo-500" />,
          desc: "Reading opponent passing lanes, instant counter-pressing upon turnover, and slide tackles.",
          cost: 1,
          fitnessCost: 12,
          boost: 2,
          managerBoost: 3,
          attributes: ["interceptions", "defensiveAwareness", "tackling"],
          color: "border-indigo-500/30",
          bg: "bg-indigo-500/5",
          toastColor: "text-indigo-400 bg-indigo-950/90 border-indigo-500/50",
          category: "Defensive Transition",
          badgeText: `POSITION: ${pos}`,
        },
      ];
    }

    if (isDefensiveMid) {
      return [
        {
          id: "shielding_tackle",
          title: "Midfield Anchor & Shielding Tackle",
          icon: <Shield className="w-5 h-5 text-indigo-500" />,
          desc: "Standing in front of the back four, breaking up opposition counter-attacks, and physical shielding.",
          cost: 1,
          fitnessCost: 13,
          boost: 2,
          managerBoost: 4,
          attributes: ["tackling", "interceptions", "defensiveAwareness"],
          color: "border-indigo-500/30",
          bg: "bg-indigo-500/5",
          toastColor: "text-indigo-400 bg-indigo-950/90 border-indigo-500/50",
          category: "CDM Shield",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "deep_lying_pass",
          title: "Deep-Lying Quarterback Long Passing",
          icon: <Compass className="w-5 h-5 text-emerald-500" />,
          desc: "Diagonal 50-yard switches, deep build-up distribution, and composure under high pressure.",
          cost: 1,
          fitnessCost: 9,
          boost: 2,
          managerBoost: 3,
          attributes: ["longPassing", "passing", "vision"],
          color: "border-emerald-500/30",
          bg: "bg-emerald-500/5",
          toastColor: "text-emerald-400 bg-emerald-950/90 border-emerald-500/50",
          category: "Deep Distribution",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "tactical_foul_gym",
          title: "Tactical Body Positioning & Physicality",
          icon: <Dumbbell className="w-5 h-5 text-rose-500" />,
          desc: "Body leverage in central duels, stamina endurance, and aggressive tactical positioning.",
          cost: 1,
          fitnessCost: 15,
          boost: 2,
          managerBoost: 2,
          attributes: ["strength", "stamina", "aggression"],
          color: "border-rose-500/30",
          bg: "bg-rose-500/5",
          toastColor: "text-rose-400 bg-rose-950/90 border-rose-500/50",
          category: "Physical Duel",
          badgeText: `POSITION: ${pos}`,
        },
      ];
    }

    if (isDefender) {
      const isFullback = ["LB", "RB", "LWB", "RWB"].includes(pos);
      return [
        {
          id: "low_block_tackle",
          title: "Low Block Stand & Sliding Tackle Clinic",
          icon: <Shield className="w-5 h-5 text-indigo-500" />,
          desc: "Delaying attackers in 1v1 situations, timing slide tackles cleanly, and defensive line alignment.",
          cost: 1,
          fitnessCost: 14,
          boost: 2,
          managerBoost: 3,
          attributes: ["tackling", "defensiveAwareness", "slidingTackle"],
          color: "border-indigo-500/30",
          bg: "bg-indigo-500/5",
          toastColor: "text-indigo-400 bg-indigo-950/90 border-indigo-500/50",
          category: "Defensive 1v1",
          badgeText: `POSITION: ${pos}`,
        },
        {
          id: "aerial_clearance",
          title: "Aerial Clearance & Corner Duel Mastery",
          icon: <Dumbbell className="w-5 h-5 text-rose-500" />,
          desc: "Winning aerial duels from set pieces, dominant clearances out of the penalty box, and physical muscle.",
          cost: 1,
          fitnessCost: 12,
          boost: 2,
          managerBoost: 2,
          attributes: ["heading", "jumping", "strength"],
          color: "border-rose-500/30",
          bg: "bg-rose-500/5",
          toastColor: "text-rose-400 bg-rose-950/90 border-rose-500/50",
          category: "Aerial Duel",
          badgeText: `POSITION: ${pos}`,
        },
        isFullback
          ? {
              id: "wingback_overlap",
              title: "Overlapping Wingback Sprint & Cross",
              icon: <FastForward className="w-5 h-5 text-amber-500" />,
              desc: "Rapid overlapping runs down the flank, recovering back into position, and crossing.",
              cost: 1,
              fitnessCost: 15,
              boost: 2,
              managerBoost: 3,
              attributes: ["crossing", "stamina", "pace"],
              color: "border-amber-500/30",
              bg: "bg-amber-500/5",
              toastColor: "text-amber-400 bg-amber-950/90 border-amber-500/50",
              category: "Fullback Overlap",
              badgeText: `POSITION: ${pos}`,
            }
          : {
              id: "ball_playing_cb",
              title: "Ball-Playing Defender Press Escape",
              icon: <Compass className="w-5 h-5 text-emerald-500" />,
              desc: "Composure under pressure, breaking the first press line with crisp ground passes.",
              cost: 1,
              fitnessCost: 9,
              boost: 2,
              managerBoost: 3,
              attributes: ["passing", "composure", "longPassing"],
              color: "border-emerald-500/30",
              bg: "bg-emerald-500/5",
              toastColor: "text-emerald-400 bg-emerald-950/90 border-emerald-500/50",
              category: "Build-Up Play",
              badgeText: `POSITION: ${pos}`,
            },
      ];
    }

    // Default Attacker / Forward Drills
    return [
      {
        id: "striker_finishing",
        title: "Clinical Striker Finishing & 1v1s",
        icon: <Target className="w-5 h-5 text-indigo-500" />,
        desc: "Box movement drills, 1-on-1 composure exercises against top goalkeepers, and lethal first-touch strikes.",
        cost: 1,
        fitnessCost: 12,
        boost: 2,
        managerBoost: 3,
        attributes: ["finishing", "positioning", "composure"],
        color: "border-indigo-500/30",
        bg: "bg-indigo-500/5",
        toastColor: "text-indigo-400 bg-indigo-950/90 border-indigo-500/50",
        category: "Striker Finish",
        badgeText: `POSITION: ${pos}`,
      },
      {
        id: "aerial_target",
        title: "Aerial Target & Power Headers",
        icon: <Dumbbell className="w-5 h-5 text-rose-500" />,
        desc: "Cross attack timing, leaping header drills, and volley connection from dead-ball scenarios.",
        cost: 1,
        fitnessCost: 14,
        boost: 2,
        managerBoost: 2,
        attributes: ["heading", "jumping", "volleys"],
        color: "border-rose-500/30",
        bg: "bg-rose-500/5",
        toastColor: "text-rose-400 bg-rose-950/90 border-rose-500/50",
        category: "Aerial Target",
        badgeText: `POSITION: ${pos}`,
      },
      {
        id: "press_sprinting",
        title: "High-Press Trigger Sprinting",
        icon: <FastForward className="w-5 h-5 text-amber-500" />,
        desc: "Sprinting to close down defenders, pressing triggers, and explosive recovery runs.",
        cost: 1,
        fitnessCost: 15,
        boost: 2,
        managerBoost: 3,
        attributes: ["pace", "acceleration", "stamina"],
        color: "border-amber-500/30",
        bg: "bg-amber-500/5",
        toastColor: "text-amber-400 bg-amber-950/90 border-amber-500/50",
        category: "Press Sprint",
        badgeText: `POSITION: ${pos}`,
      },
    ];
  };

  // Dynamic Trait / Archetype Specialty Drill
  const getTraitSpecialtyDrill = (): Regimen => {
    const hasSpeedTrait =
      playerTraits.includes("Speedster") ||
      archetype === "Speed Demon" ||
      playerTraits.includes("Pace");
    const hasFinesseTrait =
      playerTraits.includes("Finesse Shot") ||
      archetype === "Goal Hunter" ||
      archetype === "Poacher";
    const hasPlaymakerTrait =
      playerTraits.includes("Playmaker") ||
      archetype === "Playmaker" ||
      archetype === "Maestro";
    const hasHeaderTrait =
      playerTraits.includes("Power Header") || archetype === "Target Man";
    const hasDribblerTrait =
      playerTraits.includes("Technical Dribbler") ||
      archetype === "Flair" ||
      player.personality === "Showboat";
    const hasLeaderTrait =
      playerTraits.includes("Leadership") ||
      archetype === "Engine" ||
      player.personality === "Leader";
    const hasDefenseTrait =
      playerTraits.includes("Dives Into Tackles") ||
      archetype === "Defensive Anchor" ||
      archetype === "Wall";

    if (hasSpeedTrait) {
      return {
        id: "trait_speed_specialty",
        title: "⚡ Explosive Speedster Burst & Shuttles",
        icon: <FastForward className="w-5 h-5 text-amber-400" />,
        desc: "High-intensity sprint acceleration and rapid velocity drills tailored for your Speedster setup trait.",
        cost: 1,
        fitnessCost: 13,
        boost: 3,
        managerBoost: 4,
        attributes: ["pace", "acceleration", "stamina"],
        color: "border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.3)]",
        bg: "bg-gradient-to-r from-amber-500/25 via-amber-500/15 to-amber-500/5",
        toastColor: "text-amber-300 bg-amber-950/90 border-amber-400/60",
        category: "SPECIAL DRILL",
        badgeText: `1 AP · TRAIT: SPEEDSTER (+1 SYNERGY)`,
        isTraitSpecialty: true,
      };
    }

    if (hasFinesseTrait) {
      return {
        id: "trait_finesse_specialty",
        title: "Curling Finesse Shot & Poaching Clinic",
        icon: <Target className="w-5 h-5 text-amber-400" />,
        desc: "Curling bend shooting and box instinct drills tailored for your Finesse Shot setup trait.",
        cost: 1,
        fitnessCost: 12,
        boost: 3,
        managerBoost: 4,
        attributes: ["finishing", "curve", "composure"],
        color: "border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.3)]",
        bg: "bg-gradient-to-r from-amber-500/25 via-amber-500/15 to-amber-500/5",
        toastColor: "text-amber-300 bg-amber-950/90 border-amber-400/60",
        category: "SPECIAL DRILL",
        badgeText: `1 AP · TRAIT: FINESSE SHOT (+1 SYNERGY)`,
        isTraitSpecialty: true,
      };
    }

    if (hasPlaymakerTrait) {
      return {
        id: "trait_playmaker_specialty",
        title: "🧠 Architect Vision & Pass Geometry",
        icon: <Brain className="w-5 h-5 text-amber-400" />,
        desc: "Advanced geometry drills for visionary playmakers to carve open stubborn defenses.",
        cost: 1,
        fitnessCost: 10,
        boost: 3,
        managerBoost: 5,
        attributes: ["passing", "vision", "ballControl"],
        color: "border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.3)]",
        bg: "bg-gradient-to-r from-amber-500/25 via-amber-500/15 to-amber-500/5",
        toastColor: "text-amber-300 bg-amber-950/90 border-amber-400/60",
        category: "SPECIAL DRILL",
        badgeText: `1 AP · TRAIT: PLAYMAKER (+1 SYNERGY)`,
        isTraitSpecialty: true,
      };
    }

    if (hasHeaderTrait) {
      return {
        id: "trait_header_specialty",
        title: "👑 Bullet Header & Aerial Bully Tactics",
        icon: <Crown className="w-5 h-5 text-amber-400" />,
        desc: "High-impact jump timing and power header training built for physical aerial threats.",
        cost: 1,
        fitnessCost: 13,
        boost: 3,
        managerBoost: 4,
        attributes: ["heading", "jumping", "strength"],
        color: "border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.3)]",
        bg: "bg-gradient-to-r from-amber-500/25 via-amber-500/15 to-amber-500/5",
        toastColor: "text-amber-300 bg-amber-950/90 border-amber-400/60",
        category: "SPECIAL DRILL",
        badgeText: `1 AP · TRAIT: POWER HEADER (+1 SYNERGY)`,
        isTraitSpecialty: true,
      };
    }

    if (hasDribblerTrait) {
      return {
        id: "trait_dribbler_specialty",
        title: "⭐ Tight-Space Nutmeg & Skill Mastery",
        icon: <Award className="w-5 h-5 text-amber-400" />,
        desc: "Flamboyant footwork drills, nutmegs, and quick feet in tight defensive cages.",
        cost: 1,
        fitnessCost: 12,
        boost: 3,
        managerBoost: 4,
        attributes: ["dribbling", "agility", "balance"],
        color: "border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.3)]",
        bg: "bg-gradient-to-r from-amber-500/25 via-amber-500/15 to-amber-500/5",
        toastColor: "text-amber-300 bg-amber-950/90 border-amber-400/60",
        category: "SPECIAL DRILL",
        badgeText: `1 AP · TRAIT: TECHNICAL DRIBBLER (+1 SYNERGY)`,
        isTraitSpecialty: true,
      };
    }

    if (hasLeaderTrait) {
      return {
        id: "trait_leader_specialty",
        title: "👑 Captain's Tactical Command & Workrate",
        icon: <Crown className="w-5 h-5 text-amber-400" />,
        desc: "Dressing room leadership workshop and tactical organization under intense pressure.",
        cost: 1,
        fitnessCost: 10,
        boost: 3,
        managerBoost: 7,
        attributes: ["composure", "stamina", "positioning"],
        color: "border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.3)]",
        bg: "bg-gradient-to-r from-amber-500/25 via-amber-500/15 to-amber-500/5",
        toastColor: "text-amber-300 bg-amber-950/90 border-amber-400/60",
        category: "SPECIAL DRILL",
        badgeText: `1 AP · TRAIT: LEADERSHIP (+1 SYNERGY)`,
        isTraitSpecialty: true,
      };
    }

    if (hasDefenseTrait) {
      return {
        id: "trait_anchor_specialty",
        title: "🛡️ Iron Wall Crunching Tackles Clinic",
        icon: <Shield className="w-5 h-5 text-amber-400" />,
        desc: "Uncompromising physical tackle drills and defensive positioning for backline anchors.",
        cost: 1,
        fitnessCost: 13,
        boost: 3,
        managerBoost: 5,
        attributes: ["tackling", "defensiveAwareness", "interceptions"],
        color: "border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.3)]",
        bg: "bg-gradient-to-r from-amber-500/25 via-amber-500/15 to-amber-500/5",
        toastColor: "text-amber-300 bg-amber-950/90 border-amber-400/60",
        category: "SPECIAL DRILL",
        badgeText: `1 AP · TRAIT: DEFENSIVE ANCHOR (+1 SYNERGY)`,
        isTraitSpecialty: true,
      };
    }

    // Default Archetype / Backstory Specialty Drill
    return {
      id: "archetype_specialty",
      title: `${archetype} Signature Masterclass`,
      icon: <Award className="w-5 h-5 text-amber-400" />,
      desc: `Specialized high-tier training focused on honing your ${archetype} playstyle strengths.`,
      cost: 1,
      fitnessCost: 12,
      boost: 3,
      managerBoost: 5,
      attributes: ["composure", "positioning", "reactions"],
      color: "border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.3)]",
      bg: "bg-gradient-to-r from-amber-500/25 via-amber-500/15 to-amber-500/5",
      toastColor: "text-amber-300 bg-amber-950/90 border-amber-400/60",
      category: "SPECIAL DRILL",
      badgeText: `1 AP · ARCHETYPE: ${archetype.toUpperCase()} (+1 SYNERGY)`,
      isTraitSpecialty: true,
    };
  };

  // Tactical Board & Recovery Drills
  const getUniversalDrills = (): Regimen[] => [
    {
      id: "tactical_assimilation",
      title: "Tactical Board & Opponent Study",
      icon: <Brain className="w-5 h-5 text-emerald-500" />,
      desc: "Analyze opposition defensive blocks and press triggers. Heavily boosts manager trust and spatial awareness.",
      cost: 1,
      fitnessCost: 5,
      boost: 2,
      managerBoost: 7,
      attributes: ["positioning", "vision", "composure"],
      color: "border-emerald-500/30",
      bg: "bg-emerald-500/5",
      toastColor: "text-emerald-400 bg-emerald-950/90 border-emerald-500/50",
      category: "Tactical",
    },
    {
      id: "recovery_session",
      title: "Cryotherapy & Active Recovery",
      icon: <Activity className="w-5 h-5 text-cyan-500" />,
      desc: "Ice baths, deep-tissue massage, and mobility yoga. Fully restores physical energy for match day.",
      cost: 1,
      fitnessCost: -35,
      boost: 0,
      managerBoost: 2,
      attributes: [],
      color: "border-cyan-500/30",
      bg: "bg-cyan-500/5",
      toastColor: "text-cyan-400 bg-cyan-950/90 border-cyan-500/50",
      category: "Recovery",
    },
  ];

  // Combine dynamic position drills, trait specialty drill, and universal drills
  const regimens: Regimen[] = [
    ...getPositionDrills(),
    getTraitSpecialtyDrill(),
    ...getUniversalDrills(),
  ];

  const applyTraining = (regimen: Regimen) => {
    if (prepPointsLeft < regimen.cost) {
      playSound("fail");
      return;
    }

    const timesTrained = drillUsage[regimen.id] || 0;
    const currentFit = state.fitness ?? 80;

    if (currentFit <= 5) {
      playSound("fail");
      return;
    }

    if (regimen.isTraitSpecialty) {
      playSound("special_drill");
    } else {
      playSound("level_up");
    }

    setPrepPointsLeft((prev) => prev - regimen.cost);
    setLastTrainedId(regimen.id);

    // Track usage
    setDrillUsage((prev) => ({
      ...prev,
      [regimen.id]: (prev[regimen.id] || 0) + 1,
    }));

    // Fitness Delta increases with repeated drill usage due to muscle adaptation/fatigue
    const fitnessCostMultiplier = timesTrained > 0 ? 1.3 : 1.0;
    const fitnessDelta = Math.round(regimen.fitnessCost * fitnessCostMultiplier);
    const mgrBoost = regimen.managerBoost || 0;

    let totalAttrGainThisDrill = 0;
    let hadAdaptation = false;
    let hadFatigue = false;
    let hadPlateau = false;
    const gainedAttrList: string[] = [];

    // Compute attribute gains deterministically BEFORE React state setters so toasts, session tracker, and OVR stay 100% in sync
    const prevOvr = calculateOvr(player.attributes, player.position || "ST");
    const nextAttrs = { ...player.attributes };
    regimen.attributes.forEach((attr: string) => {
      const key = attr as keyof typeof nextAttrs;
      if (typeof nextAttrs[key] === "number") {
        const current = nextAttrs[key] as number;
        const { netGain, isPlat, isFatigued, isAdapted } = calculateDiminishedAttributeGain(
          current,
          regimen.boost,
          timesTrained,
          currentFit
        );

        if (isPlat) hadPlateau = true;
        if (isFatigued) hadFatigue = true;
        if (isAdapted) hadAdaptation = true;

        if (netGain > 0 && current < 99) {
          nextAttrs[key] = Math.min(99, current + netGain);
          totalAttrGainThisDrill += netGain;
          gainedAttrList.push(`+${netGain} ${attr.toUpperCase()}`);
        }
      }
    });
    const nextOvr = calculateOvr(nextAttrs, player.position || "ST");
    const ovrDelta = nextOvr - prevOvr;

    // Update Player attributes & live OVR
    setPlayer((p) => ({
      ...p,
      attributes: nextAttrs,
      ovr: nextOvr,
    }));

    // Update Journey State (Fitness, Manager Trust & synced live OVR)
    setState((s) => ({
      ...s,
      ovr: nextOvr,
      fitness: Math.min(100, Math.max(0, (s.fitness ?? 80) - fitnessDelta)),
      managerRel: Math.min(100, (s.managerRel ?? 50) + mgrBoost),
    }));

    // Session Gains tracker
    setSessionGains((prev) => ({
      attrs: prev.attrs + totalAttrGainThisDrill,
      fitnessUsed: prev.fitnessUsed + (fitnessDelta > 0 ? fitnessDelta : 0),
      managerBoost: prev.managerBoost + mgrBoost,
    }));

    // Trigger Floating Visual Effect Toast over card
    const notifId = `${regimen.id}_${Date.now()}`;
    let gainText = "";
    if (regimen.boost > 0) {
      gainText = totalAttrGainThisDrill > 0
        ? `${gainedAttrList.join(" • ")}${ovrDelta > 0 ? ` • +${ovrDelta} OVR!` : ""}`
        : `ATTRIBUTES PLATEAUED (${regimen.attributes.map((a) => a.toUpperCase()).join(", ")})`;
    } else {
      gainText = `+${Math.abs(fitnessDelta)}% FITNESS RECOVERED!`;
    }

    let subTextStr = "";
    if (hadAdaptation) {
      subTextStr = "⚠️ Drill Adaptation: Reduced yield on repeat drill";
    } else if (hadFatigue) {
      subTextStr = "⚠️ Muscle Fatigue: Exhaustion reduced attribute gains";
    } else if (hadPlateau) {
      subTextStr = "🧠 High Attribute Plateau: Harder to level up at elite status";
    } else {
      subTextStr = fitnessDelta > 0
        ? `-${fitnessDelta}% Fitness${mgrBoost > 0 ? ` • +${mgrBoost}% Manager Trust` : ""}`
        : `${mgrBoost > 0 ? `+${mgrBoost}% Manager Trust` : "Fresh legs for match day!"}`;
    }

    const newEffect: DrillEffectNotification = {
      id: notifId,
      drillId: regimen.id,
      text: gainText,
      subtext: subTextStr,
      color: regimen.toastColor,
    };

    setActiveEffects((prev) => [...prev.filter((e) => e.drillId !== regimen.id), newEffect]);

    setTimeout(() => {
      setActiveEffects((prev) => prev.filter((e) => e.id !== notifId));
      setLastTrainedId(null);
    }, 2200);
  };

  const handleHireSpecialist = (spec: (typeof privateSpecialists)[0]) => {
    const money = state.money || 0;
    const fit = state.fitness ?? 80;
    const specHiresMap = state.specialistHiresThisSeason || {};
    const countThisSpec = specHiresMap[spec.id] || 0;
    const totalHires = Object.values(specHiresMap).reduce((a, b) => a + b, 0);

    if (money < spec.cost) {
      playSound("fail");
      return;
    }

    if (spec.apCost > 0 && prepPointsLeft < spec.apCost) {
      playSound("fail");
      return;
    }

    if (spec.fitnessCost > 0 && fit < spec.fitnessCost) {
      playSound("fail");
      return;
    }

    if (countThisSpec >= spec.maxHiresPerSeason) {
      playSound("fail");
      return;
    }

    if (totalHires >= 2) {
      playSound("fail");
      return;
    }

    // Process Purchase
    playSound("cash");

    // Deduct money & AP
    if (spec.apCost > 0) {
      setPrepPointsLeft((p) => Math.max(0, p - spec.apCost));
    }

    // Calculate attribute gains BEFORE calling React setters
    let totalNetGain = 0;
    const gainedKeys: string[] = [];
    const prevOvr = calculateOvr(player.attributes, player.position || "ST");
    const nextAttrs = { ...player.attributes };

    if (spec.attributes && spec.attributes.length > 0) {
      spec.attributes.forEach((attrKey) => {
        const key = attrKey as keyof typeof nextAttrs;
        if (typeof nextAttrs[key] === "number") {
          const current = nextAttrs[key] as number;
          const { netGain } = calculateDiminishedAttributeGain(
            current,
            spec.boostPerAttr || 2,
            0,
            fit
          );
          if (netGain > 0 && current < 99) {
            nextAttrs[key] = Math.min(99, current + netGain);
            totalNetGain += netGain;
            gainedKeys.push(`+${netGain} ${String(attrKey).toUpperCase()}`);
          }
        }
      });
    }
    const nextOvr = calculateOvr(nextAttrs, player.position || "ST");
    const ovrDelta = nextOvr - prevOvr;

    if (spec.attributes && spec.attributes.length > 0) {
      setPlayer((p) => ({ ...p, attributes: nextAttrs, ovr: nextOvr }));
    }

    // Update state (Money, Fitness, synced OVR, Hire Tracker)
    setState((s) => {
      let newFit = s.fitness ?? 80;
      if (spec.isRecovery) {
        newFit = Math.min(100, newFit + 35);
      } else if (spec.fitnessCost > 0) {
        newFit = Math.max(0, newFit - spec.fitnessCost);
      }

      return {
        ...s,
        ovr: spec.attributes && spec.attributes.length > 0 ? nextOvr : s.ovr,
        money: (s.money || 0) - spec.cost,
        fitness: newFit,
        specialistHiresThisSeason: {
          ...(s.specialistHiresThisSeason || {}),
          [spec.id]: ((s.specialistHiresThisSeason || {})[spec.id] || 0) + 1,
        },
      };
    });

    setSessionGains((prev) => ({
      ...prev,
      attrs: prev.attrs + totalNetGain,
      fitnessUsed: prev.fitnessUsed + (spec.fitnessCost > 0 ? spec.fitnessCost : 0),
    }));

    // Trigger Notification Effect
    const notifId = `${spec.id}_${Date.now()}`;
    const gainStr = spec.isRecovery
      ? "⚡ +35% MATCH FITNESS RECOVERED!"
      : gainedKeys.length > 0
      ? `${gainedKeys.join(" • ")}${ovrDelta > 0 ? ` • +${ovrDelta} OVR!` : ""}`
      : "MASTERCLASS COMPLETED";

    const newEffect: DrillEffectNotification = {
      id: notifId,
      drillId: spec.id,
      text: gainStr,
      subtext: `Hired Specialist (${totalHires + 1}/2 Season Max)`,
      color: "text-emerald-700 dark:text-emerald-300 paper-bg border-emerald-500/50",
    };

    setActiveEffects((prev) => [...prev.filter((e) => e.drillId !== spec.id), newEffect]);
    setTimeout(() => {
      setActiveEffects((prev) => prev.filter((e) => e.id !== notifId));
    }, 2500);
  };

  const traitDisplayList = playerTraits.length > 0 ? playerTraits.join(", ") : archetype;

  const filteredRegimens = regimens.filter((reg) => {
    if (apCategoryFilter === "all") return true;
    if (apCategoryFilter === "special") return Boolean(reg.isTraitSpecialty);
    if (apCategoryFilter === "tactical") return reg.category === "Tactical";
    if (apCategoryFilter === "recovery") return reg.category === "Recovery";
    return !reg.isTraitSpecialty && reg.category !== "Tactical" && reg.category !== "Recovery";
  });

  const formatAttrLabel = (attr: string) =>
    attr
      .replace(/^gk/, "GK ")
      .replace(/([A-Z])/g, " $1")
      .trim();

  return (
    <div className="space-y-4">
      {/* Compact Training Overview & Unified Resource Bar */}
      <div
        data-tour="training-telemetry"
        className="paper-darker p-4 rounded-xl border border-[var(--border-color)] space-y-3.5"
      >
        {/* Top Row: Title, Context, Rules & Unified Resource Strip */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display font-extrabold text-lg sm:text-xl text-[var(--text-primary)] tracking-tight leading-tight">
                First-Team Training Ground
              </h4>
              <span className="text-[11px] font-mono font-semibold text-[var(--text-muted)]">
                · {pos} Focus
              </span>
              <button
                type="button"
                data-tour="training-rules-btn"
                onClick={() => {
                  playSound("click");
                  setShowInfoModal(true);
                }}
                className="h-7 px-2 rounded-md bg-[var(--bg-primary)] hover:border-[var(--theme-accent)] text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-color)] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                title="View Training Balance & Rules Guide"
              >
                <Info className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Rules &amp; Balance</span>
              </button>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Balanced weekly drills with realistic drill adaptation, fatigue impact, and attribute soft-caps.
            </p>
          </div>

          {/* Combined Compact Resource Bar */}
          <div data-tour="training-resource-bar" className="inline-flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs font-mono tabular-nums shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-[var(--text-muted)] font-sans font-semibold">AP</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.max(maxAp, prepPointsLeft) }).map((_, i) => {
                  const isAvailable = i < prepPointsLeft;
                  return (
                    <span
                      key={i}
                      className={`w-2.5 h-2.5 rounded-full transition-colors ${
                        isAvailable
                          ? "bg-amber-500 ring-1 ring-amber-400/50"
                          : "bg-[var(--bg-secondary)] border border-[var(--border-color)] opacity-50"
                      }`}
                    />
                  );
                })}
              </div>
              <strong className="text-amber-600 dark:text-amber-400">
                {prepPointsLeft}/{maxAp}
              </strong>
            </div>

            <span aria-hidden="true" className="text-[var(--border-color)]">|</span>

            <div className="flex items-center gap-1.5">
              <span className="text-[var(--text-muted)] font-sans font-semibold">Capital</span>
              <strong className="text-emerald-700 dark:text-emerald-400">
                {getCurrency()}{(state.money || 0).toLocaleString()}
              </strong>
            </div>

            <span aria-hidden="true" className="text-[var(--border-color)]">|</span>

            <div className="flex items-center gap-1.5">
              <span className="text-[var(--text-muted)] font-sans font-semibold">Specialists</span>
              <strong className="text-[var(--text-primary)]">{totalPrivateHiresThisSeason}/2</strong>
            </div>
          </div>
        </div>

        {/* Compact Status & Session Impact Strip */}
        <div data-tour="training-status-cards" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="px-3.5 py-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Activity className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="text-xs font-semibold text-[var(--text-secondary)] truncate">Match Fitness</span>
            </div>
            <span className={`text-sm font-mono font-bold tabular-nums ${(state.fitness ?? 80) < 50 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
              {state.fitness ?? 80}%
            </span>
          </div>

          <div className="px-3.5 py-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Users className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-xs font-semibold text-[var(--text-secondary)] truncate">Manager Trust</span>
            </div>
            <span className="text-sm font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {state.managerRel ?? 50}%
            </span>
          </div>

          <div className="px-3.5 py-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Flame className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-semibold text-[var(--text-secondary)] truncate">Session Gains</span>
            </div>
            <span className="text-sm font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">
              +{sessionGains.attrs} ATTR
            </span>
          </div>
        </div>

        {/* Manual vs. Auto Training Control Bar */}
        <div className="pt-3 border-t border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-bold text-[var(--text-primary)] block leading-tight">
                Training Management Mode
              </span>
              <span className="text-[11px] text-[var(--text-muted)] block leading-tight mt-0.5">
                {autoConfig.mode === "auto"
                  ? "Coaching staff automatically allocates AP across skills, playstyles, weak foot & recovery."
                  : "Pick individual drills, playstyle traits, weak-foot labs, and retraining sessions manually."}
              </span>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-label="Training Management Mode"
            className="inline-flex p-1 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] shrink-0 self-start sm:self-auto"
          >
            <button
              type="button"
              role="radio"
              aria-checked={autoConfig.mode === "manual"}
              onClick={() => updateAutoConfig({ mode: "manual" })}
              className={`h-8 px-3.5 rounded-md text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                autoConfig.mode === "manual"
                  ? "bg-[var(--theme-accent)] text-[var(--bg-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Dumbbell className="w-3.5 h-3.5 shrink-0" />
              <span>Manual</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={autoConfig.mode === "auto"}
              onClick={() => updateAutoConfig({ mode: "auto" })}
              className={`h-8 px-3.5 rounded-md text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                autoConfig.mode === "auto"
                  ? "bg-[var(--theme-accent)] text-[var(--bg-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Auto Plan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Auto Mode View OR Manual Category Selector Tabs */}
      {autoConfig.mode === "auto" ? (
        <div className="space-y-4">
          <AnimatePresence>
            {autoNotice && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="p-3.5 rounded-xl bg-emerald-600 text-white font-bold text-xs sm:text-sm flex items-center justify-between gap-3"
              >
                <span className="inline-flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  {autoNotice}
                </span>
                <span className="font-mono text-xs opacity-90 tabular-nums">
                  {prepPointsLeft}/{maxAp} AP left
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: Skill Attribute Focus */}
            <div className="lg:col-span-7 paper-bg border border-[var(--border-color)] rounded-xl p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                    Step 1 · Primary Attribute Focus
                  </span>
                  <h5 className="font-display font-extrabold text-base text-[var(--text-primary)] mt-0.5">
                    Target Skill Development ({pos})
                  </h5>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  Uses remaining AP
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {getAutoFocusOptions(pos).map((opt) => {
                  const selected = autoConfig.skillFocus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateAutoConfig({ skillFocus: opt.id })}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        selected
                          ? "border-[var(--theme-accent)] bg-[var(--theme-accent)]/10"
                          : "border-[var(--border-color)] paper-darker hover:border-[var(--theme-accent)]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {opt.label}
                        </span>
                        {selected && (
                          <Check className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-snug mt-1">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Automated Modules (Playstyles, Weak Foot, Position, Fitness Guard) */}
            <div className="lg:col-span-5 paper-bg border border-[var(--border-color)] rounded-xl p-4 sm:p-5 space-y-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                  Step 2 · Automated Specialties
                </span>
                <h5 className="font-display font-extrabold text-base text-[var(--text-primary)] mt-0.5">
                  Playstyles, Weak Foot &amp; Fitness
                </h5>
              </div>

              {/* Auto Playstyle Mastery */}
              <div className="p-3 rounded-lg paper-darker border border-[var(--border-color)] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Dna className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                      Playstyle Mastery
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Spends 1 AP (+40 XP) toward unlocking a signature trait
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoConfig.autoPlaystyle}
                    onClick={() => updateAutoConfig({ autoPlaystyle: !autoConfig.autoPlaystyle })}
                    className={`h-7 px-2.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer shrink-0 ${
                      autoConfig.autoPlaystyle
                        ? "bg-purple-600 text-white border-purple-500"
                        : "bg-[var(--bg-primary)] text-[var(--text-muted)] border-[var(--border-color)]"
                    }`}
                  >
                    {autoConfig.autoPlaystyle ? "ON" : "OFF"}
                  </button>
                </div>

                {autoConfig.autoPlaystyle && (
                  <select
                    aria-label="Target Playstyle Trait"
                    value={autoConfig.targetPlaystyle || ""}
                    onChange={(e) =>
                      updateAutoConfig({ targetPlaystyle: e.target.value || null })
                    }
                    className="w-full h-8 px-2.5 rounded-md bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-medium focus:outline-none focus:border-[var(--theme-accent)]"
                  >
                    <option value="">Auto-Pick Best Trait for {pos}</option>
                    {MASTER_PLAYSTYLE_TRAITS.filter(
                      (t) => !(player.traits || []).includes(t.name),
                    ).map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name} ({t.category} · {(player.playstyleXP || {})[t.name] || 0}/100 XP)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Auto Weak-Foot Lab */}
              <div className="p-3 rounded-lg paper-darker border border-[var(--border-color)] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    Weak-Foot Lab ({player.weakFoot || 3}★)
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)] block">
                    {(player.weakFoot || 3) >= 5
                      ? "Already maxed at 5★ ambidextrous mastery"
                      : "Spends 1 AP (+30 XP) toward next weak-foot star"}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  disabled={(player.weakFoot || 3) >= 5}
                  aria-checked={autoConfig.autoWeakFoot && (player.weakFoot || 3) < 5}
                  onClick={() => updateAutoConfig({ autoWeakFoot: !autoConfig.autoWeakFoot })}
                  className={`h-7 px-2.5 rounded-md text-[11px] font-bold border transition-colors shrink-0 ${
                    (player.weakFoot || 3) >= 5
                      ? "bg-[var(--bg-primary)] text-[var(--text-muted)] border-[var(--border-color)] opacity-50 cursor-not-allowed"
                      : autoConfig.autoWeakFoot
                        ? "bg-amber-500 text-slate-950 border-amber-400 cursor-pointer"
                        : "bg-[var(--bg-primary)] text-[var(--text-muted)] border-[var(--border-color)] cursor-pointer"
                  }`}
                >
                  {(player.weakFoot || 3) >= 5 ? "MAX" : autoConfig.autoWeakFoot ? "ON" : "OFF"}
                </button>
              </div>

              {/* Auto Position Retraining */}
              <div className="p-3 rounded-lg paper-darker border border-[var(--border-color)] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      Position Retraining
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      {player.positionRetraining?.isRetrainingActive
                        ? `Active: ${player.positionRetraining.targetPosition} (${player.positionRetraining.progress}% ready)`
                        : "Spends 1 AP (+35%) to build familiarity in a new role"}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoConfig.autoPositionRetrain}
                    onClick={() =>
                      updateAutoConfig({ autoPositionRetrain: !autoConfig.autoPositionRetrain })
                    }
                    className={`h-7 px-2.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer shrink-0 ${
                      autoConfig.autoPositionRetrain
                        ? "bg-sky-600 text-white border-sky-500"
                        : "bg-[var(--bg-primary)] text-[var(--text-muted)] border-[var(--border-color)]"
                    }`}
                  >
                    {autoConfig.autoPositionRetrain ? "ON" : "OFF"}
                  </button>
                </div>

                {autoConfig.autoPositionRetrain && (
                  <select
                    aria-label="Target Retraining Position"
                    value={
                      player.positionRetraining?.isRetrainingActive
                        ? player.positionRetraining.targetPosition
                        : ""
                    }
                    onChange={(e) => handleSelectAutoRetrainTarget(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-medium focus:outline-none focus:border-[var(--theme-accent)]"
                  >
                    <option value="">Select target position to retrain...</option>
                    {getCompatibleRetrainingPositions(pos).map((comp) => (
                      <option key={comp.targetPosition} value={comp.targetPosition}>
                        {comp.targetPosition} — {comp.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Fitness Guard */}
              <div className="p-3 rounded-lg paper-darker border border-[var(--border-color)] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    Fitness Guard
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)] block">
                    Auto-recovers (+18% Fit) if match fitness drops below 55%
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoConfig.fitnessGuard}
                  onClick={() => updateAutoConfig({ fitnessGuard: !autoConfig.fitnessGuard })}
                  className={`h-7 px-2.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer shrink-0 ${
                    autoConfig.fitnessGuard
                      ? "bg-emerald-600 text-white border-emerald-500"
                      : "bg-[var(--bg-primary)] text-[var(--text-muted)] border-[var(--border-color)]"
                  }`}
                >
                  {autoConfig.fitnessGuard ? "ON" : "OFF"}
                </button>
              </div>
            </div>
          </div>

          {/* Execute Auto-Training Bar + Quick Access to Specialists/Medical */}
          <div className="paper-bg border border-[var(--border-color)] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs font-bold text-[var(--text-primary)]">
                Run now or advance directly — unspent AP auto-runs when you kick off the next phase.
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Budget: {PRE_SEASON_AP_BUDGET} AP in Pre-Season · {MID_SEASON_AP_BUDGET} AP in Mid-Season. Switch to Manual anytime for private specialists or specific drills.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {state.activeInjury && (
                <button
                  type="button"
                  onClick={() => {
                    updateAutoConfig({ mode: "manual" });
                    setTrainingTab("medical");
                  }}
                  className="h-9 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                  <span>Open Medical</span>
                </button>
              )}

              <button
                type="button"
                disabled={prepPointsLeft <= 0}
                onClick={handleRunAutoTrainingNow}
                className={`h-9 px-4 rounded-lg font-bold text-xs inline-flex items-center gap-2 transition-colors ${
                  prepPointsLeft > 0
                    ? "bg-[var(--theme-accent)] hover:opacity-90 text-[var(--bg-primary)] cursor-pointer"
                    : "paper-darker text-[var(--text-muted)] border border-[var(--border-color)] opacity-60 cursor-not-allowed"
                }`}
              >
                <Play className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {prepPointsLeft > 0
                    ? `Run Auto-Training Now (${prepPointsLeft} AP)`
                    : "All AP Allocated This Window"}
                </span>
              </button>
            </div>
          </div>

          {/* Last Auto-Training Session Report */}
          {state.lastAutoTrainingSummary && state.lastAutoTrainingSummary.summaryLines.length > 0 && (
            <div className="paper-darker border border-[var(--border-color)] rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[var(--text-primary)]">
                  Latest Auto-Training Report
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  {state.lastAutoTrainingSummary.year} ·{" "}
                  {state.lastAutoTrainingSummary.isMidSeason ? "Mid-Season" : "Pre-Season"} ·{" "}
                  {state.lastAutoTrainingSummary.apSpent} AP
                </span>
              </div>
              <ul className="divide-y divide-[var(--border-color)]/60 text-xs text-[var(--text-secondary)]">
                {state.lastAutoTrainingSummary.summaryLines.map((line, idx) => (
                  <li key={idx} className="py-1.5 flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
      <>
      {/* Category Selector Tabs */}
      <div
        data-tour="training-subtabs"
        className="p-1.5 rounded-xl paper-darker border border-[var(--border-color)]"
      >
        <ScrollableTabs containerClassName="w-full" className="gap-1.5" showButtons={true}>
          <button
            type="button"
            data-tour="training-tab-ap"
            onClick={() => setTrainingTab("ap")}
            className={`h-9 px-3.5 rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 border ${
              trainingTab === "ap"
                ? "bg-[var(--theme-accent)] text-[var(--bg-primary)] border-[var(--theme-accent)] shadow-2xs"
                : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Zap className="w-3.5 h-3.5 shrink-0" />
            <span>Club Training</span>
            <span className="font-mono text-[10px] opacity-85 tabular-nums">({prepPointsLeft} AP)</span>
          </button>

          <button
            type="button"
            data-tour="training-tab-private"
            onClick={() => setTrainingTab("private")}
            className={`h-9 px-3.5 rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 border ${
              trainingTab === "private"
                ? "bg-[var(--theme-accent)] text-[var(--bg-primary)] border-[var(--theme-accent)] shadow-2xs"
                : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Coins className="w-3.5 h-3.5 shrink-0" />
            <span>Specialist Training</span>
            <span className="font-mono text-[10px] opacity-85 tabular-nums">({totalPrivateHiresThisSeason}/2)</span>
          </button>

          <button
            type="button"
            data-tour="training-tab-playstyles"
            onClick={() => setTrainingTab("playstyles")}
            className={`h-9 px-3.5 rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 border ${
              trainingTab === "playstyles"
                ? "bg-[var(--theme-accent)] text-[var(--bg-primary)] border-[var(--theme-accent)] shadow-2xs"
                : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Dna className="w-3.5 h-3.5 shrink-0" />
            <span>Playstyle Evolution</span>
            <span className="font-mono text-[10px] opacity-85 tabular-nums">({player.traits?.length || 0})</span>
          </button>

          <button
            type="button"
            data-tour="training-tab-weakfoot"
            onClick={() => setTrainingTab("weakfoot")}
            className={`h-9 px-3.5 rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 border ${
              trainingTab === "weakfoot"
                ? "bg-[var(--theme-accent)] text-[var(--bg-primary)] border-[var(--theme-accent)] shadow-2xs"
                : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Star className="w-3.5 h-3.5 shrink-0" />
            <span>Weak-Foot Lab</span>
            <span className="font-mono text-[10px] opacity-85 tabular-nums">({player.weakFoot || 3}★)</span>
          </button>

          <button
            type="button"
            data-tour="training-tab-positions"
            onClick={() => setTrainingTab("positions")}
            className={`h-9 px-3.5 rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 border ${
              trainingTab === "positions"
                ? "bg-[var(--theme-accent)] text-[var(--bg-primary)] border-[var(--theme-accent)] shadow-2xs"
                : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>Position Retraining</span>
            <span className="font-mono text-[10px] opacity-85">({player.position})</span>
          </button>

          <button
            type="button"
            data-tour="training-tab-medical"
            onClick={() => setTrainingTab("medical")}
            className={`h-9 px-3.5 rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 border ${
              trainingTab === "medical"
                ? "bg-rose-600 text-white border-rose-500 shadow-2xs"
                : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5 shrink-0" />
            <span>Medical &amp; Rehab</span>
            {state.activeInjury && <span className="text-[10px] font-bold">!</span>}
          </button>
        </ScrollableTabs>
      </div>

      {/* Main Content Based on Active Tab */}
      <div data-tour="training-content">
      {trainingTab === "weakfoot" ? (
        <WeakFootTrainingHub
          player={player}
          setPlayer={setPlayer}
          state={state}
          setState={setState}
          prepPointsLeft={prepPointsLeft}
          setPrepPointsLeft={setPrepPointsLeft}
          playSound={playSound}
        />
      ) : trainingTab === "playstyles" ? (
        <PlaystyleEvolutionHub
          player={player}
          setPlayer={setPlayer}
          state={state}
          setState={setState}
          prepPointsLeft={prepPointsLeft}
          setPrepPointsLeft={setPrepPointsLeft}
          playSound={playSound}
        />
      ) : trainingTab === "positions" ? (
        <PositionRetrainingHub
          player={player}
          setPlayer={setPlayer}
          state={state}
          setState={setState}
          prepPointsLeft={prepPointsLeft}
          setPrepPointsLeft={setPrepPointsLeft}
          playSound={playSound}
        />
      ) : trainingTab === "medical" ? (
        <MedicalCenterHub
          player={player}
          state={state}
          playSound={playSound}
        />
      ) : trainingTab === "ap" ? (
        <div className="space-y-3.5">
          {/* Category Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all" as const, label: "All Drills", count: regimens.length },
                { id: "club" as const, label: "Club Training" },
                { id: "tactical" as const, label: "Tactical Training" },
                { id: "special" as const, label: "Playstyle Evolution" },
                { id: "recovery" as const, label: "Recovery" },
              ].map((cat) => {
                const isActive = apCategoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setApCategoryFilter(cat.id)}
                    className={`h-7 px-2.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                        : "paper-darker text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {cat.label}
                    {cat.count !== undefined ? ` (${cat.count})` : ""}
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Synergy: {traitDisplayList}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {filteredRegimens.map((reg) => {
              const timesUsed = drillUsage[reg.id] || 0;
              const isJustTrained = lastTrainedId === reg.id;
              const activeNotif = activeEffects.find((e) => e.drillId === reg.id);
              const canAfford = prepPointsLeft >= reg.cost && (state.fitness ?? 80) > 5;
              const effectiveFitnessDelta =
                reg.fitnessCost > 0 ? Math.round(reg.fitnessCost * (timesUsed > 0 ? 1.3 : 1.0)) : reg.fitnessCost;

              return (
                <div
                  key={reg.id}
                  className={`flex flex-col justify-between h-full p-4 rounded-xl border paper-bg relative overflow-hidden transition-colors shadow-xs ${
                    isJustTrained
                      ? "ring-2 ring-amber-500 border-amber-500/60"
                      : reg.isTraitSpecialty
                        ? "border-amber-500/45"
                        : "border-[var(--border-color)] hover:border-[var(--theme-accent)]/50"
                  }`}
                >
                  {/* Floating Animated Toast Notification Effect */}
                  <AnimatePresence>
                    {activeNotif && (
                      <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -16, scale: 0.95 }}
                        transition={{ duration: 0.25 }}
                        className={`absolute inset-x-3 top-3 z-30 p-3 rounded-lg border shadow-lg text-center flex flex-col items-center justify-center ${activeNotif.color}`}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider">
                          <CheckCircle className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>{activeNotif.text}</span>
                        </div>
                        {activeNotif.subtext && (
                          <p className="text-[11px] font-medium opacity-90 mt-0.5">{activeNotif.subtext}</p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="space-y-3">
                    {/* 1. Icon + Category & 2. Training Name */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0">
                          {reg.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider">
                            <span
                              className={
                                reg.isTraitSpecialty
                                  ? "font-bold text-amber-600 dark:text-amber-400"
                                  : "font-semibold text-[var(--text-muted)]"
                              }
                            >
                              {reg.isTraitSpecialty ? "Playstyle Specialty" : reg.category}
                            </span>
                            {timesUsed > 0 && (
                              <span className="text-amber-600 dark:text-amber-400 font-semibold">
                                · Used {timesUsed}× (-50%)
                              </span>
                            )}
                          </div>
                          <h5 className="font-bold text-sm text-[var(--text-primary)] leading-snug mt-0.5">
                            {reg.title}
                          </h5>
                        </div>
                      </div>
                    </div>

                    {/* 3. Short Description */}
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2 min-h-[2.4rem]">
                      {reg.desc}
                    </p>

                    {/* 4. Attribute Improvements */}
                    <div className="flex flex-wrap gap-1.5">
                      {reg.attributes.length > 0 ? (
                        reg.attributes.map((attr) => (
                          <span
                            key={attr}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25"
                          >
                            <TrendingUp className="w-3 h-3 shrink-0" />
                            <span>+{reg.boost} {formatAttrLabel(attr)}</span>
                          </span>
                        ))
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
                          <Zap className="w-3 h-3 shrink-0" />
                          <span>+35% Match Fitness</span>
                        </span>
                      )}
                    </div>

                    {/* 5. Manager Trust & 6. Fitness Cost */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums pt-1">
                      {(reg.managerBoost || 0) > 0 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>+{reg.managerBoost}% Manager Trust</span>
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)]">No trust change</span>
                      )}

                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          effectiveFitnessDelta > 0
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-cyan-600 dark:text-cyan-400"
                        }`}
                      >
                        <Activity className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {effectiveFitnessDelta > 0
                            ? `-${effectiveFitnessDelta}% Fitness`
                            : `+${Math.abs(effectiveFitnessDelta)}% Recovery`}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* 7. Action Cost & 8. Execute CTA */}
                  <div className="mt-4 pt-3 border-t border-[var(--border-color)]/60 flex items-center justify-between gap-2.5">
                    <span className="text-xs font-mono font-bold tabular-nums text-amber-700 dark:text-amber-400 shrink-0">
                      {reg.cost} AP
                    </span>

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => applyTraining(reg)}
                      className={`flex-1 h-9 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        canAfford
                          ? reg.isTraitSpecialty
                            ? "bg-amber-500 hover:bg-amber-400 text-slate-950"
                            : "bg-[var(--theme-accent)] hover:opacity-90 text-[var(--bg-primary)]"
                          : "paper-darker text-[var(--text-muted)] border border-[var(--border-color)] opacity-60 cursor-not-allowed"
                      }`}
                    >
                      {prepPointsLeft < reg.cost ? (
                        <span>Need {reg.cost} AP</span>
                      ) : (state.fitness ?? 80) <= 5 ? (
                        <span>Rest Needed</span>
                      ) : (
                        <>
                          <span>Execute Drill</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {privateSpecialists.map((spec) => {
            const money = state.money || 0;
            const fit = state.fitness ?? 80;
            const countThisSpec = (state.specialistHiresThisSeason || {})[spec.id] || 0;
            const isSpecLimit = countThisSpec >= spec.maxHiresPerSeason;
            const isGlobalLimit = totalPrivateHiresThisSeason >= 2;
            const hasMoney = money >= spec.cost;
            const hasAP = spec.apCost === 0 || prepPointsLeft >= spec.apCost;
            const hasFitness = spec.fitnessCost <= 0 || fit >= spec.fitnessCost;
            const canHire = hasMoney && hasAP && hasFitness && !isSpecLimit && !isGlobalLimit;
            const activeNotif = activeEffects.find((e) => e.drillId === spec.id);

            return (
              <div
                key={spec.id}
                className={`flex flex-col justify-between h-full p-4 rounded-xl paper-bg border shadow-xs relative overflow-hidden ${
                  isSpecLimit ? "border-emerald-500/40 opacity-85" : "border-[var(--border-color)] hover:border-[var(--theme-accent)]/50"
                }`}
              >
                {/* Floating Toast Effect */}
                <AnimatePresence>
                  {activeNotif && (
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -16, scale: 0.95 }}
                      transition={{ duration: 0.25 }}
                      className={`absolute inset-x-3 top-3 z-30 p-3 rounded-lg border shadow-lg text-center flex flex-col items-center justify-center ${activeNotif.color}`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider">
                        <CheckCircle className="w-4 h-4 text-amber-500 shrink-0" />
                        <span>{activeNotif.text}</span>
                      </div>
                      {activeNotif.subtext && (
                        <p className="text-[11px] font-medium opacity-90 mt-0.5">{activeNotif.subtext}</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-3">
                  {/* 1. Icon + Category & 2. Training Name */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0">
                        {spec.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider">
                          <span className="font-semibold text-purple-600 dark:text-purple-400">
                            Private Specialist
                          </span>
                          {isSpecLimit && (
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center gap-0.5">
                              · <Check className="w-3 h-3" /> Hired
                            </span>
                          )}
                        </div>
                        <h5 className="font-bold text-sm text-[var(--text-primary)] leading-snug mt-0.5">
                          {spec.title}
                        </h5>
                      </div>
                    </div>
                  </div>

                  {/* 3. Short Description */}
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2 min-h-[2.4rem]">
                    {spec.desc}
                  </p>

                  {/* 4. Attribute Improvements */}
                  <div className="flex flex-wrap gap-1.5">
                    {spec.attributes && spec.attributes.length > 0 ? (
                      spec.attributes.map((attr) => (
                        <span
                          key={attr}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25"
                        >
                          <TrendingUp className="w-3 h-3 shrink-0" />
                          <span>+1-{spec.boostPerAttr || 2} {formatAttrLabel(attr)}</span>
                        </span>
                      ))
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
                        <Zap className="w-3 h-3 shrink-0" />
                        <span>+35% Match Fitness Recovery</span>
                      </span>
                    )}
                  </div>

                  {/* 5. Season Cap & 6. Fitness Cost */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums pt-1">
                    <span className="text-[var(--text-muted)]">
                      Cap {countThisSpec}/{spec.maxHiresPerSeason} · {spec.apCost > 0 ? `${spec.apCost} AP` : "0 AP"}
                    </span>
                    <span
                      className={`font-semibold ${
                        !hasFitness
                          ? "text-rose-600 dark:text-rose-400"
                          : spec.fitnessCost > 0
                            ? "text-rose-600 dark:text-rose-400"
                            : spec.fitnessCost < 0
                              ? "text-cyan-600 dark:text-cyan-400"
                              : "text-[var(--text-muted)]"
                      }`}
                    >
                      {spec.fitnessCost > 0
                        ? `-${spec.fitnessCost}% Fitness`
                        : spec.fitnessCost < 0
                          ? `+${Math.abs(spec.fitnessCost)}% Recovery`
                          : "0% Fitness Cost"}
                    </span>
                  </div>
                </div>

                {/* 7. Action Cost & 8. Hire CTA */}
                <div className="mt-4 pt-3 border-t border-[var(--border-color)]/60 flex items-center justify-between gap-2.5">
                  <span
                    className={`text-xs font-mono font-bold tabular-nums shrink-0 ${
                      hasMoney ? "text-amber-700 dark:text-amber-400" : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {getCurrency()}{spec.cost.toLocaleString()}
                  </span>

                  <button
                    type="button"
                    disabled={!canHire}
                    onClick={() => handleHireSpecialist(spec)}
                    className={`flex-1 h-9 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      canHire
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                        : "paper-darker text-[var(--text-muted)] border border-[var(--border-color)] opacity-65 cursor-not-allowed"
                    }`}
                  >
                    {isSpecLimit ? (
                      <span>Hired (1/1 Max)</span>
                    ) : isGlobalLimit ? (
                      <span>Season Cap (2/2)</span>
                    ) : !hasMoney ? (
                      <span>Insufficient Funds</span>
                    ) : !hasAP ? (
                      <span>Need {spec.apCost} AP</span>
                    ) : !hasFitness ? (
                      <span>Low Fitness</span>
                    ) : (
                      <>
                        <Coins className="w-3.5 h-3.5 shrink-0" />
                        <span>Hire &amp; Train</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      </div>
      </>
      )}

      {/* Info & Balance Rules Modal */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {showInfoModal && (
              <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl max-w-2xl w-full p-5 sm:p-6 max-h-[90dvh] overflow-y-auto pb-safe shadow-2xl text-[var(--text-primary)]"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border-color)] mb-5 gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 shrink-0">
                    <Info className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-black uppercase font-display text-[var(--text-primary)] tracking-wide">
                      Training Balance & Progression Mechanics
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Understanding session limits, diminishing returns, and lifestyle factors
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    playSound("click");
                    setShowInfoModal(false);
                  }}
                  aria-label="Close training rules"
                  className="min-w-[44px] min-h-[44px] p-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* Rule 1: Trainer Limits */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex gap-3">
                  <Crown className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)] text-sm mb-1">
                      1. Specialist Trainer Caps (Anti-Spam Balance)
                    </h4>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      To preserve authentic career pacing and prevent stat spamming, private specialists are capped at a 
                      <span className="text-purple-700 dark:text-purple-300 font-bold"> maximum of 2 total hires per season</span> (and max 1 session per specialist category).
                      World-class growth requires consistent pitch performance, not just buying stats.
                    </p>
                  </div>
                </div>

                {/* Rule 2: Action Points & Drill Adaptation */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex gap-3">
                  <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)] text-sm mb-1">
                      2. Balanced Action Points (AP), Auto Plan &amp; Drill Adaptation
                    </h4>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      You receive <span className="text-amber-700 dark:text-amber-300 font-bold">4 AP in Pre-Season</span> and{" "}
                      <span className="text-amber-700 dark:text-amber-300 font-bold">3 AP in Mid-Season</span> (7 AP per full campaign). Choose{" "}
                      <span className="font-bold text-[var(--text-primary)]">Manual Mode</span> to pick every drill yourself, or switch to{" "}
                      <span className="font-bold text-[var(--text-primary)]">Auto Plan</span> so your coaching staff automatically invests AP into your chosen skills, playstyles, weak foot, and recovery. Repeating the exact same manual drill triggers neuromuscular adaptation (-50% to -75% yield).
                    </p>
                  </div>
                </div>

                {/* Rule 3: Attribute Plateaus */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex gap-3">
                  <TrendingUp className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)] text-sm mb-1">
                      3. High Attribute Plateau (Soft Caps)
                    </h4>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      Progressing stats past <span className="text-sky-700 dark:text-sky-300 font-bold">85 OVR</span> encounters 50% resistance, and past 
                      <span className="text-sky-700 dark:text-sky-300 font-bold"> 92 OVR</span> incurs 75% resistance. Reaching the upper echelon of world football requires exceptional dedication and match sharpness.
                    </p>
                  </div>
                </div>

                {/* Rule 4: Match Fitness & Fatigue */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex gap-3">
                  <Activity className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)] text-sm mb-1">
                      4. Muscle Fatigue & Injury Vulnerability
                    </h4>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      Training with Match Fitness under <span className="text-rose-700 dark:text-rose-300 font-bold">45%</span> halves your stat yield and exponentially elevates matchday injury probability. Always schedule recovery sessions or ice baths before big fixtures.
                    </p>
                  </div>
                </div>

                {/* Rule 5: Lifestyle & Performance Link */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex gap-3">
                  <HeartPulse className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)] text-sm mb-1">
                      5. Lifestyle & Performance Direct Impact
                    </h4>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      Off-pitch lifestyle choices (health budgets, private physios, VIP nightlife) directly dictate on-pitch match ratings, season availability, and manager trust. Poor lifestyle habits cause match fatigue, public backlash, and stalled dynamic potential!
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--border-color)] flex justify-end">
                <button
                  onClick={() => {
                    playSound("click");
                    setShowInfoModal(false);
                  }}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs tracking-wider transition cursor-pointer"
                >
                  Got It, Let&apos;s Train
                </button>
              </div>
            </motion.div>
          </div>
        )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
};


