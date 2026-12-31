import { CustomPlayer, JourneyState, SeasonResult } from "../types";
import { GOAT_RANKINGS, RankingEntry } from "../data/rankings";
import { generatePersonalCareerFrivolities } from "../engine/FrivolityEngine";
import { calculateGoatScore } from "./goatScore";


export interface SignatureMoment {
  id: string;
  type: "match" | "season";
  year: number;
  age: number;
  title: string;
  description: string;
  stats: string;
  category: "trophy" | "goals" | "clinical" | "transfer" | "loyal";
}

export interface LegacyCommentaryEntry {
  id: string;
  year: number;
  source: string; // Gary Neville, Roy Keane, Jamie Carragher, Fan Feed, Marca, etc.
  role: string; // Pundit, Critic, Reporter, Supporter
  text: string;
  vibe: "positive" | "critical" | "neutral" | "hype";
}

export interface LegacyMeters {
  clubLegend: number;
  fanPopularity: number;
  reputation: number;
  loyalty: number;
  clutchFactor: number;
  aura: number;
  leadership: number;
  historicalLegacy: number;
}

export interface HistoryRecordMilestone {
  id: string;
  name: string;
  holder: string;
  targetValue: number;
  playerValue: number;
  unit: string;
  isBroken: boolean;
  category: "goals" | "assists" | "trophies" | "bdo";
  description: string;
}

// 1. Live GOAT Rank Calculator
export const getLiveGoatRank = (
  player: CustomPlayer,
  currentSeasons: SeasonResult[],
): {
  score: number;
  rank: number;
  previousRank: number;
  rankChange: number;
  nearestLegendAbove: RankingEntry | null;
  nearestLegendBelow: RankingEntry | null;
  tier: string;
  tierColor: string;
} => {
  const totalGoals = currentSeasons.reduce((sum, s) => sum + s.goals, 0);
  const totalAssists = currentSeasons.reduce((sum, s) => sum + s.assists, 0);
  const totalMatches = currentSeasons.reduce((sum, s) => sum + s.matches, 0);
  const ballonDors = currentSeasons.filter((s) =>
    s.individualAwards?.includes("Ballon d'Or"),
  ).length;
  const ucls = currentSeasons.filter((s) =>
    s.trophies?.includes("Champions League"),
  ).length;
  const leagues = currentSeasons.filter((s) =>
    s.trophies?.some((t) => t.includes("Title")),
  ).length;
  const worldCups = currentSeasons.filter((s) =>
    s.trophies?.includes("World Cup"),
  ).length;

  // Average Rating
  const avgRating =
    currentSeasons.length > 0
      ? currentSeasons.reduce((sum, s) => sum + s.averageRating, 0) /
        currentSeasons.length
      : 6.0;

  // Let's determine records broken count
  const records: string[] = [];
  if (totalGoals > 820) records.push("All-Time Goalscorer");
  if (totalAssists > 380) records.push("All-Time Playmaker");
  if (ucls >= 6) records.push("Most Champions Leagues");
  if (ballonDors >= 8) records.push("Most Ballon d'Ors");
  if (worldCups >= 3) records.push("Most World Cups");

  // Utilize the exact same 5-pillar math as calculateGoatScore
  const goatScore = calculateGoatScore(
    player,
    {
      totalGoals,
      totalAssists,
      totalMatches,
      ballonDors,
      ucls,
      leagues,
      worldCups,
      averageRating: avgRating,
      recordsBroken: records,
    },
    currentSeasons,
  );

  // Determine current ranking
  const getRankOfScore = (scoreVal: number): number => {
    const combined = [
      ...GOAT_RANKINGS,
      { name: player.name, score: scoreVal },
    ].sort((a, b) => b.score - a.score);
    const pIndex = combined.findIndex((e) => e.name === player.name);
    return pIndex + 1;
  };

  const currentRank = getRankOfScore(goatScore);

  // Compute ranking from previous season to show changes
  let previousRank = currentRank;
  if (currentSeasons.length > 1) {
    const prevSeasons = currentSeasons.slice(0, currentSeasons.length - 1);
    const prevGoals = prevSeasons.reduce((sum, s) => sum + s.goals, 0);
    const prevAssists = prevSeasons.reduce((sum, s) => sum + s.assists, 0);
    const prevMatches = prevSeasons.reduce((sum, s) => sum + s.matches, 0);
    const prevBdo = prevSeasons.filter((s) =>
      s.individualAwards?.includes("Ballon d'Or"),
    ).length;
    const prevUcl = prevSeasons.filter((s) =>
      s.trophies?.includes("Champions League"),
    ).length;
    const prevLeagues = prevSeasons.filter((s) =>
      s.trophies?.some((t) => t.includes("Title")),
    ).length;
    const prevWc = prevSeasons.filter((s) =>
      s.trophies?.includes("World Cup"),
    ).length;
    const prevAvgRating =
      prevSeasons.reduce((sum, s) => sum + s.averageRating, 0) /
      prevSeasons.length;

    const prevRecords: string[] = [];
    if (prevGoals > 820) prevRecords.push("All-Time Goalscorer");
    if (prevAssists > 380) prevRecords.push("All-Time Playmaker");
    if (prevUcl >= 6) prevRecords.push("Most Champions Leagues");
    if (prevBdo >= 8) prevRecords.push("Most Ballon d'Ors");
    if (prevWc >= 3) prevRecords.push("Most World Cups");

    const prevGoatScore = calculateGoatScore(
      player,
      {
        totalGoals: prevGoals,
        totalAssists: prevAssists,
        totalMatches: prevMatches,
        ballonDors: prevBdo,
        ucls: prevUcl,
        leagues: prevLeagues,
        worldCups: prevWc,
        averageRating: prevAvgRating,
        recordsBroken: prevRecords,
      },
      prevSeasons,
    );

    // We must find rank in the rankings
    const combinedPrev = [
      ...GOAT_RANKINGS,
      { name: player.name, score: prevGoatScore },
    ].sort((a, b) => b.score - a.score);
    previousRank = combinedPrev.findIndex((e) => e.name === player.name) + 1;
  }

  // Find nearest legends
  const finalSorted = [
    ...GOAT_RANKINGS,
    { name: player.name, score: goatScore },
  ].sort((a, b) => b.score - a.score);
  const playerIdx = finalSorted.findIndex((e) => e.name === player.name);

  const nearestLegendAbove = playerIdx > 0 ? finalSorted[playerIdx - 1] : null;
  const nearestLegendBelow =
    playerIdx < finalSorted.length - 1 ? finalSorted[playerIdx + 1] : null;

  // Determine Tiers
  let tier = "Rising Star";
  let tierColor = "text-slate-400";
  if (goatScore >= 12000) {
    tier = "Inmortal Legend (GOAT Tier)";
    tierColor =
      "text-amber-400 font-black drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]";
  } else if (goatScore >= 8000) {
    tier = "Pantheon Elite";
    tierColor = "text-purple-400 font-extrabold";
  } else if (goatScore >= 5000) {
    tier = "Historical Great";
    tierColor = "text-emerald-400 font-bold";
  } else if (goatScore >= 3000) {
    tier = "Global Superstar";
    tierColor = "text-cyan-400 font-medium";
  } else if (goatScore >= 1500) {
    tier = "Established Icon";
    tierColor = "text-indigo-400";
  }

  return {
    score: goatScore,
    rank: currentRank,
    previousRank,
    rankChange: previousRank - currentRank, // Positive is good! e.g., rank 15 from 20 is +5.
    nearestLegendAbove,
    nearestLegendBelow,
    tier,
    tierColor,
  };
};

// 2. Dynamic commentary generator
export const generateSeasonCommentary = (
  player: CustomPlayer,
  season: SeasonResult,
  allSeasons: SeasonResult[],
  wasTransferred: boolean,
): LegacyCommentaryEntry[] => {
  const year = season.year;
  const matchCount = season.matches;
  const goals = season.goals;
  const assists = season.assists;
  const bdoWinner = season.individualAwards?.includes("Ballon d'Or");
  const wonUcl = season.trophies?.includes("Champions League");
  const wonWorldCup = season.trophies?.includes("World Cup");
  const averageRating = season.averageRating;

  const entries: LegacyCommentaryEntry[] = [];

  // Pundit: Gary Neville
  if (bdoWinner) {
    entries.push({
      id: `neville_${year}_bdo`,
      year,
      source: "Gary Neville",
      role: "Former Manchester United Captain & Sky Sports Analyst",
      text: `Let's be absolutely clear here. To win a Ballon d'Or is one thing, but the manner in which ${player.name} went out, stood center stage, and commanded football history this year is breathtaking. He is performing at a level that rivals Johan Cruyff's absolute peak.`,
      vibe: "hype",
    });
  } else if (wonWorldCup) {
    entries.push({
      id: `neville_${year}_wc`,
      year,
      source: "Gary Neville",
      role: "Sky Sports Pundit",
      text: `The debate is finished. When you win the World Cup, you enter the sacred chamber. ${player.name} carried his nation's heavy dreams. That's a defining milestone that write icons into folklore.`,
      vibe: "positive",
    });
  } else if (goals > 30) {
    entries.push({
      id: `neville_${year}_goals`,
      year,
      source: "Gary Neville",
      role: "Sky Sports Pundit",
      text: `Thirty-plus goals in an elite division is staggering. From a tactical standpoint, his positioning and finishing is so ahead of his peers that defenders are chasing ghosts.`,
      vibe: "positive",
    });
  } else {
    entries.push({
      id: `neville_${year}_neutral`,
      year,
      source: "Gary Neville",
      role: "Sky Sports Pundit",
      text: `${player.name} maintains an incredible standard of elite performance. His work rate under ${season.manager} makes him indispensable to the team block.`,
      vibe: "neutral",
    });
  }

  // Pundit: Roy Keane (Brutally honest, critical or hard-to-please style)
  if (wasTransferred) {
    entries.push({
      id: `keane_${year}_trans`,
      year,
      source: "Roy Keane",
      role: "Brutally Honest TV Pundit",
      text: `He wanted out. These modern players, as soon as their agents start crying on television, they seek a move. Go out on the pitch, lick your wounds, and play for the badge! Let's see if he can handle the weight of ${season.club} with all those wages rolling in.`,
      vibe: "critical",
    });
  } else if (averageRating > 7.85) {
    entries.push({
      id: `keane_${year}_super`,
      year,
      source: "Roy Keane",
      role: "Brutally Honest TV Pundit",
      text: `I'll give credit where credit's due. He was outstanding this season. Direct, no-nonsense, didn't do any of that ridiculous micro-blogging nonsense. He stood up like a proper leader when it mattered. Simple as that.`,
      vibe: "positive",
    });
  } else if (season.daysInjured && season.daysInjured > 80) {
    entries.push({
      id: `keane_${year}_inj`,
      year,
      source: "Roy Keane",
      role: "Brutally Honest TV Pundit",
      text: `He's spent half the campaign in the treatment room. You can't lead a team to titles from a massage table. He needs to toughen up physically and focus on his rehabilitation.`,
      vibe: "critical",
    });
  } else {
    entries.push({
      id: `keane_${year}_neutral`,
      year,
      source: "Roy Keane",
      role: "Brutally Honest TV Pundit",
      text: `He is comfortable. He had a decent season, but I want to see him doing it in the massive Champions League nights against the elite systems. No good cruising in ordinary league ties.`,
      vibe: "neutral",
    });
  }

  // Pundit: Jamie Carragher
  if (wonUcl) {
    entries.push({
      id: `carra_${year}_ucl`,
      year,
      source: "Jamie Carragher",
      role: "Sky Sports Pundit",
      text: `Unbelievable! Those European European nights are historic, and ${player.name} was absolutely clinical. Punditry cannot explain the level of big-match temperament he displayed. Unmatched!`,
      vibe: "hype",
    });
  } else if (assists > 10) {
    entries.push({
      id: `carra_${year}_assists`,
      year,
      source: "Jamie Carragher",
      role: "Sky Sports Pundit",
      text: `He registered ${assists} assists! His passing vision is pure genius. He has that rare ability to slow down time in the final third and execute the perfect release.`,
      vibe: "positive",
    });
  } else {
    entries.push({
      id: `carra_${year}_neutral`,
      year,
      source: "Jamie Carragher",
      role: "Sky Sports Pundit",
      text: `A very solid, professional season. He makes ${season.club} a far superior attacking entity when he occupies the space between the midfield and defensive channels.`,
      vibe: "neutral",
    });
  }

  // Fan Feed / Twitter Reaction
  if (bdoWinner || wonWorldCup || wonUcl) {
    entries.push({
      id: `fan_${year}_elite`,
      year,
      source: "Football Archive (@FutbolHistory)",
      role: "Viral Media Outlet",
      text: `The debate is dead. ${player.name} has officially written his name in Gold records. 🏆 Ballon d'Ors, UCLs, and total clinical dominance. Put respect on his name! 🐐🐐`,
      vibe: "hype",
    });
  } else if (goals > 20) {
    entries.push({
      id: `fan_${year}_goals`,
      year,
      source: "Club Ultra (@TheFanSpur)",
      role: "Supporter Collective",
      text: `Lars Sunder just scored ${goals} goals this season. We are literally witnessing a generational talent peak right before our eyes. Absolute poetry in motion! 🚀🤯`,
      vibe: "positive",
    });
  } else {
    entries.push({
      id: `fan_${year}_neutral`,
      year,
      source: "Football Daily Fan Feed",
      role: "Global Fan Forum",
      text: `${player.name} is just so consistent. Never drops a 5/10. Tactical work rate is elite. Standard-setter! 💫`,
      vibe: "positive",
    });
  }

  return entries.map((entry) => {
    let source = entry.source;
    let role = entry.role;
    let text = entry.text;

    if (year < 1980) {
      if (source === "Gary Neville") {
        source = "Hugh McIlvanney";
        role = "Celebrated Chief Sports Writer & Chronicler";
        text = text
          .replace(/Sky Sports Analyst/gi, "Sunday Times Journalist")
          .replace(/Sky Sports Pundit/gi, "Eminent Sports Journalist")
          .replace(/Johan Cruyff's/gi, "Pelé\'s")
          .replace(/Johan Cruyff/gi, "Pelé")
          .replace(/tactical/gi, "technical");
      } else if (source === "Roy Keane") {
        source = "Brian Clough";
        role = "Brutally Honest Football Legend & Manager";
        text = text
          .replace(
            /Brutally Honest TV Pundit/gi,
            "Brutally Outspoken Football Manager",
          )
          .replace(/micro-blogging/gi, "theatrical dressing room")
          .replace(
            /agents start crying on television/gi,
            "representatives start whispering to reporters",
          )
          .replace(/wages/gi, "lucrative wages");
      } else if (source === "Jamie Carragher") {
        source = "Kenneth Wolstenholme";
        role = "Legendary BBC Television Commentator";
        text = text.replace(
          /Sky Sports Pundit/gi,
          "BBC Television Broadcast Voice",
        );
      } else if (
        source.includes("@") ||
        role.toLowerCase().includes("media") ||
        role.toLowerCase().includes("global")
      ) {
        source = source
          .replace(/@FutbolHistory/g, "Sports Weekly")
          .replace(/Club Ultra \(@TheFanSpur\)/g, "Terrace Supporters Digest")
          .replace(/Football Daily Fan Feed/g, "The Football Chronicle");
        role = "Historic Sports Press";
        text = text
          .replace(/🏆/g, "")
          .replace(/🐐/g, "")
          .replace(/🚀/g, "")
          .replace(/🤯/g, "")
          .replace(/💫/g, "");
      }
    } else if (year < 2000) {
      if (source === "Gary Neville") {
        source = "Jimmy Hill";
        role = "Match of the Day Presenter & Veteran Analyst";
      } else if (source === "Roy Keane") {
        source = "Alan Hansen";
        role = "Brutally Honest Match of the Day Pundit";
        text = text
          .replace(/micro-blogging/gi, "press conference and fashion modeling")
          .replace(
            /agents start crying on television/gi,
            "agents starting media wars",
          );
      } else if (source === "Jamie Carragher") {
        source = "Andy Gray";
        role = "Lead Sky Sports TV Analyst";
      } else if (
        source.includes("@") ||
        role.toLowerCase().includes("media") ||
        role.toLowerCase().includes("global")
      ) {
        source = source
          .replace(/@FutbolHistory/g, "Gazzetta Express")
          .replace(/Club Ultra/g, "Fan Zine")
          .replace(/TheFanSpur/g, "Fan Zine Monthly")
          .replace(/Football Daily Fan Feed/g, "Global Fan Forum");
        role = "Terrace Supporters Fanzine";
        text = text
          .replace(/🐐/g, "Legend")
          .replace(/🤯/g, "!")
          .replace(/💫/g, "!");
      }
    }

    if (year < 1992) {
      text = text
        .replace(/Champions League/gi, "European Champions Cup")
        .replace(/UCL/gi, "European Cup")
        .replace(/Champions Cup/gi, "European Cup");
    }

    return {
      ...entry,
      source,
      role,
      text,
    };
  });
};

// 3. Signature moments finder
export const detectSignatureMoments = (
  player: CustomPlayer,
  currentSeasons: SeasonResult[],
): SignatureMoment[] => {
  const moments: SignatureMoment[] = [];

  currentSeasons.forEach((s) => {
    // Check if season was a historical signature season
    const wonBdo = s.individualAwards?.includes("Ballon d'Or");
    const wonUcl = s.trophies?.includes("Champions League");
    const wonWc = s.trophies?.includes("World Cup");
    const isProlific = s.goals >= 35;
    const isEliteRating = s.averageRating >= 7.75;

    if (wonBdo) {
      moments.push({
        id: `sig_season_bdo_${s.year}`,
        type: "season",
        year: s.year,
        age: s.age,
        title: `Ballon d'Or Coronation Campaign`,
        stats: `${s.goals} Goals, ${s.assists} Assists in ${s.matches} matches`,
        description: `Struck the highest individual summit in world football. Declared the absolute best player on Earth by global journalists after standard-defining tactical excellence.`,
        category: "trophy",
      });
    } else if (wonWc) {
      moments.push({
        id: `sig_season_wc_${s.year}`,
        type: "season",
        year: s.year,
        age: s.age,
        title: `World Cup Glory`,
        stats: `${s.goals} Goals, ${s.assists} Assists, World Cup Gold`,
        description: `Brought home the ultimate national relic. Played through extreme high pressures during knockout phases to permanently enroll among international football deities.`,
        category: "trophy",
      });
    } else if (wonUcl && isEliteRating) {
      moments.push({
        id: `sig_season_ucl_${s.year}`,
        type: "season",
        year: s.year,
        age: s.age,
        title: `European Champions Masterstroke`,
        stats: `${s.goals} Goals, UCL Winner, Rating: ${s.averageRating}`,
        description: `Guided ${s.club} to European glory. Recorded high-octane clutch moments on massive continental stages to lift the famous big-eared trophy.`,
        category: "trophy",
      });
    } else if (isProlific) {
      moments.push({
        id: `sig_season_prolific_${s.year}`,
        type: "season",
        year: s.year,
        age: s.age,
        title: `The Golden Boot Campaign`,
        stats: `${s.goals} Goals in ${s.matches} Matches`,
        description: `A masterclass of lethal forward play. Scored from all distances and scenarios to decimate defensive blocks all year.`,
        category: "goals",
      });
    }
  });

  // Let's generate 2-3 iconic historical signature matches based on their best season performances!
  if (currentSeasons.length > 0) {
    // Find highest scoring season
    const bestGoalSeason = [...currentSeasons].sort(
      (a, b) => b.goals - a.goals,
    )[0];
    if (bestGoalSeason && bestGoalSeason.goals > 10) {
      moments.push({
        id: `sig_match_hat_trick_${bestGoalSeason.year}`,
        type: "match",
        year: bestGoalSeason.year,
        age: bestGoalSeason.age,
        title: `Derby Day Demolition`,
        stats: `3 Goals, 1 Assist, Perfect 10 rating`,
        description: `Single-handedly crushed rival defense blocks with a glorious hat-trick. Completed the scoring with a breathtaking solo chipping run from thirty yards.`,
        category: "clinical",
      });
    }

    // Find a Champions League or Cup winning season
    const bestCupSeason = currentSeasons.find((s) => s.trophies.length > 0);
    if (bestCupSeason) {
      moments.push({
        id: `sig_match_final_winner_${bestCupSeason.year}`,
        type: "match",
        year: bestCupSeason.year,
        age: bestCupSeason.age,
        title: `The Cup Final Heroics`,
        stats: `1 Goal, 1 Assist, Match-winning performance`,
        description: `Fought through physical hamstring fatigue to register a brilliant overhead assist, then scored the historic 92nd-minute winning volley to crown ${bestCupSeason.club} as champions.`,
        category: "trophy",
      });
    } else if (currentSeasons.length >= 3) {
      // General career classic for experienced players
      const midSeason = currentSeasons[Math.floor(currentSeasons.length / 2)];
      moments.push({
        id: `sig_match_classic_${midSeason.year}`,
        type: "match",
        year: midSeason.year,
        age: midSeason.age,
        title: `Continental Showcase Masterclass`,
        stats: `2 Goals, 8 Key Passes, MotM Award`,
        description: `Orchestrated every transition with unmatched vision. Defied a rigid five-man tactical block to score twice and win the appreciation of both sets of supporters.`,
        category: "goals",
      });
    }
  }

  // Inject Frivolities System rare moments
  try {
    const frivolities = generatePersonalCareerFrivolities(player);
    frivolities.forEach((friv) => {
      if (friv.rarity === "LEGENDARY" || friv.rarity === "ONCE_IN_A_GENERATION" || friv.rarity === "EXTREMELY_RARE") {
        moments.push({
          id: `friv_${friv.id}`,
          type: "season",
          year: friv.seasonYear,
          age: (player as any).age || player.startAge || 28,
          title: `Frivolity Record: ${friv.title}`,
          stats: `${friv.value} ${friv.unit || ""}`,
          description: friv.explanation,
          category: "trophy",
        });
      }
    });
  } catch (e) {
    // Gracefully handle if state missing
  }

  // Deduplicate by title
  const seen = new Set<string>();
  return moments.filter((m) => {
    if (seen.has(m.title)) return false;
    seen.add(m.title);
    return true;
  });
};

// 4. Legacy meters generator
export const calculateLegacyMeters = (
  player: CustomPlayer,
  state: JourneyState,
  currentSeasons: SeasonResult[],
): LegacyMeters => {
  const totalMatches = currentSeasons.reduce((sum, s) => sum + s.matches, 0);
  const totalGoals = currentSeasons.reduce((sum, s) => sum + s.goals, 0);
  const ballonDors = currentSeasons.filter((s) =>
    s.individualAwards?.includes("Ballon d'Or"),
  ).length;
  const trophies = currentSeasons.reduce(
    (sum, s) => sum + s.trophies.length,
    0,
  );

  // Club legend: consecutive seasons at same club
  let maxConsecutive = 1;
  let currentConsec = 1;
  let lastClub = "";
  currentSeasons.forEach((s, idx) => {
    if (idx === 0) {
      lastClub = s.club;
    } else {
      if (s.club === lastClub) {
        currentConsec++;
        maxConsecutive = Math.max(maxConsecutive, currentConsec);
      } else {
        currentConsec = 1;
        lastClub = s.club;
      }
    }
  });
  const clubLegend = Math.min(
    100,
    Math.round(
      maxConsecutive * 12 + state.managerRel * 0.2 + state.fansRel * 0.2,
    ),
  );

  // Fan Popularity
  const fanPopularity = state.fansRel;

  // Reputation
  const reputation = state.reputation;

  // Loyalty
  // High if STAYED at one/two clubs. Drops with total club changes
  const uniqueClubs = new Set(currentSeasons.map((s) => s.club)).size;
  let loyaltyBase = 100 - (uniqueClubs - 1) * 22;
  // If player did forced transfers, loyalty drops further
  if (
    state.historyEvents?.some(
      (e) => e.includes("Forced Transfer") || e.includes("leak"),
    )
  ) {
    loyaltyBase -= 25;
  }
  const loyalty = Math.max(10, Math.min(100, loyaltyBase));

  // Clutch factor
  const baseClutch = player.hiddenAttributes.clutchFactor || 50;
  const clutchTrophyBonus = trophies * 3;
  const clutchBdoBonus = ballonDors * 12;
  const clutchFactor = Math.min(
    100,
    Math.round(baseClutch * 0.7 + clutchTrophyBonus + clutchBdoBonus),
  );

  // Aura
  // High reputation, expensive cars/mansions (investments), Ballon d'Ors
  const investments = state.investments || [];
  const investmentAura = investments.length * 6;
  const aura = Math.min(
    100,
    Math.round(reputation * 0.6 + ballonDors * 15 + investmentAura),
  );

  // Leadership
  const baseLead = player.hiddenAttributes.leadership || 50;
  const ageFactor = (state.age - 17) * 2;
  const consecutiveBonus = maxConsecutive * 3;
  const leadership = Math.min(
    100,
    Math.round(baseLead * 0.5 + ageFactor + consecutiveBonus),
  );

  // Historical legacy
  // Reflects GOAT score percentage relative to Messi (14,500 score)
  const goat = getLiveGoatRank(player, currentSeasons);
  const historicalLegacy = Math.min(
    100,
    Math.round((goat.score / 14500) * 100),
  );

  return {
    clubLegend,
    fanPopularity,
    reputation,
    loyalty,
    clutchFactor,
    aura,
    leadership,
    historicalLegacy,
  };
};

// 5. Records Hub Compare
export const getHistoryMilestones = (
  player: CustomPlayer,
  currentSeasons: SeasonResult[],
): HistoryRecordMilestone[] => {
  const totalGoals = currentSeasons.reduce((sum, s) => sum + s.goals, 0);
  const totalAssists = currentSeasons.reduce((sum, s) => sum + s.assists, 0);
  const ballonDors = currentSeasons.filter((s) =>
    s.individualAwards?.includes("Ballon d'Or"),
  ).length;
  const trophies = currentSeasons.reduce(
    (sum, s) => sum + s.trophies.length,
    0,
  );
  const ucls = currentSeasons.filter((s) =>
    s.trophies?.includes("Champions League"),
  ).length;

  const maxSeasonGoals = currentSeasons.reduce(
    (max, s) => Math.max(max, s.goals),
    0,
  );
  const maxSeasonAssists = currentSeasons.reduce(
    (max, s) => Math.max(max, s.assists),
    0,
  );

  return [
    {
      id: "all_time_goals",
      name: "All-Time Career Goals",
      holder: "Cristiano Ronaldo",
      targetValue: 915,
      playerValue: totalGoals,
      unit: "goals",
      isBroken: totalGoals >= 915,
      category: "goals",
      description:
        "The ultimate scoring benchmark in professional football history.",
    },
    {
      id: "all_time_assists",
      name: "All-Time Career Assists",
      holder: "Lionel Messi",
      targetValue: 375,
      playerValue: totalAssists,
      unit: "assists",
      isBroken: totalAssists >= 375,
      category: "assists",
      description: "The golden rule of playmaker dominance and team service.",
    },
    {
      id: "ballon_dors",
      name: "Total Ballon d'Or Titles",
      holder: "Lionel Messi",
      targetValue: 8,
      playerValue: ballonDors,
      unit: "Ballon d'Ors",
      isBroken: ballonDors >= 8,
      category: "bdo",
      description: "The absolute individual holy grail of global sport.",
    },
    {
      id: "ucl_titles",
      name: "Champions League Trophies",
      holder: "Paco Gento / Cristiano Ronaldo",
      targetValue: 6,
      playerValue: ucls,
      unit: "UCLs",
      isBroken: ucls >= 6,
      category: "trophies",
      description: "The pinnacle of continental club supremacy.",
    },
    {
      id: "season_goals",
      name: "Most Goals in a Single Season",
      holder: "Lionel Messi (Modern Era)",
      targetValue: 73,
      playerValue: maxSeasonGoals,
      unit: "goals",
      isBroken: maxSeasonGoals >= 73,
      category: "goals",
      description: "The historic 2011/12 calendar-busting standard.",
    },
    {
      id: "season_assists",
      name: "Most Assists in a Single Season",
      holder: "Thomas Müller / Lionel Messi",
      targetValue: 21,
      playerValue: maxSeasonAssists,
      unit: "assists",
      isBroken: maxSeasonAssists >= 21,
      category: "assists",
      description:
        "The highest count of creative assists recorded in a full top-tier season.",
    },
    {
      id: "total_trophies",
      name: "Most Total Career Trophies",
      holder: "Lionel Messi",
      targetValue: 44,
      playerValue: trophies,
      unit: "trophies",
      isBroken: trophies >= 44,
      category: "trophies",
      description:
        "The absolute marker of collective team winning consistency.",
    },
  ];
};
