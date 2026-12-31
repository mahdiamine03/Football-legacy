/**
 * industryCharacters.ts
 *
 * Shared Phase 3 character personality, memory, and relationship types used across
 * both Agent Career and Scout Career to give rival agents, club directors, managers,
 * chairmen, and recruitment staff consistent personalities, objectives, and memories.
 */

export type IndustryPersonality =
  | "AMBITIOUS"
  | "CONSERVATIVE"
  | "FINANCIALLY_CAUTIOUS"
  | "YOUTH_FOCUSED"
  | "RESULTS_ORIENTED"
  | "LOYAL"
  | "DIFFICULT_TO_NEGOTIATE"
  | "RELATIONSHIP_ORIENTED"
  | "DATA_DRIVEN"
  | "REPUTATION_CONSCIOUS";

export type MemorySentiment = "POSITIVE" | "NEUTRAL" | "NEGATIVE";

export interface CharacterMemoryEntry {
  id: string;
  date: string;
  summary: string;
  sentiment: MemorySentiment;
  category?:
    | "NEGOTIATION"
    | "TRANSFER"
    | "SCOUTING"
    | "MEETING"
    | "CLIENT_CARE"
    | "DISAGREEMENT"
    | "OPPORTUNITY"
    | "SETBACK";
  impactScore?: number; // -20 .. +20
}

export type IndustryCharacterRole =
  | "RIVAL_AGENT"
  | "CHAIRMAN"
  | "SPORTING_DIRECTOR"
  | "GENERAL_MANAGER"
  | "DIRECTOR_OF_RECRUITMENT"
  | "HEAD_OF_RECRUITMENT"
  | "CHIEF_SCOUT"
  | "FIRST_TEAM_SCOUT"
  | "REGIONAL_SCOUT"
  | "YOUTH_SCOUT"
  | "MANAGER"
  | "ASSISTANT_MANAGER"
  | "CLIENT";

export interface IndustryCharacterProfile {
  id: string;
  name: string;
  role: IndustryCharacterRole;
  organization: string;
  personality: IndustryPersonality;
  authority: number; // 0..100
  relationship: number; // 0..100
  trust: number; // 0..100
  objectives: string[];
  memoryLog: CharacterMemoryEntry[];
}
