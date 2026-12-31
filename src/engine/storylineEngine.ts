import { CustomPlayer } from "../types";

// Assigns a rare secret career archetype at player creation with a low overall probability
export const assignSecretCareerAtStart = (
  player: CustomPlayer,
): CustomPlayer => {
  const cloned = JSON.parse(JSON.stringify(player)) as CustomPlayer;

  // 15% total probability to trigger a special Secret Career
  const rand = Math.random();
  let secretTypeIndex = -1;

  if (rand < 0.15) {
    secretTypeIndex = Math.floor(rand / (0.15 / 8)); // 0 to 7
  }

  const types: (
    | "genius"
    | "bloomer"
    | "immortal"
    | "survivor"
    | "mercenary"
    | "loyal"
    | "flop"
    | "injury_prone"
  )[] = [
    "genius",
    "bloomer",
    "immortal",
    "survivor",
    "mercenary",
    "loyal",
    "flop",
    "injury_prone",
  ];

  if (secretTypeIndex >= 0 && secretTypeIndex < types.length) {
    const selectedType = types[secretTypeIndex];
    cloned.secretCareerType = selectedType;

    // Apply adjustments to hidden variables to shape the future career realistically!
    switch (selectedType) {
      case "genius":
        // Extraordinary natural stats, low longevity/consistency, higher stats to lock first half brilliance
        cloned.hiddenAttributes.longevity = Math.floor(Math.random() * 15) + 15; // Retires early!
        cloned.hiddenAttributes.consistency =
          Math.floor(Math.random() * 20) + 40;
        cloned.hiddenAttributes.injuryRisk =
          Math.floor(Math.random() * 20) + 60; // Easily sidetracked
        cloned.hiddenAttributes.clutchFactor =
          Math.floor(Math.random() * 15) + 85;
        if (cloned.attributes) {
          cloned.attributes.finishing = Math.min(
            99,
            (cloned.attributes.finishing || 75) + 8,
          );
          cloned.attributes.dribbling = Math.min(
            99,
            (cloned.attributes.dribbling || 75) + 10,
          );
          cloned.attributes.vision = Math.min(
            99,
            (cloned.attributes.vision || 75) + 8,
          );
          cloned.attributes.ballControl = Math.min(
            99,
            (cloned.attributes.ballControl || 75) + 8,
          );
        }
        break;

      case "bloomer":
        cloned.hiddenAttributes.longevity = Math.floor(Math.random() * 15) + 85;
        cloned.hiddenAttributes.consistency =
          Math.floor(Math.random() * 15) + 75;
        if (cloned.attributes) {
          Object.keys(cloned.attributes).forEach((key) => {
            const attrKey = key as keyof typeof cloned.attributes;
            if (typeof cloned.attributes[attrKey] === "number") {
              (cloned.attributes as any)[attrKey] = Math.max(
                50,
                (cloned.attributes[attrKey] as number) - 15,
              );
            }
          });
        }
        break;

      case "immortal":
        cloned.hiddenAttributes.longevity = 99;
        cloned.hiddenAttributes.injuryRisk = 10;
        if (cloned.attributes) {
          cloned.attributes.stamina = Math.max(90, cloned.attributes.stamina);
        }
        break;

      case "survivor":
        cloned.hiddenAttributes.injuryRisk = 85;
        cloned.hiddenAttributes.clutchFactor = 95;
        cloned.hiddenAttributes.bigMatchPerformance = 95;
        break;

      case "mercenary":
        cloned.hiddenAttributes.loyalty = 5;
        cloned.hiddenAttributes.professionalism =
          Math.floor(Math.random() * 20) + 40;
        cloned.hiddenAttributes.clutchFactor = 88;
        break;

      case "loyal":
        cloned.hiddenAttributes.loyalty = 99;
        cloned.hiddenAttributes.leadership = Math.max(
          85,
          cloned.hiddenAttributes.leadership,
        );
        cloned.hiddenAttributes.consistency = Math.max(
          80,
          cloned.hiddenAttributes.consistency,
        );
        break;

      case "flop":
        cloned.hiddenAttributes.consistency =
          Math.floor(Math.random() * 10) + 10;
        cloned.hiddenAttributes.professionalism =
          Math.floor(Math.random() * 20) + 10;
        cloned.hiddenAttributes.clutchFactor =
          Math.floor(Math.random() * 20) + 10;
        cloned.hiddenAttributes.longevity = Math.floor(Math.random() * 20) + 10;
        cloned.hiddenAttributes.injuryRisk =
          Math.floor(Math.random() * 30) + 50;
        if (cloned.attributes) {
          // Starts high but will drop hard due to hidden variables OR we boost it just so they get a high starting CE
          cloned.attributes.dribbling = Math.min(
            99,
            cloned.attributes.dribbling + 5,
          );
          cloned.attributes.pace = Math.min(99, cloned.attributes.pace + 5);
        }
        break;

      case "injury_prone":
        cloned.hiddenAttributes.injuryRisk = 99; // Maximum injury probability
        cloned.hiddenAttributes.longevity = Math.floor(Math.random() * 30) + 30; // Cuts career short
        break;
    }
  } else {
    cloned.secretCareerType = "none";
  }

  return cloned;
};

// Generates the final, rich, narrative Career Storyline at retirement
export const processCareerStoryline = (player: CustomPlayer): CustomPlayer => {
  const cloned = JSON.parse(JSON.stringify(player)) as CustomPlayer;
  const stats = cloned.careerStats || {
    totalGoals: 0,
    totalAssists: 0,
    totalMatches: 0,
    ballonDors: 0,
    goldenBoots: 0,
    europeanGoldenShoes: 0,
    championsLeagues: 0,
    leagueTitles: 0,
    worldCups: 0,
    continentalCups: 0,
    domesticCups: 0,
    averageRating: 7.0,
  };
  const seasons = cloned.careerSeasons || [];

  // Gather historical insights
  const firstClub = seasons[0]?.club || player.startClub || "Unknown Club";
  const clubsPlayed = Array.from(new Set(seasons.map((s) => s.club)));
  const wonBdo = stats.ballonDors > 0;
  const bdoCount = stats.ballonDors;
  const maxGoalsInSeason =
    seasons.length > 0 ? Math.max(...seasons.map((s) => s.goals)) : 0;

  // Did they have a catastrophic injury and bounce back?
  const maxInjuredDays =
    seasons.length > 0
      ? Math.max(...seasons.map((s) => s.daysInjured || 0))
      : 0;
  const indexMaxInjury = seasons.findIndex(
    (s) => (s.daysInjured || 0) === maxInjuredDays,
  );
  const postInjurySuccess =
    indexMaxInjury !== -1 && indexMaxInjury < seasons.length - 1
      ? seasons
          .slice(indexMaxInjury + 1)
          .some(
            (s) =>
              s.trophies.length > 0 ||
              s.individualAwards.length > 0 ||
              s.goals > 25,
          )
      : false;

  // Standard classification criteria
  const isOneClub = clubsPlayed.length === 1 && seasons.length >= 8;
  const isMercenaryRaw = clubsPlayed.length >= 6;
  const isLateBloomerRaw =
    seasons.length >= 10 &&
    seasons.slice(0, 4).every((s) => s.goals < 10 && s.averageRating < 6.8) &&
    seasons
      .slice(5)
      .some(
        (s) =>
          s.goals > 25 ||
          s.averageRating > 7.7 ||
          s.individualAwards.length > 0,
      );

  // Match storyline
  let finalTitle = "";
  let finalDesc = "";
  let finalIcon = "award";
  let isSecret = false;
  let finalBadgeStyle = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";

  // Check custom seeded secret triggers first to preserve RPG mechanics
  if (cloned.secretCareerType === "genius") {
    isSecret = true;
    finalTitle = "The Unfulfilled Genius";
    finalIcon = "sparkles";
    finalBadgeStyle =
      "bg-indigo-900/40 text-indigo-300 border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.3)] animate-pulse";

    if (bdoCount > 0) {
      finalDesc = `A career defined by jaw-dropping, erratic miracles. Blessed with sublime raw technique that rivaled the gods, you captured ${bdoCount} Ballon d'Or(s) early on, but personal battles, low work rate, and an early physical decline cost you decades of undisputed domination. A gorgeous tragedy.`;
    } else {
      finalDesc =
        "An elegant footballing tragedy. Blessed with majestic, natural technique that belonged to ancient legends, your absolute genius flared early in brilliant teenage seasons. Yet, erratic fitness and fleeting focus left the football world mourning what should have been an undisputed epoch of glory.";
    }
  } else if (cloned.secretCareerType === "bloomer" || isLateBloomerRaw) {
    isSecret = true;
    finalTitle = "The Late Bloomer";
    finalIcon = "sparkles"; // Bloomer blooming
    finalBadgeStyle =
      "bg-amber-900/40 text-amber-300 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.3)] animate-pulse";

    const peakSeasonYr = seasons.findIndex(
      (s) =>
        s.goals > 20 || s.averageRating > 7.6 || s.individualAwards.length > 0,
    );
    const startPeakYear =
      peakSeasonYr !== -1 ? seasons[peakSeasonYr].year : "mid-career";

    finalDesc = `An absolute triumph of endurance and self-belief. While peers burnt out early, you spent your twenties in quiet, grinding obscurity before an earth-shattering surge around ${startPeakYear} launched you into the elite atmosphere of global football, claiming late trophies and trophies on pure merit.`;
  } else if (cloned.secretCareerType === "immortal" || seasons.length >= 21) {
    isSecret = true;
    finalTitle = "The Immortal";
    finalIcon = "infinity";
    finalBadgeStyle =
      "bg-emerald-900/40 text-emerald-300 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-pulse";

    finalDesc = `Defying time and regular physical degeneration, you completed a miraculous ${seasons.length}-season career. Active across multiple football eras, your flawless professional discipline allowed you to mentor young players who weren't even born when your career began, retiring as a timeless patriarch.`;
  } else if (
    cloned.secretCareerType === "survivor" ||
    (maxInjuredDays > 250 && postInjurySuccess)
  ) {
    isSecret = true;
    finalTitle = "The Injury Survivor";
    finalIcon = "activity";
    finalBadgeStyle =
      "bg-rose-900/40 text-rose-300 border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.3)] animate-pulse";

    finalDesc = `A story written in high-octane resilience. After a catastrophic, career-altering injury forced you out for ${maxInjuredDays} grueling days at your physical summit, you refused to retire. Through sheer mental iron, you rebuilt your body, returned to the team, and incredibly climbed back to lift major trophies.`;
  } else if (cloned.secretCareerType === "mercenary" || isMercenaryRaw) {
    isSecret = true;
    finalTitle = "The Mercenary";
    finalIcon = "coins";
    finalBadgeStyle =
      "bg-yellow-950/40 text-yellow-500 border-yellow-500/30 font-semibold";

    finalDesc = `The ultimate modern gunslinger. Free from sentimental club ties, you conquered ${clubsPlayed.length} clubs across Europe's top leagues, generating colossal transfer fees and massive wages. Fans loved you, hated you, and feared you, because wherever you landed, cold silverware followed.`;
  } else if (cloned.secretCareerType === "loyal" || isOneClub) {
    isSecret = true;
    finalTitle = "The Loyal Legend";
    finalIcon = "heart";
    finalBadgeStyle =
      "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

    finalDesc = `A sacred devotion to the badge. Rejecting tempting transfers and oil-funded wages across ${seasons.length} seasons, you bound your heart entirely to ${firstClub}. You lead them as a legendary captain, becoming an immortal icon with a permanent bronze statue erected outside the stadium.`;
  } else if (cloned.secretCareerType === "flop") {
    isSecret = true;
    finalTitle = "The Fallen Star";
    finalIcon = "activity";
    finalBadgeStyle =
      "bg-stone-900/40 text-stone-400 border-stone-600/40 shadow-[0_0_15px_rgba(120,113,108,0.3)]";

    finalDesc = `A devastating tale of unmet expectations. Hyped as the next global superstar in your early years, your career derailed spectacularly. Poor discipline, lack of consistency, and questionable choices outside the pitch led to a downward spiral, cementing your legacy as one of football's biggest "what-ifs."`;
  } else if (cloned.secretCareerType === "injury_prone") {
    isSecret = true;
    finalTitle = "The Glass Cannon";
    finalIcon = "triangle-alert";
    finalBadgeStyle =
      "bg-red-900/40 text-red-400 border-red-600/40 shadow-[0_0_15px_rgba(220,38,38,0.3)] animate-pulse";

    finalDesc = `A career constantly interrupted by the cruel reality of physical fragility. You showed glimpses of pure magic, but your body simply couldn't withstand the demands of elite football. A modern tragedy, leaving fans wondering what heights you could have reached with an unbreakable body.`;
  }
  // Standard Storylines mapped if nothing triggered/overridden
  else {
    if (stats.ballonDors >= 4) {
      finalTitle = "The Undisputed GOAT";
      finalDesc = `Elevated into the celestial pantheon alongside Pele and Messi. Winning ${stats.ballonDors} Ballon d'Or trophies, you dominated this era with divine elegance, orchestrating a legacy of pure supremacy that will remain a benchmarking standard forever.`;
      finalIcon = "trophy";
      finalBadgeStyle = "bg-amber-500/20 text-yellow-300 border-amber-500/30";
    } else if (stats.championsLeagues >= 4 || stats.leagueTitles >= 8) {
      finalTitle = "The Serial Winner";
      finalDesc = `A magnet for heavy silverware. Blessed with incredible leadership and winners' aura, you secured an staggering ${stats.leagueTitles} League Titles and ${stats.championsLeagues} Champions Leagues. Trophies literally trailed your footprints wherever you went.`;
      finalIcon = "award";
      finalBadgeStyle = "bg-indigo-500/20 text-indigo-300 border-indigo-500/30";
    } else if (stats.totalGoals >= 500) {
      finalTitle = "The Lethal Marksman";
      finalDesc = `A predatory apex creature. Putting up an earth-shattering ${stats.totalGoals} goals during your career, you operated with clinical mechanical coldness in the final third, leaving keepers paralyzed and defensive blocks completely decimated.`;
      finalIcon = "sword";
      finalBadgeStyle = "bg-red-500/10 text-red-400 border-red-500/20";
    } else if (stats.totalAssists >= 250) {
      finalTitle = "The Master Architect";
      finalDesc = `An absolute wizard of space and spatial geometry. Amassing an incredible ${stats.totalAssists} career assists, you opened passing channels that defy human vision, turning football into a canvas where teammates scored with absolute privilege.`;
      finalIcon = "sparkles";
      finalBadgeStyle = "bg-teal-500/10 text-teal-300 border-teal-500/20";
    } else if (
      ["GK", "CB", "CDM"].includes(player.position || "") &&
      stats.averageRating >= 7.3
    ) {
      finalTitle = "The Silent Guardian";
      finalDesc = `An immovable column of granite. Shielding your keepers, directing midfielders, and orchestrating off-the-ball transitions, your high ratings celebrate a flawless, elegant tactical discipline that did not need goals or assists to command absolute awe.`;
      finalIcon = "shield";
      finalBadgeStyle = "bg-cyan-500/10 text-cyan-300 border-cyan-500/20";
    } else if (clubsPlayed.length >= 4) {
      finalTitle = "The Resilient Vagabond";
      finalDesc = `The master craftsman of multi-faceted football. Jumping between ${clubsPlayed.length} different systems, you adjusted your game perfectly to every manager and climate, giving exceptional service and leaving as a cult hero for numerous clubs.`;
      finalIcon = "compass";
      finalBadgeStyle = "bg-slate-500/10 text-slate-300 border-slate-700/50";
    } else {
      finalTitle = "The Consistent Maestro";
      finalDesc = `A career written in sterling regular excellence. Season after season, you supplied elite output and deep teamwork. Respected by directors, managers, teammates, and oppositions alike, you retired as the ideal definition of a perfect professional.`;
      finalIcon = "activity";
      finalBadgeStyle = "bg-slate-700/30 text-slate-400 border-slate-700";
    }
  }

  cloned.storyline = {
    title: finalTitle,
    type: isSecret ? "secret" : "standard",
    description: finalDesc,
    icon: finalIcon,
    badgeStyle: finalBadgeStyle,
  };

  return cloned;
};
