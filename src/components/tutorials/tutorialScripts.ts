import { SpotlightStep, TourIntroConfig } from "./SpotlightTourOverlay";

export const TOUR_INTROS: Record<
  | "launch_modes"
  | "career_journey"
  | "agent_career"
  | "scout_career"
  | "draft"
  | "time_travel"
  | "sandbox"
  | "quiz",
  TourIntroConfig
> = {
  launch_modes: {
    eyebrow: "Football Legacy · Welcome",
    title: "Welcome to Football Legacy",
    spokenTitle: "Hey there, welcome to Football Legacy.",
    subtitle:
      "Write your own football history across eras from 1950 to today—live a player career, run a super-agency, rise from local scout to Head of Recruitment, test your trivia IQ, or rewrite history.",
    spokenSubtitle:
      "Here you can write your own football story from 1950 to today, whether that means living a player's career, running a super-agency, climbing the scouting ladder, testing your trivia knowledge, or rewriting history.",
    highlights: [
      {
        label: "Career Journey",
        detail: "Spend AP on drills & deals each window, simulate seasons, and climb from prospect to GOAT.",
        spoken: "In Career Journey, you train every window, manage your contracts and sponsors, and simulate each season as you climb from young prospect to all-time great.",
      },
      {
        label: "Agent & Scout Careers",
        detail: "Represent superstars as a super-agent or attend live matches to discover hidden gems as a pro scout.",
        spoken: "Or you can step off the pitch, representing superstars as an agent, or attending live matches to spot hidden gems as a pro scout.",
      },
      {
        label: "Time Traveler & Sandbox",
        detail: "Drop any legend into any club or decade, tune curves, and compare alternate history to real stats.",
        spoken: "In Time Traveler and the Sandbox, you can drop any legend into any club or decade and see how their alternate career stacks up against real history.",
      },
      {
        label: "Legend Draft & Quiz Arena",
        detail: "Draft custom prospects with Chemistry bonuses or climb the €1M Football Millionaire & IQ ladder.",
        spoken: "And when you want a quick challenge, build custom stars in Legend Draft or test your football knowledge in the Quiz Arena.",
      },
    ],
    startLabel: "Take Quick Mode Tour",
    skipLabel: "Explore on My Own",
  },
  career_journey: {
    eyebrow: "Career Journey · How to Play & Progress",
    title: "Your Career Progression Loop",
    spokenTitle: "Here is how you progress in Career Journey.",
    subtitle:
      "Every season runs in a clear 4-step rhythm: spend your Action Points in Training or Agent Hub, protect Fitness (>50%) and Manager Trust, click Kickoff / Resume Season (or Sim) to play fixtures, then review your season and advance to the next year.",
    spokenSubtitle:
      "Every season follows four clear steps: spend your Action Points on training and deals, keep fitness above fifty percent and trust high, hit Kickoff or Sim to play the matches, and then review the season to move into the next year.",
    highlights: [
      {
        label: "Step 1 · Spend AP First",
        detail: "Open Training to run drills & unlock Playstyles before fixtures kick off—unused AP resets next window.",
        spoken: "Step one: spend your Action Points in Training before fixtures start, because unused points reset next window.",
      },
      {
        label: "Step 2 · Check Fitness & Deals",
        detail: "Keep Fitness above 50% with Recovery drills, answer Press/Inbox alerts, and renew or move in Market.",
        spoken: "Step two: keep fitness above fifty percent, check your inbox and contract status, and handle any bids.",
      },
      {
        label: "Step 3 · Kickoff or Fast Sim",
        detail: "Click Kickoff / Resume Season to play stage-by-stage (1st Half → Winter → Key Match), or click Sim for instant results.",
        spoken: "Step three: click Kickoff or Resume Season to play stage by stage, or click Sim right beside it to jump straight ahead.",
      },
      {
        label: "Step 4 · Review & Advance Year",
        detail: "After Season Review, collect trophies, awards, and bids, then advance into the next season all the way to GOAT retirement.",
        spoken: "Step four: finish Season Review, collect your awards and new club bids, and advance into the next year.",
      },
    ],
    startLabel: "Show Me How to Progress",
    skipLabel: "Jump Right In",
  },
  agent_career: {
    eyebrow: "Agent Career · How to Play & Progress",
    title: "Run Your Super-Agency in 3 Simple Steps",
    spokenTitle: "Welcome to Agent Career. Here is how to run your agency in three simple steps.",
    subtitle:
      "Everything is organized into 5 clean Workspaces—Desk, Clients, Market, Scouting, and Agency—with real era clubs, qualified continental cups, and the full layered match engine.",
    spokenSubtitle:
      "Your agency is built around five clean workspaces and a simple three-step loop, powered by real era clubs, qualified competitions, and the layered match engine.",
    highlights: [
      {
        label: "Step 1 · Clear Priority Desk",
        detail: "Resolve red Crisis Alerts, expiring contracts, and live club bids first so stars never fire you.",
        spoken: "Step one: clear your Priority Desk alerts, expiring deals, and incoming transfer bids so your stars stay loyal.",
      },
      {
        label: "Step 2 · Spend Weekly AP",
        detail: "Use your 3 weekly Action Points via Quick Actions on the Desk, Watch VIP Matches live, or call Sporting Directors.",
        spoken: "Step two: spend your three weekly Action Points to meet clients, call clubs, scout prospects, or watch live matches.",
      },
      {
        label: "Step 3 · Advance Time or Season",
        detail: "Click +1 Day or +1 Week to refill AP, complete scout missions, and sim matches—or hit Sim Season to wrap up the year.",
        spoken: "Step three: advance by day or week to refill Action Points and finish scout reports, or hit Advance Season to complete the campaign.",
      },
      {
        label: "Grow License, HQ & Rivals",
        detail: "Pass FIFA License exams to unlock more client slots & commission caps, upgrade HQ desks, and top the global leaderboard.",
        spoken: "Between deals, pass FIFA exams to expand your roster slots, upgrade your headquarters, and climb past rival agencies.",
      },
    ],
    startLabel: "Show Me How to Progress",
    skipLabel: "Jump Right In",
  },
  scout_career: {
    eyebrow: "Scout Career · How to Play & Progress",
    title: "Your Recruitment Progression Loop",
    spokenTitle: "Welcome to Scout Career. Here is how to progress from independent scout to Head of Recruitment.",
    subtitle:
      "Follow a crisp matchday cycle: check your club brief, attend live matches with 3 Focus Players to clear 4-stage fog-of-war dossiers, submit targets before transfer window deadlines, then advance the calendar to earn promotions.",
    spokenSubtitle:
      "Check your active club briefs, attend live matches with three focus players to deepen your dossiers, submit top candidates before deadlines, and advance the calendar to earn promotions.",
    highlights: [
      {
        label: "Step 1 · Pick Matches & 3 Focus Players",
        detail: "Open Matches, click Attend & Scout on a fixture, and select 3 Focus Players for +2 dossier stage progress.",
        spoken: "Step one: open Matches, attend a live game, and pick three focus players for big dossier progress.",
      },
      {
        label: "Step 2 · Clear Fog-of-War Dossiers",
        detail: "Repeat live observations (Stage 1 → Stage 4) to narrow OVR/POT ranges and uncover Mental & Technical traits.",
        spoken: "Step two: keep watching targets from stage one to stage four to uncover their true ratings and hidden traits.",
      },
      {
        label: "Step 3 · Submit Briefs & Advance Time",
        detail: "Submit matching dossiers in Assignments, then use +1d, Next Match, or Transfer Window in the top bar to progress.",
        spoken: "Step three: submit matching candidates in Assignments, then use the top bar time controls to advance to the next match or window.",
      },
      {
        label: "Step 4 · Ace Interviews & Lead Staff",
        detail: "Check Inbox for club interviews & offers; reach Chief Scout (REP 80+) to hire and direct your own scouting staff.",
        spoken: "Step four: check Inbox for club interviews and promotions, unlocking your own scouting department at Chief Scout.",
      },
    ],
    startLabel: "Show Me How to Progress",
    skipLabel: "Jump Right In",
  },
  draft: {
    eyebrow: "Legend Draft · How to Play & Progress",
    title: "Draft & Launch Your Ultimate Prospect",
    spokenTitle: "Here is how to build and launch your prospect in Legend Draft.",
    subtitle:
      "Every round offers a pool of real historical player seasons for one attribute. Click a legend card to draft that stat, chain shared nations/clubs/eras for bonus Chemistry OVR, and launch straight into a career when the final round finishes.",
    spokenSubtitle:
      "In each round, click a historical legend card to lock in that attribute, link shared nations, clubs, and eras for Chemistry bonuses, and launch straight into a full career once the final round ends.",
    highlights: [
      {
        label: "Step 1 · Click a Legend Each Round",
        detail: "Select one card from the active pool to lock in that round's stat and automatically advance to the next attribute.",
        spoken: "Step one: click one legend card each round to lock in that attribute and advance automatically to the next pick.",
      },
      {
        label: "Step 2 · Chain Chemistry Links",
        detail: "Matching nations, clubs, or eras across your picks adds extra Chemistry OVR on top of your drafted stats.",
        spoken: "Step two: pair legends who share a country, club, or era to stack bonus Chemistry overall.",
      },
      {
        label: "Step 3 · Check Position Fit & DB",
        detail: "Prioritize key stats for your chosen role and peek at the 15,000+ Player DB anytime to plan remaining rounds.",
        spoken: "Step three: prioritize your position's key stats and open the player database anytime to plan ahead.",
      },
      {
        label: "Step 4 · Launch Career Journey or Sim",
        detail: "After the final round, review your Scouting Report and click Launch Career Journey or Instant 20-Year Sim.",
        spoken: "Step four: once every round is finished, click Launch Career Journey to play manually or run an Instant Simulation.",
      },
    ],
    startLabel: "Show Me How to Draft",
    skipLabel: "Start Drafting",
  },
  time_travel: {
    eyebrow: "Time Traveler · How to Play & Progress",
    title: "Pick an Era, Launch & Rewrite History",
    spokenTitle: "Ready to rewrite football history? Here is how to launch a timeline.",
    subtitle:
      "Pick a curated 1950s–2020s scenario or build your own in the Custom Time Machine, tweak any OVR or durability overrides, then press the Launch Timestream button to play live in Career Journey or run an Instant Career Sim.",
    spokenSubtitle:
      "Choose a curated scenario or build your own in the Custom Time Machine, tune any overrides you want, and press Launch Timestream to play it live or simulate the entire career.",
    highlights: [
      {
        label: "Step 1 · Choose Curated or Custom",
        detail: "Browse handcrafted sliding-doors scenarios or switch to Custom Time Machine for any legend, club, and year.",
        spoken: "Step one: pick a curated what-if scenario or switch to the Custom Time Machine to build your own.",
      },
      {
        label: "Step 2 · Inspect Dossier & Overrides",
        detail: "Verify arrival OVR, authentic era league/cup formats, and optional durability or loyalty tweaks.",
        spoken: "Step two: inspect the dossier and open Quick Overrides if you want to adjust durability or rating curves.",
      },
      {
        label: "Step 3 · Click Launch Timestream",
        detail: "Press the Launch button at the bottom of the dossier to pick Career Journey (manual) or Instant Career Sim.",
        spoken: "Step three: press Launch Timestream at the bottom to choose between playing season by season or simulating instantly.",
      },
      {
        label: "Step 4 · Beat Real-Life History",
        detail: "Progress through seasons and compare your alternate goals, trophies, and Ballon d'Ors against real Wikipedia stats.",
        spoken: "Step four: play through the era and compare your alternate career side by side against real history at retirement.",
      },
    ],
    startLabel: "Show Me How to Launch",
    skipLabel: "Browse Timelines",
  },
  sandbox: {
    eyebrow: "What-If Sandbox · How to Play & Progress",
    title: "Build, Tune & Launch Any Career",
    spokenTitle: "Welcome to the What-If Sandbox. Here is how to build and launch your custom career.",
    subtitle:
      "Follow four quick builder panels from top to bottom: choose player/club/year, sculpt the OVR trajectory curve, dial in attribute & injury sliders, then hit Launch Timeline to enter Career Journey or Instant Sim.",
    spokenSubtitle:
      "Work straight down the four builder panels: pick a player, club, and year, shape their rating curve, adjust their traits, and press Launch Timeline to play or simulate.",
    highlights: [
      {
        label: "Step 1 · Pick Identity & Club",
        detail: "Select any real legend or custom prodigy, destination club, and starting year—or hit Randomize.",
        spoken: "Step one: choose any player, club, and arrival year, or hit Randomize for an instant setup.",
      },
      {
        label: "Step 2 · Shape the OVR Curve",
        detail: "Choose an arc preset (Early Peak, Late Bloomer, Longevity GOAT) and drag the Peak OVR slider.",
        spoken: "Step two: pick a career arc preset and drag the Peak Overall slider on the live graph.",
      },
      {
        label: "Step 3 · Dial Traits & Durability",
        detail: "Fine-tune finishing, pace, clutch play, and injury risk to create realistic or legendary timelines.",
        spoken: "Step three: fine-tune finishing, pace, clutch play, and injury durability.",
      },
      {
        label: "Step 4 · Launch Live or Instant Sim",
        detail: "Scroll to Step 4 and click Launch Timeline to steer every season in Career Journey or sim immediately.",
        spoken: "Step four: hit Launch Timeline at the bottom to steer every season yourself or run an instant simulation.",
      },
    ],
    startLabel: "Show Me How to Build",
    skipLabel: "Start Building",
  },
  quiz: {
    eyebrow: "Quiz Arena · How to Play & Progress",
    title: "Play Rounds & Climb Football IQ Ranks",
    spokenTitle: "Welcome to the Football Quiz Arena. Here is how to play and climb the ranks.",
    subtitle:
      "Pick any mode below—30-Stage Gauntlet, €1M Millionaire, Daily Cup, or 10 Challenges—answer rounds to protect lives or bank safe-net winnings, and level up your persistent Football IQ & Mastery Radar.",
    spokenSubtitle:
      "Pick any quiz mode below, survive rounds with your lives and lifelines, and turn every answer into permanent Football IQ, badges, and Mastery Radar progress.",
    highlights: [
      {
        label: "Step 1 · Pick a Mode or Daily Cup",
        detail: "Start Daily Challenge for quick bonus IQ, or launch Gauntlet, Millionaire, or any of the 10 mini-games.",
        spoken: "Step one: start the Daily Challenge for bonus IQ, or open Gauntlet, Millionaire, or one of the ten challenges.",
      },
      {
        label: "Step 2 · Manage Lives & Lifelines",
        detail: "Protect 3 lives in Gauntlet; in Millionaire, use 5 lifelines or Walk Away to lock in safe-net winnings.",
        spoken: "Step two: protect your three lives in Gauntlet, or use five lifelines and safety nets to climb Millionaire.",
      },
      {
        label: "Step 3 · Study Post-Round Dossiers",
        detail: "Every question reveals a quick historical fact sheet before you tap Next Question to keep progressing.",
        spoken: "Step three: review the quick historical dossier after each answer and tap Next Question to keep rolling.",
      },
      {
        label: "Step 4 · Level Up Football IQ",
        detail: "Track your Prestige Rank, Hall of Badges, and weak eras on the Mastery Radar to target your next run.",
        spoken: "Step four: check your Prestige Rank, Badges, and Mastery Radar to see which era to conquer next.",
      },
    ],
    startLabel: "Show Me How to Play",
    skipLabel: "Jump Right In",
  },
};

export function buildMainMenuModesSteps(options: {
  onOpenJourney: () => void;
  onOpenAgent: () => void;
  onOpenScout?: () => void;
  onOpenQuiz: () => void;
  onOpenDraft: () => void;
  onOpenTimeTravel: () => void;
  onOpenSandbox: () => void;
}): SpotlightStep[] {
  const {
    onOpenJourney,
    onOpenAgent,
    onOpenScout,
    onOpenQuiz,
    onOpenDraft,
    onOpenTimeTravel,
    onOpenSandbox,
  } = options;

  return [
    {
      id: "menu-journey",
      targetSelector: "#btn-mode-journey",
      title: "Career Journey",
      spokenTitle: "First up is Career Journey.",
      pageLabel: "Mode 1 · Player Career",
      description:
        "Live a full football career season by season. Each window, spend Action Points on training and deals, then click Kickoff / Resume or Sim to advance through matches, trophies, and World Cups.",
      highlights: [
        "Progression loop: Spend AP → Check Fitness & Contracts → Click Kickoff or Sim → Season Review.",
        "Switch between Streamlined (fast seasons) and Full Story (extra dilemmas & press moments).",
      ],
      spokenHighlights: [
        "The loop is simple: spend Action Points, check fitness and contracts, then hit Kickoff or Sim to play the season.",
        "Pick Streamlined for quick seasons, or Full Story for every dilemma and press moment.",
      ],
      placement: "top",
      action: {
        label: "Start Career Journey",
        onClick: onOpenJourney,
      },
    },
    {
      id: "menu-agent",
      targetSelector: "#btn-mode-agent-career",
      title: "Agent Career",
      spokenTitle: "Next is Agent Career.",
      pageLabel: "Mode 2 · Super-Agency Sim",
      description:
        "Run a streamlined 5-Workspace football agency with real era clubs, qualified cups, and the full layered match engine. Clear Priority Desk alerts, spend 3 weekly AP, and advance days, weeks, or seasons.",
      highlights: [
        "Progression loop: Clear Alerts → Spend 3 Weekly AP → Advance +1d/+1w or Sim Season.",
        "Pick an Opening Agency Mandate on New Game for a genuinely fresh roster and club universe.",
      ],
      spokenHighlights: [
        "Clear Priority Desk alerts, spend three weekly Action Points, then advance the calendar or simulate the season.",
        "Every new game lets you choose an Opening Agency Mandate with real era clubs and layered matches.",
      ],
      placement: "top",
      action: {
        label: "Open Agent Career",
        onClick: onOpenAgent,
      },
    },
    {
      id: "menu-scout",
      targetSelector: "#btn-mode-scout-career",
      title: "Scout Career",
      spokenTitle: "Here is Scout Career.",
      pageLabel: "Mode 3 · Football Recruitment Sim",
      description:
        "Start as a Beginner, Junior, Senior, or Chief Scout. Attend real fixtures, build 4-stage player dossiers through scouting fog-of-war, complete club briefs, and lead a scouting department.",
      highlights: [
        "Attend live matches, deepen dossiers, recommend targets, and ace transfer windows to unlock Chief Scout and Head of Recruitment.",
        "Reuses Football Legacy's full global player, club, and competition database.",
      ],
      spokenHighlights: [
        "Watch matches live, build out your player dossiers, and nail club assignments during transfer windows to earn promotions up to Head of Recruitment.",
        "Everything runs on Football Legacy's full global database of real clubs, players, and competitions.",
      ],
      placement: "top",
      action: onOpenScout
        ? {
            label: "Open Scout Career",
            onClick: onOpenScout,
          }
        : undefined,
    },
    {
      id: "menu-quiz",
      targetSelector: "#btn-mode-legacy-quiz",
      title: "Football Legacy Quiz",
      spokenTitle: "Over here is the Quiz Arena.",
      pageLabel: "Mode 4 · Trivia Arena",
      description:
        "Prove your football IQ across the 30-Stage Gauntlet, 20-tier Football Millionaire (€100 to €1M), Daily Cup, and 10 specialized mini-game challenges.",
      highlights: [
        "Features 450+ historical prompts, 5 realistic lifelines, and a Mastery Radar.",
      ],
      spokenHighlights: [
        "There are over four hundred fifty football history questions, five lifelines, and a Mastery Radar to track your strengths.",
      ],
      placement: "top",
      action: {
        label: "Enter Quiz Arena",
        onClick: onOpenQuiz,
      },
    },
    {
      id: "menu-draft",
      targetSelector: '[data-tour="menu-mode-draft"]',
      title: "Legend Draft",
      spokenTitle: "Next, check out Legend Draft.",
      pageLabel: "Mode 5 · Historical Drafting",
      description:
        "Draft your dream prospect attribute by attribute from iconic historical player seasons while stacking nation, club, and era Chemistry bonuses.",
      highlights: [
        "Includes a 15,000+ historical Player DB and instant career or Journey launch.",
      ],
      spokenHighlights: [
        "You can study the fifteen-thousand-plus player database anytime, then take your drafted star into a full career.",
      ],
      placement: "top",
      action: {
        label: "Start Legend Draft",
        onClick: onOpenDraft,
      },
    },
    {
      id: "menu-timetravel",
      targetSelector: '[data-tour="menu-mode-timetravel"]',
      title: "Time Traveler",
      spokenTitle: "Then we have Time Traveler.",
      pageLabel: "Mode 6 · 1950s–2020s What-Ifs",
      description:
        "Jump into curated historical sliding-doors scenarios or use the Custom Time Machine to place any legend into any club and era from 1950 to today.",
      highlights: [
        "Authentic era leagues, crests, cup formats, and real-life Wikipedia comparisons.",
      ],
      spokenHighlights: [
        "Every decade comes with authentic leagues, crests, and cup rules, plus a side-by-side comparison with real stats.",
      ],
      placement: "top",
      action: {
        label: "Explore Timelines",
        onClick: onOpenTimeTravel,
      },
    },
    {
      id: "menu-sandbox",
      targetSelector: '[data-tour="menu-mode-sandbox"]',
      title: "What-If Sandbox",
      spokenTitle: "Right beside it is the What-If Sandbox.",
      pageLabel: "Mode 7 · Custom Lab",
      description:
        "Design unlimited alternate football timelines: sculpt Peak OVR curves, boost individual stats, tune injury durability, and write custom consequences.",
      highlights: [
        "Opens right below on the Main Menu with a live OVR trajectory graph.",
      ],
      spokenHighlights: [
        "It opens right below on the main menu with an interactive trajectory graph you can shape yourself.",
      ],
      placement: "top",
      action: {
        label: "Open Sandbox Designer",
        onClick: onOpenSandbox,
      },
    },
    {
      id: "menu-saves-tools",
      targetSelector: '[data-tour="menu-saves-tools"]',
      title: "Save Slots & Era Utilities",
      spokenTitle: "Up here are your Save Slots and Era Tools.",
      pageLabel: "Tools · Saves, Sim Tester & DB",
      description:
        "Resume your active career, switch between multiple Save Slots, test OVR growth curves, or inspect authentic historical clubs.",
      callouts: [
        {
          id: "menu-saves-slot",
          label: "Saved Careers",
          targetSelector: '[data-tour="menu-saves-btn"]',
          detail: "Load, rename, or export multiple career save slots anytime.",
          spoken: "Saved Careers lets you load, rename, or back up your career slots.",
        },
        {
          id: "menu-sim-tester",
          label: "Test Season Sims",
          targetSelector: '[data-tour="menu-simtester-btn"]',
          detail: "Benchmark OVR and age progression without starting a full save.",
          spoken: "Test Season Sims lets you benchmark rating curves right away.",
        },
        {
          id: "menu-era-db",
          label: "1950–Today DB & Formats",
          targetSelector: '[data-tour="menu-eradb-btn"]',
          detail: "Verify real club crests, founding years, and cup formats by year.",
          spoken: "And the 1950-to-Today DB shows authentic clubs, crests, and cup rules for any year.",
        },
      ],
      placement: "bottom",
    },
    {
      id: "menu-archives",
      targetSelector: '[data-tour="menu-archives"]',
      title: "Playbook, Records & Replay",
      spokenTitle: "And finally, your Playbook and Archives.",
      pageLabel: "Archives · Guides & Replays",
      description:
        "Check full mechanics in the Field Guide or browse historic milestones in the World Records Book.",
      callouts: [
        {
          id: "menu-howtoplay",
          label: "How to Play & Guide",
          targetSelector: '[data-tour="menu-howtoplay-btn"]',
          detail: "Deep rules on training, chemistry bonuses, and GOAT paths.",
          spoken: "How to Play explains every mechanic, from chemistry bonuses to GOAT paths.",
        },
        {
          id: "menu-records",
          label: "World Records Book",
          targetSelector: '[data-tour="menu-records-btn"]',
          detail: "Browse legendary all-time football records and breakthroughs.",
          spoken: "And the World Records Book tracks football's greatest all-time milestones.",
        },
      ],
      placement: "top",
    },
  ];
}

export function buildCareerJourneySteps(options: {
  setHubTab: (tab: any) => void;
  hasLifestyle: boolean;
  hasInternational: boolean;
}): SpotlightStep[] {
  const { setHubTab, hasLifestyle, hasInternational } = options;

  const steps: SpotlightStep[] = [
    {
      id: "journey-timeline",
      targetSelector: '[data-tour="journey-timeline"]',
      title: "How a Season Progresses",
      spokenTitle: "At the top is your Season Timeline, showing how each year progresses.",
      pageLabel: "Step 1 · Campaign Flow",
      description:
        "Every season moves left to right: Pre-Season Hub → 1st Half → Winter Window → 2nd Half → Key Match → Season Review, then on to the next year.",
      callouts: [
        {
          id: "timeline-stages",
          label: "Season Stage Stepper",
          targetSelector: '[data-tour="journey-timeline-steps"]',
          detail: "Shows your current checkpoint so you always know what happens next when you click Kickoff or Sim.",
          spoken: "The stage stepper shows which checkpoint you are in right now, from Pre-Season through Winter, Key Match, and Review.",
        },
        {
          id: "timeline-pace",
          label: "Streamlined vs. Full Story",
          targetSelector: '[data-tour="journey-pace-toggle"]',
          detail: "Streamlined advances faster; Full Story pauses for extra dilemmas, press conferences, and transfer drama.",
          spoken: "Switch between Streamlined for faster seasons or Full Story for every extra dilemma and press moment.",
        },
      ],
      placement: "bottom",
      onEnter: () => setHubTab("overview"),
    },
    {
      id: "journey-header",
      targetSelector: '[data-tour="journey-header"]',
      title: "Spend AP, Check Deal, Then Advance",
      spokenTitle: "Right below is your Hub Header—this is where you prepare and advance the season.",
      pageLabel: "Step 2 · Prep & Advance Controls",
      description:
        "Use this bar every window: spend your AP first, inspect Contract/Era DB if needed, then press Kickoff / Resume Season or Sim to move play forward.",
      callouts: [
        {
          id: "hdr-ap",
          label: "1. Action Points (AP)",
          targetSelector: '[data-tour="journey-ap"]',
          detail: "Spend AP in Training, Agent, or International camps before playing—unused AP resets next window.",
          spoken: "First, spend your Action Points in Training or Agent Hub before simulating, because leftover points reset.",
        },
        {
          id: "hdr-contract",
          label: "2. Contract Button",
          targetSelector: '[data-tour="journey-contract-btn"]',
          detail: "Open contract renewals, release clauses, or Free Agency when your deal is down to its final year.",
          spoken: "Second, click Contract anytime to renew your deal or check transfer offers.",
        },
        {
          id: "hdr-db",
          label: "3. Era DB",
          targetSelector: '[data-tour="journey-era-db-btn"]',
          detail: "Inspect authentic clubs, crests, and qualified cup formats for your current season year.",
          spoken: "Era DB lets you check authentic clubs and competition rules for this season.",
        },
        {
          id: "hdr-kickoff-sim",
          label: "4. Kickoff / Resume & Sim (Advance Play)",
          targetSelector: '[data-tour="journey-kickoff-btn"]',
          detail: "Click Kickoff / Resume Season to progress stage-by-stage with key matches; click Sim beside it to fast-sim straight to Review.",
          spoken: "Finally, hit Kickoff or Resume Season to advance stage by stage, or click Sim right next to it to fast-simulate the rest of the year.",
        },
      ],
      placement: "bottom",
      onEnter: () => setHubTab("overview"),
    },
    {
      id: "journey-sidebar-utils",
      targetSelector: '[data-tour="journey-sidebar-utils"]',
      title: "Saves, Settings, Inbox & Exit",
      spokenTitle: "Here are your quick utility controls.",
      pageLabel: "Sidebar · Quick Controls",
      description:
        "Manage save slots, display options, club mail, and safe exits from this top-left strip.",
      callouts: [
        {
          id: "util-saves",
          label: "Saves",
          targetSelector: '[data-tour="journey-btn-saves"]',
          detail: "Switch career slots or create manual backups anytime.",
          spoken: "Saves lets you switch slots or back up your career.",
        },
        {
          id: "util-settings",
          label: "Settings",
          targetSelector: '[data-tour="journey-btn-settings"]',
          detail: "Adjust visual theme, currency, and era display options.",
          spoken: "Settings controls your theme and era display preferences.",
        },
        {
          id: "util-inbox",
          label: "Inbox",
          targetSelector: '[data-tour="journey-btn-inbox"]',
          detail: "A red dot alerts you to unread agent, sponsor, or club mail.",
          spoken: "Inbox shows unread messages from your club, agent, and sponsors.",
        },
        {
          id: "util-exit",
          label: "Exit",
          targetSelector: '[data-tour="journey-btn-exit"]',
          detail: "Flushes your latest autosave before returning to the Main Menu.",
          spoken: "And Exit always flushes your autosave before returning to the menu.",
        },
      ],
      placement: "right",
      onEnter: () => setHubTab("overview"),
    },
    {
      id: "journey-dossier",
      targetSelector: '[data-tour="journey-dossier"]',
      title: "Active Dossier & Live Gauges",
      spokenTitle: "This sidebar card tracks your Player Dossier.",
      pageLabel: "Sidebar · Player Profile",
      description:
        "Monitor your rating ceiling, club standing, and four daily condition bars at a glance.",
      callouts: [
        {
          id: "dossier-ovr",
          label: "OVR / POT Rating",
          targetSelector: '[data-tour="journey-dossier-ovr"]',
          detail: "Your current Overall rating next to your Potential ceiling.",
          spoken: "Up top is your current Overall next to your Potential ceiling.",
        },
        {
          id: "dossier-status",
          label: "League Avg · Club XI · Role",
          targetSelector: '[data-tour="journey-dossier-club-status"]',
          detail: "Shows if your OVR earns Starting XI minutes or a rotational role.",
          spoken: "Here you can compare your rating against the League Average and Club Eleven to see your squad role.",
        },
        {
          id: "dossier-gauges",
          label: "Condition Gauges",
          targetSelector: '[data-tour="journey-dossier-gauges"]',
          detail: "Keep Fitness above 50% to avoid injuries and Manager Rel. high for starts.",
          spoken: "Keep Fitness above fifty percent to prevent injuries, and keep Manager Relationship high to protect your starting spot.",
        },
      ],
      placement: "right",
      onEnter: () => setHubTab("overview"),
    },
    {
      id: "journey-fast-sim",
      targetSelector: '[data-tour="journey-fast-sim"]',
      title: "Simulate Season Control",
      spokenTitle: "When you are ready to play matches, use this Matchday box.",
      pageLabel: "Sidebar · Match Kick-Off",
      description:
        "Once your Action Points are spent, choose between interactive pacing or an instant full-season sim.",
      callouts: [
        {
          id: "fastsim-kickoff",
          label: "Kickoff / Resume Season",
          targetSelector: '[data-tour="journey-sidebar-kickoff"]',
          detail: "Advances into the next match half with key matches, scenarios, and press moments.",
          spoken: "Kickoff or Resume Season moves into the next half with live matches and story moments.",
        },
        {
          id: "fastsim-full",
          label: "Simulate Season",
          targetSelector: '[data-tour="journey-sidebar-sim"]',
          detail: "Simulates the remaining fixtures straight through to Season Review.",
          spoken: "Or hit Simulate Season to run the remaining fixtures straight to the review.",
        },
      ],
      placement: "right",
      onEnter: () => setHubTab("overview"),
    },
    {
      id: "journey-attrs",
      targetSelector: '[data-tour="journey-attrs"]',
      title: "Live Attributes Tracker",
      spokenTitle: "Right underneath is your Live Attributes Tracker.",
      pageLabel: "Sidebar · 6-Group Ratings",
      description:
        "Every training drill updates these ratings immediately so you can see progress without leaving the hub.",
      callouts: [
        {
          id: "attrs-grid",
          label: "6 Core Attribute Groups",
          targetSelector: '[data-tour="journey-attrs-grid"]',
          detail: "Tracks live PAC, SHO, PAS, DRI, DEF, and PHY totals as you train and age.",
          spoken: "The six core tiles update live after every training drill.",
        },
        {
          id: "attrs-detail",
          label: "Detailed Breakdown Toggle",
          targetSelector: '[data-tour="journey-attrs-detail-btn"]',
          detail: "Click Detailed to inspect all 29 individual sub-attributes underneath.",
          spoken: "Click Detailed anytime to expand all twenty-nine individual sub-attributes.",
        },
      ],
      placement: "right",
      onEnter: () => setHubTab("overview"),
    },
    {
      id: "journey-overview",
      targetSelector: '[data-tour="journey-tab-overview"]',
      title: "Season Overview",
      pageLabel: "Tab 1 · Overview",
      description:
        "Your campaign briefing: club context, tactical style, Manager Trust, remaining Action Points, and shortcut cards to jump directly into pending business.",
      highlights: [
        "Check here first each window to spot expiring contracts or unread priorities.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("overview"),
    },
    {
      id: "journey-training",
      targetSelector: '[data-tour="journey-tab-training"]',
      title: "Training & Development",
      pageLabel: "Tab 2 · Training",
      description:
        "Spend your Action Points (AP) on technical & physical drills, weak-foot upgrades, secondary position retraining, recovery sessions, and Playstyle unlocks.",
      highlights: [
        "Intense drills grow stats faster but drain Fitness—mix in recovery to prevent injuries.",
        "Unlocking Playstyles gives tangible match-engine performance boosts.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("training"),
    },
    {
      id: "journey-agent",
      targetSelector: '[data-tour="journey-tab-agent"]',
      title: "Agent Hub",
      pageLabel: "Tab 3 · Representation",
      description:
        "Work with your representative to demand contract extensions, pitch brand endorsements, leak transfer rumors to spark club interest, or mount press crisis defense.",
      highlights: [
        "Upgrade to higher-reputation super-agents for stronger wage multipliers and elite club access.",
        "Warning: leaking rumors or demanding a transfer list hurts Manager Trust.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("agent"),
    },
    {
      id: "journey-market",
      targetSelector: '[data-tour="journey-tab-transfer_market"]',
      title: "Contracts & Transfer Market",
      pageLabel: "Tab 4 · Market & Deals",
      description:
        "Inspect your salary, release clause, performance bonuses, and incoming bids. Negotiate renewals with your club, review transfer offers, or enter Free Agency.",
      highlights: [
        "Entering your final contract year lets rival clubs approach you on Bosman free deals.",
        "Compare club prestige, squad OVR, and guaranteed role before signing.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("transfer_market"),
    },
    {
      id: "journey-sponsors",
      targetSelector: '[data-tour="journey-tab-sponsors"]',
      title: "Commercial Sponsors",
      pageLabel: "Tab 5 · Endorsements",
      description:
        "Sign boot contracts, kit endorsements, and global brand partnerships that grow your Bank balance and global Aura.",
      highlights: [
        "A number badge on this tab alerts you whenever fresh sponsor offers arrive.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("sponsors"),
    },
    {
      id: "journey-media",
      targetSelector: '[data-tour="journey-tab-interviews"]',
      title: "Media & Press Conferences",
      pageLabel: "Tab 6 · Interviews",
      description:
        "Respond to journalist questions and transfer speculation. Every answer shapes fan support, dressing-room harmony, Manager Trust, and your media persona.",
      highlights: [
        "Humble answers protect team chemistry; bold quotes fuel Aura and headlines.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("interviews"),
    },
    {
      id: "journey-social",
      targetSelector: '[data-tour="journey-tab-social"]',
      title: "Live Social Feed",
      pageLabel: "Tab 7 · Fan & Media Pulse",
      description:
        "Read reactive fan posts, pundit hot takes, and breaking headlines triggered by your match ratings, goals, awards, and transfer sagas.",
      highlights: [
        "Great for tracking how public perception shifts across every chapter of your career.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("social"),
    },
    {
      id: "journey-assets",
      targetSelector: '[data-tour="journey-tab-assets"]',
      title: "Wealth & Elite Assets",
      pageLabel: "Tab 8 · Investments",
      description:
        "Put your Bank balance to work by acquiring real estate, commercial businesses, luxury collections, and charitable foundations.",
      highlights: [
        "Businesses and investments generate compounding passive income every single season.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("assets"),
    },
  ];

  if (hasLifestyle) {
    steps.push({
      id: "journey-lifestyle",
      targetSelector: '[data-tour="journey-tab-lifestyle"]',
      title: "Off-Pitch Lifestyle",
      pageLabel: "Tab 9 · Personal Life",
      description:
        "Manage personal relationships, family milestones, and off-pitch life choices that influence happiness, morale, and media attention.",
      highlights: [
        "Balancing personal stability with fame helps sustain peak consistency.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("lifestyle"),
    });
  }

  steps.push(
    {
      id: "journey-lookbook",
      targetSelector: '[data-tour="journey-tab-lookbook"]',
      title: "Avatar Studio",
      pageLabel: "Customization · Lookbook",
      description:
        "Update your player's hairstyle, beard, accessories, and era look at any stage of your career—your club jersey and sponsor update automatically.",
      highlights: [
        "Refresh your look from teenage wonderkid to seasoned veteran icon.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("lookbook"),
    },
    {
      id: "journey-fut-card",
      targetSelector: '[data-tour="journey-tab-player_card"]',
      title: "Dynamic FUT Card",
      pageLabel: "Collectible · Career Card",
      description:
        "Inspect your collectible career card as it evolves dynamically with your live OVR, club crest, position, nationality, and seasonal award tiers.",
      highlights: [
        hasInternational
          ? "Notice the International tab next to this one—a national tournament is active this year!"
          : "During World Cup and Continental Cup years, an International tab also unlocks right beside this.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("player_card"),
    },
  );

  if (hasInternational) {
    steps.push({
      id: "journey-international",
      targetSelector: '[data-tour="journey-tab-international"]',
      title: "International Tournament",
      pageLabel: "National Duty · Cup Year",
      description:
        "Represent your country in the World Cup or Continental Championship—track group stages, knockout brackets, and chase the ultimate GOAT legacy boost.",
      highlights: [
        "Winning the World Cup grants a massive career legacy and GOAT score multiplier.",
      ],
      placement: "bottom",
      onEnter: () => setHubTab("international"),
    });
  }

  return steps;
}

export function buildAgentCareerSteps(options: {
  navigateToTab: (tab: any) => void;
}): SpotlightStep[] {
  const { navigateToTab } = options;

  return [
    {
      id: "agent-flow-bar",
      targetSelector: '[data-tour="agent-flow-bar"]',
      title: "Your Live 4-Step Game Flow Bar (Never Get Stuck!)",
      spokenTitle: "Right at the top of your workspace is the Live 4-Step Game Flow Bar—follow it anytime you wonder what to do next.",
      pageLabel: "Step 1 · How to Play & Game Flow",
      description:
        "Agent Career runs on a simple 4-step loop: (1) Sign Clients → (2) Attend Matches & Check Tier 1–6 Tables → (3) Negotiate Deals → (4) Advance Calendar. This bar always highlights your exact next step with a one-click button, plus a full How to Play guide.",
      highlights: [
        "Started with 0 clients? Click the recommended action button to jump straight to Prospects and pitch your first lower-league player.",
        "Out of Action Points (0 AP)? Click Advance +1 Day or +1 Week to simulate real league matchdays and instantly refill AP.",
      ],
      placement: "bottom",
      onEnter: () => navigateToTab("DASHBOARD"),
    },
    {
      id: "agent-header",
      targetSelector: '[data-tour="agent-header"]',
      title: "Agency Command Bar & Time Controls",
      spokenTitle: "At the top is your Agency Command Bar, where you track funds and advance time.",
      pageLabel: "Step 2 · Capital, AP & Time",
      description:
        "Check your liquid Capital, Reputation, and weekly Action Points here, then advance the calendar whenever you are ready for new bids, real matchday results, and scout reports.",
      callouts: [
        {
          id: "agent-kpi",
          label: "Capital · Rep · Weekly AP",
          targetSelector: '[data-tour="agent-kpi-strip"]',
          detail: "Tracks liquid funds, Reputation (0–100), and how many of your 3 weekly Action Points remain.",
          spoken: "Here is your liquid capital, reputation score, and remaining weekly Action Points.",
        },
        {
          id: "agent-time",
          label: "+1d / +1w Time Stepper (How to Progress)",
          targetSelector: '[data-tour="agent-time-strip"]',
          detail: "Click +1d or +1w to simulate round-robin matchdays across Tiers 1–6, trigger transfer bids, and refill AP.",
          spoken: "Click plus one day or plus one week to simulate real league matchdays, trigger transfer bids, and refill Action Points.",
        },
        {
          id: "agent-handbook",
          label: "Agent Playbook",
          targetSelector: '#btn-open-agent-handbook',
          detail: "Open the interactive How to Play & Game Flow guide anytime.",
          spoken: "And click the book icon anytime to open the How to Play guide.",
        },
      ],
      placement: "bottom",
      onEnter: () => navigateToTab("DASHBOARD"),
    },
    {
      id: "agent-playbook",
      targetSelector: '[data-tour="agent-playbook"]',
      title: "Your 3-Step Cycle Playbook (Start Here!)",
      spokenTitle: "Right on your Desk is the 3-Step Cycle Playbook—follow it every week to progress effortlessly.",
      pageLabel: "Step 2 · Weekly Progression Loop",
      description:
        "Whenever you aren't sure what to do next, follow these three cards left to right: clear alerts, spend your AP with one-click actions, then step time or simulate the season.",
      highlights: [
        "1. Clear Priority Desk → handle urgent crises, bids, and expiring contracts.",
        "2. Spend Weekly AP → click Meet Client, Call Club, or Watch Live directly from Card 2.",
        "3. Advance & Grow → click +1 Day, +1 Week, or Sim Season directly from Card 3.",
      ],
      spokenHighlights: [
        "First, clear urgent alerts on your Priority Desk.",
        "Second, spend your weekly Action Points using the one-click buttons right inside card two.",
        "Third, hit plus one day, plus one week, or Sim Season to move forward and watch your agency grow.",
      ],
      placement: "bottom",
      onEnter: () => navigateToTab("DASHBOARD"),
    },
    {
      id: "agent-priority-desk",
      targetSelector: '[data-tour="agent-priority-desk"]',
      title: "Priority Desk & Urgent Alerts",
      spokenTitle: "Right underneath is your Priority Desk.",
      pageLabel: "Step 3 · Protect Roster & Close Deals",
      description:
        "Live Crisis Alerts, expiring client contracts, and active club bids surface here automatically with one-click shortcuts so nothing slips past you.",
      highlights: [
        "Resolving red alerts early keeps Client Trust high and stops rival agencies from poaching stars.",
      ],
      placement: "top",
      onEnter: () => navigateToTab("DASHBOARD"),
    },
    {
      id: "agent-license-advance",
      targetSelector: '[data-tour="agent-header"]',
      title: "FIFA License & Advance Season",
      spokenTitle: "Up top are your FIFA License exam and Advance Season buttons.",
      pageLabel: "Step 4 · Unlock Slots & Sim Year",
      description:
        "Pass higher FIFA License exams to legally expand your roster and commission cap, and click Advance Season when you want to wrap up the campaign and tally real league, cup, and continental trophies.",
      callouts: [
        {
          id: "agent-license-btn",
          label: "FIFA License Exam",
          targetSelector: '#btn-open-agent-licensing',
          detail: "Pass exams to unlock more client slots and raise your maximum legal FFAR commission cut.",
          spoken: "Click License to take FIFA exams that expand your client slots and commission cap.",
        },
        {
          id: "agent-advance-btn",
          label: "Advance Season",
          targetSelector: '#btn-advance-season',
          detail: "Simulates the full campaign with the layered match engine, real league tables, domestic cups, and qualified continental tournaments.",
          spoken: "Hit Advance Season to simulate the campaign with real league finishes, domestic cups, and qualified continental competitions.",
        },
      ],
      placement: "bottom",
      onEnter: () => navigateToTab("DASHBOARD"),
    },
    {
      id: "agent-nav-workspaces",
      targetSelector: '[data-tour="agent-nav-rail"]',
      title: "5 Streamlined Workspaces",
      spokenTitle: "On the left are your five streamlined Workspaces.",
      pageLabel: "Step 5 · Workspace Navigation",
      description:
        "All agency operations are grouped into 5 focused hubs—Desk, Clients, Market, Scouting, and Agency—with live badges whenever something needs your attention.",
      callouts: [
        {
          id: "agent-cal-tab",
          label: "Calendar & Inbox (Desk)",
          targetSelector: '#tab-inbox',
          detail: "Read club inquiries, client warnings, and track upcoming Summer & Winter transfer windows.",
          spoken: "Inside Desk, check Inbox and Calendar for club inquiries and window dates.",
        },
        {
          id: "agent-roster-tab",
          label: "Clients Workspace",
          targetSelector: '#tab-roster',
          detail: "Manage client dossiers, contract renewals, and commercial brand sponsorships.",
          spoken: "Clients holds your player roster, contract extensions, and brand sponsors.",
        },
      ],
      placement: "right",
      onEnter: () => navigateToTab("ROSTER"),
    },
    {
      id: "agent-transfers",
      targetSelector: '#tab-transfers, [data-tour="agent-nav-rail"]',
      title: "Market Workspace: Transfers & Real Clubs",
      spokenTitle: "Next is the Market Workspace for transfers and club contacts.",
      pageLabel: "Workspace 3 · Market & Clubs",
      description:
        "Negotiate bids and Deadline Day swaps in Transfers, and build Sporting Director rapport across Football Legacy's real era-adjusted global club database in Clubs.",
      callouts: [
        {
          id: "agent-transfers-tab",
          label: "Transfer Desk",
          targetSelector: '#tab-transfers',
          detail: "Haggle transfer fees, wages, and your FFAR cut in live Boardroom talks.",
          spoken: "Use Transfer Desk to negotiate bids, wages, and your agency cut in the boardroom.",
        },
        {
          id: "agent-clubs-tab",
          label: "Club Network",
          targetSelector: '#tab-clubs',
          detail: "Filter real clubs across Top 5 Europe, Lower Divisions, Americas, Asia & Africa to pitch clients.",
          spoken: "And open Club Network to contact real clubs across every league and continent.",
        },
      ],
      placement: "right",
      onEnter: () => navigateToTab("TRANSFERS"),
    },
    {
      id: "agent-scouting-matches",
      targetSelector: '[data-tour="agent-matches-subtabs"], [data-tour="agent-nav-rail"]',
      title: "Real Tier 1–6 Schedules, Lower Divisions & Live Standings",
      spokenTitle: "In Matches, you can attend VIP Box games or browse live standings and schedules across 35 divisions from Tier 1 down to Tier 6.",
      pageLabel: "Workspace 4 · Matches & Live Pyramid",
      description:
        "Switch between your Client & Scouting Fixtures and League Tables & All Divisions (Tier 1–6)—covering Premier League down to National League North/South, Segunda Federación, Regionalliga, Serie D, and National 2.",
      highlights: [
        "Every division plays a real double round-robin Matchday 1–38 schedule that simulates as you advance the calendar.",
        "Scores from matches you attend in the VIP Box lock straight into the official league table.",
      ],
      placement: "bottom",
      onEnter: () => navigateToTab("MATCHES"),
    },
    {
      id: "agent-empire",
      targetSelector: '#tab-headquarters, [data-tour="agent-nav-rail"]',
      title: "Agency Workspace: HQ, Rivals & Legacy",
      spokenTitle: "Finally, your Agency Workspace tracks upgrades and global rankings.",
      pageLabel: "Workspace 5 · Empire & Capacity",
      description:
        "Reinvest commission profits into HQ departments (Office, Scouting, Legal, Marketing, Analytics, Recruitment), climb past Rival Agencies on the Leaderboard, and track your Hall of Deals.",
      highlights: [
        "Watch Agency Capacity at the bottom of this rail—pass FIFA exams whenever your roster fills up.",
      ],
      placement: "right",
      onEnter: () => navigateToTab("HEADQUARTERS"),
    },
  ];
}

export function buildDraftSteps(): SpotlightStep[] {
  return [
    {
      id: "draft-header",
      targetSelector: '[data-tour="draft-header"]',
      title: "Prospect OVR, Archetype & Chem Meter",
      pageLabel: "Step 1 · Scouting Profile",
      description:
        "Watch your custom prospect take shape across live rating and chemistry indicators.",
      callouts: [
        {
          id: "draft-ovr",
          label: "Live OVR Badge",
          targetSelector: '[data-tour="draft-ovr-badge"]',
          detail: "Updates after every pick—draft attributes suited to your position to maximize it.",
          spoken: "This badge shows your live overall rating as you assemble each stat.",
        },
        {
          id: "draft-chem",
          label: "Chem Meter",
          targetSelector: '[data-tour="draft-chem-meter"]',
          detail: "Tracks draft completion and nation, club, and era Chemistry synergy.",
          spoken: "The Chem Meter tracks your draft progress and Chemistry bonuses.",
        },
      ],
      placement: "bottom",
    },
    {
      id: "draft-controls",
      targetSelector: '[data-tour="draft-controls"]',
      title: "Active Attribute Pick & 15,000+ DB",
      pageLabel: "Step 2 · Round Controls",
      description:
        "See which attribute is up next and use the reference tools right beside it.",
      callouts: [
        {
          id: "draft-db",
          label: "Player DB (15,000+)",
          targetSelector: '[data-tour="draft-db-btn"]',
          detail: "Browse real historical player seasons anytime to plan upcoming picks.",
          spoken: "Open Player DB anytime to check real historical player seasons before picking.",
        },
        {
          id: "draft-exit",
          label: "Exit Draft",
          targetSelector: '[data-tour="draft-exit-btn"]',
          detail: "Return to the Main Menu if you want to change your player position or setup.",
          spoken: "Or hit Exit Draft to go back and adjust your position setup.",
        },
      ],
      placement: "bottom",
    },
    {
      id: "draft-cards",
      targetSelector: '[data-tour="draft-cards"]',
      title: "Click a Legend Card to Advance Rounds",
      spokenTitle: "Click any legend card here to lock in the current attribute and advance to the next round.",
      pageLabel: "Step 3 · How to Progress",
      description:
        "Each click drafts that legend's highlighted attribute into your prospect and automatically deals the next round's pool. Chain matching nations, clubs, or eras for extra Chemistry OVR.",
      highlights: [
        "Shared nation, club, or era links add bonus Chemistry OVR on top of raw drafted stats.",
        "Complete all attribute rounds to unlock the Launch Career screen automatically.",
      ],
      placement: "top",
    },
    {
      id: "draft-summary",
      targetSelector: '[data-tour="draft-summary"]',
      title: "Blueprint & Launch Into Career Play",
      spokenTitle: "Watch your blueprint fill up here—once the final round finishes, launch straight into a career.",
      pageLabel: "Step 4 · Finish & Launch",
      description:
        "Track every completed pick, your live positional rating, and active Chemistry links. Once the last round is drafted, click Launch Career Journey (manual control) or Instant 20-Year Simulation.",
      highlights: [
        "Finished prospects can also be archived permanently in your Hall of Fame museum.",
      ],
      placement: "top",
    },
  ];
}

export function buildTimeTravelSteps(options: {
  setActiveTab: (tab: "curated" | "custom") => void;
}): SpotlightStep[] {
  const { setActiveTab } = options;

  return [
    {
      id: "tt-tabs",
      targetSelector: '[data-tour="tt-tabs"]',
      title: "Curated Timelines vs. Time Machine",
      pageLabel: "Page 1 · Mode Switcher",
      description:
        "Switch between handcrafted football what-ifs and the open historical builder.",
      callouts: [
        {
          id: "tt-curated",
          label: "Curated Scenarios",
          targetSelector: '[data-tour="tt-curated-btn"]',
          detail: "Jump straight into iconic sliding-doors scenarios from the 1950s to 2020s.",
          spoken: "Curated drops you into handcrafted what-if scenarios from any decade.",
        },
        {
          id: "tt-custom",
          label: "Custom Time Machine",
          targetSelector: '[data-tour="tt-custom-btn"]',
          detail: "Send any legend to any club and arrival year with authentic era rules.",
          spoken: "Custom Time Machine lets you place any legend into any club and year.",
        },
      ],
      placement: "bottom",
      onEnter: () => setActiveTab("curated"),
    },
    {
      id: "tt-filters",
      targetSelector: '[data-tour="tt-filters"]',
      title: "Era, Theme & Randomize Filters",
      pageLabel: "Page 2 · Archive Search",
      description:
        "Filter timelines by decade or theme, search a legend, or roll a surprise scenario.",
      callouts: [
        {
          id: "tt-surprise",
          label: "Surprise Me Button",
          targetSelector: '[data-tour="tt-surprise-btn"]',
          detail: "Instantly picks a random curated historical scenario to preview.",
          spoken: "Click Surprise Me whenever you want a random scenario picked for you.",
        },
      ],
      placement: "bottom",
      onEnter: () => setActiveTab("curated"),
    },
    {
      id: "tt-dossier",
      targetSelector: '[data-tour="tt-dossier"]',
      title: "Inspect Dossier & Launch Timestream",
      spokenTitle: "Review the legend's dossier here, then click Launch Timestream at the bottom to start playing.",
      pageLabel: "Step 3 · Review & Start Play",
      description:
        "Verify arrival OVR, Peak Potential, 6-stat profile, and optional Quick Overrides, then press the Launch button below to enter play.",
      callouts: [
        {
          id: "tt-launch-callout",
          label: "Launch Timestream Button",
          targetSelector: '[data-tour="tt-launch-btn"]',
          detail: "Click here to pick Career Journey (play season by season) or Instant Career Sim and track progress vs. real history.",
          spoken: "Click Launch Timestream right here to choose between playing manually in Career Journey or running an instant career simulation.",
        },
      ],
      placement: "left",
      onEnter: () => setActiveTab("curated"),
    },
    {
      id: "tt-custom",
      targetSelector: '[data-tour="tt-custom-builder"]',
      title: "Custom Time Machine & Launch",
      spokenTitle: "Or switch to the Custom Time Machine to send any legend to any club and launch.",
      pageLabel: "Step 4 · Custom Paradox & Launch",
      description:
        "Choose any player, destination club, arrival year, and age, preview their projected OVR trajectory, and press Launch Custom Timestream to start.",
      callouts: [
        {
          id: "tt-custom-launch-callout",
          label: "Launch Custom Timestream",
          targetSelector: '[data-tour="tt-custom-launch-btn"]',
          detail: "Starts your custom timeline in Career Journey or Instant Sim with full real-life stat comparison at retirement.",
          spoken: "Once your custom setup looks right, click Launch Custom Timestream to begin your alternate career.",
        },
      ],
      placement: "top",
      onEnter: () => setActiveTab("custom"),
    },
  ];
}

export function buildSandboxSteps(): SpotlightStep[] {
  return [
    {
      id: "sandbox-identity",
      targetSelector: '[data-tour="sandbox-identity"]',
      title: "1. Pick Player, Club & Starting Year",
      spokenTitle: "Step one: pick any player, destination club, and starting year.",
      pageLabel: "Step 1 · Scenario Identity",
      description:
        "Select any real legend or custom prospect, choose their club and arrival year, and set a theme—or hit Randomize for an instant starting idea.",
      highlights: [
        "Real players automatically load their authentic career stats so you can compare results at retirement.",
      ],
      placement: "bottom",
    },
    {
      id: "sandbox-curve",
      targetSelector: '[data-tour="sandbox-curve"]',
      title: "2. Sculpt the OVR Curve",
      spokenTitle: "Step two: shape their rating curve across their career.",
      pageLabel: "Step 2 · Career Arc",
      description:
        "Choose a preset (Early Peak, Late Bloomer, Longevity GOAT, or Standard) and drag the Peak OVR slider to see Launch OVR, Peak OVR, and Prime Span update live.",
      highlights: [
        "The curve directly drives how fast your player rises and how long they stay world-class.",
      ],
      placement: "top",
    },
    {
      id: "sandbox-boosts",
      targetSelector: '[data-tour="sandbox-boosts"]',
      title: "3. Tune Attributes & Durability",
      spokenTitle: "Step three: dial in their attribute boosts and injury durability.",
      pageLabel: "Step 3 · Attribute Sliders",
      description:
        "Adjust Dribbling, Finishing, Pace, Passing, Vision, Strength, Injury Risk, Longevity, and Clutch Factor to match your what-if story.",
      highlights: [
        "Lowering Injury Risk and raising Longevity helps icons keep winning trophies into their late 30s.",
      ],
      placement: "top",
    },
    {
      id: "sandbox-launch",
      targetSelector: '[data-tour="sandbox-launch"]',
      title: "4. Launch Into Live Play or Instant Sim",
      spokenTitle: "Step four: click Launch right here to play your scenario live or simulate the full career.",
      pageLabel: "Step 4 · Start & Progress",
      description:
        "Press the Launch button here to open the Scenario Preview, where you can either Run Instant Career Sim (view every season immediately) or Launch Career Journey (train, negotiate, and play season by season).",
      highlights: [
        "At retirement, compare your alternate career side-by-side against real football history.",
      ],
      placement: "top",
    },
  ];
}

export function buildQuizSteps(): SpotlightStep[] {
  return [
    {
      id: "quiz-rank",
      targetSelector: '[data-tour="quiz-hero"]',
      title: "Football IQ & Prestige Rank",
      pageLabel: "Section 1 · Progression",
      description:
        "Every correct answer across 450+ curated prompts earns Football IQ points, promoting you through ranks all the way to Immortal Legend with auto-saved streaks.",
      highlights: [
        "Track exact IQ points remaining to your next prestige rank in the card on the right.",
      ],
      placement: "bottom",
    },
    {
      id: "quiz-quick-actions",
      targetSelector: '[data-tour="quiz-quick-actions"]',
      title: "Daily Cup, Mastery Radar & Badges",
      pageLabel: "Section 2 · Daily & Analytics",
      description:
        "Use these quick-access cards for daily bonus IQ, category analytics, and unlockable trophies.",
      callouts: [
        {
          id: "quiz-daily",
          label: "Daily Challenge",
          targetSelector: '[data-tour="quiz-daily-btn"]',
          detail: "Refreshes every calendar day with a new prompt set for bonus XP & IQ.",
          spoken: "Daily Challenge refreshes every day with a new question set for bonus IQ.",
        },
        {
          id: "quiz-mastery",
          label: "Football IQ & Stats",
          targetSelector: '[data-tour="quiz-mastery-btn"]',
          detail: "Inspect your accuracy across eras, competitions, and tactics on the Mastery Radar.",
          spoken: "Football IQ and Stats opens your Mastery Radar across eras and tactics.",
        },
        {
          id: "quiz-badges",
          label: "Hall of Badges",
          targetSelector: '[data-tour="quiz-badges-btn"]',
          detail: "View earned achievement trophies and milestone requirements.",
          spoken: "And Hall of Badges displays every trophy you have unlocked.",
        },
      ],
      placement: "bottom",
    },
    {
      id: "quiz-gauntlet",
      targetSelector: '[data-tour="quiz-gauntlet"], [data-tour="quiz-modes"]',
      title: "30-Stage Football Gauntlet",
      spokenTitle: "Click Gauntlet to take on thirty escalating stages with three lives.",
      pageLabel: "Mode 1 · How to Progress",
      description:
        "Click to start Stage 1 and climb through 6 difficulty tiers (Rookie → Immortal Legend) with 3 lives. After each answer, read the historical dossier and tap Next Question to advance.",
      highlights: [
        "Chaining streaks multiplies Football IQ gains and unlocks tier badges.",
      ],
      placement: "top",
    },
    {
      id: "quiz-millionaire",
      targetSelector: '[data-tour="quiz-millionaire"], [data-tour="quiz-modes"]',
      title: "Football Millionaire (€1M Ladder)",
      spokenTitle: "Click Football Millionaire to climb twenty prize tiers toward one million euros.",
      pageLabel: "Mode 2 · Lifelines & Safe Nets",
      description:
        "Lock in answers to climb from €100 to €1,000,000 with guaranteed Safe Nets at €1k, €32k, and €300k. Spend your 5 lifelines on tough rounds, or click Walk Away anytime to bank your winnings.",
      highlights: [
        "Save VAR Review and Ask The Legend for the €64k+ championship tiers.",
      ],
      placement: "top",
    },
    {
      id: "quiz-challenges",
      targetSelector: '[data-tour="quiz-challenges"], [data-tour="quiz-modes"]',
      title: "10 Specialized Football Challenges",
      spokenTitle: "Or pick any of the ten mini-game challenges right here.",
      pageLabel: "Mode 3 · Pick & Play",
      description:
        "Open the vault to play Who Am I?, Career Path deduction, Head-to-Head Stat Comparison, Higher/Lower Streak, Transfer Market, and 60-Sec Typing Sprint.",
      highlights: [
        "Every completed run banks Football IQ, builds streaks, and fills your Mastery Radar.",
      ],
      placement: "top",
    },
  ];
}

export interface TabTourConfig {
  id: import("../../utils/tutorials").TutorialId;
  title: string;
  steps: SpotlightStep[];
}

export function getJourneyTabTourConfig(tab: string): TabTourConfig | null {
  switch (tab) {
    case "training":
      return {
        id: "journey_tab_training",
        title: "Training Hub Guide",
        steps: [
          {
            id: "jtab-train-telemetry",
            targetSelector: '[data-tour="training-telemetry"]',
            title: "AP System, Position & Specialist Cap",
            pageLabel: "Training · Session Limits",
            description:
              "Check your training budget, rulebook, and fitness balance right here before picking drills.",
            callouts: [
              {
                id: "train-res-bar",
                label: "AP · Capital · Specialists",
                targetSelector: '[data-tour="training-resource-bar"]',
                detail: "Shows remaining AP, Bank Capital, and your seasonal Specialist cap (2 max).",
                spoken: "This bar tracks your Action Points, Capital, and Specialist hire limit.",
              },
              {
                id: "train-rules",
                label: "Rules & Balance",
                targetSelector: '[data-tour="training-rules-btn"]',
                detail: "Inspect drill adaptation, soft-caps, and injury thresholds anytime.",
                spoken: "Click Rules and Balance anytime to inspect soft caps and injury thresholds.",
              },
              {
                id: "train-status",
                label: "Fitness · Trust · Session Gains",
                targetSelector: '[data-tour="training-status-cards"]',
                detail: "Keep Match Fitness above 50% and track live Manager Trust & +ATTR gains.",
                spoken: "And these three cards track Match Fitness, Manager Trust, and total gains this session.",
              },
            ],
            placement: "bottom",
          },
          {
            id: "jtab-train-subtabs",
            targetSelector: '[data-tour="training-subtabs"]',
            title: "Drills, Weak Foot, Playstyles & Specialists",
            pageLabel: "Training · Discipline Switcher",
            description:
              "Switch across six training disciplines depending on whether you want raw stats, traits, or recovery.",
            callouts: [
              {
                id: "train-tab-club",
                label: "Club Training",
                targetSelector: '[data-tour="training-tab-ap"]',
                detail: "Spend AP on core physical, shooting, passing, and defending drills.",
                spoken: "Club Training spends Action Points on your core player attributes.",
              },
              {
                id: "train-tab-spec",
                label: "Specialist Training",
                targetSelector: '[data-tour="training-tab-private"]',
                detail: "Hire private coaches using Capital + AP for bigger rating spikes.",
                spoken: "Specialist Training uses Capital and Action Points for bigger rating jumps.",
              },
              {
                id: "train-tab-ps",
                label: "Playstyle Evolution",
                targetSelector: '[data-tour="training-tab-playstyles"]',
                detail: "Unlock signature traits that boost match-engine performance.",
                spoken: "Playstyle Evolution unlocks signature traits that boost your match-engine output.",
              },
              {
                id: "train-tab-med",
                label: "Medical & Rehab",
                targetSelector: '[data-tour="training-tab-medical"]',
                detail: "Recover Fitness and heal active injuries before matchday.",
                spoken: "And Medical and Rehab helps restore fitness or treat active injuries.",
              },
            ],
            placement: "bottom",
          },
          {
            id: "jtab-train-content",
            targetSelector: '[data-tour="training-content"], [data-tour="journey-tab-body"]',
            title: "Run Sessions & Watch Live Gains",
            pageLabel: "Training · Action Cards",
            description:
              "Click any available drill card to apply instant stat gains—your sidebar Attributes Tracker and OVR update right away.",
            highlights: [
              "Repeatedly running the same drill in one season yields slightly smaller gains.",
            ],
            placement: "top",
          },
        ],
      };

    case "agent":
      return {
        id: "journey_tab_agent",
        title: "Agent Hub Guide",
        steps: [
          {
            id: "jtab-agent-banner",
            targetSelector: '[data-tour="agent-banner"], [data-tour="journey-tab-body"]',
            title: "Your Representative & Commission Rate",
            pageLabel: "Agent Hub · Representation",
            description:
              "Review your agent's specialization, Agency Trust, and commission cut. Click Switch Agency / Representative to upgrade to higher-reputation super-agents as your OVR climbs.",
            highlights: [
              "Elite agents unlock stronger wage multipliers and links to top European clubs.",
            ],
            placement: "bottom",
          },
          {
            id: "jtab-agent-counsel",
            targetSelector: '[data-tour="agent-counsel"], [data-tour="journey-tab-body"]',
            title: "Strategic Counsel & Behind-the-Scenes Actions",
            pageLabel: "Agent Hub · Power Plays",
            description:
              "Read your agent's live advice, then scroll below to demand contract extensions, pitch sponsors, leak transfer rumors, or handle PR crises.",
            highlights: [
              "Aggressive tactics like leaking transfer rumors can spark bids but lower Manager Trust.",
            ],
            placement: "top",
          },
        ],
      };

    case "transfer_market":
      return {
        id: "journey_tab_transfer_market",
        title: "Contracts & Transfer Market Guide",
        steps: [
          {
            id: "jtab-market-contract",
            targetSelector: '[data-tour="journey-tab-body"]',
            title: "Contract Terms, Clauses & Renewals",
            pageLabel: "Market · Active Deal",
            description:
              "Inspect your current wage, contract length, release clause, and squad status. Negotiate a renewal with your current club or hold out for stronger terms.",
            highlights: [
              "Entering your final year lets rival clubs approach you on a Bosman free transfer.",
            ],
            placement: "top",
          },
          {
            id: "jtab-market-bids",
            targetSelector: '[data-tour="journey-tab-body"]',
            title: "Incoming Transfer Bids & Club Fit",
            pageLabel: "Market · Club Offers",
            description:
              "Compare club prestige, Club XI OVR, guaranteed starting role, and salary package before accepting a transfer or loan move.",
            highlights: [
              "Joining a club where your OVR matches or beats the Club XI earns regular starts.",
            ],
            placement: "top",
          },
        ],
      };

    case "sponsors":
      return {
        id: "journey_tab_sponsors",
        title: "Commercial Sponsors Guide",
        steps: [
          {
            id: "jtab-sponsors-main",
            targetSelector: '[data-tour="journey-tab-body"]',
            title: "Boot Deals, Kit Brands & Endorsements",
            pageLabel: "Sponsors · Commercial Income",
            description:
              "Review active partnerships and incoming commercial offers from global sportswear and lifestyle brands to grow your Bank balance every season.",
            highlights: [
              "Higher Aura and international tournament runs attract mega-brand offers.",
              "Check back whenever a number badge appears on the Sponsors tab.",
            ],
            placement: "top",
          },
        ],
      };

    case "interviews":
      return {
        id: "journey_tab_interviews",
        title: "Media & Press Conferences Guide",
        steps: [
          {
            id: "jtab-media-main",
            targetSelector: '[data-tour="journey-tab-body"]',
            title: "Shape Your Public Persona",
            pageLabel: "Media · Journalist Prompts",
            description:
              "Answer press questions on form, teammates, and transfer talk. Every quote shifts Fan Support, Manager Trust, Dressing-Room Harmony, and global Aura.",
            highlights: [
              "Humble team-first replies stabilize Manager & Teammate relationships.",
              "Confident, headline-grabbing quotes boost Aura and sponsor appeal.",
            ],
            placement: "top",
          },
        ],
      };

    case "social":
      return {
        id: "journey_tab_social",
        title: "Live Social Feed Guide",
        steps: [
          {
            id: "jtab-social-main",
            targetSelector: '[data-tour="journey-tab-body"]',
            title: "Fan Pulse, Pundits & Viral Moments",
            pageLabel: "Social · Career Timeline",
            description:
              "Follow real-time supporter reactions, pundit debates, and transfer gossip generated by your goals, trophies, awards, and media quotes.",
            highlights: [
              "Great for tracking how your reputation and legacy narrative evolve each year.",
            ],
            placement: "top",
          },
        ],
      };

    case "assets":
      return {
        id: "journey_tab_assets",
        title: "Wealth & Elite Assets Guide",
        steps: [
          {
            id: "jtab-assets-main",
            targetSelector: '[data-tour="journey-tab-body"]',
            title: "Build Compounding Off-Pitch Wealth",
            pageLabel: "Assets · Businesses & Luxury",
            description:
              "Invest your Bank balance into income-producing businesses, real estate, luxury collections, and charitable foundations.",
            highlights: [
              "Businesses pay recurring passive income every season—even after big wage shifts.",
              "Luxury assets and foundations boost your Prestige and global Aura.",
            ],
            placement: "top",
          },
        ],
      };

    case "lifestyle":
      return {
        id: "journey_tab_lifestyle",
        title: "Off-Pitch Lifestyle Guide",
        steps: [
          {
            id: "jtab-lifestyle-main",
            targetSelector: '[data-tour="journey-tab-body"]',
            title: "Relationships, Balance & Morale",
            pageLabel: "Lifestyle · Personal Life",
            description:
              "Make personal life decisions, nurture relationships, and manage fame outside the stadium to protect long-term Morale and consistency.",
            highlights: [
              "A steady personal life cushions Morale dips during tough club form.",
            ],
            placement: "top",
          },
        ],
      };

    case "lookbook":
      return {
        id: "journey_tab_lookbook",
        title: "Avatar Studio Guide",
        steps: [
          {
            id: "jtab-avatar-header",
            targetSelector: '[data-tour="avatar-header"], [data-tour="journey-tab-body"]',
            title: "Customize Your Player Appearance",
            pageLabel: "Avatar Studio · Identity",
            description:
              "Style hair, beard, skin tone, accessories, and facial features at any point in your career—from academy teenager to veteran icon.",
            highlights: [
              "Your club kit and active kit sponsor automatically sync onto your avatar.",
            ],
            placement: "bottom",
          },
          {
            id: "jtab-avatar-preview",
            targetSelector: '[data-tour="avatar-preview"], [data-tour="journey-tab-body"]',
            title: "Live Portrait Preview & Save",
            pageLabel: "Avatar Studio · Live Sync",
            description:
              "Preview every edit live on the canvas and save to immediately refresh your Dossier, FUT Card, and Hall of Fame portrait.",
            highlights: [
              "You can revisit Avatar Studio anytime without spending Action Points.",
            ],
            placement: "right",
          },
        ],
      };

    case "player_card":
      return {
        id: "journey_tab_player_card",
        title: "FUT & Milestone Cards Guide",
        steps: [
          {
            id: "jtab-fut-switcher",
            targetSelector: '[data-tour="fut-switcher"], [data-tour="journey-tab-body"]',
            title: "Live FUT Card vs. Milestone Collection",
            pageLabel: "Cards · View Switcher",
            description:
              "Toggle between your live dynamic Ultimate Team Card and your unlocked Career Milestone Cards earned from trophies, awards, and record-breaking seasons.",
            highlights: [
              "Your FUT card updates automatically as your OVR, club, and core 6 stats change.",
            ],
            placement: "bottom",
          },
        ],
      };

    case "international":
      return {
        id: "journey_tab_international",
        title: "International Tournament Guide",
        steps: [
          {
            id: "jtab-intl-banner",
            targetSelector: '[data-tour="intl-banner"], [data-tour="journey-tab-body"]',
            title: "Major Summer Tournament Duty",
            pageLabel: "International · National Camp",
            description:
              "It's a World Cup or Continental Championship year! Spend AP on national preparation camps and media tours below to arrive in peak condition.",
            highlights: [
              "International trophies deliver huge Ballon d'Or and GOAT legacy multipliers.",
            ],
            placement: "bottom",
          },
        ],
      };

    default:
      return null;
  }
}

export function getAgentTabTourConfig(tab: string): TabTourConfig | null {
  switch (tab) {
    case "ACTIONS":
      return {
        id: "agent_tab_actions",
        title: "Weekly Actions Desk Guide",
        steps: [
          {
            id: "atab-actions-1",
            targetSelector: '[data-tour="agent-workspace-header"]',
            title: "Spend Weekly Action Points (AP)",
            pageLabel: "Actions · Daily Ops",
            description:
              "Each cycle gives you fresh Action Points to run PR campaigns, plant media leaks, host client dinners, and build sporting director rapport.",
            highlights: [
              "Unused AP resets when time advances—spend them before simulating ahead.",
            ],
            placement: "bottom",
          },
          {
            id: "atab-actions-2",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Targeted Operations",
            pageLabel: "Actions · Execution",
            description:
              "Pick the operation that fits your current priority: stabilize restless clients, raise agency Reputation, or warm up a club before pitching a transfer.",
            highlights: [
              "Pairing PR leaks with open transfer windows increases incoming club bids.",
            ],
            placement: "top",
          },
        ],
      };

    case "CALENDAR":
      return {
        id: "agent_tab_calendar",
        title: "Season Calendar Guide",
        steps: [
          {
            id: "atab-cal-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Control Time & Transfer Windows",
            pageLabel: "Calendar · Pacing",
            description:
              "Step forward by days or weeks toward Summer and Winter transfer windows, matchdays, contract deadlines, and Deadline Day Frenzy.",
            highlights: [
              "Watch upcoming window close dates so active negotiations don't expire.",
            ],
            placement: "top",
          },
        ],
      };

    case "ROSTER":
      return {
        id: "agent_tab_roster",
        title: "My Clients Portfolio Guide",
        steps: [
          {
            id: "atab-roster-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Manage Client Dossiers, Trust & Promises",
            pageLabel: "Clients · Roster Management",
            description:
              "Filter clients by position or expiring deals, open any player's full dossier to inspect stats and market value, and hold meetings to protect loyalty.",
            highlights: [
              "Keep an eye on trust gauges—unhappy stars can be poached by rival agencies.",
            ],
            placement: "top",
          },
        ],
      };

    case "SCOUTING":
      return {
        id: "agent_tab_scouting",
        title: "Global Scouting & Academies Guide",
        steps: [
          {
            id: "atab-scout-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Discover Wonderkids Before Rivals",
            pageLabel: "Scouting · Talent Pipeline",
            description:
              "Assign scouts across regions, build 3-stage dossiers to reveal true potential ceilings, invest in Youth Academies, and pitch representation deals.",
            highlights: [
              "Full 3-stage reports uncover hidden traits and avoid signing overrated busts.",
            ],
            placement: "top",
          },
        ],
      };

    case "TRANSFERS":
      return {
        id: "agent_tab_transfers",
        title: "Transfer Market & Boardroom Guide",
        steps: [
          {
            id: "atab-trans-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Broker Bids, Swaps & Deadline Day",
            pageLabel: "Transfers · Deal Desk",
            description:
              "Review live bids, launch interactive Boardroom talks over transfer fees, wages, and your FFAR commission cut, or trigger multi-club swap chains.",
            highlights: [
              "Monitor club patience during talks—demanding too much makes directors walk out.",
            ],
            placement: "top",
          },
        ],
      };

    case "CONTRACTS":
      return {
        id: "agent_tab_contracts",
        title: "Client Contracts Desk Guide",
        steps: [
          {
            id: "atab-cont-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Renewals, Clauses & Bosman Leverage",
            pageLabel: "Contracts · Extensions",
            description:
              "Track every client's remaining deal length and launch contract renewal negotiations to boost their weekly salary and your recurring agency fees.",
            highlights: [
              "Opening talks 12 months before expiry maximizes your negotiating leverage.",
            ],
            placement: "top",
          },
        ],
      };

    case "SPONSORS":
      return {
        id: "agent_tab_sponsors",
        title: "Brand Sponsors Desk Guide",
        steps: [
          {
            id: "atab-spon-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Commercial Endorsement Deals",
            pageLabel: "Sponsors · Recurring Revenue",
            description:
              "Pair marketable clients with global boot, apparel, and luxury brands to generate reliable annual commercial commissions for your agency.",
            highlights: [
              "Upgrading HQ Marketing permanently raises brand payout ceilings.",
            ],
            placement: "top",
          },
        ],
      };

    case "CLUBS":
      return {
        id: "agent_tab_clubs",
        title: "Club Contacts Network Guide",
        steps: [
          {
            id: "atab-clubs-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Build Sporting Director Relationships",
            pageLabel: "Clubs · Executive Network",
            description:
              "Inspect club transfer budgets, squad needs, and your rapport with each Sporting Director to find ideal landing spots for your clients.",
            highlights: [
              "Trusted club partners submit faster bids and show higher negotiation patience.",
            ],
            placement: "top",
          },
        ],
      };

    case "MATCHES":
      return {
        id: "agent_tab_matches",
        title: "VIP Matches & Scouting Guide",
        steps: [
          {
            id: "atab-match-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Attend Live Fixtures",
            pageLabel: "Matches · Pitchside Presence",
            description:
              "Watch your clients in key fixtures from the VIP box to lift client morale, spot standout opponents, and network with club executives.",
            highlights: [
              "Attending big derbies and finals strengthens loyalty with marquee stars.",
            ],
            placement: "top",
          },
        ],
      };

    case "INBOX":
      return {
        id: "agent_tab_inbox",
        title: "Agency Inbox Guide",
        steps: [
          {
            id: "atab-inbox-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Urgent Bids, Warnings & Press Alerts",
            pageLabel: "Inbox · Communications",
            description:
              "Read club inquiries, FIFA licensing notices, client complaints, and rival poaching warnings—unread alerts are highlighted for quick action.",
            highlights: [
              "Clearing client warning messages early prevents sudden trust collapses.",
            ],
            placement: "top",
          },
        ],
      };

    case "HEADQUARTERS":
      return {
        id: "agent_tab_headquarters",
        title: "Agency Headquarters Guide",
        steps: [
          {
            id: "atab-hq-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Upgrade Departments & Scale Your Empire",
            pageLabel: "HQ · Infrastructure",
            description:
              "Reinvest capital into Office, Scouting, Legal, Marketing, Analytics, and Recruitment departments for permanent agency-wide bonuses.",
            highlights: [
              "Legal boosts boardroom leverage; Scouting accelerates prospect discovery.",
            ],
            placement: "top",
          },
        ],
      };

    case "LEADERBOARD":
      return {
        id: "agent_tab_leaderboard",
        title: "Rival Agencies Leaderboard Guide",
        steps: [
          {
            id: "atab-lead-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Track Competing Super-Agencies",
            pageLabel: "Leaderboard · Global Rankings",
            description:
              "Compare your agency's portfolio valuation, total commissions, and Reputation against rival global agencies fighting for the same superstars.",
            highlights: [
              "Overtaking rival firms unlocks top-tier prestige and attracts elite free-agent clients.",
            ],
            placement: "top",
          },
        ],
      };

    case "LEGACY":
      return {
        id: "agent_tab_legacy",
        title: "Agency Legacy & Hall of Deals Guide",
        steps: [
          {
            id: "atab-leg-1",
            targetSelector: '[data-tour="agent-tab-body"]',
            title: "Career Milestones & Biggest Transfers",
            pageLabel: "Legacy · Record Book",
            description:
              "Review lifetime commissions, total transfer volume brokered, Ballon d'Or winners represented, and your highest-rated blockbuster transfers.",
            highlights: [
              "Every milestone contributes toward becoming Football's Greatest Super-Agent.",
            ],
            placement: "top",
          },
        ],
      };

    default:
      return null;
  }
}

export function getTimeTravelCustomTabTourConfig(): TabTourConfig {
  return {
    id: "tt_tab_custom",
    title: "Custom Time Machine Guide",
    steps: [
      {
        id: "tt-custom-tab-1",
        targetSelector: '[data-tour="tt-custom-builder"]',
        title: "Engineer Any Historical Paradox",
        pageLabel: "Time Machine · Setup",
        description:
          "Search any legend from the database, choose their destination club and arrival year (1950–Today), and toggle Auto-Sync Age or set a custom arrival age.",
        highlights: [
          "Destination leagues automatically adapt to that era's authentic format and crests.",
        ],
        placement: "top",
      },
      {
        id: "tt-custom-tab-2",
        targetSelector: '[data-tour="tt-custom-launch-btn"], [data-tour="tt-custom-builder"]',
        title: "Tune Overrides & Click Launch",
        pageLabel: "Time Machine · Start Play",
        description:
          "Adjust OVR mode, durability profile, loyalty, and scoring focus, then click Launch Custom Timestream to start either Instant Career Sim or playable Career Journey.",
        highlights: [
          "At retirement, compare your alternate timeline side-by-side against real Wikipedia stats.",
        ],
        placement: "top",
      },
    ],
  };
}

export function getQuizSubModeTourConfig(tab: string): TabTourConfig | null {
  switch (tab) {
    case "GAUNTLET":
      return {
        id: "quiz_tab_gauntlet",
        title: "30-Stage Gauntlet Guide",
        steps: [
          {
            id: "qtab-gauntlet-1",
            targetSelector: '[data-tour="quiz-submode-body"]',
            title: "Survive 30 Escalating Stages",
            pageLabel: "Gauntlet · 6 Tiers & 3 Lives",
            description:
              "Answer through 6 ascending tiers from Rookie to Immortal Legend with 3 lives. Every round features smart distractors and a historical dossier afterward.",
            highlights: [
              "Long streaks multiply your Football IQ earnings and unlock exclusive badges.",
            ],
            placement: "top",
          },
        ],
      };

    case "MILLIONAIRE":
      return {
        id: "quiz_tab_millionaire",
        title: "Football Millionaire Guide",
        steps: [
          {
            id: "qtab-mill-1",
            targetSelector: '[data-tour="quiz-submode-body"]',
            title: "Climb to €1,000,000 with Safe Nets",
            pageLabel: "Millionaire · 20 Tiers & Lifelines",
            description:
              "Work up the 20-tier ladder with Safe Nets at €1k, €32k, and €300k. Use 50/50, Ask The Legend, VAR Review, Scout Report, and Agent Call wisely—or walk away with your prize.",
            highlights: [
              "Save VAR Review and Ask The Legend for the €64k+ championship tiers.",
            ],
            placement: "top",
          },
        ],
      };

    case "CHALLENGES":
      return {
        id: "quiz_tab_challenges",
        title: "10 Football Challenges Guide",
        steps: [
          {
            id: "qtab-chal-1",
            targetSelector: '[data-tour="quiz-submode-body"]',
            title: "Pick Any Specialized Mini-Game",
            pageLabel: "Challenges · 10-Mode Vault",
            description:
              "Choose from Who Am I?, Career Path deduction, Head-to-Head Stat Comparisons, Higher/Lower Streaks, Transfer Market, and 60-Sec Typing Sprints.",
            highlights: [
              "Every completed challenge feeds your Football IQ rank and Mastery Radar.",
            ],
            placement: "top",
          },
        ],
      };

    case "MASTERY":
      return {
        id: "quiz_tab_mastery",
        title: "Mastery Radar & Stats Guide",
        steps: [
          {
            id: "qtab-mast-1",
            targetSelector: '[data-tour="quiz-submode-body"]',
            title: "Inspect Your Football Knowledge Profile",
            pageLabel: "Mastery · Analytics",
            description:
              "Review your accuracy across eras, competitions, transfers, and world records to see which categories will level up your Football IQ fastest.",
            highlights: [
              "Use weak categories here to choose your next mini-game in Challenges.",
            ],
            placement: "top",
          },
        ],
      };

    default:
      return null;
  }
}

export function buildScoutCareerSteps(options: {
  setActiveSection: (section: any) => void;
}): SpotlightStep[] {
  const { setActiveSection } = options;

  return [
    {
      id: "scout-flow-bar",
      targetSelector: '[data-tour="scout-flow-bar"]',
      title: "Your Live 4-Step Scout Loop (Start Here!)",
      spokenTitle: "Right below the navigation bar is your Live 4-Step Scout Loop—it always tells you what to do next.",
      pageLabel: "Step 1 · Understand the Game Flow",
      description:
        "Scout Career follows a clear 4-step rhythm: (1) Attend Matches across Tiers 1–6 → (2) Author Scouting Reports → (3) Build Watchlist & Complete Briefs → (4) Advance Calendar. Click the highlighted button anytime you're unsure what to do next.",
      highlights: [
        "You are a professional football scout, not a team manager—your job is discovering talent, judging potential, and advising clubs.",
        "Click How to Play right on this bar anytime for a quick visual playbook.",
      ],
      placement: "bottom",
      onEnter: () => setActiveSection("OVERVIEW"),
    },
    {
      id: "scout-header",
      targetSelector: '[data-tour="scout-header"]',
      title: "Command Bar & How to Advance Time",
      spokenTitle: "At the top is your Scout Command Bar—this is how you move the calendar forward.",
      pageLabel: "Step 2 · Advance Calendar & Windows",
      description:
        "After attending matches or submitting assignment targets, use the Time Controls here to jump directly to the next matchday, event, or transfer window. All 35 divisions across Tiers 1–6 simulate automatically as dates advance.",
      spokenDescription:
        "Whenever you finish attending matches or submitting reports, use the time controls up top to advance to the next match, event, or transfer window.",
      callouts: [
        {
          id: "scout-hdr-budget",
          label: "REP · Accuracy · Travel Budget",
          targetSelector: '[data-tour="scout-budget-readout"]',
          detail: "Shows your club, Reputation, scouting Accuracy, and remaining Travel Budget for live matches.",
          spoken: "Here you see your employer, reputation, accuracy score, and remaining travel budget.",
        },
        {
          id: "scout-hdr-time",
          label: "Time & Window Controls (Advance Play)",
          targetSelector: '[data-tour="scout-time-controls"]',
          detail: "Click +1d, Next Match, Next Event, +7d, or Transfer Window to simulate real round-robin matchdays and trigger interviews.",
          spoken: "Click plus one day, Next Match, Next Event, or Transfer Window right here to move the season forward.",
        },
        {
          id: "scout-hdr-theme",
          label: "Theme Switcher",
          targetSelector: '[data-tour="scout-theme-btn"]',
          detail: "Switch between 19 visual themes tailored to Scout Career Mode.",
          spoken: "And click Theme anytime to pick from nineteen visual styles.",
        },
      ],
      placement: "bottom",
      onEnter: () => setActiveSection("OVERVIEW"),
    },
    {
      id: "scout-nav",
      targetSelector: '[data-tour="scout-nav"]',
      title: "Your Recruitment Workspace",
      spokenTitle: "Here is your Recruitment Workspace.",
      pageLabel: "Step 2 · Integrated Desks",
      description:
        "Jump straight to live fixtures, fog-of-war dossiers, club briefs, and your inbox from this workspace strip.",
      spokenDescription:
        "Your key scouting desks live right along this bar.",
      callouts: [
        {
          id: "scout-tab-matches",
          label: "Matches",
          targetSelector: '[data-tour="scout-nav-matches"]',
          detail: "Attend domestic, lower-league, cup, and youth matches live.",
          spoken: "Matches is where you attend live fixtures to scout focus players.",
        },
        {
          id: "scout-tab-dossiers",
          label: "Dossiers",
          targetSelector: '[data-tour="scout-nav-dossiers"]',
          detail: "Sharpen 4-stage fog-of-war player reports and traits.",
          spoken: "Dossiers holds all your four-stage player reports.",
        },
        {
          id: "scout-tab-assignments",
          label: "Assignments",
          targetSelector: '[data-tour="scout-nav-assignments"]',
          detail: "Submit target shortlists matching your club's recruitment briefs.",
          spoken: "Assignments lets you submit candidates for club recruitment briefs.",
        },
        {
          id: "scout-tab-inbox",
          label: "Inbox",
          targetSelector: '[data-tour="scout-nav-inbox"]',
          detail: "Check interview invites, job offers, and watchlist breakthroughs.",
          spoken: "And Inbox alerts you to job interviews, offers, and breakthroughs.",
        },
      ],
      placement: "right",
      onEnter: () => setActiveSection("OVERVIEW"),
    },
    {
      id: "scout-matches",
      targetSelector: '[data-tour="scout-tab-body"]',
      title: "Tier 1–6 Matches, Lower Divisions & Live Tables",
      spokenTitle: "Attending live matches across all six tiers is the heart of your job.",
      pageLabel: "Step 3 · Pitchside Observation & Standings",
      description:
        "Filter real round-robin fixtures across Tiers 1–6—including League Two, National League, National League North/South, Segunda Federación, Regionalliga, Serie D, and National 2—or switch to League Tables & Evolution to browse every round's schedule and live promotion/relegation race.",
      spokenDescription:
        "Filter fixtures from top flights down to Tier 6 regional semi-pro leagues, or open League Tables to browse round-by-round schedules and live standings.",
      highlights: [
        "Pick up to 3 Focus Players before kickoff for +2 dossier stage gains; your attended scoreline locks straight into the real league table.",
        "Watch your travel budget—local lower-division matches cost far less and are the fastest way to discover bargain gems early.",
      ],
      placement: "top",
      onEnter: () => setActiveSection("MATCHES"),
    },
    {
      id: "scout-dossiers",
      targetSelector: '[data-tour="scout-tab-body"]',
      title: "4-Stage Fog-of-War Dossiers & Watchlist",
      spokenTitle: "Next, let's look at Dossiers and your Watchlist.",
      pageLabel: "Step 4 · Building Knowledge",
      description:
        "Every player begins with wide estimated OVR/POT ranges. Observe them repeatedly from Stage 1 to Stage 4 to sharpen ranges, reveal Mental & Technical traits, and add top prospects to your Watchlist.",
      spokenDescription:
        "Every player starts with wide estimated rating ranges. Keep scouting them from Stage 1 up to Stage 4 to tighten those numbers, reveal their mental and technical traits, and save your favorites to your Watchlist.",
      highlights: [
        "Watched players trigger live alerts for senior debuts, breakthroughs, injuries, and expiring contracts.",
        "Schedule 14, 30, or 60-day Follow-Ups directly inside any player's dossier.",
      ],
      placement: "top",
      onEnter: () => setActiveSection("DOSSIERS"),
    },
    {
      id: "scout-assignments",
      targetSelector: '[data-tour="scout-tab-body"]',
      title: "Club Assignments & Recruitment Cycles",
      spokenTitle: "Once employed, you will take on Club Assignments.",
      pageLabel: "Step 5 · Earning Reputation & Trust",
      description:
        "Once employed by a club, Sporting Directors send targeted recruitment briefs based on real squad gaps. Submit high-confidence dossiers matching position, age, and budget before the deadline.",
      spokenDescription:
        "Sporting Directors will send you recruitment briefs based on real gaps in the squad. Submit confident dossiers that fit the position, age, and budget before the deadline hits.",
      highlights: [
        "Strong recommendations enter the Club Shortlist and raise Board Trust, Accuracy, Reputation, and Career XP.",
        "Hold Recruitment Meetings before transfer windows and track Post-Window Audits to prove your scouting hit rate.",
      ],
      placement: "top",
      onEnter: () => setActiveSection("ASSIGNMENTS"),
    },
    {
      id: "scout-department",
      targetSelector: '[data-tour="scout-tab-body"]',
      title: "Career Ladder & Scouting Department",
      spokenTitle: "Finally, climb the ladder to Head of Recruitment.",
      pageLabel: "Step 6 · Progression to Head of Recruitment",
      description:
        "Grow Reputation and Career XP to climb from Independent up to Junior, Regional, First-Team, Senior, Chief Scout, and Head of Recruitment. Apply to clubs or accept inbound interviews in Inbox & Career.",
      spokenDescription:
        "Keep raising your reputation and experience to rise from an independent scout all the way to Chief Scout and Head of Recruitment. Check your Inbox and Career desk to interview with bigger clubs.",
      highlights: [
        "Reaching Chief Scout (REP 80+) at a club unlocks Department Management: hire staff scouts, set regional mandates, manage monthly budgets, and review staff reports.",
      ],
      placement: "top",
      onEnter: () => setActiveSection("DEPARTMENT"),
    },
  ];
}

export function getScoutTabTourConfig(tab: string): TabTourConfig | null {
  switch (tab) {
    case "MATCHES":
      return {
        id: "scout_tab_matches",
        title: "Live Match Scouting Guide",
        steps: [
          {
            id: "stab-matches-1",
            targetSelector: '[data-tour="scout-tab-body"]',
            title: "How Match Attendance Works",
            pageLabel: "Matches · Live Observations",
            description:
              "Filter by Domestic Leagues, Lower Divisions, Cups, Continental, International, or Youth Showcases. Click Attend & Scout, pick 3 Focus Players from the lineups, and review post-match reports.",
            highlights: [
              "Focused players gain +2 knowledge stages; standout performers and U21 prospects on the pitch are also discovered automatically.",
            ],
            placement: "top",
          },
        ],
      };
    case "DISCOVER":
      return {
        id: "scout_tab_discover",
        title: "Global Discovery Guide",
        steps: [
          {
            id: "stab-discover-1",
            targetSelector: '[data-tour="scout-tab-body"]',
            title: "Search & Run Competition Sweeps",
            pageLabel: "Discover · Global Database",
            description:
              "Filter Football Legacy's real player pool by league, region, position, age, and expiring contracts. Use Competition Sweep to quickly open Stage 1 impressions on 4 prospects in a target league.",
            highlights: [
              "Unscouted players stay hidden behind fog-of-war until you open a dossier or watch them live.",
            ],
            placement: "top",
          },
        ],
      };
    case "DOSSIERS":
      return {
        id: "scout_tab_dossiers",
        title: "Player Dossiers Guide",
        steps: [
          {
            id: "stab-dossiers-1",
            targetSelector: '[data-tour="scout-tab-body"]',
            title: "Narrow Uncertainty Across 4 Stages",
            pageLabel: "Dossiers · Scouting Accuracy",
            description:
              "Stage 1 gives rough impressions; Stage 2 reveals core technical/physical ranges; Stage 3 unlocks tactical fit & strengths; Stage 4 delivers full mental, medical, and high-confidence ability ranges.",
            highlights: [
              "Higher dossier confidence directly improves your club fit evaluation when submitting assignment recommendations.",
            ],
            placement: "top",
          },
        ],
      };
    case "ASSIGNMENTS":
      return {
        id: "scout_tab_assignments",
        title: "Club Assignments Guide",
        steps: [
          {
            id: "stab-assign-1",
            targetSelector: '[data-tour="scout-tab-body"]',
            title: "Fulfill Club Recruitment Briefs",
            pageLabel: "Assignments · Sporting Director Briefs",
            description:
              "Inspect your club's real squad gaps and submit up to 3 scouted candidates per brief before the deadline. Completing briefs with high fit scores accelerates your promotion.",
            highlights: [
              "Missing deadlines without submissions lowers Board Trust and can lead to dismissal.",
            ],
            placement: "top",
          },
        ],
      };
    case "RECRUITMENT":
      return {
        id: "scout_tab_recruitment",
        title: "Transfer Windows & Shortlists Guide",
        steps: [
          {
            id: "stab-recruit-1",
            targetSelector: '[data-tour="scout-tab-body"]',
            title: "Prepare Shortlists & Track Signings",
            pageLabel: "Recruitment · Windows & Audits",
            description:
              "Hold Recruitment Meetings to move top targets to Bid Preparing before January or Summer opens. Months after a signing, Post-Window Audits judge whether your recommendation was a Masterstroke or Miss.",
            highlights: [
              "Masterstroke signings earn major Reputation and Scouting Accuracy boosts.",
            ],
            placement: "top",
          },
        ],
      };
    case "DEPARTMENT":
      return {
        id: "scout_tab_department",
        title: "Scouting Department Guide",
        steps: [
          {
            id: "stab-dept-1",
            targetSelector: '[data-tour="scout-tab-body"]',
            title: "Lead Your Own Scouting Staff",
            pageLabel: "Scouting Network · Chief Scout Desk",
            description:
              "Once promoted to Chief Scout or Head of Recruitment, hire staff scouts within your monthly budget, assign regions & priorities, and review their monthly reports to Shortlist or Follow Up.",
            highlights: [
              "Staff scouts automatically uncover talents in their assigned regions every month.",
            ],
            placement: "top",
          },
        ],
      };
    default:
      return null;
  }
}
