import {
  CustomPlayer,
  JourneyState,
  SeasonResult,
  MagazineIssue,
} from "../types";
import { formatSalaryYearly } from "../utils/contractFormatter";

const sample = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const generateId = (year: number, theme: string) =>
  `mag_${year}_${theme.replace(/\s+/g, "_").toLowerCase()}`;

export const checkAndGenerateMagazines = (
  player: CustomPlayer,
  state: JourneyState,
  season: SeasonResult,
): MagazineIssue[] => {
  const newMagazines: MagazineIssue[] = [];
  const existingMagazineThemes = new Set(
    (state.magazines || []).map((m) => m.theme),
  );
  const existingMagazineNames = new Set(
    (state.magazines || []).map((m) => m.magazineName + m.year),
  );

  const addMagazine = (mag: Partial<MagazineIssue>) => {
    if (
      existingMagazineThemes.has(mag.theme || "") &&
      !mag.theme?.includes("Yearly")
    )
      return;
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    newMagazines.push({
      id: mag.id || generateId(state.year, mag.theme || "Standard"),
      year: state.year,
      month: mag.month || months[Math.floor(Math.random() * months.length)],
      magazineName: mag.magazineName || "Football Monthly",
      coverHeadline: mag.coverHeadline || "THE NEW SEASON",
      subHeadlines: mag.subHeadlines || [],
      theme: mag.theme || "Regular",
      rarity: mag.rarity || "Common",
      backgroundColor: mag.backgroundColor || "#ffffff",
      textColor: mag.textColor || "#000000",
      accentColor: mag.accentColor || "#e60000",
      articles: mag.articles || [],
      ...mag,
    } as MagazineIssue);
  };

  const goals = season.goals || 0;
  const assists = season.assists || 0;
  const matchRating = season.averageRating || 0;
  const trophies = season.trophies || [];
  const awards = season.individualAwards || [];
  const isFirstSeason = state.careerSeasons.length === 0;

  const totalGoals =
    state.careerSeasons.reduce((acc, s) => acc + s.goals, 0) + goals;
  const totalAssists =
    state.careerSeasons.reduce((acc, s) => acc + s.assists, 0) + assists;
  const totalMatches =
    state.careerSeasons.reduce((acc, s) => acc + s.matches, 0) +
    (season.matches || 0);
  const ballondors =
    state.careerSeasons.filter((s) =>
      s.individualAwards.includes("Ballon d'Or"),
    ).length + (awards.includes("Ballon d'Or") ? 1 : 0);

  // 0. First Professional Season
  if (isFirstSeason && !existingMagazineThemes.has("First Season")) {
    const expectedGoals =
      state.predictions?.expectedGoals || Math.floor(Math.random() * 500) + 100;
    const expectedBallons = state.predictions?.expectedBallonDors || 0;

    addMagazine({
      magazineName: "Football Monthly",
      coverHeadline: `THE DEBUT OF ${player.name.toUpperCase()}`,
      subHeadlines: [
        `Scouting the Next Generation`,
        `Prediction: Will they reach ${expectedGoals} career goals?`,
      ],
      theme: "First Season",
      rarity: "Common",
      backgroundColor: "#f1f5f9",
      textColor: "#0f172a",
      accentColor: "#3b82f6",
      articles: [
        {
          title: "A Career Begins",
          content: `${player.name} has officially signed their first professional contract with ${season.club}. The world watches with bated breath at this promising young talent. Algorithms project they may reach ${expectedGoals} goals and potentially win ${expectedBallons} Ballon d'Or awards if they fulfill their maximum potential. It is a long road to the Hall of Fame, but the journey starts today.`,
          author: "Academy Director",
        },
      ],
    });
  }

  // 1. Wonderkid Breakthrough
  if (
    state.age <= 21 &&
    goals >= 10 &&
    !existingMagazineThemes.has("Wonderkid Breakthrough")
  ) {
    addMagazine({
      magazineName: "Wonderkid Watch",
      coverHeadline: `A NEW STAR IS BORN: ${player.name.toUpperCase()} ARRIVES`,
      subHeadlines: [
        `Scouting Report: Why Europe's elite are watching closely`,
        `${season.club}’s new prodigy takes the league by storm`,
      ],
      theme: "Wonderkid Breakthrough",
      rarity: "Rare",
      backgroundColor: "#fafafa",
      textColor: "#171717",
      accentColor: "#fbbf24",
      articles: [
        {
          title: "The Rise of a Prodigy",
          content: `At just ${state.age} years old, ${player.name} has already made a massive impact at ${season.club}, scoring ${goals} goals this season. Scouts across Europe are hailing this talent as a generational prospect. Will they stay loyal, or will a mega-club trigger their release clause?`,
          author: "Julian Scout",
        },
      ],
    });
  }

  // 2. Ballon d'Or First Win
  if (
    awards.includes("Ballon d'Or") &&
    ballondors === 1 &&
    !existingMagazineThemes.has("First Ballon dOr")
  ) {
    addMagazine({
      magazineName: "Golden Ball Magazine",
      coverHeadline: `THE GOLDEN CROWNING OF ${player.name.toUpperCase()}`,
      subHeadlines: [
        `Exclusive Interview: "This is just the beginning."`,
        `Analyzing the legendary ${goals}-goal season`,
      ],
      theme: "First Ballon dOr",
      rarity: "Legendary",
      backgroundColor: "#262626",
      textColor: "#ffffff",
      accentColor: "#eab308",
      articles: [
        {
          title: "Crowned The Best in the World",
          content: `It is official. ${player.name} has won the Ballon d'Or. After a staggering statistical season featuring ${goals} goals, ${assists} assists, and an unmatched average rating of ${matchRating.toFixed(2)}, the journalists have spoken. Pundits agree: this is the start of a new era in world football.`,
          author: "Marcelo D.",
        },
      ],
    });
  }

  // 3. Champions League Victory
  if (
    trophies.includes("Champions League") &&
    !existingMagazineThemes.has("UCL Win " + state.year)
  ) {
    addMagazine({
      magazineName: "Champions Europe",
      coverHeadline: `KINGS OF EUROPE: ${season.club.toUpperCase()} TRIUMPH`,
      subHeadlines: [
        `${player.name} lifts the ultimate prize!`,
        `Tactical Analysis: How the final was won`,
      ],
      theme: "UCL Win " + state.year,
      rarity: "Epic",
      backgroundColor: "#1e3a8a",
      textColor: "#ffffff",
      accentColor: "#38bdf8",
      articles: [
        {
          title: "European Royalty",
          content: `${player.name} was pivotal in securing the Champions League for ${season.club}. The journey through the knockout stages was grueling, but the squad showed absolute immense character. A night in Europe that fans will remember for decades.`,
          author: "European Footy Weekly",
        },
      ],
    });
  }

  // 4. World Cup Victory
  if (
    trophies.includes("World Cup") &&
    !existingMagazineThemes.has("World Cup Victory")
  ) {
    addMagazine({
      magazineName: "World Soccer",
      coverHeadline: `WORLD CHAMPIONS! ${player.nation.toUpperCase()} WINS IT ALL`,
      subHeadlines: [
        `${player.name} achieves football immortality.`,
        `Scenes of jubilation across ${player.nation}`,
      ],
      theme: "World Cup Victory",
      rarity: "Mythic",
      backgroundColor: "#14532d",
      textColor: "#f0fdf4",
      accentColor: "#fde047",
      articles: [
        {
          title: "The Ultimate Glory",
          content: `There is no higher peak in the sport. ${player.name} has led ${player.nation} to World Cup glory. Entire cities are shut down in celebration. This achievement permanently engraves their name among the pantheon of football gods.`,
          author: "Global Football Herald",
        },
      ],
    });
  }

  // 5. Transfer / Mega Move
  if (
    season.isTransfer &&
    season.transferInfo &&
    season.transferInfo.fee >= 80
  ) {
    addMagazine({
      magazineName: "Transfer Insider",
      coverHeadline: `$${season.transferInfo.fee}M MEGA MOVE: ${player.name.toUpperCase()} TO ${season.club.toUpperCase()}`,
      subHeadlines: [
        `Inside the historic negotiation room`,
        `Can they handle the pressure of the price tag?`,
      ],
      theme: `Mega Transfer ${state.year}`,
      rarity: "Rare",
      backgroundColor: "#f8fafc",
      textColor: "#0f172a",
      accentColor: "#ef4444",
      articles: [
        {
          title: "The Weight of the Tag",
          content: `${season.club} has shattered their transfer record, securing ${player.name} for an astonishing €${season.transferInfo.fee}M. Earning ${formatSalaryYearly(season.transferInfo.wage)} under intense media scrutiny, the question isn't if they have the talent, but if they have the mental fortitude to thrive under these blinding lights.`,
          author: "Fabrizio Romano's Apprentice",
        },
      ],
    });
  }

  // 6. Retirement & GOAT Debate
  if (state.isRetired) {
    let rarity: any = "Elite";
    let magName = "Football Legacy Weekly";
    let headline = `FAREWELL TO A LEGEND: ${player.name.toUpperCase()} RETIRES`;

    if (ballondors >= 4 || totalGoals >= 600 || state.aura >= 90) {
      rarity = "Mythic";
      magName = "GOAT Debate";
      headline = `THE NEW GOAT? ${player.name.toUpperCase()} LEAVES THE PITCH FOREVER`;
    }

    if (
      ballondors >= 6 &&
      trophies.includes("World Cup") &&
      totalGoals >= 800
    ) {
      rarity = "Immortal";
      headline = `THE GREATEST CAREER IN FOOTBALL HISTORY`;
    }

    const predictionsStr = state.predictions
      ? `\n\nWhen their career began, algorithms predicted ${state.predictions.expectedGoals} goals and ${state.predictions.expectedBallonDors} Ballon d'Ors. They finished with ${totalGoals} goals and ${ballondors} Ballon d'Ors. The debate will rage on.`
      : "";

    addMagazine({
      magazineName: magName,
      coverHeadline: headline,
      subHeadlines: [
        `Analyzing ${totalGoals} career goals and ${ballondors} Ballon d'Ors.`,
        `Where does ${player.name} rank among the all-time greats?`,
      ],
      theme: "Retirement Edition",
      rarity,
      backgroundColor: "#09090b",
      textColor: "#fafafa",
      accentColor: "#eab308",
      articles: [
        {
          title: "A Final Goodbye",
          content: `At age ${state.age}, ${player.name} has officially retired from professional football. With ${totalMatches} appearances across their historic career, the sport loses one of its grandest entertainers.${predictionsStr}`,
          author: "The Chief Editor",
        },
        {
          title: "The Legacy Ranking",
          content: state.careerCommentary
            ? state.careerCommentary.goatDebate
            : `Pundits are deeply divided on exactly where they rank among the top 100 players of all time, but there is no denying their absolute massive impact on the modern game.`,
          author: "Panel of Ex-Professionals",
        },
      ],
    });
  }

  // 7. Generic Incredible Season (Goals or Assists record chase)
  if (
    goals >= 35 &&
    !existingMagazineThemes.has(`35 Goal Season ${state.year}`)
  ) {
    addMagazine({
      magazineName: "Football Monthly",
      coverHeadline: `UNSTOPPABLE: ${player.name.toUpperCase()} BAGS ${goals} GOALS`,
      subHeadlines: [
        `Are we watching a historic peak?`,
        `Defenders explain why ${player.name} is impossible to mark.`,
      ],
      theme: `35 Goal Season ${state.year}`,
      rarity: "Epic",
      backgroundColor: "#fef2f2",
      textColor: "#1c1917",
      accentColor: "#dc2626",
      articles: [
        {
          title: "A Clinical Masterclass",
          content: `${goals} goals in a single season is an achievement most strikers only dream of. The consistency, the movement, and the sheer ruthlessness in front of goal has been spectacular to watch.`,
          author: "Tactical Analyst",
        },
      ],
    });
  }

  return newMagazines;
};
