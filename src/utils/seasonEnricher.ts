import { CustomPlayer, JourneyState, SeasonResult } from "../types";
import { calculateSofascoreSeasonRating } from "./sofascoreRating";

const formatCurrency = (val: number) => {
  if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
  if (val >= 1000) return `${(val / 1000).toFixed(0)}K`;
  return `${val}`;
};

export function enrichSeasonResult(player: CustomPlayer, state: JourneyState, season: SeasonResult): void {
  // 0. Ensure Sofascore sub-ratings, 10.0 match count, and peak match rating are populated
  if (!season.sofascoreSubRatings) {
    const sofaEval = calculateSofascoreSeasonRating({
      position: season.position || player.position || "ST",
      ovr: season.ovr || state.ovr || 78,
      matches: season.matches || 1,
      minutesPlayed: season.minutesPlayed,
      goals: season.goals || 0,
      assists: season.assists || 0,
      xG: season.xG,
      xA: season.xA,
      shots: season.shots,
      shotsOnTarget: season.shotsOnTarget,
      keyPasses: season.keyPasses,
      bigChancesCreated: season.bigChancesCreated,
      dribbles: season.dribbles,
      completedDribbles: season.completedDribbles,
      passes: season.passes,
      completedPasses: season.completedPasses,
      passAccuracy: season.passAccuracy,
      tackles: season.tackles,
      tacklesWon: season.tacklesWon,
      interceptions: season.interceptions,
      clearances: season.clearances,
      recoveries: season.recoveries,
      duels: season.duels,
      duelsWon: season.duelsWon,
      cleanSheets: season.cleanSheets,
      saves: season.saves,
      savePercentage: season.savePercentage,
      yellowCards: season.yellowCards,
      redCards: season.redCards,
      fouls: season.fouls,
      wonMajorTrophy: (season.trophies?.length || 0) > 0,
    });
    season.averageRating = sofaEval.averageRating;
    season.highestMatchRating = sofaEval.highestMatchRating;
    season.perfectTenMatches = sofaEval.perfectTenMatches;
    season.ninePlusMatches = sofaEval.ninePlusMatches;
    season.eightPlusMatches = sofaEval.eightPlusMatches;
    season.sofascoreSubRatings = sofaEval.subRatings;
    season.motms = Math.max(season.motms || 0, sofaEval.motms);
  }

  // 1. Season Mood
  const getMood = () => {
    if (season.individualAwards.includes("Ballon d'Or") && season.trophies.length >= 2) return "Historic";
    if (season.goals > 40 || season.averageRating > 8.0) return "Dominant";
    if (season.averageRating < 6.5) return "Difficult";
    if (season.trophies.length === 0 && season.averageRating > 7.5) return "Chaotic";
    if (season.isTransfer && season.averageRating > 7.2) return "Breakthrough";
    if (season.age >= 34) return "Twilight";
    if (season.age <= 21 && season.averageRating > 7.0) return "Wonderkid Rise";
    return "Competitive";
  };
  season.seasonMood = getMood();

  // 2. Season Story
  const getStoryTitle = () => {
    if (season.seasonMood === "Historic") return "The Golden Season";
    if (season.seasonMood === "Dominant") return "Unstoppable Force";
    if (season.seasonMood === "Difficult") return "The Fall";
    if (season.seasonMood === "Breakthrough") return "The Breakthrough";
    if (season.seasonMood === "Twilight" && season.averageRating > 7.5) return "The Last Dance";
    if (season.seasonMood === "Twilight") return "Fading Light";
    if (season.individualAwards.includes("Ballon d'Or")) return "Crowning Glory";
    if (season.trophies.length >= 3) return "The Dynasty Begins";
    if (season.isTransfer) return "New Beginnings";
    return "A Journey Continued";
  };
  
  const getStoryline = () => {
    if (season.seasonMood === "Historic") return `A campaign that will be remembered for generations. ${player.name} transcended the sport.`;
    if (season.seasonMood === "Dominant") return `${player.name} made the league look like a playground, dominating every opponent.`;
    if (season.seasonMood === "Difficult") return `A challenging year full of setbacks. ${player.name} struggled to find their rhythm.`;
    if (season.seasonMood === "Breakthrough") return `The world finally took notice. ${player.name} announced their arrival on the big stage.`;
    return `A solid season full of memorable moments and crucial contributions to ${season.club}.`;
  };
  
  season.seasonStory = {
    title: getStoryTitle(),
    storyline: getStoryline()
  };

  // 3. Season Review
  const getGrade = () => {
    if (season.averageRating >= 8.0) return "A+";
    if (season.averageRating >= 7.6) return "A";
    if (season.averageRating >= 7.3) return "B+";
    if (season.averageRating >= 7.0) return "B";
    if (season.averageRating >= 6.7) return "C";
    if (season.averageRating >= 6.4) return "D";
    return "F";
  };

  season.seasonReview = {
    grade: getGrade(),
    bestMatch: season.signatureMatch?.opponent ? `vs ${season.signatureMatch.opponent} (${season.signatureMatch.homeScore}-${season.signatureMatch.awayScore})` : "Derby Masterclass",
    bestGoal: "Volley from outside the box", // Could be dynamic
    biggestAchievement: season.individualAwards.length > 0 ? season.individualAwards[0] : (season.trophies.length > 0 ? season.trophies[0] : "Consistent Performances"),
    biggestDisappointment: season.trophies.length === 0 ? "No Silverware" : "UCL Elimination",
    breakthroughPlayer: "Academy Prospect", // generic
    biggestRival: "Local Rivals",
    signatureMoment: season.signatureMatch?.significance || "Crucial winning goal in a tight match",
    careerProgress: season.ovrChange && season.ovrChange > 0 ? `+${season.ovrChange} OVR` : "Maintained Level",
    legacyGain: `+${Math.floor(season.averageRating * 10)} Legacy Points`
  };

  // 4. Season Awards Night
  season.seasonAwards = {
    leagueAwards: season.individualAwards.filter(a => !a.includes("Ballon")),
    tots: [player.name, "De Bruyne", "Mbappe", "Haaland", "Vinicius Jr", "Bellingham", "Rodri", "Van Dijk", "Dias", "Davies", "Alisson"], // A mock TOTS for flavor
    ballonDorRankings: season.ballonDorRanking || [],
    goldenBoot: season.individualAwards.some(a => a.includes("Golden Boot")) ? player.name : "Haaland",
    goldenGlove: "Alisson",
    youngPlayerAwards: season.age <= 21 && season.averageRating > 7.0 ? [player.name] : ["Bellingham"]
  };

  // 5. Season Documentary
  season.seasonDocumentary = `At ${season.age} years old, ${player.name} led ${season.club} through a ${season.seasonMood.toLowerCase()} season, finishing with ${season.goals} goals and ${season.assists} assists. ${season.trophies.length > 0 ? 'Lifting ' + season.trophies.join(' and ') + ' cemented their status.' : 'Despite the lack of silverware, their individual brilliance shone through.'}`;

  // 6. Season Memories
  const memories = [];
  if (season.isTransfer) memories.push(`Signed for ${season.club}`);
  if (season.goals >= 30) memories.push(`Scored 30+ goals across all competitions`);
  if (season.trophies.length > 0) memories.push(`Won the ${season.trophies[0]}`);
  if (season.individualAwards.includes("Ballon d'Or")) memories.push(`Crowned the best player in the world`);
  if (season.signatureMatch) memories.push(`Masterclass vs ${season.signatureMatch.opponent}`);
  season.seasonMemories = memories;

  // 7. Season Reputation
  const getRep = () => {
    if (season.individualAwards.includes("Ballon d'Or")) return "World Best";
    if (season.averageRating > 7.8) return "World Class";
    if (season.age <= 21 && season.averageRating > 7.2) return "Wonderkid";
    if (season.age >= 32 && season.club === (player.careerSeasons?.[0]?.club || season.club)) return "Club Legend";
    if (season.averageRating > 7.4) return "Superstar";
    return "Established Pro";
  };
  season.seasonReputation = getRep();

  // 8. Season Predictions (Generated for the upcoming season, we can attach it to the player state instead of seasonResult, but we can also attach retroactively)
  season.seasonPredictions = {
    expectedFinish: season.league === "Premier League" ? "Top 4" : "Title Contenders",
    expectedGoals: season.goals > 20 ? season.goals - Math.floor(Math.random() * 5) : Math.max(5, season.goals + 2),
    ballonDorChances: season.averageRating > 7.8 ? "High" : "Low",
    trophyChances: "Strong",
    expectedOvrGrowth: season.age < 28 ? 2 : 0,
    predictedMarketValue: `€${season.marketValue ? formatCurrency(Math.floor(season.marketValue * (season.age < 28 ? 1.1 : 0.9))) : formatCurrency(50000000)}`,
    fanExpectations: season.averageRating > 7.5 ? "Expecting Greatness" : "Hoping for Improvement"
  };

  const getSeasonGrade = () => {
    if (season.averageRating > 8.0) return "A+";
    if (season.averageRating > 7.7) return "A";
    if (season.averageRating > 7.4) return "A-";
    if (season.averageRating > 7.1) return "B+";
    if (season.averageRating > 6.8) return "B";
    if (season.averageRating > 6.5) return "C";
    if (season.averageRating > 6.0) return "D";
    return "F";
  };
  season.seasonGrade = getSeasonGrade();
}
