import { getGameStorage } from "../utils/storage";
import { JourneyState, CustomPlayer } from "../types";

export type AchievementCategory =
  | "era"
  | "gameplay"
  | "rare"
  | "progress"
  | "epic"
  | "legendary"
  | "mythic"
  | "secret"
  | "ultra_secret"
  | "wealth"
  | "drama";

export type AchievementMode =
  | "journey"
  | "agent"
  | "scout"
  | "quiz"
  | "draft"
  | "timelines"
  | "museum_records"
  | "global";

export interface AchievementDef {
  id: string;
  category: AchievementCategory;
  mode: AchievementMode;
  title: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENT_MODE_META: Record<
  AchievementMode,
  { label: string; shortLabel: string; description: string }
> = {
  journey: {
    label: "Journey Career",
    shortLabel: "Journey",
    description: "Player career milestones, trophies, awards, and records.",
  },
  agent: {
    label: "Agent Career",
    shortLabel: "Agent",
    description: "Client signings, blockbuster transfers, and agency empire growth.",
  },
  scout: {
    label: "Scout Career",
    shortLabel: "Scout",
    description: "Live match scouting, dossiers, wonderkids, and recruitment leadership.",
  },
  quiz: {
    label: "Football Quiz",
    shortLabel: "Quiz",
    description: "Streaks, Football IQ ranks, Gauntlet runs, and category mastery.",
  },
  draft: {
    label: "Legend Draft",
    shortLabel: "Draft",
    description: "Draft class synergy, high-chemistry builds, and prodigy launches.",
  },
  timelines: {
    label: "Time Travel & Sandbox",
    shortLabel: "Timelines",
    description: "Historical Time Traveler and custom What-If universe arcs.",
  },
  museum_records: {
    label: "Museum & Records",
    shortLabel: "Archives",
    description: "3D Legacy Museum curation, World Records, and Hall of Fame immortality.",
  },
  global: {
    label: "All-Time Global",
    shortLabel: "Global",
    description: "Cumulative feats compiled across every career you play.",
  },
};

export const getAchievementPoints = (category: AchievementCategory): number => {
  switch (category) {
    case "gameplay":
    case "era":
      return 15;
    case "progress":
      return 25;
    case "rare":
      return 30;
    case "wealth":
    case "drama":
      return 35;
    case "epic":
      return 50;
    case "secret":
      return 75;
    case "legendary":
      return 85;
    case "mythic":
      return 125;
    case "ultra_secret":
      return 200;
    default:
      return 15;
  }
};

export const ACHIEVEMENTS: AchievementDef[] = [
  // Eras
  { id: "era_80s", category: "era", mode: "journey", title: "Retro Football", description: "Play a season in the 1980s.", icon: "📼" },
  { id: "era_90s", category: "era", mode: "journey", title: "90s Nostalgia", description: "Play a season in the 1990s.", icon: "📺" },
  { id: "era_00s", category: "era", mode: "journey", title: "Y2K Baller", description: "Play a season in the 2000s.", icon: "💿" },
  { id: "era_modern", category: "era", mode: "journey", title: "Modern Era", description: "Play a season in the 2010s or 2020s.", icon: "📱" },

  // Global Gameplay
  { id: "global_goals_2500", category: "progress", mode: "global", title: "Goal Machine", description: "Score 2,500 total goals across all careers.", icon: "⚽" },
  { id: "global_goals_5000", category: "progress", mode: "global", title: "Global Icon", description: "Score 5,000 total goals across all careers.", icon: "🌟" },
  { id: "global_goals_10000", category: "progress", mode: "global", title: "God of Football", description: "Score 10,000 total goals across all careers.", icon: "⚡" },
  { id: "global_assists_1000", category: "progress", mode: "global", title: "Global Playmaker", description: "Provide 1,000 total assists across all careers.", icon: "🔭" },
  { id: "global_assists_5000", category: "progress", mode: "global", title: "Visionary", description: "Provide 5,000 total assists across all careers.", icon: "👁️" },
  { id: "global_assists_10000", category: "progress", mode: "global", title: "Omniscient", description: "Provide 10,000 total assists across all careers.", icon: "🧠" },
  { id: "global_bdos_10", category: "progress", mode: "global", title: "Decade of Dominance", description: "Win 10 Ballon d'Ors across all careers.", icon: "🏆" },
  { id: "global_bdos_25", category: "progress", mode: "global", title: "The Ultimate Collector", description: "Win 25 Ballon d'Ors across all careers.", icon: "🥇" },
  { id: "global_wcs_5", category: "progress", mode: "global", title: "Pentacampeão", description: "Win 5 World Cups across all careers.", icon: "✋" },
  { id: "global_wcs_10", category: "progress", mode: "global", title: "World Conqueror", description: "Win 10 World Cups across all careers.", icon: "🌍" },
  { id: "global_seasons_100", category: "progress", mode: "global", title: "Centurion of Time", description: "Play 100 total seasons across all careers.", icon: "⏳" },
  { id: "global_seasons_500", category: "progress", mode: "global", title: "Time Traveler", description: "Play 500 total seasons across all careers.", icon: "🕰️" },
  { id: "global_seasons_1000", category: "progress", mode: "global", title: "Immortal Entity", description: "Play 1,000 total seasons across all careers.", icon: "🌌" },

  // Journey: Common & Gameplay
  { id: "first_goal", category: "gameplay", mode: "journey", title: "First Goal", description: "Score your first professional goal.", icon: "🎯" },
  { id: "first_assist", category: "gameplay", mode: "journey", title: "First Assist", description: "Provide your first professional assist.", icon: "🤝" },
  { id: "pro_debut", category: "gameplay", mode: "journey", title: "Professional Debut", description: "Play your first professional season.", icon: "🏃" },
  { id: "first_trophy", category: "gameplay", mode: "journey", title: "First Trophy", description: "Win your first professional trophy.", icon: "🏅" },
  { id: "hat_trick", category: "gameplay", mode: "journey", title: "Hat-trick Hero", description: "Score 30+ goals in a single season.", icon: "🎩" },
  { id: "playmaker_20", category: "gameplay", mode: "journey", title: "Playmaker", description: "Provide 20+ assists in a single season.", icon: "🔭" },
  { id: "double_digits", category: "gameplay", mode: "journey", title: "Double-Double", description: "Score 10+ goals and provide 10+ assists in a season.", icon: "🔟" },
  { id: "golden_boot", category: "gameplay", mode: "journey", title: "Golden Boot", description: "Win a top scorer Golden Boot award.", icon: "🥾" },
  { id: "captain", category: "gameplay", mode: "journey", title: "Team Captain", description: "Become the trusted captain of your team.", icon: "©️" },
  { id: "tots", category: "gameplay", mode: "journey", title: "Team of the Season", description: "Be selected for the Team of the Season.", icon: "🌟" },
  { id: "manager_favorite", category: "gameplay", mode: "journey", title: "Teacher's Pet", description: "Receive an A+ grade from your manager.", icon: "📝" },
  { id: "goal_100", category: "gameplay", mode: "journey", title: "100 Career Goals", description: "Score 100 career goals.", icon: "⚽" },
  { id: "assist_100", category: "gameplay", mode: "journey", title: "100 Career Assists", description: "Provide 100 career assists.", icon: "👟" },
  { id: "first_bdor", category: "gameplay", mode: "journey", title: "First Ballon d'Or", description: "Win your first world best player Ballon d'Or.", icon: "🥇" },
  { id: "golden_boy", category: "gameplay", mode: "journey", title: "Golden Boy", description: "Win the Ballon d'Or before age 21.", icon: "👶" },
  { id: "late_bloomer", category: "gameplay", mode: "journey", title: "Late Bloomer", description: "Win your first Ballon d'Or at age 30+.", icon: "🌸" },
  { id: "club_legend", category: "gameplay", mode: "journey", title: "Club Legend", description: "Play 10+ seasons at a club with 90+ OVR.", icon: "🛡️" },
  { id: "league_champ", category: "gameplay", mode: "journey", title: "League Champion", description: "Win a domestic league title.", icon: "🏆" },
  { id: "agent_super", category: "progress", mode: "journey", title: "Super Agent", description: "Reach Agent Relationship Level 3.", icon: "💼" },
  { id: "journey_clean_sheets_50", category: "gameplay", mode: "journey", title: "Brick Wall", description: "Record 50 career clean sheets as a defender or goalkeeper.", icon: "🧤" },
  { id: "journey_clean_sheets_200", category: "epic", mode: "journey", title: "Gloves of Steel", description: "Record 200 career clean sheets across a defensive career.", icon: "🛡️" },
  { id: "journey_continental_champ", category: "rare", mode: "journey", title: "Continental Crown", description: "Win a Continental Championship (Euros, Copa América, AFCON, or Asian Cup).", icon: "🌍" },
  { id: "journey_european_shoe", category: "rare", mode: "journey", title: "European Golden Shoe", description: "Claim the European Golden Shoe for top league scoring.", icon: "🥾" },
  { id: "journey_assist_king_single", category: "rare", mode: "journey", title: "Architect Supreme", description: "Deliver 25+ assists in a single professional season.", icon: "🎯" },

  // Journey: Rare
  { id: "ucl_winner", category: "rare", mode: "journey", title: "European Champion", description: "Win the Champions League.", icon: "⭐" },
  { id: "wc_winner", category: "rare", mode: "journey", title: "World Champion", description: "Win the FIFA World Cup.", icon: "🌎" },
  { id: "national_hero", category: "rare", mode: "journey", title: "National Hero", description: "Win the World Cup and Continental Championship.", icon: "🦸‍♂️" },
  { id: "double_winner", category: "rare", mode: "journey", title: "The Double", description: "Win League and Champions League in one season.", icon: "🏆" },
  { id: "the_treble", category: "rare", mode: "journey", title: "The Treble", description: "Win League, Domestic Cup, and Champions League in a single season.", icon: "👑" },
  { id: "score_40", category: "rare", mode: "journey", title: "Goal Machine", description: "Score 40+ goals in a single season.", icon: "🔥" },
  { id: "perfect_10", category: "rare", mode: "journey", title: "Flawless Campaign", description: "Achieve an average seasonal rating of 9.0+.", icon: "🔥" },
  { id: "bdor_3_row", category: "rare", mode: "journey", title: "Three-Peat", description: "Win the Ballon d'Or 3 seasons in a row.", icon: "3️⃣" },
  { id: "ovr_95", category: "rare", mode: "journey", title: "World Class", description: "Reach an elite 95+ OVR rating.", icon: "📈" },
  { id: "wealth_100m", category: "rare", mode: "journey", title: "Generational Wealth", description: "Amass 100,000,000 in net worth.", icon: "💸" },
  { id: "rare_nickname", category: "rare", mode: "journey", title: "Living Myth", description: "Earn a mythical nickname like 'The Phenomenon' or 'O Rei'.", icon: "👑" },

  // Journey: Epic
  { id: "goal_500", category: "epic", mode: "journey", title: "500 Career Goals", description: "Score 500 career goals.", icon: "🔥" },
  { id: "assist_250", category: "epic", mode: "journey", title: "250 Career Assists", description: "Provide 250 career assists.", icon: "🔭" },
  { id: "bdor_5", category: "epic", mode: "journey", title: "Five-Time Best", description: "Win 5 career Ballon d'Ors.", icon: "🥇" },
  { id: "ucl_5", category: "epic", mode: "journey", title: "Kings of Europe", description: "Win 5 Champions League titles.", icon: "⭐" },
  { id: "trophies_5_countries", category: "epic", mode: "journey", title: "Football Tourist", description: "Play in 5 different countries or 5+ distinct clubs.", icon: "✈️" },
  { id: "wealth_1b", category: "epic", mode: "journey", title: "Billionaire Icon", description: "Amass 1,000,000,000 in net worth.", icon: "💰" },

  // Journey: Legendary
  { id: "goal_1000", category: "legendary", mode: "journey", title: "1,000 Career Goals", description: "Score 1,000 official career goals.", icon: "👑" },
  { id: "appearances_1000", category: "legendary", mode: "journey", title: "Marathon Man", description: "Reach 1,000 career appearances.", icon: "🏃‍♂️" },
  { id: "all_major_trophies", category: "legendary", mode: "journey", title: "Complete the Cabinet", description: "Win League, Cup, UCL, Continental, and World Cup.", icon: "🏆" },
  { id: "bdor_old", category: "legendary", mode: "journey", title: "Fine Wine", description: "Win the Ballon d'Or at age 37+.", icon: "🍷" },
  { id: "bdor_young", category: "legendary", mode: "journey", title: "Wonderkid Prodigy", description: "Win the Ballon d'Or before age 20.", icon: "👶" },
  { id: "goat_1", category: "legendary", mode: "journey", title: "GOAT Benchmark", description: "Reach #1 in the all-time GOAT rankings.", icon: "🐐" },
  { id: "one_club_20", category: "legendary", mode: "journey", title: "One Club Legend", description: "Play 20 seasons for a single club.", icon: "🛡️" },

  // Journey: Mythic
  { id: "bdor_10", category: "mythic", mode: "journey", title: "10 Ballon d'Ors", description: "Win 10 Ballon d'Ors in a single career.", icon: "🔟" },
  { id: "injury_free", category: "mythic", mode: "journey", title: "Ironman", description: "Complete a 15+ year career without a serious injury.", icon: "🦾" },
  { id: "100_trophy_cabinet", category: "mythic", mode: "journey", title: "Completionist", description: "Finish career with every major team and individual trophy.", icon: "💯" },

  // Journey: Wealth & Empire
  { id: "wealth_millionaire", category: "wealth", mode: "journey", title: "Millionaire", description: "Accumulate 1M in career earnings.", icon: "💰" },
  { id: "wealth_billionaire", category: "wealth", mode: "journey", title: "Billionaire Club", description: "Accumulate 1B in career earnings.", icon: "💎" },
  { id: "wealth_club_owner", category: "wealth", mode: "journey", title: "The Boss", description: "Buy a majority stake in a football club.", icon: "👔" },
  { id: "wealth_jet_setter", category: "wealth", mode: "journey", title: "Jet Setter", description: "Purchase a luxury private jet.", icon: "✈️" },
  { id: "charity_founder", category: "wealth", mode: "journey", title: "Philanthropist", description: "Found a charitable global foundation.", icon: "❤️" },

  // Journey: Scandals & Drama
  { id: "drama_traitor", category: "drama", mode: "journey", title: "Traitor", description: "Force a controversial transfer out of your club.", icon: "🐍" },
  { id: "drama_agent_chaos", category: "drama", mode: "journey", title: "Agent Chaos", description: "Have a super-agent engineer a blockbuster forced move.", icon: "📱" },
  { id: "injury_catastrophic", category: "drama", mode: "journey", title: "Heartbreak", description: "Suffer a catastrophic career-threatening injury.", icon: "🩹" },

  // Journey: Progress
  { id: "career_1000_goals", category: "progress", mode: "journey", title: "Pelé Tier", description: "Score 1,000 goals in a single career.", icon: "👑" },
  { id: "career_one_club_man", category: "progress", mode: "journey", title: "One Club Man", description: "Play 15+ seasons at a single club and retire there.", icon: "❤️" },
  { id: "career_journeyman", category: "progress", mode: "journey", title: "Journeyman", description: "Play for 10 different clubs across your career.", icon: "🧳" },

  // Journey: Secret
  { id: "the_last_dance", category: "secret", mode: "journey", title: "The Last Dance", description: "Win the Ballon d'Or in your final retirement season.", icon: "🕺" },
  { id: "against_all_odds", category: "secret", mode: "journey", title: "Against All Odds", description: "Win the Champions League with an underdog team.", icon: "⚔️" },
  { id: "the_phoenix", category: "secret", mode: "journey", title: "The Phoenix", description: "Return from a severe injury and win the Ballon d'Or.", icon: "🐦" },
  { id: "immortal", category: "secret", mode: "journey", title: "Immortal Status", description: "Finish your career cemented at #1 in GOAT history.", icon: "🌟" },

  // =========================================================================
  // AGENT CAREER MODE ACHIEVEMENTS
  // =========================================================================
  { id: "agent_first_client", category: "gameplay", mode: "agent", title: "First Signature", description: "Sign your first client to a representation contract in Agent Career.", icon: "✍️" },
  { id: "agent_roster_8", category: "rare", mode: "agent", title: "Boutique Stable", description: "Represent 8 or more active clients simultaneously.", icon: "📋" },
  { id: "agent_commission_5m", category: "rare", mode: "agent", title: "Seven-Figure Broker", description: "Generate 5M+ in cumulative agency transfer commissions.", icon: "💼" },
  { id: "agent_blockbuster_100m", category: "epic", mode: "agent", title: "Mercato Architect", description: "Broker a single transfer deal worth 100M+.", icon: "🏛️" },
  { id: "agent_wealth_50m", category: "wealth", mode: "agent", title: "Agency Reserve", description: "Grow your agency cash reserve or net worth to 50M+.", icon: "💰" },
  { id: "agent_ucl_client", category: "epic", mode: "agent", title: "Champions Envoy", description: "Represent an active client who wins the Champions League.", icon: "⭐" },
  { id: "agent_ballon_dor_client", category: "legendary", mode: "agent", title: "The Kingmaker", description: "Have an active client win the Ballon d'Or under your representation.", icon: "👑" },
  { id: "agent_elite_agency", category: "legendary", mode: "agent", title: "Global Powerhouse", description: "Advance your agency to Global Elite / Stage 5+ status.", icon: "🌐" },

  // =========================================================================
  // SCOUT CAREER MODE ACHIEVEMENTS
  // =========================================================================
  { id: "scout_first_report", category: "gameplay", mode: "scout", title: "Notebook Open", description: "Attend matches and file your first scouting report in Scout Career.", icon: "📝" },
  { id: "scout_dossiers_15", category: "gameplay", mode: "scout", title: "Deep Network", description: "Build scouting dossiers on 15+ different players worldwide.", icon: "🗂️" },
  { id: "scout_wonderkid_spotter", category: "rare", mode: "scout", title: "Wonderkid Hunter", description: "Evaluate or shortlist 3+ U21 talents with 85+ potential.", icon: "💎" },
  { id: "scout_trusted_signing", category: "epic", mode: "scout", title: "Board Approval", description: "Have your club sign a player from your formal recommendations.", icon: "🤝" },
  { id: "scout_sharp_eye", category: "rare", mode: "scout", title: "Sharp Evaluator", description: "Reach an 80%+ scouting accuracy score with 5+ completed reports.", icon: "🎯" },
  { id: "scout_chief_director", category: "legendary", mode: "scout", title: "Head of Recruitment", description: "Earn promotion to Chief Scout or Head of Recruitment.", icon: "🎖️" },

  // =========================================================================
  // FOOTBALL QUIZ MODE ACHIEVEMENTS
  // =========================================================================
  { id: "quiz_first_run", category: "gameplay", mode: "quiz", title: "Kickoff Scholar", description: "Answer at least 5 football trivia questions in Quiz Mode.", icon: "⚽" },
  { id: "quiz_streak_10", category: "rare", mode: "quiz", title: "Hot Streak", description: "Reach a 10-question correct streak in Football Quiz.", icon: "🔥" },
  { id: "quiz_streak_25", category: "epic", mode: "quiz", title: "Tactical Savant", description: "Achieve a 25-question correct streak without missing.", icon: "⚡" },
  { id: "quiz_gauntlet_50", category: "epic", mode: "quiz", title: "Quiz Centurion", description: "Answer 50+ quiz questions correctly across all modes.", icon: "🏆" },
  { id: "quiz_category_master", category: "rare", mode: "quiz", title: "Category Virtuoso", description: "Get 20+ correct answers in any single Quiz knowledge category.", icon: "📚" },
  { id: "quiz_encyclopedia", category: "legendary", mode: "quiz", title: "Football Encyclopedia", description: "Reach 28,000+ Football IQ (Encyclopedia rank or above).", icon: "🧠" },

  // =========================================================================
  // LEGEND DRAFT MODE ACHIEVEMENTS
  // =========================================================================
  { id: "draft_complete", category: "gameplay", mode: "draft", title: "Draft Night", description: "Complete a full Legend Draft and generate your prospect.", icon: "🃏" },
  { id: "draft_chemistry_master", category: "rare", mode: "draft", title: "Chemistry Architect", description: "Score 100+ total Chemistry points during Legend Draft.", icon: "⚗️" },
  { id: "draft_prodigy", category: "epic", mode: "draft", title: "Generational Prospect", description: "Draft a prospect with 80+ starting OVR or 93+ potential.", icon: "🌟" },

  // =========================================================================
  // TIME TRAVELER & SANDBOX TIMELINES ACHIEVEMENTS
  // =========================================================================
  { id: "timeline_time_traveler", category: "gameplay", mode: "timelines", title: "Temporal Shift", description: "Enter a historical Time Traveler scenario.", icon: "🕰️" },
  { id: "timeline_sandbox_architect", category: "rare", mode: "timelines", title: "Universe Architect", description: "Design and launch a custom What-If Sandbox timeline.", icon: "🛠️" },
  { id: "timeline_butterfly_effect", category: "epic", mode: "timelines", title: "Butterfly Effect", description: "Finish an alternate timeline career ahead of the historical benchmark.", icon: "🦋" },

  // =========================================================================
  // MUSEUM & WORLD RECORDS ACHIEVEMENTS
  // =========================================================================
  { id: "museum_curator", category: "gameplay", mode: "museum_records", title: "Grand Curator", description: "Open your 3D Career Museum to inspect your career exhibits.", icon: "🏛️" },
  { id: "museum_all_wings", category: "epic", mode: "museum_records", title: "Architectural Legacy", description: "Unlock all 13 exhibition wings inside a Career Museum.", icon: "✨" },
  { id: "record_breaker", category: "rare", mode: "museum_records", title: "History Rewritten", description: "Break an Official World Record in the Records Book.", icon: "📜" },
  { id: "hof_immortal_top", category: "legendary", mode: "museum_records", title: "Hall of Fame Immortal", description: "Induct a legend into the Hall of Fame with 1,000+ GOAT Score.", icon: "👑" },

  // Ultra Secret
  { id: "football_god", category: "ultra_secret", mode: "global", title: "Football God", description: "Unlock every other achievement in the game.", icon: "👑" },
  { id: "the_impossible", category: "ultra_secret", mode: "journey", title: "The Impossible", description: "Retire with 99 OVR, maximum Legacy, #1 GOAT, and every trophy.", icon: "💎" },
];

export interface UnlockedAchievement {
  id: string;
  unlockedAt: number;
}

export interface GlobalStats {
  totalGoals: number;
  totalAssists: number;
  totalBallonDors: number;
  totalWorldCups: number;
  totalSeasons?: number;
}

export interface GlobalProfile {
  achievements: UnlockedAchievement[];
  stats: GlobalStats;
}

let cachedGlobalProfile: GlobalProfile | null = null;
let unlockedIdSet: Set<string> | null = null;
let saveDebounceTimer: any = null;

export const resetGlobalProfileCache = () => {
  if (saveDebounceTimer) {
    clearTimeout(saveDebounceTimer);
    saveDebounceTimer = null;
  }
  cachedGlobalProfile = null;
  unlockedIdSet = null;
};

export const getGlobalProfile = (): GlobalProfile => {
  if (cachedGlobalProfile) {
    return cachedGlobalProfile;
  }

  try {
    const saved = getGameStorage().getItem("legacy_global_profile");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.stats) {
        parsed.stats = { totalGoals: 0, totalAssists: 0, totalBallonDors: 0, totalWorldCups: 0, totalSeasons: 0 };
      }
      cachedGlobalProfile = parsed;
      unlockedIdSet = new Set((parsed.achievements || []).map((a: any) => a.id));
      return cachedGlobalProfile!;
    }
  } catch {}

  cachedGlobalProfile = {
    achievements: [],
    stats: { totalGoals: 0, totalAssists: 0, totalBallonDors: 0, totalWorldCups: 0, totalSeasons: 0 },
  };
  unlockedIdSet = new Set();
  return cachedGlobalProfile;
};

export const saveGlobalProfile = (profile: GlobalProfile, immediate: boolean = false) => {
  cachedGlobalProfile = profile;
  if (!unlockedIdSet) {
    unlockedIdSet = new Set((profile.achievements || []).map((a) => a.id));
  }

  if (immediate) {
    if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
    try {
      getGameStorage().setItem("legacy_global_profile", JSON.stringify(profile));
    } catch {}
    return;
  }

  if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
  saveDebounceTimer = setTimeout(() => {
    try {
      getGameStorage().setItem("legacy_global_profile", JSON.stringify(cachedGlobalProfile || profile));
    } catch {}
  }, 250);
};

// Map legacy or alternative IDs to standard definition IDs
const ID_ALIASES: Record<string, string> = {
  club_owner: "wealth_club_owner",
  charity_foundation: "charity_founder",
};

export const unlockAchievement = (rawId: string) => {
  const id = ID_ALIASES[rawId] || rawId;

  if (unlockedIdSet && unlockedIdSet.has(id)) {
    return;
  }

  const profile = getGlobalProfile();
  if (unlockedIdSet && unlockedIdSet.has(id)) {
    return;
  }

  if (!profile.achievements.some((a) => a.id === id)) {
    profile.achievements.push({
      id,
      unlockedAt: Date.now(),
    });
    if (!unlockedIdSet) {
      unlockedIdSet = new Set(profile.achievements.map((a) => a.id));
    } else {
      unlockedIdSet.add(id);
    }
    saveGlobalProfile(profile, false);

    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (def) {
      window.dispatchEvent(new CustomEvent("achievement_unlocked", { detail: def }));
    }

    if (id !== "football_god") {
      const validStandardIds = new Set(ACHIEVEMENTS.filter((a) => a.id !== "football_god").map((a) => a.id));
      const unlockedValidCount = profile.achievements.filter((a) => validStandardIds.has(a.id)).length;
      if (unlockedValidCount >= validStandardIds.size) {
        unlockAchievement("football_god");
      }
    }
  }
};

export const getUnlockedAchievements = () => getGlobalProfile().achievements;

export const incrementGlobalStats = (
  goals: number,
  assists: number,
  bdos: number,
  wcs: number,
  seasons: number = 0
) => {
  const profile = getGlobalProfile();
  profile.stats.totalGoals += goals || 0;
  profile.stats.totalAssists += assists || 0;
  profile.stats.totalBallonDors += bdos || 0;
  profile.stats.totalWorldCups += wcs || 0;
  profile.stats.totalSeasons = (profile.stats.totalSeasons || 0) + (seasons || 0);

  saveGlobalProfile(profile);

  if (profile.stats.totalGoals >= 2500) unlockAchievement("global_goals_2500");
  if (profile.stats.totalGoals >= 5000) unlockAchievement("global_goals_5000");
  if (profile.stats.totalGoals >= 10000) unlockAchievement("global_goals_10000");

  if (profile.stats.totalAssists >= 1000) unlockAchievement("global_assists_1000");
  if (profile.stats.totalAssists >= 5000) unlockAchievement("global_assists_5000");
  if (profile.stats.totalAssists >= 10000) unlockAchievement("global_assists_10000");

  if (profile.stats.totalBallonDors >= 10) unlockAchievement("global_bdos_10");
  if (profile.stats.totalBallonDors >= 25) unlockAchievement("global_bdos_25");

  if (profile.stats.totalWorldCups >= 5) unlockAchievement("global_wcs_5");
  if (profile.stats.totalWorldCups >= 10) unlockAchievement("global_wcs_10");

  if ((profile.stats.totalSeasons || 0) >= 100) unlockAchievement("global_seasons_100");
  if ((profile.stats.totalSeasons || 0) >= 500) unlockAchievement("global_seasons_500");
  if ((profile.stats.totalSeasons || 0) >= 1000) unlockAchievement("global_seasons_1000");
};

export const checkCareerAchievements = (state: JourneyState, player: CustomPlayer) => {
  if (!state || !state.careerSeasons) return;

  const anyState = state as any;
  const anyPlayer = player as any;

  // Wealth & Lifestyle
  if (state.money >= 1000000) unlockAchievement("wealth_millionaire");
  if (state.money >= 100000000) unlockAchievement("wealth_100m");
  if (state.money >= 1000000000) unlockAchievement("wealth_billionaire");
  if (state.money >= 1000000000) unlockAchievement("wealth_1b");
  if ((state.investments || []).includes("football_club_ownership")) unlockAchievement("wealth_club_owner");
  if ((state.investments || []).includes("private_jet")) unlockAchievement("wealth_jet_setter");
  if ((state.investments || []).includes("charity_foundation")) unlockAchievement("charity_founder");

  // Drama & Scandals
  const hasTraitor = (state.historyEvents || []).some(
    (e) => e.includes("Transfer Request") || e.includes("forced a move")
  );
  if (hasTraitor) unlockAchievement("drama_traitor");
  if ((state.historyEvents || []).some((e) => e.includes("Agent Jorge") || e.includes("Jorge Mendes"))) {
    unlockAchievement("drama_agent_chaos");
  }
  if (anyState.injuryHistory && anyState.injuryHistory.some((inj: any) => inj.severity === "critical" || inj.daysOut > 120)) {
    unlockAchievement("injury_catastrophic");
  }

  // Career Goals, Assists, Clean Sheets & Appearances
  const totalGoals = state.careerSeasons.reduce((acc, season) => acc + (season.goals || 0), 0);
  const totalAssists = state.careerSeasons.reduce((acc, season) => acc + (season.assists || 0), 0);
  const totalCleanSheets = state.careerSeasons.reduce((acc, season: any) => acc + (season.cleanSheets || 0), 0);
  const totalApps = state.careerSeasons.reduce(
    (acc, season: any) => acc + (season.matchesPlayed || season.appearances || season.matches || 0),
    0
  );

  if (totalGoals >= 100) unlockAchievement("goal_100");
  if (totalGoals >= 500) unlockAchievement("goal_500");
  if (totalGoals >= 1000) {
    unlockAchievement("goal_1000");
    unlockAchievement("career_1000_goals");
  }

  if (totalAssists >= 100) unlockAchievement("assist_100");
  if (totalAssists >= 250) unlockAchievement("assist_250");
  if (totalApps >= 1000) unlockAchievement("appearances_1000");
  if (totalCleanSheets >= 50) unlockAchievement("journey_clean_sheets_50");
  if (totalCleanSheets >= 200) unlockAchievement("journey_clean_sheets_200");

  // Single-season extra checks
  if (state.careerSeasons.some((s) => (s.assists || 0) >= 25)) {
    unlockAchievement("journey_assist_king_single");
  }
  if (
    state.careerSeasons.some((s) =>
      (s.individualAwards || []).some((a) => a.toLowerCase().includes("european golden shoe"))
    )
  ) {
    unlockAchievement("journey_european_shoe");
  }
  if ((anyPlayer?.careerStats?.continentalCups || 0) > 0) {
    unlockAchievement("journey_continental_champ");
  }

  // Ballon d'Or totals
  const totalBdos = state.careerSeasons.reduce(
    (acc, s) => acc + (s.individualAwards?.some((a) => a.toLowerCase().includes("ballon d'or")) ? 1 : 0),
    0
  );
  if (totalBdos >= 1) unlockAchievement("first_bdor");
  if (totalBdos >= 5) unlockAchievement("bdor_5");
  if (totalBdos >= 10) unlockAchievement("bdor_10");

  // Final Season Ballon d'Or (The Last Dance)
  const lastSeason = state.careerSeasons[state.careerSeasons.length - 1];
  if (lastSeason && lastSeason.individualAwards?.some((a) => a.toLowerCase().includes("ballon d'or"))) {
    unlockAchievement("the_last_dance");
  }

  // Clubs & Longevity
  if (state.careerSeasons.length >= 10) {
    const uniqueClubs = new Set(state.careerSeasons.map((s) => s.club));
    if (uniqueClubs.size >= 10) unlockAchievement("career_journeyman");
    if (uniqueClubs.size >= 5) unlockAchievement("trophies_5_countries");
    if (uniqueClubs.size === 1 && state.careerSeasons.length >= 15) unlockAchievement("career_one_club_man");
    if (uniqueClubs.size === 1 && state.careerSeasons.length >= 20) unlockAchievement("one_club_20");
  }

  // Injury Free (15+ seasons without critical/major injury)
  const hasMajorInj =
    anyState.injuryHistory && anyState.injuryHistory.some((inj: any) => inj.severity === "critical" || inj.daysOut > 90);
  if (!hasMajorInj && state.careerSeasons.length >= 15) {
    unlockAchievement("injury_free");
  }

  // GOAT ranking #1 & Immortal
  if (anyPlayer && (anyPlayer.goatRank === 1 || anyPlayer.goatScore >= 950)) {
    unlockAchievement("goat_1");
    unlockAchievement("immortal");
  }
  if (anyPlayer && (anyPlayer.goatScore || 0) >= 1000) {
    unlockAchievement("hof_immortal_top");
  }

  // World Records broken
  if (
    (anyPlayer?.recordsBroken && anyPlayer.recordsBroken.length > 0) ||
    (anyPlayer?.recordsBook && anyPlayer.recordsBook.some((r: any) => r.brokenByPlayer))
  ) {
    unlockAchievement("record_breaker");
  }

  // The Impossible (99 OVR, max legacy, #1 GOAT, every trophy)
  const hasAllTrophies =
    anyPlayer?.careerStats?.championsLeagues &&
    anyPlayer.careerStats.championsLeagues > 0 &&
    anyPlayer.careerStats.worldCups &&
    anyPlayer.careerStats.worldCups > 0 &&
    anyPlayer.careerStats.leagueTitles &&
    anyPlayer.careerStats.leagueTitles > 0;
  if (player && player.ovr >= 99 && (anyPlayer?.goatRank === 1 || anyPlayer?.goatScore >= 990) && hasAllTrophies) {
    unlockAchievement("the_impossible");
  }
};

export const checkAgentAchievements = (save: any) => {
  if (!save || !save.agent) return;
  const clients: any[] = Array.isArray(save.clients) ? save.clients : [];
  const stats = save.agent.careerStats || {};
  const cash = Number(save.agent.cash ?? save.agent.balance ?? 0);
  const netWorth = Number(save.agent.netWorth ?? cash);
  const totalCommissions = Number(stats.totalCommissionsEarned ?? stats.totalEarnings ?? 0);
  const biggestFee = Number(stats.highestTransferFee ?? stats.recordTransferFee ?? 0);
  const tier = String(save.agent.agencyTier || "").toUpperCase();
  const stage = Number(save.agencyProgression?.stageIndex ?? save.agent.progressionStage ?? 1);

  if (clients.length >= 1) unlockAchievement("agent_first_client");
  if (clients.length >= 8) unlockAchievement("agent_roster_8");
  if (totalCommissions >= 5) unlockAchievement("agent_commission_5m"); // Agent commissions are stored in €M
  if (biggestFee >= 100) unlockAchievement("agent_blockbuster_100m");
  if (Math.max(cash, netWorth) >= 50) unlockAchievement("agent_wealth_50m");
  if (
    clients.some(
      (c) =>
        (c.trophyCabinet || []).some((t: any) => String(t?.name || t).toLowerCase().includes("champions league")) ||
        (c.seasons || []).some((s: any) => s.wonUcl || (s.trophiesWon || []).some((t: string) => t.toLowerCase().includes("champions")))
    )
  ) {
    unlockAchievement("agent_ucl_client");
  }
  if (
    clients.some(
      (c) =>
        (c.awardsWon || []).some((a: any) => String(a?.name || a).toLowerCase().includes("ballon d'or")) ||
        (c.seasons || []).some((s: any) => (s.awards || []).some((a: string) => a.toLowerCase().includes("ballon d'or")))
    )
  ) {
    unlockAchievement("agent_ballon_dor_client");
  }
  if (tier === "GLOBAL_ELITE" || stage >= 5) {
    unlockAchievement("agent_elite_agency");
  }
};

export const checkScoutAchievements = (save: any) => {
  if (!save) return;
  const matchesAttended = Number(save.stats?.matchesAttended || 0);
  const reportsCount = Array.isArray(save.reports) ? save.reports.length : Number(save.stats?.reportsFiled || 0);
  const knowledgeEntries = Object.values(save.knowledge || {}) as any[];
  const signedRecommendations = Number(save.stats?.successfulSignings || 0);
  const formalSigned = Array.isArray(save.formalRecommendations)
    ? save.formalRecommendations.filter((r: any) => r.outcome === "SIGNED" || r.status === "SIGNED").length
    : 0;
  const accuracy = Number(save.profile?.accuracyScore || 0);
  const rank = String(save.profile?.rank || "").toUpperCase();

  if (reportsCount >= 1 || matchesAttended >= 1) unlockAchievement("scout_first_report");
  if (knowledgeEntries.length >= 15) unlockAchievement("scout_dossiers_15");

  const wonderkidsCount = knowledgeEntries.filter(
    (k: any) => Number(k?.age ?? 25) <= 21 && Number(k?.estimatedPot ?? k?.potential ?? 0) >= 85
  ).length;
  if (wonderkidsCount >= 3 || Number(save.stats?.wonderkidsFound || 0) >= 3) {
    unlockAchievement("scout_wonderkid_spotter");
  }

  if (signedRecommendations >= 1 || formalSigned >= 1) {
    unlockAchievement("scout_trusted_signing");
  }
  if (accuracy >= 80 && reportsCount >= 5) {
    unlockAchievement("scout_sharp_eye");
  }
  if (rank.includes("CHIEF") || rank.includes("DIRECTOR") || rank.includes("HEAD")) {
    unlockAchievement("scout_chief_director");
  }
};

export const checkQuizAchievements = (profile: any) => {
  if (!profile) return;
  const answered = Math.max(profile.totalQuestionsAnswered || 0, profile.totalAnswered || 0);
  const correct = Math.max(profile.totalQuestionsCorrect || 0, profile.totalCorrect || 0);
  const bestStreak = Math.max(profile.highestStreak || 0, profile.bestStreak || 0);
  const iq = Number(profile.footballIQ || 0);

  if (answered >= 5) unlockAchievement("quiz_first_run");
  if (bestStreak >= 10) unlockAchievement("quiz_streak_10");
  if (bestStreak >= 25) unlockAchievement("quiz_streak_25");
  if (correct >= 50) unlockAchievement("quiz_gauntlet_50");
  if (iq >= 28000) unlockAchievement("quiz_encyclopedia");

  const catValues = Object.values(profile.categoryStats || {}).map((c: any) => Number(c?.correct || 0));
  const masteredValues = Object.values(profile.categoriesMastered || {}).map((v: any) => Number(v || 0));
  if (Math.max(0, ...catValues, ...masteredValues) >= 20) {
    unlockAchievement("quiz_category_master");
  }
};

export const checkDraftAchievements = (player: CustomPlayer, chemistryScore: number) => {
  unlockAchievement("draft_complete");
  if (chemistryScore >= 100) unlockAchievement("draft_chemistry_master");
  if ((player.ovr || 0) >= 80 || ((player as any).potential || 0) >= 93) {
    unlockAchievement("draft_prodigy");
  }
};

export const checkTimelineAchievements = (
  kind: "timetravel" | "sandbox" | "completed",
  player?: CustomPlayer
) => {
  if (kind === "timetravel") {
    unlockAchievement("timeline_time_traveler");
  } else if (kind === "sandbox") {
    unlockAchievement("timeline_sandbox_architect");
  } else if (kind === "completed" && player) {
    const anyPlayer = player as any;
    const realGoals = anyPlayer.realStats?.goals || 0;
    const simGoals = player.careerStats?.totalGoals || 0;
    const realBdos = anyPlayer.realStats?.bdos || 0;
    const simBdos = player.careerStats?.ballonDors || 0;
    if (simGoals > realGoals || simBdos > realBdos || (player.goatScore || 0) >= 850) {
      unlockAchievement("timeline_butterfly_effect");
    }
  }
};

export const checkMuseumAndRecordsAchievements = (options: {
  visitedMuseum?: boolean;
  unlockedWingsCount?: number;
  brokenRecordsCount?: number;
  hallOfFame?: CustomPlayer[];
}) => {
  if (options.visitedMuseum) unlockAchievement("museum_curator");
  if ((options.unlockedWingsCount || 0) >= 13) unlockAchievement("museum_all_wings");
  if ((options.brokenRecordsCount || 0) >= 1) unlockAchievement("record_breaker");
  if (options.hallOfFame && options.hallOfFame.some((p) => (p.goatScore || 0) >= 1000)) {
    unlockAchievement("hof_immortal_top");
  }
};
