import { QuizQuestion, QuizCategory, QuizDifficulty, QuizEra } from "../../types/quiz";
import { RAW_PLAYERS } from "../players";
import { VERIFIED_HISTORIES } from "../verifiedHistories";
import { REAL_LIFE_WIKIPEDIA_DB } from "../realLifeWikipediaDatabase";
import { CLUBS } from "../db";
import { ICONIC_TRANSFERS } from "../quizDatabase";
import { VERIFIED_MANAGERS } from "./verifiedManagers";
import { VERIFIED_STADIUMS } from "./verifiedStadiums";
import { VERIFIED_COMPETITIONS, VERIFIED_NATIONAL_TEAMS } from "./verifiedCompetitions";
import { VERIFIED_MATCHES } from "./verifiedMatchesAndEvents";
import { VERIFIED_AWARDS, VERIFIED_RECORDS } from "./verifiedAwardsAndRecords";
import { VERIFIED_TACTICS_AND_STYLES } from "./verifiedTacticsAndStyles";
import { FutureHistoryBridge } from "./futureHistoryBridge";

export class KnowledgeEngine {
  private static cachedQuestions: QuizQuestion[] | null = null;

  // Shuffles an array immutably
  private static shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Maps year to valid QuizEra
  private static getEra(year: number): QuizEra {
    if (year >= 2026) return "future";
    if (year >= 2020) return "2020s";
    if (year >= 2010) return "2010s";
    if (year >= 2000) return "2000s";
    if (year >= 1990) return "1990s";
    if (year >= 1980) return "1980s";
    return "all";
  }

  // Strict validation pipeline
  public static validateQuestion(q: QuizQuestion): boolean {
    if (!q || !q.id || !q.question || !Array.isArray(q.options) || q.options.length !== 4) {
      return false;
    }
    const uniqueOptions = new Set(q.options.map((o) => (o ? o.trim().toLowerCase() : "")));
    if (uniqueOptions.size !== 4 || uniqueOptions.has("")) {
      return false;
    }
    if (typeof q.correctIndex !== "number" || q.correctIndex < 0 || q.correctIndex > 3) {
      return false;
    }
    if (!q.explanation || !q.historicalContext || !q.dossier || !q.dossier.title) {
      return false;
    }
    return true;
  }

  // Builds the expansive knowledge base dynamically
  public static getAllVerifiedQuestions(): QuizQuestion[] {
    if (this.cachedQuestions && this.cachedQuestions.length > 500) {
      return this.cachedQuestions;
    }

    const pool: QuizQuestion[] = [];

    // 1. Manager Lore & Tactics Questions
    VERIFIED_MANAGERS.forEach((mgr, idx) => {
      // Q1: Achievements & Trophies
      const otherManagers = VERIFIED_MANAGERS.filter((m) => m.name !== mgr.name);
      // Prefer same era or similar trophy tier
      const eraMatched = otherManagers.filter((m) => m.famousEra === mgr.famousEra);
      const distractorPool = eraMatched.length >= 3 ? eraMatched : otherManagers;
      const distractorManagers = this.shuffle(distractorPool.map((m) => m.name)).slice(0, 3);
      const opts1 = this.shuffle([mgr.name, ...distractorManagers]) as [string, string, string, string];
      const q1: QuizQuestion = {
        id: `exp_mgr_achieve_${idx}`,
        question: `Which managerial icon achieved the following landmark: "${mgr.famousAchievement}"?`,
        options: opts1,
        correctIndex: opts1.indexOf(mgr.name),
        difficulty: mgr.championsLeagues >= 2 ? "medium" : "hard",
        category: "tactics",
        era: mgr.famousEra,
        explanation: `${mgr.name} (${mgr.nationality}) is renowned for this historic achievement.`,
        historicalContext: `Tactical style: ${mgr.tacticalStyle}.`,
        sourceData: { competition: "Managerial History", statValue: mgr.championsLeagues },
        dossier: {
          title: `${mgr.name} • Mastermind Profile`,
          era: mgr.famousEra,
          facts: [
            `Nationality: ${mgr.nationality}`,
            `Clubs Managed: ${mgr.clubsManaged.join(", ")}`,
            `European Cups / UCL: ${mgr.championsLeagues} | League Titles: ${mgr.leagueTitles}`
          ],
          legacyImpact: mgr.famousAchievement
        }
      };
      if (this.validateQuestion(q1)) pool.push(q1);

      // Q2: Tactical Philosophy
      if (mgr.tacticalStyle) {
        const otherStyles = Array.from(
          new Set(
            VERIFIED_MANAGERS.filter((m) => m.name !== mgr.name && m.tacticalStyle !== mgr.tacticalStyle)
              .map((m) => m.tacticalStyle)
          )
        );
        const distractorStyles = this.shuffle(otherStyles).slice(0, 3);
        if (distractorStyles.length === 3) {
          const opts2 = this.shuffle([mgr.tacticalStyle, ...distractorStyles]) as [string, string, string, string];
          const q2: QuizQuestion = {
            id: `exp_mgr_style_${idx}`,
            question: `Which tactical philosophy or system is most famously associated with ${mgr.name}?`,
            options: opts2,
            correctIndex: opts2.indexOf(mgr.tacticalStyle),
            difficulty: "hard",
            category: "tactics",
            era: mgr.famousEra,
            explanation: `${mgr.name} revolutionized football using ${mgr.tacticalStyle}.`,
            historicalContext: `Key achievement: ${mgr.famousAchievement}`,
            dossier: {
              title: `${mgr.name} • Tactical Blueprint`,
              era: mgr.famousEra,
              facts: [
                `Pioneered: ${mgr.tacticalStyle}`,
                `Quote: "${mgr.iconicQuote || 'Excellence in leadership'}"`
              ]
            }
          };
          if (this.validateQuestion(q2)) pool.push(q2);
        }
      }
    });

    // 2. Stadiums Lore & Cathedrals of Football
    VERIFIED_STADIUMS.forEach((std, idx) => {
      // Q1: Home Club
      const allClubs = Object.values(CLUBS).map((c) => c.name);
      // Prefer clubs from same country if available
      const sameCountryStadiums = VERIFIED_STADIUMS.filter((s) => s.country === std.country && s.club !== std.club);
      const sameCountryClubs = sameCountryStadiums.map((s) => s.club);
      const remainingClubs = allClubs.filter((c) => c !== std.club && !sameCountryClubs.includes(c));
      const distractorClubs = this.shuffle([...sameCountryClubs, ...remainingClubs]).slice(0, 3);
      const opts1 = this.shuffle([std.club, ...distractorClubs]) as [string, string, string, string];
      const q1: QuizQuestion = {
        id: `exp_std_club_${idx}`,
        question: `Which football club plays its home matches at the iconic ${std.name} in ${std.city}?`,
        options: opts1,
        correctIndex: opts1.indexOf(std.club),
        difficulty: std.capacity > 80000 ? "easy" : "medium",
        category: "stadiums",
        era: "all",
        explanation: `${std.name} (${std.city}, ${std.country}) is the historic home ground of ${std.club}, with a capacity of ${std.capacity.toLocaleString()}.`,
        historicalContext: `First opened in ${std.openedYear}, hosting ${std.historicMatchesHosted[0] || 'historic European fixtures'}.`,
        sourceData: { clubName: std.club, statValue: std.capacity },
        dossier: {
          title: `${std.name} • Cathedral of Football`,
          clubName: std.club,
          era: "all",
          facts: [
            `Location: ${std.city}, ${std.country}`,
            `Official Capacity: ${std.capacity.toLocaleString()}`,
            `Opened: ${std.openedYear}`,
            `Nickname: ${std.nickname || 'Historic Ground'}`
          ],
          legacyImpact: std.architecturalFeature || "Renowned worldwide for its electric atmosphere."
        }
      };
      if (this.validateQuestion(q1)) pool.push(q1);

      // Q2: Iconic Nickname or Host Match
      if (std.nickname && std.historicMatchesHosted.length > 0) {
        const otherStadiums = VERIFIED_STADIUMS.filter((s) => s.name !== std.name).map((s) => s.name);
        const distractorStadiums = this.shuffle(otherStadiums).slice(0, 3);
        const opts2 = this.shuffle([std.name, ...distractorStadiums]) as [string, string, string, string];
        const q2: QuizQuestion = {
          id: `exp_std_host_${idx}`,
          question: `Which renowned stadium, nicknamed "${std.nickname}", hosted: ${std.historicMatchesHosted[0]}?`,
          options: opts2,
          correctIndex: opts2.indexOf(std.name),
          difficulty: "hard",
          category: "stadiums",
          era: "all",
          explanation: `${std.name} earned its legendary status hosting monumental fixtures like ${std.historicMatchesHosted[0]}.`,
          historicalContext: `Home to ${std.club} with a capacity of ${std.capacity.toLocaleString()}.`,
          dossier: {
            title: `${std.name} • Historic Host`,
            clubName: std.club,
            facts: std.historicMatchesHosted
          }
        };
        if (this.validateQuestion(q2)) pool.push(q2);
      }
    });

    // 3. Iconic Classic Matches & Historical Events
    VERIFIED_MATCHES.forEach((match, idx) => {
      // Q1: Final Score / Outcome
      const allDistractorScores = ["2-1", "3-1", "1-0", "4-2", "3-2", "2-0", "4-1", "3-0"]
        .filter((s) => s !== match.score)
        .slice(0, 3);
      const opts1 = this.shuffle([match.score, ...allDistractorScores]) as [string, string, string, string];
      const q1: QuizQuestion = {
        id: `exp_match_score_${idx}`,
        question: `What was the final score in the legendary fixture "${match.title}" (${match.competition}, ${match.year}) between ${match.homeTeam} and ${match.awayTeam}?`,
        options: opts1,
        correctIndex: opts1.indexOf(match.score),
        difficulty: match.category === "world_cup" ? "easy" : "medium",
        category: match.category,
        era: match.era,
        explanation: `${match.storyline} Final score: ${match.score}.`,
        historicalContext: `Played at ${match.venue} on ${match.date}. Key protagonist: ${match.keyProtagonist}.`,
        sourceData: { competition: match.competition, year: match.year },
        dossier: {
          title: `${match.title} (${match.year})`,
          era: match.era,
          facts: match.dossierFacts,
          legacyImpact: match.decisiveMoment
        }
      };
      if (this.validateQuestion(q1)) pool.push(q1);

      // Q2: Decisive Protagonist / Hero
      const otherMatchesProtagonists = Array.from(
        new Set(
          VERIFIED_MATCHES.filter((m) => m.id !== match.id)
            .map((m) => m.keyProtagonist.split("&")[0].trim())
            .filter((p) => !match.keyProtagonist.includes(p))
        )
      );
      const trueHero = match.keyProtagonist.split("&")[0].trim();
      const distractorHeroes = this.shuffle(otherMatchesProtagonists).slice(0, 3);
      if (distractorHeroes.length === 3) {
        const opts2 = this.shuffle([trueHero, ...distractorHeroes]) as [string, string, string, string];
        const q2: QuizQuestion = {
          id: `exp_match_hero_${idx}`,
          question: `Who was the primary protagonist or hero in "${match.title}" (${match.year}) at ${match.venue}?`,
          options: opts2,
          correctIndex: opts2.indexOf(trueHero),
          difficulty: "medium",
          category: match.category,
          era: match.era,
          explanation: `${match.keyProtagonist} delivered an immortal performance: ${match.decisiveMoment}`,
          historicalContext: match.storyline,
          dossier: {
            title: `${trueHero} • Matchwinner`,
            era: match.era,
            facts: match.dossierFacts
          }
        };
        if (this.validateQuestion(q2)) pool.push(q2);
      }
    });

    // 4. Awards History & Ballon d'Or Podiums (Strict Era-Consistent Distractors)
    VERIFIED_AWARDS.forEach((award, idx) => {
      // Gather all finalists/winners strictly from the same era/decade
      const eraAwards = VERIFIED_AWARDS.filter((a) => a.era === award.era);
      const sameEraCandidates = Array.from(
        new Set(
          eraAwards.flatMap((a) => [a.winner, a.runnerUp, a.thirdPlace || ""].filter(Boolean))
        )
      );

      // Q1: Winner
      const distractorWinners = this.shuffle(
        sameEraCandidates.filter((c) => c !== award.winner)
      ).slice(0, 3);

      // Fallback to adjacent pool if era pool is small
      if (distractorWinners.length < 3) {
        const allWinners = Array.from(new Set(VERIFIED_AWARDS.map((a) => a.winner)));
        const more = allWinners.filter((w) => w !== award.winner && !distractorWinners.includes(w));
        distractorWinners.push(...more.slice(0, 3 - distractorWinners.length));
      }

      const opts1 = this.shuffle([award.winner, ...distractorWinners]) as [string, string, string, string];
      const q1: QuizQuestion = {
        id: `exp_award_win_${idx}`,
        question: `Who was awarded the prestigious ${award.year} ${award.awardName} while starring for ${award.clubAtTime}?`,
        options: opts1,
        correctIndex: opts1.indexOf(award.winner),
        difficulty: award.year >= 2008 ? "easy" : "medium",
        category: "ballon_dor",
        era: award.era,
        explanation: `${award.winner} won the ${award.year} ${award.awardName}. Key benchmark: ${award.keyStat}.`,
        historicalContext: `Runner-up: ${award.runnerUp}${award.thirdPlace ? `, 3rd place: ${award.thirdPlace}` : ""}.`,
        sourceData: { playerName: award.winner, year: award.year, competition: award.awardName },
        dossier: {
          title: `${award.winner} • ${award.year} ${award.awardName}`,
          playerName: award.winner,
          clubName: award.clubAtTime,
          era: award.era,
          facts: [
            `Year: ${award.year}`,
            `Runner-Up: ${award.runnerUp}`,
            `Key Milestone: ${award.keyStat}`
          ],
          legacyImpact: "Crowned as the premier individual footballer on the planet."
        }
      };
      if (this.validateQuestion(q1)) pool.push(q1);

      // Q2: Runner-Up (Silver Award) - Strictly using logical contemporary candidates!
      const runnerDistractors: string[] = [];
      // 1. If 3rd place exists for this year, it MUST be an option!
      if (award.thirdPlace && award.thirdPlace !== award.runnerUp && award.thirdPlace !== award.winner) {
        runnerDistractors.push(award.thirdPlace);
      }
      // 2. Pick other runners-up and finalists strictly from this era
      const eraRunnersAndWinners = sameEraCandidates.filter(
        (c) => c !== award.runnerUp && c !== award.winner && !runnerDistractors.includes(c)
      );
      runnerDistractors.push(...this.shuffle(eraRunnersAndWinners).slice(0, 3 - runnerDistractors.length));

      if (runnerDistractors.length === 3) {
        const opts2 = this.shuffle([award.runnerUp, ...runnerDistractors]) as [string, string, string, string];
        const q2: QuizQuestion = {
          id: `exp_award_runner_${idx}`,
          question: `In the ${award.year} ${award.awardName} voting, who finished as the runner-up (2nd place) behind winner ${award.winner}?`,
          options: opts2,
          correctIndex: opts2.indexOf(award.runnerUp),
          difficulty: "hard",
          category: "ballon_dor",
          era: award.era,
          explanation: `${award.runnerUp} claimed 2nd place in the ${award.year} voting behind ${award.winner}.${award.thirdPlace ? ` 3rd place was awarded to ${award.thirdPlace}.` : ""}`,
          historicalContext: `A memorable award campaign honoring elite domestic and continental performance.`,
          dossier: {
            title: `${award.runnerUp} • ${award.year} Silver Podium`,
            playerName: award.runnerUp,
            era: award.era,
            facts: [
              `2nd Place behind: ${award.winner}`,
              `Year: ${award.year}`,
              award.thirdPlace ? `3rd Place: ${award.thirdPlace}` : `Award: ${award.awardName}`
            ]
          }
        };
        if (this.validateQuestion(q2)) pool.push(q2);
      }
    });

    // 5. World Records & Incredible Milestones
    VERIFIED_RECORDS.forEach((rec, idx) => {
      const distractorHolders = ["Lionel Messi", "Cristiano Ronaldo", "Pelé", "Gerd Müller", "Robert Lewandowski", "Alan Shearer", "Erling Haaland"]
        .filter((h) => h !== rec.holder)
        .slice(0, 3);
      const opts = this.shuffle([rec.holder, ...distractorHolders]) as [string, string, string, string];
      const q: QuizQuestion = {
        id: `exp_rec_${idx}`,
        question: `Who holds the official world/continental record for "${rec.title}" (${rec.recordValue} ${rec.unit})?`,
        options: opts,
        correctIndex: opts.indexOf(rec.holder),
        difficulty: "hard",
        category: rec.category,
        era: rec.era,
        explanation: `${rec.holder} set this record with ${rec.recordValue} ${rec.unit} in ${rec.yearSet}. ${rec.contextDetails}`,
        historicalContext: rec.rivalBenchMark ? `Preceding benchmark: ${rec.rivalBenchMark}` : rec.contextDetails,
        sourceData: { playerName: rec.holder, year: rec.yearSet, statValue: rec.recordValue },
        dossier: {
          title: `${rec.holder} • ${rec.title}`,
          playerName: rec.holder,
          era: rec.era,
          facts: [
            `Record Mark: ${rec.recordValue} ${rec.unit}`,
            `Year Established: ${rec.yearSet}`,
            `Competition: ${rec.competition}`
          ],
          legacyImpact: rec.contextDetails
        }
      };
      if (this.validateQuestion(q)) pool.push(q);
    });

    // 6. National Team Legends & Tournament Milestones
    const NATION_SCORER_LEGENDS: Record<string, string[]> = {
      "Brazil": ["Pelé", "Neymar Jr", "Ronaldo Nazário", "Romário", "Zico", "Bebeto", "Jairzinho"],
      "Argentina": ["Lionel Messi", "Gabriel Batistuta", "Sergio Agüero", "Hernán Crespo", "Diego Maradona", "Gonzalo Higuaín"],
      "Germany": ["Miroslav Klose", "Gerd Müller", "Lukas Podolski", "Rudi Völler", "Jürgen Klinsmann", "Thomas Müller", "Karl-Heinz Rummenigge"],
      "France": ["Olivier Giroud", "Thierry Henry", "Kylian Mbappé", "Antoine Griezmann", "Michel Platini", "Karim Benzema", "David Trezeguet"],
      "England": ["Harry Kane", "Wayne Rooney", "Bobby Charlton", "Gary Lineker", "Jimmy Greaves", "Michael Owen", "Alan Shearer"],
      "Portugal": ["Cristiano Ronaldo", "Pauleta", "Eusébio", "Luís Figo", "Nuno Gomes", "Hélder Postiga"],
      "Spain": ["David Villa", "Raúl", "Fernando Torres", "David Silva", "Álvaro Morata", "Fernando Hierro"],
      "Italy": ["Gigi Riva", "Giuseppe Meazza", "Silvio Piola", "Roberto Baggio", "Alessandro Del Piero", "Christian Vieri", "Filippo Inzaghi"],
      "Netherlands": ["Robin van Persie", "Klaas-Jan Huntelaar", "Patrick Kluivert", "Dennis Bergkamp", "Arjen Robben", "Memphis Depay", "Ruud van Nistelrooy"],
      "Uruguay": ["Luis Suárez", "Edinson Cavani", "Diego Forlán", "Héctor Scarone", "Álvaro Recoba"],
      "Croatia": ["Davor Šuker", "Ivan Perišić", "Mario Mandžukić", "Eduardo da Silva", "Luka Modrić"],
      "Belgium": ["Romelu Lukaku", "Eden Hazard", "Bernard Voorhoof", "Paul Van Himst", "Kevin De Bruyne"],
      "Poland": ["Robert Lewandowski", "Włodzimierz Lubański", "Grzegorz Lato", "Kazimierz Deyna"],
      "Sweden": ["Zlatan Ibrahimović", "Sven Rydell", "Gunnar Nordahl", "Henrik Larsson"],
      "Nigeria": ["Rashidi Yekini", "Segun Odegbami", "Yakubu Aiyegbeni", "Nwankwo Kanu", "Victor Osimhen"],
      "Cameroon": ["Samuel Eto'o", "Roger Milla", "François Omam-Biyik", "Patrick M'Boma", "Vincent Aboubakar"],
      "Ivory Coast": ["Didier Drogba", "Salomon Kalou", "Wilfried Bony", "Yaya Touré", "Gervinho"],
      "Ghana": ["Asamoah Gyan", "Edward Acquah", "Kwasi Owusu", "André Ayew", "Tony Yeboah"],
      "Colombia": ["Radamel Falcao", "James Rodríguez", "Arnoldo Iguarán", "Faustino Asprilla", "Carlos Valderrama"],
      "Chile": ["Alexis Sánchez", "Eduardo Vargas", "Marcelo Salas", "Iván Zamorano", "Arturo Vidal"]
    };

    VERIFIED_NATIONAL_TEAMS.forEach((nt, idx) => {
      // Q1: All-Time Top Scorer
      const nationPool = NATION_SCORER_LEGENDS[nt.name] || [];
      const filteredPool = nationPool.filter((s) => s !== nt.allTimeTopScorer);
      const distractorScorers = this.shuffle(filteredPool).slice(0, 3);

      // Fallback to generic world legends if nation pool is short
      if (distractorScorers.length < 3) {
        const genericLegends = ["Neymar Jr", "Lionel Messi", "Cristiano Ronaldo", "Miroslav Klose", "Harry Kane", "Romelu Lukaku", "David Villa", "Kylian Mbappé"];
        const more = genericLegends.filter((g) => g !== nt.allTimeTopScorer && !distractorScorers.includes(g));
        distractorScorers.push(...more.slice(0, 3 - distractorScorers.length));
      }

      const opts1 = this.shuffle([nt.allTimeTopScorer, ...distractorScorers]) as [string, string, string, string];
      const q1: QuizQuestion = {
        id: `exp_nt_scorer_${idx}`,
        question: `Who is the all-time leading goalscorer for the ${nt.name} national team with ${nt.allTimeTopScorerGoals} international goals?`,
        options: opts1,
        correctIndex: opts1.indexOf(nt.allTimeTopScorer),
        difficulty: "medium",
        category: "world_cup",
        era: "all",
        explanation: `${nt.allTimeTopScorer} leads ${nt.name}'s scoring charts with ${nt.allTimeTopScorerGoals} goals.`,
        historicalContext: nt.iconicTournamentMoment,
        sourceData: { playerName: nt.allTimeTopScorer, statValue: nt.allTimeTopScorerGoals },
        dossier: {
          title: `${nt.name} • International Glory`,
          playerName: nt.allTimeTopScorer,
          facts: [
            `All-Time Goals: ${nt.allTimeTopScorerGoals} (${nt.allTimeTopScorer})`,
            `Most Capped: ${nt.mostCapsPlayer} (${nt.mostCapsCount} caps)`,
            `World Cup Titles: ${nt.worldCupTitles} (${nt.worldCupYears.join(", ") || 'Runners-up'})`
          ],
          legacyImpact: nt.iconicTournamentMoment
        }
      };
      if (this.validateQuestion(q1)) pool.push(q1);

      // Q2: World Cup Titles Count
      const trueTitles = nt.worldCupTitles;
      const countDistractors = [trueTitles + 1, Math.max(0, trueTitles - 1), trueTitles + 2]
        .filter((n, i, a) => a.indexOf(n) === i && n !== trueTitles)
        .slice(0, 3);
      while (countDistractors.length < 3) countDistractors.push(countDistractors.length + 5);
      const opts2 = this.shuffle([
        `${trueTitles} World Cups`,
        ...countDistractors.map((c) => `${c} World Cups`)
      ]) as [string, string, string, string];
      const q2: QuizQuestion = {
        id: `exp_nt_wc_count_${idx}`,
        question: `How many FIFA World Cup trophies has ${nt.name} won in men's senior football history?`,
        options: opts2,
        correctIndex: opts2.indexOf(`${trueTitles} World Cups`),
        difficulty: "easy",
        category: "world_cup",
        era: "all",
        explanation: `${nt.name} has won ${trueTitles} World Cup tournament${trueTitles === 1 ? '' : 's'}${nt.worldCupYears.length > 0 ? ` (${nt.worldCupYears.join(", ")})` : ''}.`,
        historicalContext: nt.iconicTournamentMoment,
        dossier: {
          title: `${nt.name} • World Cup Legacy`,
          facts: [
            `Trophy count: ${trueTitles}`,
            `Winning years: ${nt.worldCupYears.join(", ") || 'None'}`
          ]
        }
      };
      if (this.validateQuestion(q2)) pool.push(q2);
    });

    // 7. Tactical Styles & Master Roles
    VERIFIED_TACTICS_AND_STYLES.forEach((style, idx) => {
      const distractorTerms = VERIFIED_TACTICS_AND_STYLES.filter((s) => s.term !== style.term)
        .map((s) => s.term)
        .slice(0, 3);
      const opts = this.shuffle([style.term, ...distractorTerms]) as [string, string, string, string];
      const q: QuizQuestion = {
        id: `exp_tactic_${idx}`,
        question: `In football tactical terminology, which ${style.roleType.toLowerCase()} is defined as: "${style.description}"?`,
        options: opts,
        correctIndex: opts.indexOf(style.term),
        difficulty: "hard",
        category: "tactics",
        era: "all",
        explanation: `The term "${style.term}" originated in ${style.originCountry}, famously pioneered by ${style.pioneeringManagerOrPlayer}.`,
        historicalContext: `Famous exemplar players: ${style.famousExemplarPlayers.join(", ")}.`,
        dossier: {
          title: `${style.term} • Tactical Anatomy`,
          facts: [
            `Role Type: ${style.roleType}`,
            `Country of Origin: ${style.originCountry}`,
            `Pioneered By: ${style.pioneeringManagerOrPlayer}`,
            `Key Attributes: ${style.keyAttributes.join(", ")}`
          ],
          legacyImpact: style.description
        }
      };
      if (this.validateQuestion(q)) pool.push(q);
    });

    // 8. Dynamic Future History & User Careers Integration
    const futureQuestions = FutureHistoryBridge.generateFutureCareerQuestions();
    futureQuestions.forEach((fq) => {
      if (this.validateQuestion(fq)) pool.push(fq);
    });

    // 9. Verified Career Stints & Timeline Lore (from VERIFIED_HISTORIES)
    const allClubsList = Object.values(CLUBS).map((c) => c.name);
    Object.entries(VERIFIED_HISTORIES).forEach(([playerName, history], pIdx) => {
      if (!history || !Array.isArray(history.stints)) return;

      history.stints.forEach((stint, sIdx) => {
        if (!stint || !stint.club || !stint.start || !stint.end) return;

        // Perspective 1: Which club did player represent in years X to Y?
        const distractorClubs = allClubsList
          .filter((c) => c !== stint.club && !history.stints.some((s) => s.club === c))
          .slice(0, 10);
        if (distractorClubs.length >= 3) {
          const threeDistractors = this.shuffle(distractorClubs).slice(0, 3);
          const opts1 = this.shuffle([stint.club, ...threeDistractors]) as [string, string, string, string];
          const era = this.getEra(stint.start);
          const q1: QuizQuestion = {
            id: `exp_hist_club_${pIdx}_${sIdx}`,
            question: `Between ${stint.start} and ${stint.end}, which club did ${playerName} represent in their professional career?`,
            options: opts1,
            correctIndex: opts1.indexOf(stint.club),
            difficulty: sIdx === 0 && history.stints.length > 2 ? "hard" : "medium",
            category: "transfers",
            era,
            explanation: `${playerName} played for ${stint.club} from ${stint.start} until ${stint.end}.`,
            historicalContext: `Career timeline: ${history.stints.map((s) => `${s.club} (${s.start}–${s.end})`).join(" ➔ ")}.`,
            sourceData: { playerName, clubName: stint.club, year: stint.start },
            dossier: {
              title: `${playerName} • ${stint.club} Stint`,
              playerName,
              clubName: stint.club,
              era,
              facts: [
                `Stint Duration: ${stint.start}–${stint.end}`,
                `Total Stints on Record: ${history.stints.length}`
              ],
              legacyImpact: `A key chapter in ${playerName}'s footballing journey.`
            }
          };
          if (this.validateQuestion(q1)) pool.push(q1);
        }

        // Perspective 2: In what year did player join club?
        const trueYear = stint.start;
        const fakeYears = [trueYear - 2, trueYear + 2, trueYear + 4]
          .filter((y, i, a) => a.indexOf(y) === i && y !== trueYear)
          .slice(0, 3);
        if (fakeYears.length === 3) {
          const opts2 = this.shuffle([
            `${trueYear}`,
            ...fakeYears.map((y) => `${y}`)
          ]) as [string, string, string, string];
          const q2: QuizQuestion = {
            id: `exp_hist_year_${pIdx}_${sIdx}`,
            question: `In what year did ${playerName} officially begin their stint at ${stint.club}?`,
            options: opts2,
            correctIndex: opts2.indexOf(`${trueYear}`),
            difficulty: "hard",
            category: "transfers",
            era: this.getEra(trueYear),
            explanation: `${playerName} signed with ${stint.club} in ${trueYear} and remained there until ${stint.end}.`,
            historicalContext: `Represented ${stint.club} from ${stint.start} to ${stint.end}.`,
            sourceData: { playerName, clubName: stint.club, year: trueYear },
            dossier: {
              title: `${playerName} • Arrival at ${stint.club}`,
              playerName,
              clubName: stint.club,
              era: this.getEra(trueYear),
              facts: [`Joined in: ${trueYear}`, `Stayed until: ${stint.end}`]
            }
          };
          if (this.validateQuestion(q2)) pool.push(q2);
        }
      });
    });

    // 10. Verified Wikipedia Statistics & Major Honours (from REAL_LIFE_WIKIPEDIA_DB)
    Object.entries(REAL_LIFE_WIKIPEDIA_DB).forEach(([playerName, stats], idx) => {
      if (!stats) return;

      // Stats Q1: Champions League titles
      if (typeof stats.championsLeagues === "number" && stats.championsLeagues > 0) {
        const trueCount = stats.championsLeagues;
        const fakeCounts = [trueCount + 1, Math.max(0, trueCount - 1), trueCount + 2]
          .filter((n, i, a) => a.indexOf(n) === i && n !== trueCount)
          .slice(0, 3);
        while (fakeCounts.length < 3) fakeCounts.push(fakeCounts.length + 6);
        const opts = this.shuffle([
          `${trueCount} UCL Title${trueCount === 1 ? '' : 's'}`,
          ...fakeCounts.map((c) => `${c} UCL Title${c === 1 ? '' : 's'}`)
        ]) as [string, string, string, string];
        const q: QuizQuestion = {
          id: `exp_wiki_ucl_${idx}`,
          question: `How many UEFA Champions League titles has ${playerName} officially won during their professional career?`,
          options: opts,
          correctIndex: opts.indexOf(`${trueCount} UCL Title${trueCount === 1 ? '' : 's'}`),
          difficulty: trueCount >= 4 ? "easy" : "medium",
          category: "ucl",
          era: "all",
          explanation: `${playerName} has won the UEFA Champions League ${trueCount} time${trueCount === 1 ? '' : 's'}.`,
          historicalContext: `Key honours: ${stats.majorHonours ? stats.majorHonours.slice(0, 3).join(", ") : 'Elite European winner'}.`,
          sourceData: { playerName, statValue: trueCount, competition: "UEFA Champions League" },
          dossier: {
            title: `${playerName} • European Pedigree`,
            playerName,
            facts: [
              `Champions League Trophies: ${trueCount}`,
              `Career Appearances: ${stats.appearances}`,
              `Career Goals: ${stats.goals}`
            ],
            legacyImpact: "Cemented on the pantheon of European football royalty."
          }
        };
        if (this.validateQuestion(q)) pool.push(q);
      }

      // Stats Q2: Ballon d'Or Count (if applicable)
      if (typeof stats.ballonDors === "number" && stats.ballonDors > 0) {
        const trueCount = stats.ballonDors;
        const fakeCounts = [trueCount + 1, Math.max(0, trueCount - 1), trueCount + 2]
          .filter((n, i, a) => a.indexOf(n) === i && n !== trueCount)
          .slice(0, 3);
        while (fakeCounts.length < 3) fakeCounts.push(fakeCounts.length + 3);
        const opts = this.shuffle([
          `${trueCount} Ballon d'Or${trueCount === 1 ? '' : 's'}`,
          ...fakeCounts.map((c) => `${c} Ballon d'Or${c === 1 ? '' : 's'}`)
        ]) as [string, string, string, string];
        const q: QuizQuestion = {
          id: `exp_wiki_bdo_${idx}`,
          question: `How many Ballon d'Or awards has ${playerName} won across their career?`,
          options: opts,
          correctIndex: opts.indexOf(`${trueCount} Ballon d'Or${trueCount === 1 ? '' : 's'}`),
          difficulty: trueCount >= 3 ? "easy" : "medium",
          category: "ballon_dor",
          era: "all",
          explanation: `${playerName} has won ${trueCount} Ballon d'Or award${trueCount === 1 ? '' : 's'}.`,
          historicalContext: `One of the most decorated individual players in history.`,
          sourceData: { playerName, statValue: trueCount, competition: "Ballon d'Or" },
          dossier: {
            title: `${playerName} • Ballon d'Or Accolades`,
            playerName,
            facts: [
              `Ballon d'Or Awards: ${trueCount}`,
              `Major Honours: ${stats.majorHonours ? stats.majorHonours.join(", ") : 'Individual Greatness'}`
            ]
          }
        };
        if (this.validateQuestion(q)) pool.push(q);
      }
    });

    // 11. Competition Historic Finals (from VERIFIED_COMPETITIONS)
    VERIFIED_COMPETITIONS.forEach((comp, cIdx) => {
      if (!comp.reigningOrIconicWinners) return;
      comp.reigningOrIconicWinners.forEach((win, wIdx) => {
        const otherTeams = VERIFIED_COMPETITIONS.flatMap((c) => c.reigningOrIconicWinners || [])
          .map((w) => w.winner)
          .filter((t) => t !== win.winner && t !== win.runnerUp);
        const uniqueOthers = Array.from(new Set(otherTeams)).slice(0, 10);
        if (uniqueOthers.length >= 2) {
          const twoDistractors = this.shuffle(uniqueOthers).slice(0, 2);
          const opts = this.shuffle([win.winner, win.runnerUp, ...twoDistractors]) as [string, string, string, string];
          const era = this.getEra(win.year);
          const q: QuizQuestion = {
            id: `exp_comp_win_${cIdx}_${wIdx}`,
            question: `Which team was crowned champions of the ${win.year} ${comp.name} after defeating ${win.runnerUp} in the final?`,
            options: opts,
            correctIndex: opts.indexOf(win.winner),
            difficulty: win.year >= 2020 ? "easy" : "medium",
            category: comp.category,
            era,
            explanation: `${win.winner} defeated ${win.runnerUp} to win the ${win.year} ${comp.name}.`,
            historicalContext: `${comp.name} history: ${comp.description}`,
            sourceData: { year: win.year, competition: comp.name },
            dossier: {
              title: `${win.winner} • ${win.year} ${comp.name} Triumph`,
              clubName: win.winner,
              era,
              facts: [
                `Winner: ${win.winner}`,
                `Runner-Up: ${win.runnerUp}`,
                `Year: ${win.year}`
              ],
              legacyImpact: `A memorable coronation in ${comp.name} history.`
            }
          };
          if (this.validateQuestion(q)) pool.push(q);
        }
      });
    });

    // 12. Iconic Transfers Database (from ICONIC_TRANSFERS)
    ICONIC_TRANSFERS.forEach((item, idx) => {
      const q: QuizQuestion = {
        id: `exp_trans_${idx}_${item.id}`,
        question: item.question,
        options: item.options,
        correctIndex: item.correctIndex,
        difficulty: "medium",
        category: "transfers",
        era: this.getEra(item.year),
        explanation: item.explanation,
        historicalContext: `Involved ${item.playerName} transferring from ${item.fromClub} to ${item.toClub} in ${item.year}.`,
        sourceData: { playerName: item.playerName, clubName: item.toClub, year: item.year },
        dossier: item.dossier
      };
      if (this.validateQuestion(q)) pool.push(q);
    });

    this.cachedQuestions = pool;
    return pool;
  }

  // Multi-Perspective Dynamic Question Provider
  public static getMatchingExpandedQuestion(
    difficulty: QuizDifficulty,
    category: QuizCategory | "all",
    era: QuizEra | "all",
    usedIds: Set<string>
  ): QuizQuestion | null {
    const all = this.getAllVerifiedQuestions();
    const matching = all.filter((q) => {
      if (usedIds.has(q.id)) return false;
      if (difficulty && q.difficulty !== difficulty) return false;
      if (category !== "all" && q.category !== category) return false;
      if (era !== "all" && q.era !== era && q.era !== "all") return false;
      return true;
    });

    if (matching.length === 0) {
      // Relax era filter first
      const loose = all.filter((q) => {
        if (usedIds.has(q.id)) return false;
        if (difficulty && q.difficulty !== difficulty) return false;
        if (category !== "all" && q.category !== category) return false;
        return true;
      });
      if (loose.length > 0) {
        return loose[Math.floor(Math.random() * loose.length)];
      }
      return null;
    }

    return matching[Math.floor(Math.random() * matching.length)];
  }
}
