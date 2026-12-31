export type FrivolityRarity =
  | "COMMON"
  | "UNUSUAL"
  | "RARE"
  | "EXTREMELY_RARE"
  | "LEGENDARY"
  | "ONCE_IN_A_GENERATION";

export type FrivolitySection =
  | "OFFICIAL"
  | "WEIRD_FACT"
  | "PERSONAL_CAREER";

export type FrivolityCategory =
  | "goalscoring"
  | "assists"
  | "defensive"
  | "goalkeepers"
  | "career_age"
  | "match_oddities"
  | "quirks";

export interface FrivolityRecordHolder {
  playerName: string;
  clubName: string;
  seasonYear: number;
  value: number | string;
  competition?: string;
}

export interface FrivolityItem {
  id: string;
  section: FrivolitySection;
  category: FrivolityCategory;
  title: string;
  explanation: string;
  value: number | string;
  unit?: string;
  rarity: FrivolityRarity;
  playerName: string;
  playerAvatar?: any;
  position?: string;
  clubName: string;
  clubLogoUrl?: string;
  competitionName: string;
  competitionLogoUrl?: string;
  seasonYear: number;
  dateAchieved?: string;
  isUserPlayer?: boolean;
  isNewRecord?: boolean;
  isBrokenRecord?: boolean;
  previousHolder?: FrivolityRecordHolder;
  tags?: string[]; // e.g. ["world", "current_season", "league", "club", "career", "era"]
  famousRating?: number; // 0-100 scale for famousness
  unusualRating?: number; // 0-100 scale for weirdness/unusualness
  inMuseum?: boolean;
  inLegacyBook?: boolean;
}

export interface FrivolityFilter {
  scope: "all" | "world" | "current_season" | "current_league" | "competition" | "club" | "player" | "position" | "career" | "era" | "decade";
  section: "all" | FrivolitySection;
  category: "all" | FrivolityCategory;
  rarity: "all" | FrivolityRarity;
  searchQuery: string;
  sortBy: "rarity" | "value" | "recent" | "oldest" | "famous" | "unusual";
  positionFilter?: string;
  clubFilter?: string;
  competitionFilter?: string;
  decadeFilter?: string;
}
