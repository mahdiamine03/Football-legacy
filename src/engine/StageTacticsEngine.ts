import { JourneyState, SeasonResult } from "../types";

export type TacticalPositionGroup = "GK" | "DEF" | "MID" | "WNG" | "FWD";

export type TacticIconKey =
  | "shield"
  | "hand"
  | "crosshair"
  | "compass"
  | "flame"
  | "heartPulse"
  | "brain"
  | "zap"
  | "award"
  | "users"
  | "trophy"
  | "briefcase"
  | "target"
  | "eye"
  | "activity"
  | "lock"
  | "sparkles"
  | "star"
  | "swords"
  | "gauge";

export type TacticAccent = "amber" | "emerald" | "blue" | "violet" | "rose" | "sky";

export interface StageTacticBonus {
  goalsMult?: number;
  assistsMult?: number;
  keyPassesMult?: number;
  savesMult?: number;
  cleanSheetsBonus?: number;
  tacklesMult?: number;
  passAccuracyBonus?: number;
  ratingBonus?: number;
  managerTrust?: number;
  teammateRel?: number;
  fitnessBonus?: number;
  fansBonus?: number;
  injuryMitigation?: number; // 0..0.6 fraction of injury days prevented
  startsBonus?: number;
  wageLeveragePct?: number; // % cash bonus & market value lift
}

export interface StageDecisionOption {
  id: string;
  title: string;
  iconKey: TacticIconKey;
  accent: TacticAccent;
  effectText: string;
  commentaryLine: string;
  statBonus: StageTacticBonus;
}

export interface AggregatedTacticsEffect {
  goalsMult: number;
  assistsMult: number;
  keyPassesMult: number;
  savesMult: number;
  cleanSheetsBonus: number;
  tacklesMult: number;
  passAccuracyBonus: number;
  ratingBonus: number;
  managerTrust: number;
  teammateRel: number;
  fitnessBonus: number;
  fansBonus: number;
  injuryMitigation: number;
  startsBonus: number;
  wageLeveragePct: number;
  selectedOptions: { stage: number; option: StageDecisionOption }[];
}

export function getTacticalPositionGroup(position?: string): TacticalPositionGroup {
  const pos = (position || "ST").toUpperCase().trim();
  if (pos === "GK" || pos === "GOALKEEPER") return "GK";
  if (["CB", "LB", "RB", "LWB", "RWB", "DF", "SW", "DEF"].includes(pos)) return "DEF";
  if (["CDM", "CM", "CAM", "LM", "RM", "MF", "DM", "AM"].includes(pos)) return "MID";
  if (["LW", "RW", "LF", "RF", "W"].includes(pos)) return "WNG";
  return "FWD";
}

export function getPositionRoleLabel(position?: string): string {
  const group = getTacticalPositionGroup(position);
  switch (group) {
    case "GK":
      return "Goalkeeper";
    case "DEF":
      return "Defender";
    case "MID":
      return "Midfielder";
    case "WNG":
      return "Winger";
    case "FWD":
      return "Forward";
  }
}

const POSITION_STAGE_DECISIONS: Record<TacticalPositionGroup, Record<number, StageDecisionOption[]>> = {
  GK: {
    1: [
      {
        id: "gk_s1_reflex",
        title: "Shot-Stopping & Reflex Drills",
        iconKey: "hand",
        accent: "amber",
        effectText: "+16% Saves, +1 Clean Sheet, -6 Fitness",
        commentaryLine: "Intense reaction-save drills sharpen your close-range reflexes for the opening stretch.",
        statBonus: { savesMult: 1.16, cleanSheetsBonus: 1, fitnessBonus: -6 },
      },
      {
        id: "gk_s1_sweeper",
        title: "Sweeper-Keeper Distribution",
        iconKey: "compass",
        accent: "blue",
        effectText: "+3% Pass Accuracy, +10 Manager Trust, +0.15 Rating",
        commentaryLine: "Stepping high to launch attacks from the back wins strong approval from the coaching staff.",
        statBonus: { passAccuracyBonus: 3, managerTrust: 10, ratingBonus: 0.15 },
      },
      {
        id: "gk_s1_conditioning",
        title: "Joint Mobility & Load Care",
        iconKey: "heartPulse",
        accent: "emerald",
        effectText: "+12 Fitness, Reduced Injury Risk",
        commentaryLine: "Structured shoulder and groin conditioning keeps you sharp and resilient through heavy fixtures.",
        statBonus: { fitnessBonus: 12, injuryMitigation: 0.4 },
      },
      {
        id: "gk_s1_command",
        title: "Penalty Box Command",
        iconKey: "shield",
        accent: "violet",
        effectText: "+2 Clean Sheets, +8 Teammate Chem",
        commentaryLine: "Claiming crosses aggressively and organizing corners settles the entire back four.",
        statBonus: { cleanSheetsBonus: 2, teammateRel: 8 },
      },
    ],
    2: [
      {
        id: "gk_s2_backline",
        title: "Defensive Line Organizer",
        iconKey: "users",
        accent: "emerald",
        effectText: "+12 Teammate Chem, +2 Clean Sheets",
        commentaryLine: "Constant communication with your center-backs closes down high-danger shooting lanes.",
        statBonus: { teammateRel: 12, cleanSheetsBonus: 2 },
      },
      {
        id: "gk_s2_cup_hero",
        title: "Cup Shootout Specialist",
        iconKey: "sparkles",
        accent: "amber",
        effectText: "+14% Saves, +10 Fan Support, +0.16 Rating",
        commentaryLine: "Extra penalty and 1v1 preparation turns autumn knockout nights into crowd-pleasing showcases.",
        statBonus: { savesMult: 1.14, fansBonus: 10, ratingBonus: 0.16 },
      },
      {
        id: "gk_s2_tactical",
        title: "Video Study & Positioning",
        iconKey: "brain",
        accent: "blue",
        effectText: "+10 Manager Trust, +0.18 Rating, -4 Fitness",
        commentaryLine: "Breaking down opponent striker tendencies lets you read shots a split-second early.",
        statBonus: { managerTrust: 10, ratingBonus: 0.18, fitnessBonus: -4 },
      },
      {
        id: "gk_s2_starter",
        title: "Claim Undisputed #1 Shirt",
        iconKey: "lock",
        accent: "sky",
        effectText: "+2 Starts, +8 Manager Trust, -4 Fitness",
        commentaryLine: "Refusing rotation in cup and league fixtures cements your hold on the starting goalkeeper spot.",
        statBonus: { startsBonus: 2, managerTrust: 8, fitnessBonus: -4 },
      },
    ],
    3: [
      {
        id: "gk_s3_cryo",
        title: "Winter Cryotherapy & Rest",
        iconKey: "heartPulse",
        accent: "emerald",
        effectText: "+14 Fitness, Reduced Injury Risk",
        commentaryLine: "Smart recovery between congested winter fixtures keeps your springiness at peak level.",
        statBonus: { fitnessBonus: 14, injuryMitigation: 0.45 },
      },
      {
        id: "gk_s3_wall",
        title: "Brick Wall Mentality",
        iconKey: "shield",
        accent: "rose",
        effectText: "+20% Saves, +2 Clean Sheets, -8 Fitness",
        commentaryLine: "Throwing your body into every loose ball turns freezing away trips into shutout clinics.",
        statBonus: { savesMult: 1.2, cleanSheetsBonus: 2, fitnessBonus: -8 },
      },
      {
        id: "gk_s3_playout",
        title: "Composed Build-Up Under Press",
        iconKey: "compass",
        accent: "blue",
        effectText: "+4% Pass Accuracy, +10 Manager Trust",
        commentaryLine: "Ice-cold short passing on wet winter pitches relieves pressure and impresses the manager.",
        statBonus: { passAccuracyBonus: 4, managerTrust: 10 },
      },
      {
        id: "gk_s3_mentor",
        title: "Vocal Dressing-Room Leader",
        iconKey: "users",
        accent: "violet",
        effectText: "+12 Teammate Chem, +8 Fan Support",
        commentaryLine: "Keeping spirits high during a tough winter schedule elevates the whole squad's composure.",
        statBonus: { teammateRel: 12, fansBonus: 8 },
      },
    ],
    4: [
      {
        id: "gk_s4_clutch",
        title: "Big-Match Reflex Focus",
        iconKey: "flame",
        accent: "amber",
        effectText: "+0.22 Rating, +15% Saves, -6 Fitness",
        commentaryLine: "Dialing in for title six-pointers produces decisive fingertip stops when margins are thinnest.",
        statBonus: { ratingBonus: 0.22, savesMult: 1.15, fitnessBonus: -6 },
      },
      {
        id: "gk_s4_golden_glove",
        title: "Golden Glove Shutout Drive",
        iconKey: "award",
        accent: "emerald",
        effectText: "+3 Clean Sheets, +10 Fan Support, -5 Fitness",
        commentaryLine: "Obsessive focus on keeping zeroes on the scoreboard fuels a serious Golden Glove push.",
        statBonus: { cleanSheetsBonus: 3, fansBonus: 10, fitnessBonus: -5 },
      },
      {
        id: "gk_s4_general",
        title: "Defensive General",
        iconKey: "brain",
        accent: "blue",
        effectText: "+12 Manager Trust, +10 Teammate Chem",
        commentaryLine: "Directing set-piece structures and pressing triggers makes you the manager's voice on the pitch.",
        statBonus: { managerTrust: 12, teammateRel: 10 },
      },
      {
        id: "gk_s4_fresh",
        title: "Peak Match-Day Freshness",
        iconKey: "gauge",
        accent: "sky",
        effectText: "+12 Fitness, +0.12 Rating",
        commentaryLine: "Lighter midweek sessions leave your legs explosive for every decisive spring kickoff.",
        statBonus: { fitnessBonus: 12, ratingBonus: 0.12 },
      },
    ],
    5: [
      {
        id: "gk_s5_silverware",
        title: "Final-Whistle Fortress",
        iconKey: "trophy",
        accent: "amber",
        effectText: "+3 Clean Sheets, +0.20 Rating, -6 Fitness",
        commentaryLine: "Total focus on protecting leads in the run-in anchors the club's championship charge.",
        statBonus: { cleanSheetsBonus: 3, ratingBonus: 0.2, fitnessBonus: -6 },
      },
      {
        id: "gk_s5_heroics",
        title: "Match-Winning Heroics",
        iconKey: "star",
        accent: "violet",
        effectText: "+18% Saves, +12 Fan Support",
        commentaryLine: "Acrobatic late saves under the floodlights earn standing ovations across the stadium.",
        statBonus: { savesMult: 1.18, fansBonus: 12 },
      },
      {
        id: "gk_s5_captaincy",
        title: "Club Pillar & Unity",
        iconKey: "users",
        accent: "emerald",
        effectText: "+12 Teammate Chem, +10 Manager Trust",
        commentaryLine: "Backing every teammate after mistakes builds an unbreakable dressing-room bond.",
        statBonus: { teammateRel: 12, managerTrust: 10 },
      },
      {
        id: "gk_s5_contract",
        title: "Elite Keeper Valuation",
        iconKey: "briefcase",
        accent: "blue",
        effectText: "+8% Wage Bonus, +0.14 Rating, +8 Fan Support",
        commentaryLine: "Consistent clean sheets and calm composure strengthen your negotiating hand with the board.",
        statBonus: { wageLeveragePct: 8, ratingBonus: 0.14, fansBonus: 8 },
      },
    ],
  },

  DEF: {
    1: [
      {
        id: "def_s1_shutdown",
        title: "Aggressive Man-Marking",
        iconKey: "shield",
        accent: "amber",
        effectText: "+18% Tackles & Int, +2 Clean Sheets, -7 Fitness",
        commentaryLine: "Tight pressing and front-foot challenges suffocate opposing forwards from matchday one.",
        statBonus: { tacklesMult: 1.18, cleanSheetsBonus: 2, fitnessBonus: -7 },
      },
      {
        id: "def_s1_buildup",
        title: "Ball-Playing Progression",
        iconKey: "compass",
        accent: "blue",
        effectText: "+3% Pass Accuracy, +15% Assists, +8 Manager Trust",
        commentaryLine: "Breaking the first line of press with crisp vertical passes earns instant tactical trust.",
        statBonus: { passAccuracyBonus: 3, assistsMult: 1.15, managerTrust: 8 },
      },
      {
        id: "def_s1_engine",
        title: "Defensive Conditioning",
        iconKey: "heartPulse",
        accent: "emerald",
        effectText: "+14 Fitness, Reduced Injury Risk",
        commentaryLine: "Recovery sprints and core durability protect your legs across early season fixtures.",
        statBonus: { fitnessBonus: 14, injuryMitigation: 0.4 },
      },
      {
        id: "def_s1_setpiece",
        title: "Aerial Set-Piece Threat",
        iconKey: "target",
        accent: "violet",
        effectText: "+25% Goals, +10% Tackles & Int",
        commentaryLine: "Attacking near-post corners with conviction adds genuine goal threat from the back.",
        statBonus: { goalsMult: 1.25, tacklesMult: 1.1 },
      },
    ],
    2: [
      {
        id: "def_s2_backfour",
        title: "Back-Four Cohesion",
        iconKey: "users",
        accent: "emerald",
        effectText: "+12 Teammate Chem, +2 Clean Sheets",
        commentaryLine: "Drilling offside traps and cover shadows turns the defensive line into a single unit.",
        statBonus: { teammateRel: 12, cleanSheetsBonus: 2 },
      },
      {
        id: "def_s2_overlap",
        title: "Attacking Overlaps & Delivery",
        iconKey: "zap",
        accent: "amber",
        effectText: "+22% Assists, +10 Fan Support, -5 Fitness",
        commentaryLine: "Surging forward into wide channels stretches defenses and whips dangerous balls into the box.",
        statBonus: { assistsMult: 1.22, fansBonus: 10, fitnessBonus: -5 },
      },
      {
        id: "def_s2_pupil",
        title: "Defensive Line Discipline",
        iconKey: "brain",
        accent: "blue",
        effectText: "+12 Manager Trust, +0.18 Rating",
        commentaryLine: "Holding your shape with zero rash lunges delivers textbook defensive ratings every week.",
        statBonus: { managerTrust: 12, ratingBonus: 0.18 },
      },
      {
        id: "def_s2_starter",
        title: "Prove Starting Reliability",
        iconKey: "lock",
        accent: "sky",
        effectText: "+2 Starts, +8 Manager Trust, -4 Fitness",
        commentaryLine: "Consistent training sharpness convinces the manager to write your name first on the team sheet.",
        statBonus: { startsBonus: 2, managerTrust: 8, fitnessBonus: -4 },
      },
    ],
    3: [
      {
        id: "def_s3_cryo",
        title: "Cold-Weather Recovery",
        iconKey: "heartPulse",
        accent: "emerald",
        effectText: "+14 Fitness, Reduced Injury Risk",
        commentaryLine: "Cryotherapy and smart workload management prevent hamstring pulls during winter congestion.",
        statBonus: { fitnessBonus: 14, injuryMitigation: 0.45 },
      },
      {
        id: "def_s3_enforcer",
        title: "No-Nonsense Enforcer",
        iconKey: "swords",
        accent: "rose",
        effectText: "+22% Tackles & Int, +0.16 Rating, -7 Fitness",
        commentaryLine: "Dominating 50-50 duels on heavy pitches intimidates rival attackers all winter long.",
        statBonus: { tacklesMult: 1.22, ratingBonus: 0.16, fitnessBonus: -7 },
      },
      {
        id: "def_s3_leader",
        title: "Backline Vocal Leader",
        iconKey: "users",
        accent: "violet",
        effectText: "+12 Teammate Chem, +10 Manager Trust",
        commentaryLine: "Marshalling younger defenders through hostile away games shows true leadership.",
        statBonus: { teammateRel: 12, managerTrust: 10 },
      },
      {
        id: "def_s3_counter",
        title: "Direct Counter-Attacking Runs",
        iconKey: "flame",
        accent: "amber",
        effectText: "+20% Assists, +15% Goals, -5 Fitness",
        commentaryLine: "Joining fast transitions immediately after winning possession catches opponents out of shape.",
        statBonus: { assistsMult: 1.2, goalsMult: 1.15, fitnessBonus: -5 },
      },
    ],
    4: [
      {
        id: "def_s4_clutch",
        title: "Lock Down Rival Stars",
        iconKey: "lock",
        accent: "amber",
        effectText: "+0.22 Rating, +20% Tackles & Int, -6 Fitness",
        commentaryLine: "Taking personal responsibility for the league's top scorers delivers standout big-match performances.",
        statBonus: { ratingBonus: 0.22, tacklesMult: 1.2, fitnessBonus: -6 },
      },
      {
        id: "def_s4_shutout",
        title: "Clean-Sheet Fortress",
        iconKey: "shield",
        accent: "blue",
        effectText: "+3 Clean Sheets, +10 Manager Trust",
        commentaryLine: "Prioritizing zero defensive errors turns tense title-race matches into controlled victories.",
        statBonus: { cleanSheetsBonus: 3, managerTrust: 10 },
      },
      {
        id: "def_s4_headers",
        title: "Clutch Set-Piece Dominance",
        iconKey: "target",
        accent: "violet",
        effectText: "+30% Goals, +10 Fan Support",
        commentaryLine: "Towering headers in decisive spring fixtures earn massive roars from the terraces.",
        statBonus: { goalsMult: 1.3, fansBonus: 10 },
      },
      {
        id: "def_s4_fresh",
        title: "Managed Sprint Load",
        iconKey: "gauge",
        accent: "emerald",
        effectText: "+12 Fitness, +0.12 Rating",
        commentaryLine: "Preserving recovery pace keeps you sharp against fresh substitute wingers late in games.",
        statBonus: { fitnessBonus: 12, ratingBonus: 0.12 },
      },
    ],
    5: [
      {
        id: "def_s5_silverware",
        title: "Last-Ditch Trophy Push",
        iconKey: "trophy",
        accent: "amber",
        effectText: "+3 Clean Sheets, +15% Tackles & Int, -7 Fitness",
        commentaryLine: "Putting your body on the line for every block and goal-line clearance powers the final push.",
        statBonus: { cleanSheetsBonus: 3, tacklesMult: 1.15, fitnessBonus: -7 },
      },
      {
        id: "def_s5_toty",
        title: "Team of the Season Showcase",
        iconKey: "star",
        accent: "violet",
        effectText: "+0.24 Rating, +12 Fan Support",
        commentaryLine: "Flawless composure in the spotlight cements your reputation among the division's elite defenders.",
        statBonus: { ratingBonus: 0.24, fansBonus: 12 },
      },
      {
        id: "def_s5_unity",
        title: "Dressing-Room Rock",
        iconKey: "users",
        accent: "emerald",
        effectText: "+12 Teammate Chem, +10 Manager Trust",
        commentaryLine: "Keeping the squad grounded and united through the season finale earns universal respect.",
        statBonus: { teammateRel: 12, managerTrust: 10 },
      },
      {
        id: "def_s5_contract",
        title: "Defensive Market Leverage",
        iconKey: "briefcase",
        accent: "blue",
        effectText: "+8% Wage Bonus, +0.14 Rating, +6 Fan Support",
        commentaryLine: "Reliable defensive metrics drive your valuation upward heading into summer talks.",
        statBonus: { wageLeveragePct: 8, ratingBonus: 0.14, fansBonus: 6 },
      },
    ],
  },

  MID: {
    1: [
      {
        id: "mid_s1_maestro",
        title: "Playmaker's Vision",
        iconKey: "eye",
        accent: "amber",
        effectText: "+20% Assists, +18% Key Passes, +6 Manager Trust",
        commentaryLine: "Scanning between the lines unlocks defense-splitting through balls from the first match.",
        statBonus: { assistsMult: 1.2, keyPassesMult: 1.18, managerTrust: 6 },
      },
      {
        id: "mid_s1_boxtobox",
        title: "Box-to-Box Pressing Engine",
        iconKey: "flame",
        accent: "rose",
        effectText: "+15% Tackles & Int, +12% Goals, -7 Fitness",
        commentaryLine: "Relentless ground coverage lets you win duels in your own box and arrive late in the opponent's.",
        statBonus: { tacklesMult: 1.15, goalsMult: 1.12, fitnessBonus: -7 },
      },
      {
        id: "mid_s1_conditioning",
        title: "Stamina & Tempo Care",
        iconKey: "heartPulse",
        accent: "emerald",
        effectText: "+14 Fitness, Reduced Injury Risk",
        commentaryLine: "Aerobic conditioning and recovery work keep your engine humming for 90 minutes.",
        statBonus: { fitnessBonus: 14, injuryMitigation: 0.4 },
      },
      {
        id: "mid_s1_metronome",
        title: "Possession Metronome",
        iconKey: "brain",
        accent: "blue",
        effectText: "+4% Pass Accuracy, +0.18 Rating, +10 Manager Trust",
        commentaryLine: "Dictating rhythm with crisp two-touch circulation turns you into the manager's tactical hub.",
        statBonus: { passAccuracyBonus: 4, ratingBonus: 0.18, managerTrust: 10 },
      },
    ],
    2: [
      {
        id: "mid_s2_chemistry",
        title: "Midfield Triangle Chemistry",
        iconKey: "users",
        accent: "emerald",
        effectText: "+12 Teammate Chem, +15% Key Passes",
        commentaryLine: "Quick one-twos and synchronized rotations make the midfield click effortlessly.",
        statBonus: { teammateRel: 12, keyPassesMult: 1.15 },
      },
      {
        id: "mid_s2_lateruns",
        title: "Late Box-Crashing Runs",
        iconKey: "crosshair",
        accent: "amber",
        effectText: "+22% Goals, +8 Fan Support, -5 Fitness",
        commentaryLine: "Timing unmarked surges into the penalty area adds vital midfield goals.",
        statBonus: { goalsMult: 1.22, fansBonus: 8, fitnessBonus: -5 },
      },
      {
        id: "mid_s2_anchor",
        title: "Tactical Anchor Discipline",
        iconKey: "shield",
        accent: "blue",
        effectText: "+18% Tackles & Int, +12 Manager Trust",
        commentaryLine: "Screening the back four and sniffing out counter-attacks earns high praise on the touchline.",
        statBonus: { tacklesMult: 1.18, managerTrust: 12 },
      },
      {
        id: "mid_s2_starter",
        title: "Command Starting Berth",
        iconKey: "lock",
        accent: "sky",
        effectText: "+2 Starts, +8 Manager Trust, -4 Fitness",
        commentaryLine: "Outworking every rival midfielder in training secures your spot in the starting XI.",
        statBonus: { startsBonus: 2, managerTrust: 8, fitnessBonus: -4 },
      },
    ],
    3: [
      {
        id: "mid_s3_cryo",
        title: "Mid-Winter Recovery Cycle",
        iconKey: "heartPulse",
        accent: "emerald",
        effectText: "+14 Fitness, Reduced Injury Risk",
        commentaryLine: "Smart rest protocols keep your legs fresh through the busiest stretch of the calendar.",
        statBonus: { fitnessBonus: 14, injuryMitigation: 0.45 },
      },
      {
        id: "mid_s3_setpiece",
        title: "Dead-Ball & Through-Ball Duty",
        iconKey: "target",
        accent: "violet",
        effectText: "+22% Assists, +10% Goals",
        commentaryLine: "Taking corners, free kicks, and killer final passes boosts your creative numbers immediately.",
        statBonus: { assistsMult: 1.22, goalsMult: 1.1 },
      },
      {
        id: "mid_s3_grit",
        title: "Winter Pitch Ball-Winner",
        iconKey: "swords",
        accent: "rose",
        effectText: "+20% Tackles & Int, +0.16 Rating, -7 Fitness",
        commentaryLine: "Winning every second ball in physical winter battles sets the tone for the entire team.",
        statBonus: { tacklesMult: 1.2, ratingBonus: 0.16, fitnessBonus: -7 },
      },
      {
        id: "mid_s3_leader",
        title: "On-Pitch Tactical General",
        iconKey: "compass",
        accent: "blue",
        effectText: "+10 Manager Trust, +10 Teammate Chem",
        commentaryLine: "Adjusting pressing triggers mid-match earns deep trust from both staff and teammates.",
        statBonus: { managerTrust: 10, teammateRel: 10 },
      },
    ],
    4: [
      {
        id: "mid_s4_clutch",
        title: "Big-Game Midfield Control",
        iconKey: "flame",
        accent: "amber",
        effectText: "+0.24 Rating, +15% Key Passes, -6 Fitness",
        commentaryLine: "Demanding the ball under intense title-race pressure elevates your match ratings.",
        statBonus: { ratingBonus: 0.24, keyPassesMult: 1.15, fitnessBonus: -6 },
      },
      {
        id: "mid_s4_assist_king",
        title: "Playmaker Award Push",
        iconKey: "sparkles",
        accent: "violet",
        effectText: "+25% Assists, +10 Fan Support, -5 Fitness",
        commentaryLine: "Threading audacious final passes turns every attack into a highlight reel.",
        statBonus: { assistsMult: 1.25, fansBonus: 10, fitnessBonus: -5 },
      },
      {
        id: "mid_s4_shield",
        title: "Defensive Shield for Run-In",
        iconKey: "shield",
        accent: "blue",
        effectText: "+18% Tackles & Int, +12 Manager Trust",
        commentaryLine: "Locking down central zones protects narrow leads in crucial spring fixtures.",
        statBonus: { tacklesMult: 1.18, managerTrust: 12 },
      },
      {
        id: "mid_s4_fresh",
        title: "Peak Championship Legs",
        iconKey: "gauge",
        accent: "emerald",
        effectText: "+12 Fitness, +0.12 Rating",
        commentaryLine: "Balanced training load keeps your touch crisp and your stride effortless into April.",
        statBonus: { fitnessBonus: 12, ratingBonus: 0.12 },
      },
    ],
    5: [
      {
        id: "mid_s5_silverware",
        title: "Total Midfield Sacrifice",
        iconKey: "trophy",
        accent: "amber",
        effectText: "+0.22 Rating, +12% Goals, +12% Assists, -8 Fitness",
        commentaryLine: "Leaving every ounce of energy on the pitch drives the squad across the finish line.",
        statBonus: { ratingBonus: 0.22, goalsMult: 1.12, assistsMult: 1.12, fitnessBonus: -8 },
      },
      {
        id: "mid_s5_orchestrator",
        title: "Finale Assist Masterclass",
        iconKey: "star",
        accent: "violet",
        effectText: "+24% Assists, +12 Fan Support",
        commentaryLine: "Orchestrating wave after wave of attacks earns rapturous applause in the closing weeks.",
        statBonus: { assistsMult: 1.24, fansBonus: 12 },
      },
      {
        id: "mid_s5_captain",
        title: "Club Heartbeat & Unity",
        iconKey: "users",
        accent: "emerald",
        effectText: "+12 Teammate Chem, +10 Manager Trust",
        commentaryLine: "Setting standards in the dressing room keeps everyone pulling in the same direction.",
        statBonus: { teammateRel: 12, managerTrust: 10 },
      },
      {
        id: "mid_s5_contract",
        title: "Star Midfielder Valuation",
        iconKey: "briefcase",
        accent: "blue",
        effectText: "+8% Wage Bonus, +0.14 Rating, +6 Fan Support",
        commentaryLine: "Commanding central performances boost your market profile ahead of summer negotiations.",
        statBonus: { wageLeveragePct: 8, ratingBonus: 0.14, fansBonus: 6 },
      },
    ],
  },

  WNG: {
    1: [
      {
        id: "wng_s1_cutinside",
        title: "Inverted Cut-Inside Finisher",
        iconKey: "crosshair",
        accent: "amber",
        effectText: "+20% Goals, -7 Fitness",
        commentaryLine: "Driving diagonally onto your favored foot turns wide starts into relentless scoring chances.",
        statBonus: { goalsMult: 1.2, fitnessBonus: -7 },
      },
      {
        id: "wng_s1_creator",
        title: "Touchline Creator & Crosses",
        iconKey: "eye",
        accent: "violet",
        effectText: "+22% Assists, +15% Key Passes",
        commentaryLine: "Hugging the chalk and whipping early balls into the six-yard box feeds your strikers nonstop.",
        statBonus: { assistsMult: 1.22, keyPassesMult: 1.15 },
      },
      {
        id: "wng_s1_conditioning",
        title: "Sprint Mechanics & Recovery",
        iconKey: "heartPulse",
        accent: "emerald",
        effectText: "+14 Fitness, Reduced Injury Risk",
        commentaryLine: "Explosive acceleration drills paired with soft-tissue care protect your pace all autumn.",
        statBonus: { fitnessBonus: 14, injuryMitigation: 0.4 },
      },
      {
        id: "wng_s1_press",
        title: "Counter-Pressing Wing Duty",
        iconKey: "brain",
        accent: "blue",
        effectText: "+14 Manager Trust, +0.18 Rating",
        commentaryLine: "Tracking opposing fullbacks and springing pressing traps makes you indispensable to the manager.",
        statBonus: { managerTrust: 14, ratingBonus: 0.18 },
      },
    ],
    2: [
      {
        id: "wng_s2_flair",
        title: "1v1 Isolation & Flair",
        iconKey: "sparkles",
        accent: "amber",
        effectText: "+14 Fan Support, +12% Goals, +10% Assists, -4 Fitness",
        commentaryLine: "Taking fullbacks on relentlessly brings supporters off their seats every single match.",
        statBonus: { fansBonus: 14, goalsMult: 1.12, assistsMult: 1.1, fitnessBonus: -4 },
      },
      {
        id: "wng_s2_combo",
        title: "Fullback & Striker Link-Up",
        iconKey: "users",
        accent: "emerald",
        effectText: "+12 Teammate Chem, +18% Assists",
        commentaryLine: "Seamless underlaps and cut-backs build telepathic chemistry down your flank.",
        statBonus: { teammateRel: 12, assistsMult: 1.18 },
      },
      {
        id: "wng_s2_setpiece",
        title: "Wide Free-Kick & Corner Duty",
        iconKey: "target",
        accent: "violet",
        effectText: "+12% Goals, +14% Assists",
        commentaryLine: "Whipped dead-ball deliveries add consistent direct goal contributions from wide areas.",
        statBonus: { goalsMult: 1.12, assistsMult: 1.14 },
      },
      {
        id: "wng_s2_starter",
        title: "Lock Down Starting Flank",
        iconKey: "lock",
        accent: "sky",
        effectText: "+2 Starts, +10 Manager Trust, -4 Fitness",
        commentaryLine: "Electric training form leaves the manager no choice but to start you week in, week out.",
        statBonus: { startsBonus: 2, managerTrust: 10, fitnessBonus: -4 },
      },
    ],
    3: [
      {
        id: "wng_s3_cryo",
        title: "Hamstring Care & Cryotherapy",
        iconKey: "heartPulse",
        accent: "emerald",
        effectText: "+14 Fitness, Reduced Injury Risk",
        commentaryLine: "Targeted muscle recovery preserves your top speed through icy winter schedules.",
        statBonus: { fitnessBonus: 14, injuryMitigation: 0.45 },
      },
      {
        id: "wng_s3_direct",
        title: "Relentless Direct Running",
        iconKey: "zap",
        accent: "rose",
        effectText: "+18% Goals, +0.16 Rating, -7 Fitness",
        commentaryLine: "Attacking tired winter defenses at full tilt creates chaos and high-percentage shots.",
        statBonus: { goalsMult: 1.18, ratingBonus: 0.16, fitnessBonus: -7 },
      },
      {
        id: "wng_s3_trackback",
        title: "Two-Way Work Rate",
        iconKey: "shield",
        accent: "blue",
        effectText: "+14 Manager Trust, +10 Teammate Chem, -4 Fitness",
        commentaryLine: "Doubling up defensively on your wing wins loud praise from both coach and fullback.",
        statBonus: { managerTrust: 14, teammateRel: 10, fitnessBonus: -4 },
      },
      {
        id: "wng_s3_supply",
        title: "Precision Final-Third Delivery",
        iconKey: "eye",
        accent: "violet",
        effectText: "+22% Assists, +15% Key Passes",
        commentaryLine: "Measured pull-backs and back-post crosses keep the assist tally climbing.",
        statBonus: { assistsMult: 1.22, keyPassesMult: 1.15 },
      },
    ],
    4: [
      {
        id: "wng_s4_clutch",
        title: "Decisive Big-Match Winger",
        iconKey: "flame",
        accent: "amber",
        effectText: "+0.24 Rating, +15% Goals, -6 Fitness",
        commentaryLine: "Stepping up in title six-pointers turns tight spring clashes in your club's favor.",
        statBonus: { ratingBonus: 0.24, goalsMult: 1.15, fitnessBonus: -6 },
      },
      {
        id: "wng_s4_double",
        title: "Double-Double Output Push",
        iconKey: "award",
        accent: "rose",
        effectText: "+16% Goals, +18% Assists, -6 Fitness",
        commentaryLine: "Aggressive attacking license drives both your scoring and playmaking numbers upward.",
        statBonus: { goalsMult: 1.16, assistsMult: 1.18, fitnessBonus: -6 },
      },
      {
        id: "wng_s4_discipline",
        title: "Tactical Shape & Pressing",
        iconKey: "brain",
        accent: "blue",
        effectText: "+12 Manager Trust, +10 Teammate Chem",
        commentaryLine: "Disciplined off-ball positioning anchors the team's pressing structure in high-stakes games.",
        statBonus: { managerTrust: 12, teammateRel: 10 },
      },
      {
        id: "wng_s4_fresh",
        title: "Explosive Burst Conservation",
        iconKey: "gauge",
        accent: "emerald",
        effectText: "+12 Fitness, +0.12 Rating",
        commentaryLine: "Picking your moments to sprint leaves defenders trailing in the final twenty minutes.",
        statBonus: { fitnessBonus: 12, ratingBonus: 0.12 },
      },
    ],
    5: [
      {
        id: "wng_s5_silverware",
        title: "All-Out Trophy Surge",
        iconKey: "trophy",
        accent: "amber",
        effectText: "+18% Goals, +18% Assists, -8 Fitness",
        commentaryLine: "Empty-the-tank attacking intensity powers the club through the decisive finale.",
        statBonus: { goalsMult: 1.18, assistsMult: 1.18, fitnessBonus: -8 },
      },
      {
        id: "wng_s5_showtime",
        title: "Spotlight & Highlight Reel",
        iconKey: "star",
        accent: "violet",
        effectText: "+0.20 Rating, +14 Fan Support",
        commentaryLine: "Electrifying wide performances make you the undisputed crowd favorite.",
        statBonus: { ratingBonus: 0.2, fansBonus: 14 },
      },
      {
        id: "wng_s5_teamfirst",
        title: "Selfless Team Provider",
        iconKey: "users",
        accent: "emerald",
        effectText: "+12 Teammate Chem, +18% Assists",
        commentaryLine: "Squaring open chances for teammates builds immense dressing-room admiration.",
        statBonus: { teammateRel: 12, assistsMult: 1.18 },
      },
      {
        id: "wng_s5_contract",
        title: "Marquee Winger Leverage",
        iconKey: "briefcase",
        accent: "blue",
        effectText: "+8% Wage Bonus, +0.14 Rating, +8 Fan Support",
        commentaryLine: "End-of-season sharpness strengthens your case for an improved contract package.",
        statBonus: { wageLeveragePct: 8, ratingBonus: 0.14, fansBonus: 8 },
      },
    ],
  },

  FWD: {
    1: [
      {
        id: "fwd_s1_blitz",
        title: "Clinical Finishing Blitz",
        iconKey: "crosshair",
        accent: "amber",
        effectText: "+20% Goals, -7 Fitness",
        commentaryLine: "Relentless shooting sessions and sharp near-post movement maximize early goal output.",
        statBonus: { goalsMult: 1.2, fitnessBonus: -7 },
      },
      {
        id: "fwd_s1_pupil",
        title: "Tactical Pressing #9",
        iconKey: "brain",
        accent: "blue",
        effectText: "+14 Manager Trust, +0.18 Rating",
        commentaryLine: "Leading the high press and executing the manager's triggers earns immediate authority.",
        statBonus: { managerTrust: 14, ratingBonus: 0.18 },
      },
      {
        id: "fwd_s1_conditioning",
        title: "Physical Engine & Recovery",
        iconKey: "heartPulse",
        accent: "emerald",
        effectText: "+14 Fitness, Reduced Injury Risk",
        commentaryLine: "Balanced physical conditioning protects your explosiveness across the opening months.",
        statBonus: { fitnessBonus: 14, injuryMitigation: 0.4 },
      },
      {
        id: "fwd_s1_linkup",
        title: "False-9 Link-Up & Assists",
        iconKey: "eye",
        accent: "violet",
        effectText: "+20% Assists, +10% Goals",
        commentaryLine: "Dropping deep to pull center-backs out of position opens lanes for everyone around you.",
        statBonus: { assistsMult: 1.2, goalsMult: 1.1 },
      },
    ],
    2: [
      {
        id: "fwd_s2_chemistry",
        title: "Frontline Strike Partnership",
        iconKey: "users",
        accent: "emerald",
        effectText: "+12 Teammate Chem, +15% Assists",
        commentaryLine: "Unselfish lay-offs and coordinated runs turn the front three into a cohesive threat.",
        statBonus: { teammateRel: 12, assistsMult: 1.15 },
      },
      {
        id: "fwd_s2_poacher",
        title: "Penalty-Box Poacher Instinct",
        iconKey: "flame",
        accent: "amber",
        effectText: "+18% Goals, +8 Fan Support, -5 Fitness",
        commentaryLine: "Living on the shoulder of the last defender produces ruthless one-touch finishes.",
        statBonus: { goalsMult: 1.18, fansBonus: 8, fitnessBonus: -5 },
      },
      {
        id: "fwd_s2_setpiece",
        title: "Penalty & Set-Piece Specialist",
        iconKey: "target",
        accent: "violet",
        effectText: "+14% Goals, +10% Assists",
        commentaryLine: "Claiming dead-ball responsibilities delivers reliable extra goals and assists.",
        statBonus: { goalsMult: 1.14, assistsMult: 1.1 },
      },
      {
        id: "fwd_s2_starter",
        title: "Claim Starting #9 Shirt",
        iconKey: "lock",
        accent: "sky",
        effectText: "+2 Starts, +10 Manager Trust, -4 Fitness",
        commentaryLine: "Relentless sharpness in finishing drills locks down your role as first-choice striker.",
        statBonus: { startsBonus: 2, managerTrust: 10, fitnessBonus: -4 },
      },
    ],
    3: [
      {
        id: "fwd_s3_cryo",
        title: "Winter Recovery & Mobility",
        iconKey: "heartPulse",
        accent: "emerald",
        effectText: "+14 Fitness, Reduced Injury Risk",
        commentaryLine: "Cryotherapy and smart load management keep you out of the treatment room all winter.",
        statBonus: { fitnessBonus: 14, injuryMitigation: 0.45 },
      },
      {
        id: "fwd_s3_relentless",
        title: "Relentless Goal-Scoring Run",
        iconKey: "zap",
        accent: "rose",
        effectText: "+22% Goals, +0.14 Rating, -8 Fitness",
        commentaryLine: "Demanding service in every winter fixture keeps you firmly in the scoring charts.",
        statBonus: { goalsMult: 1.22, ratingBonus: 0.14, fitnessBonus: -8 },
      },
      {
        id: "fwd_s3_targetman",
        title: "Hold-Up & Teammate Service",
        iconKey: "users",
        accent: "violet",
        effectText: "+12 Teammate Chem, +18% Assists",
        commentaryLine: "Pinning physical defenders and feeding runners off your chest elevates the whole attack.",
        statBonus: { teammateRel: 12, assistsMult: 1.18 },
      },
      {
        id: "fwd_s3_press",
        title: "Manager's First Line of Press",
        iconKey: "shield",
        accent: "blue",
        effectText: "+12 Manager Trust, +0.16 Rating, -4 Fitness",
        commentaryLine: "Harrying opposing keepers and center-backs earns huge respect from the coaching staff.",
        statBonus: { managerTrust: 12, ratingBonus: 0.16, fitnessBonus: -4 },
      },
    ],
    4: [
      {
        id: "fwd_s4_clutch",
        title: "Big-Match Clutch Finisher",
        iconKey: "flame",
        accent: "amber",
        effectText: "+0.24 Rating, +15% Goals, -6 Fitness",
        commentaryLine: "Ice-cold composure in spring six-pointers delivers decisive match-winning strikes.",
        statBonus: { ratingBonus: 0.24, goalsMult: 1.15, fitnessBonus: -6 },
      },
      {
        id: "fwd_s4_goldenboot",
        title: "Golden Boot Charge",
        iconKey: "award",
        accent: "rose",
        effectText: "+26% Goals, -8 Teammate Chem, -6 Fitness",
        commentaryLine: "Prioritizing shots on sight maximizes your Golden Boot push at a slight cost to team harmony.",
        statBonus: { goalsMult: 1.26, teammateRel: -8, fitnessBonus: -6 },
      },
      {
        id: "fwd_s4_tactical",
        title: "Tactical Selflessness",
        iconKey: "brain",
        accent: "blue",
        effectText: "+12 Manager Trust, +12 Teammate Chem",
        commentaryLine: "Making decoy runs to open space for teammates cements your status as a true team leader.",
        statBonus: { managerTrust: 12, teammateRel: 12 },
      },
      {
        id: "fwd_s4_fresh",
        title: "Peak Match-Day Sharpness",
        iconKey: "gauge",
        accent: "emerald",
        effectText: "+12 Fitness, +0.12 Rating",
        commentaryLine: "Fresh legs give you the extra yard of pace needed to beat tired spring backlines.",
        statBonus: { fitnessBonus: 12, ratingBonus: 0.12 },
      },
    ],
    5: [
      {
        id: "fwd_s5_silverware",
        title: "Trophy-Winning Sacrifice",
        iconKey: "trophy",
        accent: "amber",
        effectText: "+18% Goals, +0.18 Rating, -8 Fitness",
        commentaryLine: "Throwing everything into the final fixtures powers the club's push for silverware.",
        statBonus: { goalsMult: 1.18, ratingBonus: 0.18, fitnessBonus: -8 },
      },
      {
        id: "fwd_s5_record",
        title: "Historic Scoring Finale",
        iconKey: "star",
        accent: "rose",
        effectText: "+24% Goals, +12 Fan Support, -6 Fitness",
        commentaryLine: "Chasing landmark scoring milestones turns the closing matchdays into pure theatre.",
        statBonus: { goalsMult: 1.24, fansBonus: 12, fitnessBonus: -6 },
      },
      {
        id: "fwd_s5_leader",
        title: "Captain's Dressing-Room Unity",
        iconKey: "users",
        accent: "emerald",
        effectText: "+12 Teammate Chem, +10 Manager Trust",
        commentaryLine: "Lifting teammates before decisive kickoffs builds lasting loyalty across the squad.",
        statBonus: { teammateRel: 12, managerTrust: 10 },
      },
      {
        id: "fwd_s5_contract",
        title: "Superstar Striker Valuation",
        iconKey: "briefcase",
        accent: "blue",
        effectText: "+8% Wage Bonus, +0.14 Rating, +8 Fan Support",
        commentaryLine: "Headline performances at the business end of the campaign amplify your contract leverage.",
        statBonus: { wageLeveragePct: 8, ratingBonus: 0.14, fansBonus: 8 },
      },
    ],
  },
};

export function getStageDecisionsForPosition(
  stage: number,
  position?: string
): StageDecisionOption[] {
  const group = getTacticalPositionGroup(position);
  const clampedStage = Math.min(5, Math.max(1, stage));
  return POSITION_STAGE_DECISIONS[group][clampedStage] || POSITION_STAGE_DECISIONS[group][1];
}

export function getDefaultStageDecisions(position?: string): Record<number, string> {
  const defaults: Record<number, string> = {};
  for (let stage = 1; stage <= 5; stage++) {
    const opts = getStageDecisionsForPosition(stage, position);
    defaults[stage] = opts[0].id;
  }
  return defaults;
}

export function normalizeStageDecisionsForPosition(
  current: Record<number, string> | undefined,
  position?: string
): Record<number, string> {
  const normalized: Record<number, string> = {};
  for (let stage = 1; stage <= 5; stage++) {
    const opts = getStageDecisionsForPosition(stage, position);
    const chosenId = current?.[stage];
    const exists = opts.some((o) => o.id === chosenId);
    normalized[stage] = exists && chosenId ? chosenId : opts[0].id;
  }
  return normalized;
}

/**
 * Aggregates the active tactical focus bonuses across the given stages.
 * Multipliers are averaged across the active stages (each stage represents its portion of the window)
 * so stacking 2–3 stages stays realistic, punchy, and balanced.
 */
export function aggregateStageTactics(
  selectedByStage: Record<number, string> | undefined,
  position: string | undefined,
  stagesActive: number[]
): AggregatedTacticsEffect {
  const activeStages = stagesActive.length > 0 ? stagesActive : [1];
  const n = activeStages.length;

  let goalsMultSum = 0;
  let assistsMultSum = 0;
  let keyPassesMultSum = 0;
  let savesMultSum = 0;
  let tacklesMultSum = 0;

  let cleanSheetsBonus = 0;
  let passAccuracyBonus = 0;
  let ratingBonus = 0;
  let managerTrust = 0;
  let teammateRel = 0;
  let fitnessBonus = 0;
  let fansBonus = 0;
  let injuryMitigation = 0;
  let startsBonus = 0;
  let wageLeveragePct = 0;

  const selectedOptions: { stage: number; option: StageDecisionOption }[] = [];

  for (const stage of activeStages) {
    const opts = getStageDecisionsForPosition(stage, position);
    const chosen = opts.find((o) => o.id === selectedByStage?.[stage]) || opts[0];
    selectedOptions.push({ stage, option: chosen });
    const b = chosen.statBonus;

    goalsMultSum += b.goalsMult ?? 1;
    assistsMultSum += b.assistsMult ?? 1;
    keyPassesMultSum += b.keyPassesMult ?? 1;
    savesMultSum += b.savesMult ?? 1;
    tacklesMultSum += b.tacklesMult ?? 1;

    cleanSheetsBonus += b.cleanSheetsBonus ?? 0;
    passAccuracyBonus += b.passAccuracyBonus ?? 0;
    ratingBonus += b.ratingBonus ?? 0;
    managerTrust += b.managerTrust ?? 0;
    teammateRel += b.teammateRel ?? 0;
    fitnessBonus += b.fitnessBonus ?? 0;
    fansBonus += b.fansBonus ?? 0;
    injuryMitigation = Math.min(0.65, injuryMitigation + (b.injuryMitigation ?? 0));
    startsBonus += b.startsBonus ?? 0;
    wageLeveragePct += b.wageLeveragePct ?? 0;
  }

  return {
    goalsMult: Number((goalsMultSum / n).toFixed(3)),
    assistsMult: Number((assistsMultSum / n).toFixed(3)),
    keyPassesMult: Number((keyPassesMultSum / n).toFixed(3)),
    savesMult: Number((savesMultSum / n).toFixed(3)),
    tacklesMult: Number((tacklesMultSum / n).toFixed(3)),
    cleanSheetsBonus: Math.min(6, cleanSheetsBonus),
    passAccuracyBonus: Math.min(6, passAccuracyBonus),
    ratingBonus: Number(Math.min(0.55, ratingBonus).toFixed(2)),
    managerTrust: Math.max(-20, Math.min(28, managerTrust)),
    teammateRel: Math.max(-18, Math.min(28, teammateRel)),
    fitnessBonus: Math.max(-20, Math.min(24, fitnessBonus)),
    fansBonus: Math.max(-15, Math.min(28, fansBonus)),
    injuryMitigation,
    startsBonus: Math.min(5, startsBonus),
    wageLeveragePct: Math.min(12, wageLeveragePct),
    selectedOptions,
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function scaleDeltaInt(
  totalVal: number,
  baseVal: number,
  mult: number,
  minDeltaIfBoosted: number = 0
): number {
  const delta = Math.max(0, totalVal - baseVal);
  if (mult === 1) return totalVal;
  let nextDelta = Math.round(delta * mult);
  // Ensure a positive boost feels visible when the player actually played and produced/contributed
  if (mult > 1.08 && delta > 0 && nextDelta === delta) {
    nextDelta = delta + Math.max(1, minDeltaIfBoosted);
  }
  return Math.max(baseVal, baseVal + nextDelta);
}

/**
 * Applies the selected stage tactical focuses to the simulated SeasonResult and JourneyState.
 * Handles 1st half (stages 1–2), 2nd half (stages 3–5, scaling only the 2nd-half delta so 1st-half
 * banked numbers aren't double-counted), and full season instant sim (stages 1–5).
 */
export function applyStageTacticsToSeason(
  rawSeason: SeasonResult,
  rawState: JourneyState,
  selectedByStage: Record<number, string> | undefined,
  position: string | undefined,
  windowMode: "first" | "second" | "full",
  firstHalfBaseline?: SeasonResult | null
): {
  season: SeasonResult;
  state: JourneyState;
  effect: AggregatedTacticsEffect;
  summaryText: string;
} {
  const posGroup = getTacticalPositionGroup(position || rawSeason.position);
  const stagesActive =
    windowMode === "first"
      ? [1, 2]
      : windowMode === "second"
      ? [3, 4, 5]
      : [1, 2, 3, 4, 5];

  const effect = aggregateStageTactics(selectedByStage, position || rawSeason.position, stagesActive);

  const season: SeasonResult = {
    ...rawSeason,
    events: [...(rawSeason.events || [])],
    story: [...(rawSeason.story || [])],
  };

  const state: JourneyState = {
    ...rawState,
    historyEvents: [...(rawState.historyEvents || [])],
    careerSeasons: [...(rawState.careerSeasons || [])],
  };

  const base = windowMode === "second" && firstHalfBaseline ? firstHalfBaseline : null;
  const baseMatches = base?.matches || 0;
  const baseStarts = base?.starts ?? baseMatches;
  const baseGoals = base?.goals || 0;
  const baseAssists = base?.assists || 0;
  const baseSaves = base?.saves || 0;
  const baseCleanSheets = base?.cleanSheets || 0;
  const baseTackles = base?.tackles || 0;
  const baseInterceptions = base?.interceptions || 0;
  const baseKeyPasses = base?.keyPasses || 0;

  const windowMatches = Math.max(0, (season.matches || 0) - baseMatches);

  // 1. Injury mitigation (reduces daysInjured and recovers missed matches if player was injured)
  if (effect.injuryMitigation > 0 && (season.daysInjured || 0) > 0) {
    const oldDays = season.daysInjured || 0;
    const preventedDays = Math.round(oldDays * effect.injuryMitigation);
    season.daysInjured = Math.max(0, oldDays - preventedDays);
    const recoveredApps = Math.min(4, Math.floor(preventedDays / 10));
    if (recoveredApps > 0) {
      season.matches = (season.matches || 0) + recoveredApps;
      season.starts = Math.min(season.matches, (season.starts ?? season.matches) + recoveredApps);
      season.minutesPlayed = (season.minutesPlayed || season.matches * 78) + recoveredApps * 80;
    }
    if (state.injuryPenalty && state.injuryPenalty > 0) {
      state.injuryPenalty = Math.max(0, Math.round(state.injuryPenalty * (1 - effect.injuryMitigation)));
    }
  }

  // 2. Starts boost (convert sub appearances into starts, or reward extra minutes)
  if (effect.startsBonus > 0 && season.matches > 0) {
    const currentStarts = season.starts ?? season.matches;
    const targetStarts = Math.min(season.matches, currentStarts + effect.startsBonus);
    const addedStarts = Math.max(0, targetStarts - currentStarts);
    season.starts = targetStarts;
    season.subs = Math.max(0, season.matches - targetStarts);
    if (addedStarts > 0) {
      season.minutesPlayed = (season.minutesPlayed || season.matches * 72) + addedStarts * 42;
    }
  }

  // 3. Position-realistic offensive & creative scaling
  if (posGroup !== "GK") {
    const oldGoals = season.goals || 0;
    const newGoals = scaleDeltaInt(oldGoals, baseGoals, effect.goalsMult, 1);
    const goalDiff = newGoals - oldGoals;
    season.goals = newGoals;
    if (goalDiff !== 0) {
      if (season.shots != null) {
        season.shots = Math.max(newGoals, Math.round(season.shots * effect.goalsMult));
      }
      if (season.shotsOnTarget != null) {
        season.shotsOnTarget = Math.max(newGoals, Math.round(season.shotsOnTarget * effect.goalsMult));
      }
      if (season.xG != null) {
        season.xG = Number(Math.max(0, season.xG + goalDiff * 0.78).toFixed(2));
      }
    }

    const oldAssists = season.assists || 0;
    const newAssists = scaleDeltaInt(oldAssists, baseAssists, effect.assistsMult, 1);
    const assistDiff = newAssists - oldAssists;
    season.assists = newAssists;
    if (assistDiff !== 0 && season.xA != null) {
      season.xA = Number(Math.max(0, season.xA + assistDiff * 0.75).toFixed(2));
    }

    const kpMult = Math.max(effect.keyPassesMult, effect.assistsMult > 1 ? 1 + (effect.assistsMult - 1) * 0.65 : 1);
    if (kpMult !== 1) {
      season.keyPasses = scaleDeltaInt(season.keyPasses || 0, baseKeyPasses, kpMult, 2);
      if (season.bigChancesCreated != null) {
        season.bigChancesCreated = Math.max(0, Math.round(season.bigChancesCreated * kpMult));
      }
    }
  }

  // 4. Goalkeeper saves & save percentage
  if (posGroup === "GK" && effect.savesMult !== 1) {
    const oldSaves = season.saves || Math.round(windowMatches * 3.1);
    const newSaves = scaleDeltaInt(oldSaves, baseSaves, effect.savesMult, 4);
    const savesDiff = newSaves - oldSaves;
    season.saves = newSaves;
    if (savesDiff > 0) {
      if (season.savePercentage != null) {
        season.savePercentage = Number(clamp(season.savePercentage + (effect.savesMult - 1) * 28, 55, 92).toFixed(1));
      }
      if (season.goalsConceded != null) {
        season.goalsConceded = Math.max(0, season.goalsConceded - Math.round(savesDiff * 0.22));
      }
    }
  }

  // 5. Clean sheets (GK & DEF)
  if ((posGroup === "GK" || posGroup === "DEF") && effect.cleanSheetsBonus > 0 && windowMatches > 0) {
    const maxPossibleCs = Math.max(baseCleanSheets, Math.round((season.matches || 0) * 0.72));
    const addedCs = Math.min(effect.cleanSheetsBonus, Math.max(0, maxPossibleCs - (season.cleanSheets || 0)));
    season.cleanSheets = (season.cleanSheets || 0) + addedCs;
    if (addedCs > 0 && season.goalsConceded != null) {
      season.goalsConceded = Math.max(0, season.goalsConceded - addedCs);
    }
  }

  // 6. Defensive stats (DEF, MID, WNG)
  if (posGroup !== "GK" && effect.tacklesMult !== 1) {
    season.tackles = scaleDeltaInt(season.tackles || 0, baseTackles, effect.tacklesMult, 3);
    season.interceptions = scaleDeltaInt(season.interceptions || 0, baseInterceptions, effect.tacklesMult, 2);
    if (season.tacklesWon != null) {
      season.tacklesWon = Math.min(season.tackles, Math.round(season.tacklesWon * effect.tacklesMult));
    }
    if (season.clearances != null) {
      season.clearances = Math.round(season.clearances * (1 + (effect.tacklesMult - 1) * 0.6));
    }
    if (season.recoveries != null) {
      season.recoveries = Math.round(season.recoveries * (1 + (effect.tacklesMult - 1) * 0.65));
    }
    if (season.duelsWon != null) {
      season.duelsWon = Math.round(season.duelsWon * (1 + (effect.tacklesMult - 1) * 0.55));
    }
  }

  // 7. Pass accuracy
  if (effect.passAccuracyBonus > 0) {
    season.passAccuracy = Number(clamp((season.passAccuracy || 78) + effect.passAccuracyBonus, 55, 96).toFixed(1));
    if (season.passes != null && season.completedPasses != null) {
      season.completedPasses = Math.min(season.passes, Math.round((season.passes * season.passAccuracy) / 100));
    }
  }

  // 8. Match rating & MOTM impact (includes both explicit ratingBonus and subtle lift from boosted stats)
  const statLift =
    (posGroup === "GK"
      ? (effect.savesMult - 1) * 0.45 + effect.cleanSheetsBonus * 0.03
      : posGroup === "DEF"
      ? (effect.tacklesMult - 1) * 0.45 + effect.cleanSheetsBonus * 0.03
      : posGroup === "MID"
      ? (effect.assistsMult - 1) * 0.35 + (effect.tacklesMult - 1) * 0.3 + (effect.goalsMult - 1) * 0.25
      : (effect.goalsMult - 1) * 0.4 + (effect.assistsMult - 1) * 0.3);

  const totalRatingDelta = clamp(effect.ratingBonus + statLift, -0.3, 0.62);
  // In 2nd half, apply delta weighted to the 2nd half portion so full-season avg stays smooth
  const effectiveRatingDelta = windowMode === "second" ? totalRatingDelta * 0.65 : totalRatingDelta;
  if (Math.abs(effectiveRatingDelta) >= 0.01) {
    season.averageRating = Number(clamp((season.averageRating || 6.8) + effectiveRatingDelta, 5.2, 9.8).toFixed(2));
    if (effectiveRatingDelta >= 0.14 && windowMatches > 0) {
      const extraMotms = effectiveRatingDelta >= 0.32 ? 2 : 1;
      season.motms = Math.min(season.matches, (season.motms || 0) + extraMotms);
      if (season.highestMatchRating != null) {
        season.highestMatchRating = Number(clamp(season.highestMatchRating + 0.2, 6.0, 10.0).toFixed(1));
      }
    }
    if (season.sofascoreSubRatings) {
      season.sofascoreSubRatings = {
        ...season.sofascoreSubRatings,
        attacking: Number(clamp(season.sofascoreSubRatings.attacking + (effect.goalsMult - 1) * 2.5, 4, 10).toFixed(1)),
        creativity: Number(clamp(season.sofascoreSubRatings.creativity + (effect.assistsMult - 1) * 2.5, 4, 10).toFixed(1)),
        passing: Number(clamp(season.sofascoreSubRatings.passing + effect.passAccuracyBonus * 0.18, 4, 10).toFixed(1)),
        defending: Number(clamp(season.sofascoreSubRatings.defending + (effect.tacklesMult - 1) * 2.5 + effect.cleanSheetsBonus * 0.12, 4, 10).toFixed(1)),
      };
    }
  }

  // 9. Keep competitionBreakdown & stints aligned with updated totals
  if (season.competitionBreakdown && season.competitionBreakdown.length > 0) {
    const prevCompGoals = season.competitionBreakdown.reduce((sum, c) => sum + (c.goals || 0), 0);
    const prevCompAssists = season.competitionBreakdown.reduce((sum, c) => sum + (c.assists || 0), 0);
    const prevCompCs = season.competitionBreakdown.reduce((sum, c) => sum + (c.cleanSheets || 0), 0);
    const goalGap = (season.goals || 0) - prevCompGoals;
    const assistGap = (season.assists || 0) - prevCompAssists;
    const csGap = (season.cleanSheets || 0) - prevCompCs;
    season.competitionBreakdown = season.competitionBreakdown.map((comp, idx) => {
      const nextComp = { ...comp };
      if (idx === 0) {
        if (goalGap !== 0) nextComp.goals = Math.max(0, (nextComp.goals || 0) + goalGap);
        if (assistGap !== 0) nextComp.assists = Math.max(0, (nextComp.assists || 0) + assistGap);
        if (csGap !== 0) nextComp.cleanSheets = Math.max(0, (nextComp.cleanSheets || 0) + csGap);
      }
      if (Math.abs(effectiveRatingDelta) >= 0.01) {
        nextComp.averageRating = Number(
          clamp((nextComp.averageRating || season.averageRating) + effectiveRatingDelta, 5.2, 9.8).toFixed(2)
        );
      }
      return nextComp;
    });
  }

  if (season.stints && season.stints.length > 0) {
    const lastIdx = season.stints.length - 1;
    const otherGoals = season.stints.slice(0, lastIdx).reduce((s, st) => s + (st.goals || 0), 0);
    const otherAssists = season.stints.slice(0, lastIdx).reduce((s, st) => s + (st.assists || 0), 0);
    season.stints = season.stints.map((st, idx) =>
      idx === lastIdx
        ? {
            ...st,
            goals: Math.max(0, (season.goals || 0) - otherGoals),
            assists: Math.max(0, (season.assists || 0) - otherAssists),
            averageRating: season.averageRating,
          }
        : st
    );
  }

  // 10. JourneyState relationships, fitness, fans, reputation, & wage leverage
  state.fitness = clamp(Math.round((state.fitness ?? 80) + effect.fitnessBonus), 15, 100);
  state.managerRel = clamp(Math.round((state.managerRel ?? 60) + effect.managerTrust), 0, 100);
  state.teammatesRel = clamp(Math.round((state.teammatesRel ?? 60) + effect.teammateRel), 0, 100);
  state.fansRel = clamp(Math.round((state.fansRel ?? 55) + effect.fansBonus), 0, 100);

  if (effect.fansBonus > 0) {
    const repGain = Math.max(1, Math.round(effect.fansBonus / 5));
    state.reputation = clamp((state.reputation || 30) + repGain, 0, 100);
    const followerGain = Math.round(Math.max(1500, (state.fans || 10000) * (effect.fansBonus * 0.004)));
    state.fans = (state.fans || 0) + followerGain;
  }

  if (effect.wageLeveragePct > 0) {
    const annualSalaryK = (state.currentWage || 20) * 52;
    const bonusPayout = Math.round(annualSalaryK * (effect.wageLeveragePct / 100) * 1000);
    state.money = (state.money || 0) + Math.max(25000, bonusPayout);
    if (season.marketValue != null) {
      season.marketValue = Math.round(season.marketValue * (1 + effect.wageLeveragePct / 100));
    }
  }

  // 11. Sync adjusted season into state.careerSeasons so totals & review stay 100% consistent
  if (state.careerSeasons.length > 0) {
    state.careerSeasons[state.careerSeasons.length - 1] = season;
  }

  const chosenNames = effect.selectedOptions.map((s) => s.option.title).join(" · ");
  const summaryText = `Tactical Focus (${windowMode === "first" ? "1st Half" : windowMode === "second" ? "2nd Half" : "Full Season"}): ${chosenNames}`;
  season.events.push(summaryText);

  return { season, state, effect, summaryText };
}
