import { VERIFIED_MANAGERS } from "./verifiedManagers";
import { VERIFIED_STADIUMS } from "./verifiedStadiums";
import { VERIFIED_COMPETITIONS, VERIFIED_NATIONAL_TEAMS } from "./verifiedCompetitions";
import { VERIFIED_MATCHES } from "./verifiedMatchesAndEvents";
import { VERIFIED_AWARDS, VERIFIED_RECORDS } from "./verifiedAwardsAndRecords";
import { VERIFIED_TACTICS_AND_STYLES } from "./verifiedTacticsAndStyles";
import { RAW_PLAYERS } from "../players";
import { CLUBS } from "../db";
import { ICONIC_TRANSFERS, HISTORICAL_LEGENDS } from "../quizDatabase";
import { VERIFIED_HISTORIES } from "../verifiedHistories";
import { REAL_LIFE_WIKIPEDIA_DB } from "../realLifeWikipediaDatabase";
import { KnowledgeEngine } from "./knowledgeEngine";

export interface DatabaseRegistrySummary {
  totalVerifiedPlayers: number;
  totalVerifiedClubs: number;
  totalVerifiedManagers: number;
  totalVerifiedStadiums: number;
  totalVerifiedCompetitions: number;
  totalVerifiedNationalTeams: number;
  totalVerifiedTransfers: number;
  totalVerifiedAwards: number;
  totalVerifiedRecords: number;
  totalVerifiedMatches: number;
  totalVerifiedTacticalStyles: number;
  totalGenerableQuestions: number;
  isFullyValidated: boolean;
}

export class VerifiedEntriesRegistry {
  private static cachedSummary: DatabaseRegistrySummary | null = null;

  public static getSummary(): DatabaseRegistrySummary {
    if (this.cachedSummary) return this.cachedSummary;

    const totalVerifiedPlayers = Object.keys(RAW_PLAYERS).length + Object.keys(VERIFIED_HISTORIES).length + Object.keys(REAL_LIFE_WIKIPEDIA_DB).length + HISTORICAL_LEGENDS.length;
    const totalVerifiedClubs = Object.keys(CLUBS).length;
    const totalVerifiedManagers = VERIFIED_MANAGERS.length;
    const totalVerifiedStadiums = VERIFIED_STADIUMS.length;
    const totalVerifiedCompetitions = VERIFIED_COMPETITIONS.length;
    const totalVerifiedNationalTeams = VERIFIED_NATIONAL_TEAMS.length;
    const totalVerifiedTransfers = ICONIC_TRANSFERS.length;
    const totalVerifiedAwards = VERIFIED_AWARDS.length;
    const totalVerifiedRecords = VERIFIED_RECORDS.length;
    const totalVerifiedMatches = VERIFIED_MATCHES.length;
    const totalVerifiedTacticalStyles = VERIFIED_TACTICS_AND_STYLES.length;

    const questions = KnowledgeEngine.getAllVerifiedQuestions();
    const isFullyValidated = questions.every((q) => KnowledgeEngine.validateQuestion(q));

    this.cachedSummary = {
      totalVerifiedPlayers,
      totalVerifiedClubs,
      totalVerifiedManagers,
      totalVerifiedStadiums,
      totalVerifiedCompetitions,
      totalVerifiedNationalTeams,
      totalVerifiedTransfers,
      totalVerifiedAwards,
      totalVerifiedRecords,
      totalVerifiedMatches,
      totalVerifiedTacticalStyles,
      totalGenerableQuestions: questions.length,
      isFullyValidated
    };

    return this.cachedSummary;
  }
}
