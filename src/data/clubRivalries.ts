import { Club, JourneyState } from "../types";

export interface RivalryInfo {
  isRival: boolean;
  isArchRival: boolean;
  derbyName: string;
  hostilityLevel: "EXTREME" | "HIGH" | "MODERATE";
  fanBacklashWarning: string;
  narrativeDescription: string;
  feeMultiplier: number;
}

export interface HomecomingInfo {
  isFormerClub: boolean;
  seasonsSpent: number;
  trophiesWon: number;
  eraContext: string;
  narrativeDescription: string;
  fanWelcomingScore: number;
}

// Master Dictionary of Authentic World Football Rivalries & Derbies
interface DerbyDefinition {
  teamA: string;
  teamB: string;
  derbyName: string;
  hostilityLevel: "EXTREME" | "HIGH" | "MODERATE";
  description: string;
}

const WORLD_DERBIES: DerbyDefinition[] = [
  // SPAIN
  {
    teamA: "Real Madrid",
    teamB: "Barcelona",
    derbyName: "El Clásico",
    hostilityLevel: "EXTREME",
    description: "The most ferocious ideological and sporting rivalry in world football. Direct moves between these two clubs are regarded as unforgivable betrayals.",
  },
  {
    teamA: "Real Madrid",
    teamB: "Atlético Madrid",
    derbyName: "El Derbi Madrileño",
    hostilityLevel: "EXTREME",
    description: "The capital derby between royal prestige and working-class defiance. Cross-city transfers spark violent fan hostility.",
  },
  {
    teamA: "Barcelona",
    teamB: "Espanyol",
    derbyName: "Derbi Barceloní",
    hostilityLevel: "HIGH",
    description: "The Catalan derby pitting regional pride against historical civic rivalry.",
  },
  {
    teamA: "Sevilla",
    teamB: "Real Betis",
    derbyName: "El Gran Derbi",
    hostilityLevel: "EXTREME",
    description: "The hottest city derby in Andalusia. Crossing the Seville divide fractures families and invites lifelong fan scorn.",
  },
  {
    teamA: "Athletic Club",
    teamB: "Real Sociedad",
    derbyName: "Basque Derby",
    hostilityLevel: "HIGH",
    description: "Fierce Basque pride on the line between Bilbao and San Sebastián.",
  },

  // ENGLAND
  {
    teamA: "Arsenal",
    teamB: "Tottenham",
    derbyName: "North London Derby",
    hostilityLevel: "EXTREME",
    description: "Pure North London venom. Crossing from one side of Seven Sisters Road to the other guarantees permanent Judas status.",
  },
  {
    teamA: "Manchester United",
    teamB: "Manchester City",
    derbyName: "Manchester Derby",
    hostilityLevel: "EXTREME",
    description: "The battle for Manchester supremacy. City's modern dominance meets United's historic pedigree in a powderkeg derby.",
  },
  {
    teamA: "Manchester United",
    teamB: "Liverpool",
    derbyName: "North West Derby",
    hostilityLevel: "EXTREME",
    description: "English football's biggest domestic rivalry. Direct transfers between United and Liverpool are virtually nonexistent in modern history.",
  },
  {
    teamA: "Liverpool",
    teamB: "Everton",
    derbyName: "Merseyside Derby",
    hostilityLevel: "HIGH",
    description: "The historic Merseyside clash separated by Stanley Park. Fierce local bragging rights at stake.",
  },
  {
    teamA: "Chelsea",
    teamB: "Tottenham",
    derbyName: "Battle of London",
    hostilityLevel: "HIGH",
    description: "High-octane London grudge match with decades of bad blood and fiery encounters.",
  },
  {
    teamA: "Chelsea",
    teamB: "Arsenal",
    derbyName: "London Derby",
    hostilityLevel: "HIGH",
    description: "Clash of capital heavyweights competing for Premier League supremacy.",
  },
  {
    teamA: "Newcastle",
    teamB: "Sunderland",
    derbyName: "Tyne-Wear Derby",
    hostilityLevel: "EXTREME",
    description: "Intense North-East tribal hostility with deep cultural roots.",
  },
  {
    teamA: "Aston Villa",
    teamB: "Birmingham City",
    derbyName: "Second City Derby",
    hostilityLevel: "EXTREME",
    description: "Fierce Birmingham grudge match where players crossing sides face intense hostility.",
  },

  // ITALY
  {
    teamA: "Inter Milan",
    teamB: "AC Milan",
    derbyName: "Derby della Madonnina",
    hostilityLevel: "EXTREME",
    description: "The shared cathedral of San Siro splits in two. A monumental clash of Milanese football culture.",
  },
  {
    teamA: "Juventus",
    teamB: "Inter Milan",
    derbyName: "Derby d'Italia",
    hostilityLevel: "EXTREME",
    description: "The defining national rivalry of Calcio, filled with historic controversies, Calciopoli tensions, and title showdowns.",
  },
  {
    teamA: "AS Roma",
    teamB: "Lazio",
    derbyName: "Derby della Capitale",
    hostilityLevel: "EXTREME",
    description: "The most volatile and emotionally charged city derby in Europe. Rome lives and dies on this result.",
  },
  {
    teamA: "Juventus",
    teamB: "Torino",
    derbyName: "Derby della Mole",
    hostilityLevel: "HIGH",
    description: "Turin's historic derby pitting Juventus' global fame against Torino's granata heartland.",
  },
  {
    teamA: "Napoli",
    teamB: "Juventus",
    derbyName: "Derby del Sole / North-South Grudge",
    hostilityLevel: "EXTREME",
    description: "The passionate southern capital vs the northern football aristocracy (remember the Higuain fallout).",
  },

  // GERMANY
  {
    teamA: "Borussia Dortmund",
    teamB: "Schalke 04",
    derbyName: "Revierderby",
    hostilityLevel: "EXTREME",
    description: "The mother of all German derbies. The industrial Ruhr region grinds to a halt for this fixture.",
  },
  {
    teamA: "Bayern Munich",
    teamB: "Borussia Dortmund",
    derbyName: "Der Klassiker",
    hostilityLevel: "HIGH",
    description: "The two undisputed titans of the Bundesliga competing for titles, prestige, and German dominance.",
  },

  // FRANCE
  {
    teamA: "PSG",
    teamB: "Marseille",
    derbyName: "Le Classique",
    hostilityLevel: "EXTREME",
    description: "The capital against the Mediterranean port city. A clash of culture, wealth, and fierce fan passions.",
  },
  {
    teamA: "Lyon",
    teamB: "Saint-Étienne",
    derbyName: "Derby Rhône-Alpes",
    hostilityLevel: "HIGH",
    description: "The historic Rhône-Alpes derby steeped in French football tradition.",
  },

  // NETHERLANDS & PORTUGAL & SCOTLAND
  {
    teamA: "Ajax",
    teamB: "Feyenoord",
    derbyName: "De Klassieker",
    hostilityLevel: "EXTREME",
    description: "Amsterdam artistry vs Rotterdam grit. Massive ideological and sporting divide.",
  },
  {
    teamA: "Ajax",
    teamB: "PSV",
    derbyName: "De Topper",
    hostilityLevel: "HIGH",
    description: "The premier championship showdown in Dutch football.",
  },
  {
    teamA: "Benfica",
    teamB: "Porto",
    derbyName: "O Clássico",
    hostilityLevel: "EXTREME",
    description: "Lisbon vs Porto. Portuguese football's supreme grudge match.",
  },
  {
    teamA: "Benfica",
    teamB: "Sporting CP",
    derbyName: "Derbi de Lisboa",
    hostilityLevel: "EXTREME",
    description: "The eternal city derby of Lisbon.",
  },
  {
    teamA: "Celtic",
    teamB: "Rangers",
    derbyName: "Old Firm",
    hostilityLevel: "EXTREME",
    description: "Glasgow's historic rivalry, one of the most intense and culturally combustible derbies on Earth.",
  },

  // TURKEY
  {
    teamA: "Galatasaray",
    teamB: "Fenerbahçe",
    derbyName: "Intercontinental Derby",
    hostilityLevel: "EXTREME",
    description: "Europe meets Asia across the Bosphorus in Istanbul. Flare-lit stadiums and ear-splitting hostility.",
  },
  {
    teamA: "Galatasaray",
    teamB: "Beşiktaş",
    derbyName: "Istanbul Derby",
    hostilityLevel: "HIGH",
    description: "Passionate Istanbul clash with championship implications.",
  },
  {
    teamA: "Fenerbahçe",
    teamB: "Beşiktaş",
    derbyName: "Istanbul Derby",
    hostilityLevel: "HIGH",
    description: "Historic Istanbul neighborhood showdown.",
  },

  // SOUTH AMERICA & OTHERS
  {
    teamA: "Boca Juniors",
    teamB: "River Plate",
    derbyName: "Superclásico",
    hostilityLevel: "EXTREME",
    description: "Buenos Aires earthquake of emotion. The most explosive derby in South America.",
  },
  {
    teamA: "Flamengo",
    teamB: "Fluminense",
    derbyName: "Fla-Flu",
    hostilityLevel: "HIGH",
    description: "The Maracanã spectacle of Rio de Janeiro football passion.",
  },
  {
    teamA: "Flamengo",
    teamB: "Palmeiras",
    derbyName: "Modern Brasileirão Clássico",
    hostilityLevel: "HIGH",
    description: "The modern financial and continental titans of Brazilian football.",
  },
  {
    teamA: "Al-Hilal",
    teamB: "Al-Nassr",
    derbyName: "Riyadh Derby",
    hostilityLevel: "EXTREME",
    description: "The battle for Saudi capital supremacy between the Blue Waves and the Knights of Najd.",
  },
  {
    teamA: "Inter Miami",
    teamB: "Orlando City",
    derbyName: "Florida Derby",
    hostilityLevel: "MODERATE",
    description: "Sunshine State rivalry for MLS dominance.",
  },
];

// Helper to normalize club names for matching
function normalizeName(name: string): string {
  if (!name) return "";
  return name
    .toLowerCase()
    .replace(/\s+(fc|cf|sc|afc|cp|cd|ca)\b/gi, "")
    .replace(/^(fc|cf|ca|cd)\s+/gi, "")
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

/**
 * Checks if two clubs share an authentic historical derby or rivalry.
 */
export function getRivalryInfo(club1Name: string, club2Name: string): RivalryInfo | null {
  if (!club1Name || !club2Name) return null;
  const n1 = normalizeName(club1Name);
  const n2 = normalizeName(club2Name);

  if (n1 === n2) return null;

  for (const derby of WORLD_DERBIES) {
    const da = normalizeName(derby.teamA);
    const db = normalizeName(derby.teamB);

    if ((n1.includes(da) || da.includes(n1)) && (n2.includes(db) || db.includes(n2))) {
      return buildRivalryInfo(derby, club1Name, club2Name);
    }
    if ((n1.includes(db) || db.includes(n1)) && (n2.includes(da) || da.includes(n2))) {
      return buildRivalryInfo(derby, club1Name, club2Name);
    }
  }

  return null;
}

function buildRivalryInfo(derby: DerbyDefinition, currentClub: string, biddingClub: string): RivalryInfo {
  const isArch = derby.hostilityLevel === "EXTREME";
  const feeMult = isArch ? 1.35 : derby.hostilityLevel === "HIGH" ? 1.2 : 1.1;

  let warning = `Crossing this divide will inflame ${currentClub} supporters. You will be branded a traitor and face hostile receptions in every future derby.`;
  if (derby.derbyName === "El Clásico") {
    warning = `Direct transfer between Real Madrid and Barcelona! Fans will never forgive this move. Expect hostile stadium receptions and intense media scrutiny.`;
  } else if (derby.derbyName === "North London Derby") {
    warning = `Crossing North London between Arsenal and Tottenham is considered the ultimate betrayal. Former fans will burn your shirts.`;
  } else if (derby.derbyName === "Derby della Madonnina") {
    warning = `Switching Milanese dressing rooms will shock the city. Curva fans will jeer your every touch at San Siro.`;
  }

  return {
    isRival: true,
    isArchRival: isArch,
    derbyName: derby.derbyName,
    hostilityLevel: derby.hostilityLevel,
    fanBacklashWarning: warning,
    narrativeDescription: derby.description,
    feeMultiplier: feeMult,
  };
}

/**
 * Checks if a bidding club is a former club the player has represented.
 */
export function getHomecomingInfo(biddingClubName: string, state: JourneyState): HomecomingInfo | null {
  if (!biddingClubName || !state) return null;
  const nBid = normalizeName(biddingClubName);
  const nCur = normalizeName(state.club?.name || "");

  // Cannot be a homecoming to your current team
  if (nBid === nCur) return null;

  // Scan career seasons
  const pastSeasons = state.careerSeasons || [];
  const clubSeasons = pastSeasons.filter((s) => {
    const sClubName = normalizeName(s.club || (s as any).clubName || (s as any).team || "");
    return sClubName && (sClubName.includes(nBid) || nBid.includes(sClubName));
  });

  const isParentClub = state.parentClub && (normalizeName(state.parentClub.name).includes(nBid) || nBid.includes(normalizeName(state.parentClub.name)));
  
  if (clubSeasons.length === 0 && !isParentClub) {
    return null;
  }

  const seasonsSpent = clubSeasons.length || (isParentClub ? 1 : 0);
  let trophiesWon = 0;
  clubSeasons.forEach((s) => {
    if (s.trophies && Array.isArray(s.trophies)) {
      trophiesWon += s.trophies.length;
    }
  });

  let eraContext = "A romantic homecoming to your former club.";
  let narrativeDescription = `${biddingClubName} is looking to bring back their former player. The fans have fond memories of your previous spell and the boardroom believes your experience will instantly elevate the squad.`;

  if (state.age >= 32) {
    eraContext = "Veteran Homecoming & Last Dance";
    narrativeDescription = `A fairytale return to ${biddingClubName} for the twilight of your legendary career. The supporters are eager to see you hang up your boots wearing their iconic colors.`;
  } else if (state.ovr && state.ovr >= 85 && seasonsSpent <= 2) {
    eraContext = "The Prodigal Son Returns as a World-Class Superstar";
    narrativeDescription = `You left ${biddingClubName} as a rising prospect; now you return as a global powerhouse ready to lead them to major silverware.`;
  }

  return {
    isFormerClub: true,
    seasonsSpent,
    trophiesWon,
    eraContext,
    narrativeDescription,
    fanWelcomingScore: Math.min(100, 70 + seasonsSpent * 8 + (trophiesWon > 0 ? 15 : 0)),
  };
}
