import { QuizQuestion, QuizCategory, QuizEra } from "../../types/quiz";
import { getGameStorage } from "../../utils/storage";

export interface FutureHistoryPlayer {
  name: string;
  nation: string;
  position: string;
  clubs: string[];
  totalGoals: number;
  totalAssists: number;
  ballonDors: number;
  championsLeagues: number;
  worldCups: number;
  leagueTitles: number;
  goatScore?: number;
  isUserCareer: boolean;
  era: QuizEra;
}

export class FutureHistoryBridge {
  // Scans browser storage for real user careers created in Football Legacy
  static getStoredUserCareers(): FutureHistoryPlayer[] {
    const players: FutureHistoryPlayer[] = [];

    try {
      const storage = getGameStorage();

      // 1. Hall of Fame
      const hofRaw = storage.getItem("legacy_hall_of_fame");
      if (hofRaw) {
        const hof = JSON.parse(hofRaw);
        if (Array.isArray(hof)) {
          for (const p of hof) {
            if (p && p.name && p.careerStats) {
              const clubsSet = new Set<string>();
              if (Array.isArray(p.careerSeasons)) {
                p.careerSeasons.forEach((s: any) => {
                  if (s && s.club) clubsSet.add(s.club);
                });
              }
              if (clubsSet.size === 0 && p.currentClub) {
                clubsSet.add(p.currentClub);
              }

              players.push({
                name: p.name,
                nation: p.nationality || p.nation || "World",
                position: p.position || "Forward",
                clubs: clubsSet.size > 0 ? Array.from(clubsSet) : ["Elite FC"],
                totalGoals: p.careerStats.totalGoals || 0,
                totalAssists: p.careerStats.totalAssists || 0,
                ballonDors: p.careerStats.ballonDors || 0,
                championsLeagues: p.careerStats.championsLeagues || 0,
                worldCups: p.careerStats.worldCups || 0,
                leagueTitles: p.careerStats.leagueTitles || 0,
                goatScore: p.goatScore || 85,
                isUserCareer: true,
                era: "future"
              });
            }
          }
        }
      }

      // 2. Active Player
      const activeRaw = storage.getItem("legacy_active_player");
      if (activeRaw) {
        const p = JSON.parse(activeRaw);
        if (p && p.name && p.stats) {
          const clubs = p.club ? [p.club] : ["Active Club"];
          players.push({
            name: p.name,
            nation: p.nationality || p.nation || "World",
            position: p.position || "Forward",
            clubs,
            totalGoals: p.stats.careerGoals || p.stats.goals || 0,
            totalAssists: p.stats.careerAssists || p.stats.assists || 0,
            ballonDors: p.stats.ballonDors || 0,
            championsLeagues: p.stats.championsLeagues || 0,
            worldCups: p.stats.worldCups || 0,
            leagueTitles: p.stats.leagueTitles || 0,
            goatScore: 80,
            isUserCareer: true,
            era: "future"
          });
        }
      }
    } catch {
      // Fallback cleanly
    }

    if (players.length === 0) {
      return this.getDefaultFutureLegends();
    }

    return [...players, ...this.getDefaultFutureLegends()];
  }

  // Pre-seeded futuristic canonical prodigies & future events (2026–2034)
  static getDefaultFutureLegends(): FutureHistoryPlayer[] {
    return [
      {
        name: "Lamine Yamal",
        nation: "Spain",
        position: "Right Winger",
        clubs: ["Barcelona"],
        totalGoals: 215,
        totalAssists: 190,
        ballonDors: 2,
        championsLeagues: 2,
        worldCups: 1,
        leagueTitles: 4,
        goatScore: 94,
        isUserCareer: false,
        era: "future"
      },
      {
        name: "Endrick",
        nation: "Brazil",
        position: "Striker",
        clubs: ["Palmeiras", "Real Madrid"],
        totalGoals: 280,
        totalAssists: 85,
        ballonDors: 1,
        championsLeagues: 3,
        worldCups: 1,
        leagueTitles: 5,
        goatScore: 92,
        isUserCareer: false,
        era: "future"
      },
      {
        name: "Arda Güler",
        nation: "Turkey",
        position: "Attacking Midfielder",
        clubs: ["Fenerbahçe", "Real Madrid"],
        totalGoals: 135,
        totalAssists: 210,
        ballonDors: 0,
        championsLeagues: 2,
        worldCups: 0,
        leagueTitles: 4,
        goatScore: 88,
        isUserCareer: false,
        era: "future"
      },
      {
        name: "Warren Zaïre-Emery",
        nation: "France",
        position: "Central Midfielder",
        clubs: ["PSG"],
        totalGoals: 65,
        totalAssists: 120,
        ballonDors: 0,
        championsLeagues: 1,
        worldCups: 1,
        leagueTitles: 7,
        goatScore: 89,
        isUserCareer: false,
        era: "future"
      }
    ];
  }

  // Converts any user or future career into high-variety quiz questions
  static generateFutureCareerQuestions(): QuizQuestion[] {
    const careers = this.getStoredUserCareers();
    const questions: QuizQuestion[] = [];

    careers.forEach((career, idx) => {
      // 1. Career Club Odyssey
      if (career.clubs.length > 0) {
        const primaryClub = career.clubs[career.clubs.length - 1];
        const distractorClubs = ["Bayern Munich", "Inter Milan", "Arsenal", "Chelsea", "Juventus", "Liverpool", "Real Madrid", "Barcelona"]
          .filter((c) => !career.clubs.includes(c))
          .slice(0, 3);
        
        const opts = [primaryClub, ...distractorClubs].sort(() => Math.random() - 0.5) as [string, string, string, string];
        const correctIndex = opts.indexOf(primaryClub);

        questions.push({
          id: `fut_career_club_${idx}_${career.name.replace(/\s+/g, "_")}`,
          question: career.isUserCareer
            ? `In Football Legacy lore, which powerhouse club did user-created legend ${career.name} prominently represent?`
            : `Which club did the future generation superstar ${career.name} lead during their prime continental campaigns?`,
          options: opts,
          correctIndex,
          difficulty: "medium",
          category: "clubs",
          era: "future",
          explanation: `${career.name} represented ${career.clubs.join(" ➔ ")}, making a legendary impact at ${primaryClub}.`,
          historicalContext: career.isUserCareer ? "Directly generated from your Football Legacy playthrough." : "Prodigy trajectory projected in the modern era.",
          dossier: {
            title: `${career.name} • Legacy Profile`,
            playerName: career.name,
            clubName: primaryClub,
            era: "future",
            facts: [
              `Represented: ${career.clubs.join(", ")}`,
              `Career Goals: ${career.totalGoals} | Career Assists: ${career.totalAssists}`,
              `Major Honours: ${career.championsLeagues}x UCL, ${career.leagueTitles}x League Titles`
            ],
            legacyImpact: career.isUserCareer ? "Immortalized in the Football Legacy Hall of Fame." : "Next-generation world football icon."
          }
        });
      }

      // 2. Trophies & Ballon d'Or
      if (career.ballonDors > 0 || career.championsLeagues > 0) {
        const trueUcls = career.championsLeagues;
        const distractorCounts = [trueUcls + 1, Math.max(0, trueUcls - 1), trueUcls + 2]
          .filter((n, i, a) => a.indexOf(n) === i && n !== trueUcls)
          .slice(0, 3);
        while (distractorCounts.length < 3) {
          distractorCounts.push(distractorCounts.length + 4);
        }

        const opts = [
          `${trueUcls} Champions League ${trueUcls === 1 ? "Title" : "Titles"}`,
          ...distractorCounts.map((c) => `${c} Champions League ${c === 1 ? "Title" : "Titles"}`)
        ].sort(() => Math.random() - 0.5) as [string, string, string, string];
        const correctIndex = opts.indexOf(`${trueUcls} Champions League ${trueUcls === 1 ? "Title" : "Titles"}`);

        questions.push({
          id: `fut_career_ucl_${idx}_${career.name.replace(/\s+/g, "_")}`,
          question: `How many UEFA Champions League titles did ${career.name} claim across their iconic career?`,
          options: opts,
          correctIndex,
          difficulty: "hard",
          category: "ucl",
          era: "future",
          explanation: `${career.name} conquered Europe ${trueUcls} times in total.`,
          historicalContext: "Continental legacy milestone recorded in football archives.",
          dossier: {
            title: `${career.name} • European Mastery`,
            playerName: career.name,
            era: "future",
            facts: [
              `Total European Cups / UCL: ${trueUcls}`,
              `Ballon d'Ors: ${career.ballonDors}`
            ],
            legacyImpact: "Established among the continental greats."
          }
        });
      }
    });

    return questions;
  }
}
