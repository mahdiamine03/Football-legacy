import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Star,
  Trophy,
  Zap,
  Target,
  Shield,
  Brain,
  Activity,
  Sliders,
  Award,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ChevronRight,
  Flame,
  Globe,
  Users,
  Compass,
  ArrowUpRight,
  Gauge,
  Crown,
} from "lucide-react";
import { getOvrBenchmark, OvrBenchmark } from "../utils/ovrSystem";

export function OvrAttributesGuide() {
  // 1. Interactive OVR Simulator state
  const [testOvr, setTestOvr] = useState<number>(88);
  const [selectedPos, setSelectedPos] = useState<string>("ST");
  const [selectedPillar, setSelectedPillar] = useState<string>("shooting");

  const benchmark: OvrBenchmark = getOvrBenchmark(testOvr, selectedPos);

  // Position Weightings for visualizer
  const positionWeights: Record<
    string,
    {
      title: string;
      icon: string;
      description: string;
      keyAttributes: { name: string; weight: number; desc: string }[];
      howToPlay: {
        lowOvr: string;
        midOvr: string;
        goatOvr: string;
      };
    }
  > = {
    ST: {
      title: "Striker / Centre Forward (ST / CF)",
      icon: "🎯",
      description: "Primary goal scorer responsible for converting xG, holding up play, and capitalizing on key passes in the penalty box.",
      keyAttributes: [
        { name: "Finishing", weight: 25, desc: "Direct conversion rate inside the 18-yard box." },
        { name: "Positioning", weight: 20, desc: "Frequency of getting open for high-xG shot attempts." },
        { name: "Acceleration / Pace", weight: 15, desc: "Beating line traps and bursting past center backs." },
        { name: "Shot Power & Volleys", weight: 15, desc: "Long-range venom and acrobatic conversions." },
        { name: "Heading & Strength", weight: 15, desc: "Winning aerial crosses and holding off defenders." },
        { name: "Composure", weight: 10, desc: "Converting 1v1 clutch chances in big matches." },
      ],
      howToPlay: {
        lowOvr: "Keep play simple. Focus on making direct off-the-ball runs into space and taking quick 1-touch shots.",
        midOvr: "Combine hold-up passing with aggressive box entry. Train Shot Power and Stamina to handle 90-minute fixture grinds.",
        goatOvr: "Operate as a complete goal engine (Messi '12 / CR7 '14 level). Drop deep to orchestrate attacks, unleash long shots, and score 50+ goals per season.",
      },
    },
    WING: {
      title: "Winger (LW / RW / WING)",
      icon: "⚡",
      description: "High-octane wide attacker focused on dribbling past fullbacks, driving inside to shoot, or whipping in dangerous crosses.",
      keyAttributes: [
        { name: "Sprint Speed & Pace", weight: 25, desc: "Explosive flank pace to break defense lines." },
        { name: "Dribbling & Agility", weight: 20, desc: "Beating defenders 1v1 and press resistance." },
        { name: "Curve & Crossing", weight: 15, desc: "Delivering pinpoint crosses and finesse bend shots." },
        { name: "Finishing", weight: 15, desc: "Scoring cut-inside goals when breaking into the box." },
        { name: "Vision & Passing", weight: 15, desc: "Threading through-balls to overlapping runners." },
        { name: "Stamina", weight: 10, desc: "Maintaining top sprint speed throughout the match." },
      ],
      howToPlay: {
        lowOvr: "Hug the touchline and look for direct sprint duels against opposing fullbacks. Avoid risky central dribbles.",
        midOvr: "Develop an inverted playstyle: cut inside onto your stronger foot to curl shots or setup rapid 1-2 combinations.",
        goatOvr: "Dominate both flanks and central channels. Unleash unstoppable finesse shots, average 1.5+ goal involvements per match.",
      },
    },
    CAM: {
      title: "Attacking Midfielder / Playmaker (CAM / AM)",
      icon: "🪄",
      description: "Creative architect positioned in the half-spaces between opposition midfield and defense to unlock defensive blocks.",
      keyAttributes: [
        { name: "Vision", weight: 25, desc: "Spotting unseen runners and creating key passes." },
        { name: "Short & Long Passing", weight: 20, desc: "Accuracy of final-third through balls." },
        { name: "Dribbling & Ball Control", weight: 20, desc: "Receiving under pressure in tight central zones." },
        { name: "Long Shots", weight: 15, desc: "Punishing teams that drop deep in low blocks." },
        { name: "Agility & Reactions", weight: 10, desc: "Quick turning speed in crowded penalty arcs." },
        { name: "Free Kicks & Set Pieces", weight: 10, desc: "Converting direct dead-ball opportunities." },
      ],
      howToPlay: {
        lowOvr: "Pass early and move into open space. Do not hold onto the ball too long against physical holding midfielders.",
        midOvr: "Dictate match tempo. Mix short wall-passes with razor-sharp through balls into sprinting wingers.",
        goatOvr: "Perform like peak Zidane, De Bruyne, or Ronaldinho. Pull all the creative strings, record 20+ assists and 15+ goals per season.",
      },
    },
    CM: {
      title: "Central Midfielder (CM / Box-to-Box)",
      icon: "🔋",
      description: "Engine of the team connecting defense and attack through tireless work-rate, tackling, and box-to-box transitions.",
      keyAttributes: [
        { name: "Stamina & Work Rate", weight: 25, desc: "Relentless stamina to cover every blade of grass." },
        { name: "Short & Long Passing", weight: 20, desc: "Distributing play smoothly across all pitch zones." },
        { name: "Tackling & Interceptions", weight: 15, desc: "Breaking up opponent counter-attacks." },
        { name: "Vision & Positioning", weight: 15, desc: "Making late late-surging runs into the penalty box." },
        { name: "Strength & Balance", weight: 15, desc: "Shielding ball under heavy press from opposing CMs." },
        { name: "Long Shots", weight: 10, desc: "Threatening goal from second balls outside the 18-yard box." },
      ],
      howToPlay: {
        lowOvr: "Prioritize ball retention and defensive positioning over ambitious forward runs to prevent turnover counters.",
        midOvr: "Develop box-to-box versatility. Time late runs into the box when your wingers reach the goal-line.",
        goatOvr: "Master total midfield control (Modrić / Gerrard / Xavi level). Dominate possession stats and intercept key attacks.",
      },
    },
    CDM: {
      title: "Defensive Midfielder / Anchor (CDM)",
      icon: "🛡️",
      description: "Tactical shield guarding the backline, disrupting opponent transitions, and starting quick counter-attacks.",
      keyAttributes: [
        { name: "Interceptions & Marking", weight: 25, desc: "Reading opponent passes before they reach strikers." },
        { name: "Standing & Sliding Tackle", weight: 20, desc: "Cleanly winning ground duels without fouling." },
        { name: "Strength & Physicality", weight: 20, desc: "Bullying opposition playmakers off the ball." },
        { name: "Short Passing & Calmness", weight: 15, desc: "Safely recycling possession out of danger." },
        { name: "Stamina & Aggression", weight: 10, desc: "Maintaining high defensive intensity for 90 mins." },
        { name: "Jumping & Heading", weight: 10, desc: "Winning aerial second balls from goal kicks." },
      ],
      howToPlay: {
        lowOvr: "Stay positioned strictly in front of the central defenders. Never overcommit forward into the attacking third.",
        midOvr: "Become a passing pivot. Intercept opponent through-balls and immediately release long diagonal balls to open wingers.",
        goatOvr: "Erect an impenetrable wall (Rodri / Busquets / Kanté level). Dictate play from deep while shutting down world-class attackers.",
      },
    },
    CB: {
      title: "Center Back (CB)",
      icon: "🏰",
      description: "Defensive anchor responsible for locking down opposing strikers, winning aerial duels, and organizing line traps.",
      keyAttributes: [
        { name: "Defensive Awareness & Marking", weight: 25, desc: "Tracking striker runs and staying disciplined." },
        { name: "Tackling (Stand/Slide)", weight: 20, desc: "Decisive tackle timing in crucial 1v1 moments." },
        { name: "Strength & Physicality", weight: 20, desc: "Overpowering target men and winning shoulder duels." },
        { name: "Jumping & Heading", weight: 15, desc: "Clearing incoming crosses and scoring set-piece headers." },
        { name: "Sprint Speed & Pace", weight: 10, desc: "Recovering against fast counter-attacking wingers." },
        { name: "Composure & Long Passing", weight: 10, desc: "Playing out from the back under heavy press." },
      ],
      howToPlay: {
        lowOvr: "Focus purely on defensive clearance and simple pass safety. Avoid rash slide tackles inside the box.",
        midOvr: "Master aerial duels on set pieces and organize offside traps. Upgrade pace to counter fast opposing forwards.",
        goatOvr: "Command defensive dominance (Maldini / Van Dijk / Ramos level). Win 90%+ duels and score crucial header goals.",
      },
    },
  };

  // Attribute Pillars data
  const attributePillars = [
    {
      id: "shooting",
      title: "Shooting & Finishing",
      icon: <Target className="w-5 h-5 text-rose-400" />,
      colorClass: "border-rose-500/30 bg-rose-500/5 text-rose-400",
      description: "Controls all goalscoring mechanics, conversion efficiency, shot venom, and clutch finishing.",
      subAttributes: [
        { name: "Finishing", desc: "Shot accuracy inside the penalty area. High values drastically increase xG conversion rate." },
        { name: "Shot Power", desc: "Velocity of driven shots. Makes long-range strikes unstoppable for opposition goalkeepers." },
        { name: "Long Shots", desc: "Goalscoring success from outside the 18-yard box. Vital for CAMs and wingers." },
        { name: "Positioning", desc: "AI movement intelligence. High positioning means finding space between defenders effortlessly." },
        { name: "Volleys & Penalties", desc: "Conversion accuracy on acrobatic crosses and high-pressure spot kicks in shootouts." },
      ],
    },
    {
      id: "pace",
      title: "Pace & Physicality",
      icon: <Zap className="w-5 h-5 text-amber-400" />,
      colorClass: "border-amber-500/30 bg-amber-500/5 text-amber-400",
      description: "Determines physical explosive speed, stamina decay, aerial dominance, and shoulder-to-shoulder strength.",
      subAttributes: [
        { name: "Acceleration", desc: "First 5-meter burst speed. Essential for beating offside traps and turning past defenders." },
        { name: "Sprint Speed", desc: "Top velocity across open pitch runs during counter-attacks and recovery tracking." },
        { name: "Stamina", desc: "Rate of performance decline over 90 minutes. High stamina maintains stat output in late match minutes." },
        { name: "Strength", desc: "Physical duel success. Helps target men shield the ball and defenders barge attackers off possession." },
        { name: "Jumping", desc: "Vertical elevation for headers on corners, crosses, and aerial goal-kick duels." },
      ],
    },
    {
      id: "passing",
      title: "Passing & Playmaking",
      icon: <Sparkles className="w-5 h-5 text-indigo-400" />,
      colorClass: "border-indigo-500/30 bg-indigo-500/5 text-indigo-400",
      description: "Governs assist creation, key passes, set-piece curling, and midfield tempo dictation.",
      subAttributes: [
        { name: "Vision", desc: "Radar awareness. Unlocks high-level through ball trajectories into tight space windows." },
        { name: "Short Passing", desc: "Ground pass speed and accuracy in tight build-up play and 1-2 combinations." },
        { name: "Long Passing", desc: "Accuracy of diagonal cross-field switches and deep lobbed through-balls." },
        { name: "Curve", desc: "Bending arc on crosses and finesse shots. Crucial for curling balls around goalkeepers." },
        { name: "Free Kick Accuracy", desc: "Precision and conversion on direct free kicks and indirect set-piece deliveries." },
      ],
    },
    {
      id: "dribbling",
      title: "Dribbling & Technique",
      icon: <Flame className="w-5 h-5 text-purple-400" />,
      colorClass: "border-purple-500/30 bg-purple-500/5 text-purple-400",
      description: "Controls ball responsiveness, press resistance, 1v1 defender beating, and agility turns.",
      subAttributes: [
        { name: "Ball Control", desc: "First touch quality under pressure. Eliminates heavy touches on long passes." },
        { name: "Dribbling", desc: "Close control while running at speed. Allows tight weaving through dense defense lines." },
        { name: "Agility", desc: "Sharp direction change speed and body fluidity in tight spaces." },
        { name: "Balance", desc: "Ability to stay on feet when challenged physically while dribbling." },
        { name: "Reactions", desc: "Split-second responsiveness to loose balls, rebounds, and deflection opportunities." },
      ],
    },
    {
      id: "defending",
      title: "Defensive Instincts",
      icon: <Shield className="w-5 h-5 text-sky-400" />,
      colorClass: "border-sky-500/30 bg-sky-500/5 text-sky-400",
      description: "Governs defensive awareness, tackle clean success, marking, and interception interception reads.",
      subAttributes: [
        { name: "Interceptions", desc: "Anticipating opponent pass trajectories and snapping possession back." },
        { name: "Defensive Awareness", desc: "Tactical positioning and staying aligned with the defensive offside line." },
        { name: "Standing Tackle", desc: "Executing clean ground foot tackles without committing fouls." },
        { name: "Sliding Tackle", desc: "Desperate or tactical slide recoveries to block goal-bound shots." },
      ],
    },
    {
      id: "mental",
      title: "Mental & Personality",
      icon: <Brain className="w-5 h-5 text-emerald-400" />,
      colorClass: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400",
      description: "Determines performance in big derby matches, cup finals, leadership, and resilience.",
      subAttributes: [
        { name: "Composure", desc: "Calmness under intense defensive pressure. Prevents stat penalties in big moments." },
        { name: "Big Match Temperament", desc: "Hidden multiplier boosting performance in Champions League Finals & World Cups." },
        { name: "Leadership", desc: "Inspires teammate performance ratings when named captain." },
        { name: "Professionalism", desc: "Accelerates weekly training point gains and reduces injury downtime." },
      ],
    },
  ];

  // Estimated stats based on testOvr
  const estGoals = Math.round(
    testOvr >= 96
      ? 55 + (testOvr - 96) * 4
      : testOvr >= 90
      ? 32 + (testOvr - 90) * 3.5
      : testOvr >= 80
      ? 15 + (testOvr - 80) * 1.5
      : Math.max(3, Math.round((testOvr - 60) * 0.5))
  );

  const estAssists = Math.round(
    testOvr >= 96
      ? 22 + (testOvr - 96) * 2
      : testOvr >= 90
      ? 14 + (testOvr - 90) * 1.2
      : testOvr >= 80
      ? 8 + (testOvr - 80) * 0.6
      : Math.max(2, Math.round((testOvr - 60) * 0.3))
  );

  const estRating = Math.min(
    9.2,
    testOvr >= 96
      ? 8.5 + (testOvr - 96) * 0.15
      : testOvr >= 90
      ? 7.9 + (testOvr - 90) * 0.08
      : testOvr >= 80
      ? 7.2 + (testOvr - 80) * 0.06
      : 6.5 + (testOvr - 60) * 0.035
  ).toFixed(2);

  const bdoLikelihood = Math.min(
    99,
    testOvr >= 96 ? 92 : testOvr >= 94 ? 75 : testOvr >= 90 ? 35 : testOvr >= 86 ? 8 : 0
  );

  return (
    <div className="space-y-10">
      {/* SECTION 1: INTERACTIVE OVR BENCHMARK SIMULATOR */}
      <section className="paper-darker border border-amber-500/30 rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Crown className="w-5 h-5 text-amber-500" />
              <span className="text-xs font-black uppercase tracking-widest text-amber-500">
                Interactive Rating Engine Visualizer
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-display text-[var(--text-primary)]">
              Player Overall Rating (OVR) Benchmark Guide
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Drag the rating slider or tap presets to preview how OVR translates to simulation capabilities, goal ceilings, and historical peer comparisons.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-4 py-2 rounded-2xl shrink-0">
            <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
            <span className="text-2xl font-black text-amber-500 font-display">
              {testOvr} OVR
            </span>
          </div>
        </div>

        {/* Preset Selector Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[var(--text-muted)] mr-1">Quick Presets:</span>
          {[
            { label: "65 Youth Prodigy", val: 65 },
            { label: "78 First-Teamer", val: 78 },
            { label: "84 Top Flight Star", val: 84 },
            { label: "88 International Elite", val: 88 },
            { label: "92 World Superstar", val: 92 },
            { label: "95 Mythic Ballon d'Or", val: 95 },
            { label: "98 Immortal GOAT", val: 98 },
          ].map((preset) => (
            <button
              key={preset.val}
              onClick={() => setTestOvr(preset.val)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                testOvr === preset.val
                  ? "bg-amber-500 text-slate-950 border-amber-400 font-black shadow-md shadow-amber-500/20 scale-105"
                  : "paper-bg hover:paper-darker text-[var(--text-secondary)] border-[var(--border-color)]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Range Slider Control */}
        <div className="paper-bg p-5 rounded-2xl border border-[var(--border-color)] space-y-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[var(--text-muted)]">Adjust Player OVR (60 - 99)</span>
            <span className="text-amber-400 font-extrabold">{testOvr} / 99</span>
          </div>
          <input
            type="range"
            min={60}
            max={99}
            value={testOvr}
            onChange={(e) => setTestOvr(parseInt(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
          />
          <div className="flex justify-between text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-wider">
            <span>60 (Lower League)</span>
            <span>75 (Mid Tier)</span>
            <span>85 (Top League)</span>
            <span>92 (Superstar)</span>
            <span>96+ (GOAT Immortal)</span>
          </div>
        </div>

        {/* Dynamic Benchmark Result Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Tier Overview */}
          <div className="md:col-span-2 paper-bg p-6 rounded-2xl border border-[var(--border-color)] space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${benchmark.colorClass}`}>
                  {benchmark.shortBadge}
                </span>
                <span className="text-xs font-extrabold text-[var(--text-tertiary)] uppercase tracking-wider">
                  Tier: {benchmark.tierName}
                </span>
              </div>

              <h3 className="text-xl font-extrabold text-[var(--text-primary)] font-display mb-2">
                "{benchmark.description}"
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="paper-darker p-3.5 rounded-xl border border-[var(--border-color)] space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-500">
                  <Award className="w-4 h-4" /> Comparable All-Time Greats
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {benchmark.comparableGreats.map((g, i) => (
                    <span
                      key={i}
                      className="text-[11px] bg-amber-500/10 text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-500/20"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              <div className="paper-darker p-3.5 rounded-xl border border-[var(--border-color)] space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-400">
                  <Users className="w-4 h-4" /> Comparable Club Power Tier
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {benchmark.comparableTeams.map((t, i) => (
                    <span
                      key={i}
                      className="text-[11px] bg-sky-500/10 text-sky-300 font-bold px-2 py-0.5 rounded border border-sky-500/20"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Simulation Projections */}
          <div className="paper-bg p-6 rounded-2xl border border-[var(--border-color)] space-y-4 flex flex-col justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-indigo-400 flex items-center gap-2">
              <Gauge className="w-4 h-4" /> Projected Season Ceiling
            </h4>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                <span className="text-[var(--text-muted)] font-medium">Est. Goal Ceiling (Striker):</span>
                <span className="font-black text-emerald-400 text-sm">{estGoals} Goals / Season</span>
              </div>

              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                <span className="text-[var(--text-muted)] font-medium">Est. Assist Ceiling (Playmaker):</span>
                <span className="font-black text-indigo-400 text-sm">{estAssists} Assists / Season</span>
              </div>

              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                <span className="text-[var(--text-muted)] font-medium">Avg Match Rating Ceiling:</span>
                <span className="font-black text-amber-400 text-sm">{estRating} / 10.0</span>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-[var(--text-muted)]">Ballon d'Or Podium Chance:</span>
                  <span className="text-amber-400 font-black">{bdoLikelihood}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all duration-500"
                    style={{ width: `${bdoLikelihood}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE 6 ATTRIBUTE PILLARS BREAKDOWN */}
      <section className="space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Brain className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-black uppercase tracking-widest text-indigo-400">
              Technical Manual
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-display text-[var(--text-primary)]">
            The 6 Core Attribute Pillars & Match Engine Impact
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 max-w-3xl">
            Every player is defined by 30+ individual sub-attributes grouped into 6 core pillars. Tap a pillar to explore how each sub-attribute drives match simulation actions.
          </p>
        </div>

        {/* Pillar Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {attributePillars.map((pillar) => (
            <button
              key={pillar.id}
              onClick={() => setSelectedPillar(pillar.id)}
              className={`p-3.5 rounded-2xl border flex flex-col items-center text-center gap-2 transition-all ${
                selectedPillar === pillar.id
                  ? `${pillar.colorClass} shadow-lg scale-105 font-bold`
                  : "paper-darker border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <div className="p-2 rounded-xl paper-bg">{pillar.icon}</div>
              <span className="text-xs font-bold leading-tight">{pillar.title}</span>
            </button>
          ))}
        </div>

        {/* Selected Pillar Detailed Card */}
        {(() => {
          const activePillar = attributePillars.find((p) => p.id === selectedPillar) || attributePillars[0];
          return (
            <div className={`paper-darker border rounded-3xl p-6 sm:p-8 space-y-6 ${activePillar.colorClass}`}>
              <div className="flex items-center gap-3 border-b border-[var(--border-color)] pb-4">
                <div className="p-3 rounded-2xl paper-bg">{activePillar.icon}</div>
                <div>
                  <h3 className="text-xl font-black font-display text-[var(--text-primary)]">
                    {activePillar.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{activePillar.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activePillar.subAttributes.map((sub, i) => (
                  <div
                    key={i}
                    className="paper-bg p-4 rounded-2xl border border-[var(--border-color)] space-y-2 hover:border-indigo-500/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-[var(--text-primary)] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                        {sub.name}
                      </span>
                      <span className="text-[9px] font-black uppercase text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                        Core Stat
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">{sub.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </section>

      {/* SECTION 3: POSITIONAL ATTRIBUTE WEIGHTING RADAR & TACTICS */}
      <section className="paper-darker border border-[var(--border-color)] rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Compass className="w-5 h-5 text-purple-400" />
            <span className="text-xs font-black uppercase tracking-widest text-purple-400">
              Positional Strategy Guide
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-display text-[var(--text-primary)]">
            Positional Attribute Weightings & Tactical Playbook
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Select a position to view which attributes carry the highest formula weight for calculating OVR and driving match simulation success.
          </p>
        </div>

        {/* Position Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          {Object.keys(positionWeights).map((posKey) => (
            <button
              key={posKey}
              onClick={() => setSelectedPos(posKey)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${
                selectedPos === posKey
                  ? "bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/20 font-black scale-105"
                  : "paper-bg hover:paper-darker text-[var(--text-secondary)] border-[var(--border-color)]"
              }`}
            >
              <span>{positionWeights[posKey].icon}</span>
              <span>{posKey}</span>
            </button>
          ))}
        </div>

        {/* Positional Breakdown Content */}
        {(() => {
          const posData = positionWeights[selectedPos] || positionWeights.ST;
          return (
            <div className="space-y-6">
              <div className="paper-bg p-5 rounded-2xl border border-[var(--border-color)] space-y-2">
                <div className="flex items-center gap-2 text-lg font-extrabold text-[var(--text-primary)] font-display">
                  <span>{posData.icon}</span>
                  <span>{posData.title}</span>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {posData.description}
                </p>
              </div>

              {/* Key Attributes Weights Meter */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 mb-3 flex items-center gap-1.5">
                  <Activity className="w-4 h-4" /> Priority Attribute Formula Weights
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {posData.keyAttributes.map((attr, idx) => (
                    <div
                      key={idx}
                      className="paper-bg p-4 rounded-2xl border border-[var(--border-color)] space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-[var(--text-primary)]">{attr.name}</span>
                        <span className="text-purple-400 font-black">{attr.weight}% Weight</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-purple-500 rounded-full"
                          style={{ width: `${attr.weight * 3.5}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-tight">{attr.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* How to Play Advice based on OVR */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-1.5">
                  <Target className="w-4 h-4" /> How to Play & Train as a {selectedPos}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="paper-bg p-4 rounded-2xl border border-slate-700 space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded">
                      Early Career (60-75 OVR)
                    </span>
                    <p className="text-[var(--text-muted)] leading-relaxed">{posData.howToPlay.lowOvr}</p>
                  </div>

                  <div className="paper-bg p-4 rounded-2xl border border-sky-500/30 space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-sky-400 bg-sky-500/10 px-2.5 py-0.5 rounded">
                      Prime Star (76-89 OVR)
                    </span>
                    <p className="text-[var(--text-muted)] leading-relaxed">{posData.howToPlay.midOvr}</p>
                  </div>

                  <div className="paper-bg p-4 rounded-2xl border border-amber-500/30 space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded">
                      Historic GOAT (90+ OVR)
                    </span>
                    <p className="text-[var(--text-muted)] leading-relaxed">{posData.howToPlay.goatOvr}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      {/* REALISTIC ATTRIBUTE SYNERGIES & COMBINATIONS */}
      <section className="space-y-6">
        <div className="border-l-4 border-amber-500 pl-4 py-1">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-500">
            <Zap className="w-4 h-4" /> Synergistic Performance Multipliers
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-display">
            Realistic Attribute Connections & Synergies
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Attributes in the engine do not exist in isolation. Combining specific attributes unlocks realistic tactical synergies that directly enhance match simulation outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: "Rapid Playmaker",
              badge: "Pace + Vision + Passing",
              icon: "⚡🪄",
              color: "border-indigo-500/30 bg-indigo-500/5 text-indigo-400",
              badgeStyle: "bg-indigo-500/10 text-indigo-300 border-indigo-500/30",
              desc: "A fast playmaker breaks past pressing lines during transition overloads, opening wide passing lanes that land to strikers in 1v1 space.",
              effects: [
                "Up to +35% Key Pass decision frequency",
                "+28% Through-Ball success probability",
                "+14% Teammate assist conversion rate",
              ],
              example: "e.g., Kevin De Bruyne, Kylian Mbappé, Lionel Messi, Son Heung-min",
            },
            {
              title: "In-Behind Lethal Finisher",
              badge: "Pace + Positioning + Finishing",
              icon: "🎯⚡",
              color: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400",
              badgeStyle: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
              desc: "Combines explosive acceleration with smart off-the-ball timing to beat offside traps and receive clean 1v1 breakaway passes.",
              effects: [
                "+0.08 extra xG per inside-box chance",
                "+20% 1v1 shot conversion rate",
                "Unlocks 40+ goal season capacity",
              ],
              example: "e.g., Erling Haaland, Thierry Henry, Cristiano Ronaldo",
            },
            {
              title: "Cutback Flank King",
              badge: "Pace + Crossing + Dribbling",
              icon: "🌪️⚽",
              color: "border-sky-500/30 bg-sky-500/5 text-sky-400",
              badgeStyle: "bg-sky-500/10 text-sky-300 border-sky-500/30",
              desc: "Beats opposing fullbacks to the touchline and whips low cutback passes across the 6-yard box for tap-ins.",
              effects: [
                "+22% Cross completion rate",
                "+9% Teammate goal conversion on cutbacks",
                "Boosts winger assist ceiling to 18+ per season",
              ],
              example: "e.g., Vinícius Jr., Mohamed Salah, Bukayo Saka",
            },
            {
              title: "Aerial Power Target Man",
              badge: "Strength + Heading + Positioning",
              icon: "🏰💪",
              color: "border-amber-500/30 bg-amber-500/5 text-amber-400",
              badgeStyle: "bg-amber-500/10 text-amber-300 border-amber-500/30",
              desc: "Bullying center-backs in physical contact duels, shielding the ball, and converting corner kicks or aerial crosses.",
              effects: [
                "+60% Ball retention under heavy pressure",
                "+0.05 extra xG on set-piece headers",
                "Higher conversion in physical 18-yard duels",
              ],
              example: "e.g., Zlatan Ibrahimović, Didier Drogba, Harry Kane",
            },
            {
              title: "High-Press Turnover Assist",
              badge: "Pace + Tackling + Vision",
              icon: "🛡️⚡",
              color: "border-rose-500/30 bg-rose-500/5 text-rose-400",
              badgeStyle: "bg-rose-500/10 text-rose-300 border-rose-500/30",
              desc: "Rapid defensive ball-winners who press high up the pitch, win possession cleanly, and immediately spring counter-attacks.",
              effects: [
                "+50% High-press tackle frequency",
                "12% chance of instant transition assist on tackles",
                "Higher team possession turnovers",
              ],
              example: "e.g., N'Golo Kanté, Jude Bellingham, Declan Rice",
            },
            {
              title: "Press-Resistant Maestro",
              badge: "Agility + Ball Control + Vision",
              icon: "🪄🔮",
              color: "border-purple-500/30 bg-purple-500/5 text-purple-400",
              badgeStyle: "bg-purple-500/10 text-purple-300 border-purple-500/30",
              desc: "Turns out of tight central traps with silky agility and balance, maintaining high passing accuracy even in crowded midfields.",
              effects: [
                "+30% Dribble press resistance in tight space",
                "+25% Short pass accuracy under pressure",
                "Reduces midfield turnover risk",
              ],
              example: "e.g., Luka Modrić, Andrés Iniesta, Bernardo Silva",
            },
          ].map((syn, idx) => (
            <div
              key={idx}
              className={`paper-bg p-5 rounded-2xl border ${syn.color} space-y-3 flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xl">{syn.icon}</span>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${syn.badgeStyle}`}>
                    {syn.badge}
                  </span>
                </div>
                <h3 className="font-extrabold text-base text-[var(--text-primary)] font-display mb-1.5">
                  {syn.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3">
                  {syn.desc}
                </p>
                <div className="space-y-1.5 pt-1 border-t border-[var(--border-color)]">
                  {syn.effects.map((eff, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-primary)]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{eff}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-[10px] italic text-[var(--text-tertiary)] pt-2 border-t border-[var(--border-color)]">
                {syn.example}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: HOW TO BUILD A GOAT STRATEGY ROADMAP */}
      <section className="paper-darker border border-emerald-500/30 rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-black uppercase tracking-widest text-emerald-400">
              Master Career Blueprint
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-display text-[var(--text-primary)]">
            How to Reach 96+ GOAT OVR: Phase-by-Phase Roadmap
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Follow this strategic progression blueprint to optimize training Preparation Points (PP), dynamic potential growth, and match rating bonuses.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          {[
            {
              step: "Phase 1",
              title: "Academy Foundation",
              age: "Age 16 - 19",
              targetOvr: "60 ➔ 74 OVR",
              color: "text-slate-400 border-slate-700",
              badgeBg: "bg-slate-800 text-slate-300",
              points: [
                "Invest PP in Stamina & Acceleration first.",
                "Accept loan moves to gain guaranteed 30+ starts.",
                "Keep match errors low to maintain Manager Rel > 75%.",
              ],
            },
            {
              step: "Phase 2",
              title: "Breakthrough Star",
              age: "Age 20 - 23",
              targetOvr: "75 ➔ 84 OVR",
              color: "text-sky-400 border-sky-500/30",
              badgeBg: "bg-sky-500/10 text-sky-400",
              points: [
                "Specialize in primary goalscoring or playmaking stats.",
                "Perform in domestic cup games for 2x Clout boost.",
                "Earn your first national team call-up.",
              ],
            },
            {
              step: "Phase 3",
              title: "World Class Prime",
              age: "Age 24 - 29",
              targetOvr: "85 ➔ 93 OVR",
              color: "text-indigo-400 border-indigo-500/30",
              badgeBg: "bg-indigo-500/10 text-indigo-400",
              points: [
                "Push primary position stats to 90+ threshold.",
                "Target Champions League contenders (Real Madrid, City).",
                "Unlock 'Clutch Performer' in derby match moments.",
              ],
            },
            {
              step: "Phase 4",
              title: "Immortal GOAT Era",
              age: "Age 30+",
              targetOvr: "94 ➔ 99 OVR",
              color: "text-amber-400 border-amber-500/30",
              badgeBg: "bg-amber-500/10 text-amber-400",
              points: [
                "Maintain physical stats with recovery training.",
                "Stack Ballon d'Or trophies and World Cup wins.",
                "Achieve celestial rating ceiling (8.70+ avg match rating).",
              ],
            },
          ].map((phase, idx) => (
            <div
              key={idx}
              className={`paper-bg p-5 rounded-2xl border ${phase.color} space-y-3 flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${phase.badgeBg}`}>
                    {phase.step} ({phase.age})
                  </span>
                  <span className="font-black text-amber-400 text-xs">{phase.targetOvr}</span>
                </div>
                <h3 className="font-extrabold text-base text-[var(--text-primary)] font-display mb-3">
                  {phase.title}
                </h3>
                <ul className="space-y-2 text-[11px] text-[var(--text-muted)]">
                  {phase.points.map((pt, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
