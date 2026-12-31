import {
  CollectibleCard,
  CustomPlayer,
  JourneyState,
  SeasonResult,
} from "../types";

export const checkAndGenerateCards = (
  player: CustomPlayer,
  state: JourneyState,
  season: SeasonResult,
): CollectibleCard[] => {
  const newCards: CollectibleCard[] = [];
  const existingCardNames = new Set((state.cards || []).map((c) => c.name));

  const generateId = (name: string) =>
    `card_${state.year}_${name.replace(/\s+/g, "_").toLowerCase()}`;

  const getRarity = (tier: string) => {
    switch (tier) {
      case "Immortal": return 0.001;
      case "Mythic": return 0.01;
      case "Legendary": return 0.1;
      case "Epic": return 1.5;
      case "Elite": return 5.0;
      case "Rare": return 15.0;
      case "Common": default: return 45.0;
    }
  };

  const addCard = (card: Partial<CollectibleCard>) => {
    if (existingCardNames.has(card.name || "")) return;
    const assignedTier = card.tier || "Common";
    newCards.push({
      id: card.id || generateId(card.name || "Unknown"),
      name: card.name || "Card",
      playerName: player.name,
      club: season.club,
      nation: player.nation,
      position: player.position || "ST",
      year: state.year,
      seasonCount: state.careerSeasons.length + 1,
      ovr: season.ovr || state.ovr || 75,
      tier: assignedTier,
      rarityPercentage: card.rarityPercentage || getRarity(assignedTier),
      theme: card.theme || "standard",
      achievements: card.achievements || [],
      backgroundColor: card.backgroundColor || "#1e293b",
      borderColor: card.borderColor || "#334155",
      textColor: card.textColor || "#f8fafc",
      flavorText: card.flavorText || "",
      ...card,
    } as CollectibleCard);
  };

  const goals = season.goals || 0;
  const totalGoals =
    state.careerSeasons.reduce((acc, s) => acc + s.goals, 0) + goals;
  const assists = season.assists || 0;
  const totalAssists =
    state.careerSeasons.reduce((acc, s) => acc + s.assists, 0) + assists;
  const matches = season.matches || 0;
  const totalMatches =
    state.careerSeasons.reduce((acc, s) => acc + s.matches, 0) + matches;
  const trophies = season.trophies || [];
  const awards = season.individualAwards || [];

  // 1. Wonderkid / Breakthrough (Early career)
  if (state.age <= 21) {
    if (goals >= 15 && !existingCardNames.has("Breakthrough Star")) {
      addCard({
        name: "Breakthrough Star",
        tier: "Rare",
        theme: "neon",
        achievements: [`Scored ${goals} goals at age ${state.age}`],
        backgroundColor: "#0f172a",
        borderColor: "#38bdf8",
        textColor: "#e0f2fe",
        flavorText: "A spectacular debut season that put the world on notice.",
      });
    }
    if (
      awards.includes("Golden Boy") &&
      !existingCardNames.has("Golden Boy Card")
    ) {
      addCard({
        name: "Golden Boy Card",
        tier: "Epic",
        theme: "gold",
        achievements: ["Won the Golden Boy Award"],
        backgroundColor: "#422006",
        borderColor: "#fbbf24",
        textColor: "#fef3c7",
        flavorText:
          "Officially recognized as the brightest young talent in world football.",
      });
    }
  }

  // 2. Trophies
  if (trophies.includes("Champions League")) {
    addCard({
      name: `UCL Champion ${state.year}`,
      tier: "Legendary",
      theme: "european",
      achievements: [
        "Won the Champions League",
        `Key player for ${season.club}`,
      ],
      backgroundColor: "#172554", // deep blue
      borderColor: "#94a3b8", // silver
      textColor: "#ffffff",
      flavorText: "Conquered Europe on the biggest stage of club football.",
    });
  }

  if (trophies.includes("Domestic League")) {
    if (!existingCardNames.has(`League Champion ${season.club}`)) {
      addCard({
        name: `League Champion`,
        tier: "Epic",
        theme: "league",
        achievements: [`Won the Domestic League with ${season.club}`],
        backgroundColor: "#1e3a8a",
        borderColor: "#60a5fa",
        textColor: "#e0f2fe",
        flavorText: "A grueling campaign culminating in domestic glory.",
      });
    }
  }

  if (trophies.includes("World Cup")) {
    addCard({
      name: `World Cup Hero ${state.year}`,
      tier: "Mythic",
      theme: "world",
      achievements: [`Won the World Cup with ${player.nation}`],
      backgroundColor: "#3f6212", // deep gold/green
      borderColor: "#eab308",
      textColor: "#fef08a",
      flavorText: "Achieved the ultimate dream. A national immortal.",
    });
  }

  if (
    trophies.includes("Domestic League") &&
    trophies.includes("Domestic Cup") &&
    trophies.includes("Champions League")
  ) {
    addCard({
      name: `Treble Winner ${state.year}`,
      tier: "Immortal",
      theme: "immortal",
      achievements: ["Won the historic Treble"],
      backgroundColor: "#281x28",
      borderColor: "#f43f5e",
      textColor: "#ffffff",
      flavorText:
        "Statistically and historically perfect. An untouchable season.",
    });
  }

  // 3. Awards
  if (awards.includes("Ballon d'Or")) {
    addCard({
      name: `Ballon d'Or ${state.year}`,
      tier: "Mythic",
      theme: "gold",
      achievements: ["Won the Ballon d'Or", `Scored ${goals} goals`],
      backgroundColor: "#2e1065",
      borderColor: "#fbbf24",
      textColor: "#fde68a",
      flavorText: "Crowned the undisputed best player in the world.",
    });
  }

  if (awards.includes("World Cup Golden Boot")) {
    addCard({
      name: `World Cup Golden Boot`,
      tier: "Legendary",
      theme: "gold",
      achievements: ["Won the World Cup Golden Boot"],
      backgroundColor: "#acc15",
      borderColor: "#fcd34d",
      textColor: "#fffbeb",
      flavorText: "The deadliest finisher on the global stage.",
    });
  }

  if (awards.includes("Playmaker of the Year") || assists >= 25) {
    if (!existingCardNames.has(`The Architect`)) {
      addCard({
        name: `The Architect`,
        tier: "Legendary",
        theme: "playmaker",
        achievements: ["Unparalleled creative vision"],
        backgroundColor: "#0c4a6e",
        borderColor: "#38bdf8",
        textColor: "#f0f9ff",
        flavorText:
          "A maestro who paints passing lanes that ordinary players cannot even see.",
      });
    }
  }

  // 4. Milestone Cards
  if (totalGoals >= 100 && !existingCardNames.has("100 Career Goals")) {
    addCard({
      name: "100 Career Goals",
      tier: "Rare",
      theme: "fire",
      achievements: ["100 Career Goals Reached"],
      backgroundColor: "#7f1d1d",
      borderColor: "#f87171",
      textColor: "#fee2e2",
      flavorText: "The first century mark. A proven goalscorer.",
    });
  }
  if (totalGoals >= 250 && !existingCardNames.has("250 Career Goals")) {
    addCard({
      name: "250 Career Goals",
      tier: "Elite",
      theme: "fire",
      achievements: ["250 Career Goals Reached"],
      backgroundColor: "#991b1b",
      borderColor: "#ef4444",
      textColor: "#fee2e2",
      flavorText:
        "Established as one of the most lethal finishers in the game.",
    });
  }
  if (totalGoals >= 500 && !existingCardNames.has("500 Career Goals")) {
    addCard({
      name: "500 Career Goals",
      tier: "Legendary",
      theme: "fire",
      achievements: ["500 Career Goals Reached"],
      backgroundColor: "#450a0a",
      borderColor: "#ef4444",
      textColor: "#fca5a5",
      flavorText: "A goalscoring machine whose numbers defy logic.",
    });
  }
  if (totalGoals >= 1000 && !existingCardNames.has("1000 Career Goals")) {
    addCard({
      name: "1000 Career Goals",
      tier: "Immortal",
      theme: "immortal",
      achievements: ["1000 Career Goals Reached"],
      backgroundColor: "#000000",
      borderColor: "#fbbf24",
      textColor: "#ffffff",
      flavorText: "A mythical milestone previously thought impossible.",
    });
  }

  if (totalAssists >= 100 && !existingCardNames.has("100 Career Assists")) {
    addCard({
      name: "100 Career Assists",
      tier: "Rare",
      theme: "ice",
      achievements: ["100 Career Assists Reached"],
      backgroundColor: "#1e3a8a",
      borderColor: "#60a5fa",
      textColor: "#dbeafe",
      flavorText: "A century of deadly deliveries.",
    });
  }
  if (totalAssists >= 250 && !existingCardNames.has("250 Career Assists")) {
    addCard({
      name: "250 Career Assists",
      tier: "Elite",
      theme: "ice",
      achievements: ["250 Career Assists Reached"],
      backgroundColor: "#172554",
      borderColor: "#3b82f6",
      textColor: "#bfdbfe",
      flavorText: "A visionary creator who unpicks the tightest of defenses.",
    });
  }
  if (totalAssists >= 500 && !existingCardNames.has("500 Career Assists")) {
    addCard({
      name: "500 Career Assists",
      tier: "Mythic",
      theme: "ice",
      achievements: ["500 Career Assists Reached"],
      backgroundColor: "#082f49",
      borderColor: "#0ea5e9",
      textColor: "#e0f2fe",
      flavorText:
        "Statistically one of the greatest playmakers in football history.",
    });
  }

  // 5. Signature Match Card
  if (season.signatureMatch) {
    const sm = season.signatureMatch;
    // Only generate card if rating is very high or it was a clutch final
    if (
      sm.rating >= 9.5 ||
      sm.competition.includes("Final") ||
      sm.performance.includes("3 Goals")
    ) {
      addCard({
        name: `Signature: ${sm.opponent} Masterclass`,
        tier: sm.rating >= 9.8 ? "Epic" : "Elite",
        theme: "signature",
        achievements: [`${sm.performance} vs ${sm.opponent}`, sm.significance],
        backgroundColor: "#18181b", // zinc 900
        borderColor: "#a855f7", // purple
        textColor: "#f3e8ff",
        flavorText:
          "A breathtaking performance forever etched into football history.",
      });
    }
  }

  // 6. Career End / Legacy Cards
  if (state.isRetired) {
    addCard({
      name: "Retirement Protocol",
      tier: "Legendary",
      theme: "legacy",
      achievements: [
        `${totalMatches} Career Appearances`,
        `${totalGoals} Goals & ${totalAssists} Assists`,
      ],
      backgroundColor: "#1f2937",
      borderColor: "#64748b",
      textColor: "#f8fafc",
      flavorText: "Hanging up the boots after a remarkable journey.",
    });

    const ballondors = state.careerSeasons.filter((s) =>
      s.individualAwards.includes("Ballon d'Or"),
    ).length;
    if (ballondors >= 5) {
      addCard({
        name: "Mythic Ballon d'Or King",
        tier: "Immortal",
        theme: "immortal",
        achievements: [`Won ${ballondors} Ballon d'Or trophies`],
        backgroundColor: "#000000",
        borderColor: "#fbbf24",
        textColor: "#ffffff",
        flavorText:
          "The absolute pinnacle of the sport. Undisputed GOAT territory.",
      });
    }

    const clubsPlayed = new Set(state.careerSeasons.map((s) => s.club)).size;
    if (clubsPlayed === 1 && state.careerSeasons.length >= 10) {
      addCard({
        name: "Immortal One-Club Legend",
        tier: "Mythic",
        theme: "loyalty",
        achievements: [
          `Played entire ${state.careerSeasons.length} year career at one club`,
        ],
        backgroundColor: "#064e3b",
        borderColor: "#10b981",
        textColor: "#ecfdf5",
        flavorText:
          "Loyalty that money cannot buy. A dying breed in modern football.",
      });
    }

    if (clubsPlayed >= 6) {
      addCard({
        name: "The Mercenary",
        tier: "Epic",
        theme: "journey",
        achievements: [`Played for ${clubsPlayed} different clubs`],
        backgroundColor: "#312e81",
        borderColor: "#818cf8",
        textColor: "#e0e7ff",
        flavorText:
          "Have boots, will travel. Conquered leagues across the globe.",
      });
    }
  }

  return newCards;
};
