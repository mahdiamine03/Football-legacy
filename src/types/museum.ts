import { CustomPlayer, SeasonResult, FootballRecord, MemorabiliaItem } from "./index";

export type WingId =
  | "trophy_hall"
  | "awards_gallery"
  | "jersey_gallery"
  | "boot_collection"
  | "match_ball_collection"
  | "records_gallery"
  | "hall_of_fame"
  | "legacy_wall"
  | "memorabilia_room"
  | "match_theater"
  | "statistics_center"
  | "family_legacy"
  | "photo_gallery";

export interface MuseumWingInfo {
  id: WingId;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
  unlockRequirement: string;
  itemCount: number;
  pos3D: { x: number; y: number; z: number };
}

export interface TrophyExhibit {
  id: string;
  title: string;
  competition: string;
  key: string;
  year: number;
  season: string;
  club: string;
  count: number;
  rarity: "Mythic" | "Legendary" | "Epic" | "Rare";
  matchDetails: {
    opponent: string;
    score: string;
    playerRating: number;
    stadium: string;
    goalsScored?: number;
    assistsGiven?: number;
  };
  pos3D: { x: number; y: number; z: number };
}

export interface AwardExhibit {
  id: string;
  title: string;
  awardName: string;
  category: string;
  key: string;
  winningSeason: string;
  year: number;
  reason: string;
  rarity: "Mythic" | "Legendary" | "Epic" | "Rare";
  seasonStats: {
    goals: number;
    assists: number;
    matches: number;
    avgRating: number;
  };
  pos3D: { x: number; y: number; z: number };
}

export interface JerseyExhibit {
  id: string;
  club: string;
  nation?: string;
  number: number;
  seasons: string;
  yearsRange: string;
  bgColor: string;
  textColor: string;
  secondaryColor: string;
  isCaptain: boolean;
  isNational: boolean;
  patches: string[];
  stats: {
    appearances: number;
    goals: number;
    assists: number;
    trophiesCount: number;
  };
  bestTeammates: string[];
  bestManager: string;
  memorableMoments: string[];
  pos3D: { x: number; y: number; z: number };
}

export interface BootExhibit {
  id: string;
  name: string;
  sponsor: "Nike" | "adidas" | "PUMA" | "New Balance" | "Mizuno";
  model: string;
  colorway: string;
  yearsUsed: string;
  goalsScored: number;
  keyMoment: string;
  imageTheme: string;
  pos3D: { x: number; y: number; z: number };
}

export interface MatchBallExhibit {
  id: string;
  title: string;
  event: string;
  match: string;
  date: string;
  score: string;
  goalsInMatch: number;
  story: string;
  rarity: "Mythic" | "Legendary" | "Epic" | "Rare";
  pos3D: { x: number; y: number; z: number };
}

export interface StatueExhibit {
  id: string;
  title: string;
  type: "career" | "world_cup" | "ballon_dor" | "club_legend" | "national_legend" | "greatest_xi";
  statueMaterial: "Gold" | "Bronze" | "Marble" | "Platinum";
  unlocked: boolean;
  unlockReason: string;
  engravedInscription: string;
  pos3D: { x: number; y: number; z: number };
}

export interface TimelineEvent {
  year: number;
  age: number;
  title: string;
  type: "transfer" | "trophy" | "award" | "injury" | "family" | "milestone" | "retirement" | "induction";
  club: string;
  details: string;
  highlights: string[];
  statsSummary?: string;
}

export interface TheaterMoment {
  id: string;
  title: string;
  competition: string;
  match: string;
  year: number;
  commentaryText: string;
  crowdAtmosphere: "Electric" | "Deafening" | "Emotional" | "Historic";
  durationSeconds: number;
  videoType: "final" | "winning_goal" | "debut" | "retirement" | "speech" | "celebration";
}

export interface FamilyMemberExhibit {
  id: string;
  relation: "Father" | "Child" | "Grandchild" | "Sibling";
  name: string;
  position: string;
  highestOvr: number;
  goals: number;
  trophies: number;
  ballonDors: number;
  clubsPlayed: string[];
  isProPlayer: boolean;
}

export interface PhotoExhibit {
  id: string;
  title: string;
  category: string;
  date: string;
  year: number;
  description: string;
  imageUrl?: string;
  bgGradient: string;
  pos3D: { x: number; y: number; z: number };
}

export interface MuseumAchievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progressPercent: number;
  rewardXp: number;
}

export interface MuseumCustomization {
  museumName: string;
  wallStyle: "mahogany" | "obsidian" | "royal_gold" | "white_marble" | "vintage_wood";
  floorStyle: "dark_marble" | "golden_wood" | "polished_slate" | "royal_velvet";
  lightingTheme: "warm_gold" | "cool_cyan" | "neon_showcase" | "gallery_classic";
  bgMusicEnabled: boolean;
  visitorDensity: "auto" | "low" | "medium" | "high";
  museumLogo: "crown" | "shield" | "star" | "ball" | "lion";
}

export interface CompleteMuseumData {
  wings: MuseumWingInfo[];
  trophies: TrophyExhibit[];
  awards: AwardExhibit[];
  jerseys: JerseyExhibit[];
  boots: BootExhibit[];
  matchBalls: MatchBallExhibit[];
  statues: StatueExhibit[];
  timeline: TimelineEvent[];
  theaterMoments: TheaterMoment[];
  familyMembers: FamilyMemberExhibit[];
  photos: PhotoExhibit[];
  memorabilia: MemorabiliaItem[];
  records: FootballRecord[];
  achievements: MuseumAchievement[];
  customization: MuseumCustomization;
  stats: {
    totalTrophies: number;
    totalAwards: number;
    totalGoals: number;
    totalAssists: number;
    totalMatches: number;
    museumPrestigeScore: number;
    unlockedWingsCount: number;
    visitorsPerDay: number;
  };
}

