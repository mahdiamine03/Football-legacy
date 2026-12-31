import { PartnerProspect, Relationship } from "../types/lifestyle";
import { getEraEconomicFactors } from "../utils/transferEconomics";

export interface DatingLocationActivity {
  id: string;
  name: string;
  category: "Casual" | "Romantic" | "Glamour" | "Adventure" | "Ultra-Luxury";
  cost: number;
  boost: number;
  trustBoost: number;
  description: string;
  partnerReactions: {
    positive: string;
    neutral: string;
  };
}

export interface EngagementRingOption {
  id: string;
  name: string;
  carat: number;
  cut: string;
  cost: number;
  prestigeBoost: number;
  description: string;
}

export interface WeddingVenueOption {
  id: string;
  name: string;
  location: string;
  cost: number;
  capacityGuests: number;
  auraBoost: number;
  happinessBoost: number;
  description: string;
}

export interface RelationshipStoryDilemma {
  id: string;
  title: string;
  prompt: string;
  partnerQuote: string;
  choices: {
    text: string;
    happinessDelta: number;
    trustDelta: number;
    moneyCost: number;
    careerEffect?: string;
    outcomeStory: string;
  }[];
}

export const DATING_PROSPECTS_POOL: PartnerProspect[] = [
  {
    id: "prospect_clara",
    name: "Clara Bennett",
    age: 22,
    occupation: "Childhood Friend & Physiotherapist",
    archetype: "Childhood Sweetheart",
    bio: "Met during your youth academy days. Grounded, fiercely loyal, and knows you before fame, money, and paparazzi arrived.",
    avatarEmoji: "🌸",
    personalityTraits: ["Down-to-Earth", "Supportive", "Family-Oriented", "Hates Media Circus"],
    lifestyleCompatibility: 92,
    socialMediaFollowersBoost: 25000,
    preferredActivities: ["Cozy Home Cooked Meal", "Quiet Seaside Walk", "Family Sunday Lunch"],
    initialDialogue: "No matter how loud the stadium gets on matchdays, remember who you were when we were kicking tennis balls in the alley.",
  },
  {
    id: "prospect_valentina",
    name: "Valentina Rossi",
    age: 24,
    occupation: "Vogue Cover Model & Fashion Designer",
    archetype: "Supermodel & Fashion Icon",
    bio: "Milan and Paris Fashion Week regular. In high demand by luxury fashion houses, frequently photographed on red carpets.",
    avatarEmoji: "✨",
    personalityTraits: ["High-Energy", "Style Maven", "Socialite", "Ambitious"],
    lifestyleCompatibility: 80,
    socialMediaFollowersBoost: 1200000,
    preferredActivities: ["Milan Fashion Week Front Row", "Monte Carlo Gala", "Private Yacht Charter"],
    initialDialogue: "We'd make the ultimate power couple across Milan, Paris, and London. The paparazzi won't know where to point their lenses.",
  },
  {
    id: "prospect_elena",
    name: "Elena Vance",
    age: 26,
    occupation: "Tech Venture Capitalist & Fintech Founder",
    archetype: "High-Profile Tech Executive",
    bio: "Stanford graduate leading early-stage investments across sports-tech, AI, and green energy.",
    avatarEmoji: "💼",
    personalityTraits: ["Intellectual", "Strategic", "Driven", "Financial Genius"],
    lifestyleCompatibility: 85,
    socialMediaFollowersBoost: 180000,
    preferredActivities: ["Silicon Valley Rooftop Dinner", "Helicopter Alpine Tour", "Art Basel Gallery Night"],
    initialDialogue: "Your career on the pitch is just chapter one. Together, we can build a diversified global family office that lasts for generations.",
  },
  {
    id: "prospect_nadia",
    name: "Nadia Kowalska",
    age: 23,
    occupation: "WTA Pro Tennis Player & Olympian",
    archetype: "Olympic Athlete & Tennis Star",
    bio: "Grand Slam quarter-finalist with an obsessive athletic training regime. Truly understands the pressure of elite sports.",
    avatarEmoji: "🎾",
    personalityTraits: ["Disciplined", "Competitive", "Empathetic to Athletes", "Fitness Obsessed"],
    lifestyleCompatibility: 90,
    socialMediaFollowersBoost: 650000,
    preferredActivities: ["High-Altitude Training Camp", "Monaco Tennis Masters", "Sports Recovery Spa"],
    initialDialogue: "Finally, someone who understands why I have to go to sleep at 9 PM before a match and drink electrolyte water all day.",
  },
  {
    id: "prospect_aria",
    name: "Aria Sterling",
    age: 25,
    occupation: "Grammy-Winning Singer & Pop Star",
    archetype: "Renowned Musician & Pop Star",
    bio: "Chart-topping recording artist selling out stadium world tours. Creative, magnetic, and lives under intense global media spotlight.",
    avatarEmoji: "🎤",
    personalityTraits: ["Creative", "Charismatic", "World Traveler", "Passionate"],
    lifestyleCompatibility: 78,
    socialMediaFollowersBoost: 4500000,
    preferredActivities: ["Grammy Awards Afterparty", "Private Caribbean Island", "Studio Recording Session"],
    initialDialogue: "You score in the 90th minute, I hit the high note in front of 80,000 screaming fans. We belong on the biggest stages.",
  },
  {
    id: "prospect_camille",
    name: "Camille Laurent",
    age: 24,
    occupation: "Senior Football Correspondent & Broadcaster",
    archetype: "Sports Journalist & Broadcaster",
    bio: "Respected European sports journalist known for sharp tactical analysis and fearless post-match interviews.",
    avatarEmoji: "🎙️",
    personalityTraits: ["Tactical Mind", "Eloquent", "Independent", "Deep Football Knowledge"],
    lifestyleCompatibility: 88,
    socialMediaFollowersBoost: 420000,
    preferredActivities: ["Champions League Draw Gala", "Michelin Star Dinner", "Historic Stadium Tour"],
    initialDialogue: "Don't worry, I won't leak your manager's halftime tactical meltdown to my editor... as long as you take me out to dinner.",
  },
  {
    id: "prospect_sophia",
    name: "Dr. Sophia Thorne",
    age: 27,
    occupation: "Cardiologist & Medical NGO Founder",
    archetype: "Surgeon & Philanthropist",
    bio: "Dedicated pediatric heart specialist heading international medical charity foundations.",
    avatarEmoji: "🩺",
    personalityTraits: ["Selfless", "Calm Under Pressure", "Altruistic", "Modest"],
    lifestyleCompatibility: 94,
    socialMediaFollowersBoost: 90000,
    preferredActivities: ["Charity Gala Benefit", "Botanical Garden Picnic", "Weekend Countryside Retreat"],
    initialDialogue: "You heal the soul of the fans, I repair hearts in the clinic. Let's keep each other's feet firmly planted on solid ground.",
  },
  {
    id: "prospect_maya",
    name: "Maya Lin",
    age: 25,
    occupation: "Avant-Garde Architectural Designer",
    archetype: "Architect & Designer",
    bio: "Pritzker-nominated designer responsible for iconic eco-mansions, luxury stadiums, and contemporary art museums.",
    avatarEmoji: "🏛️",
    personalityTraits: ["Aesthetic Perfectionist", "Visionary", "Cultured", "Tranquil"],
    lifestyleCompatibility: 86,
    socialMediaFollowersBoost: 220000,
    preferredActivities: ["Venice Architecture Biennale", "Contemporary Art Auction", "Kyoto Tea House Retreat"],
    initialDialogue: "I design spaces that evoke emotion. When I watch you move across the pitch, it's pure architectural balance in motion.",
  }
];

export function getEraDatingActivitiesExtended(year: number = 2024): DatingLocationActivity[] {
  const { wageMod } = getEraEconomicFactors(year);

  // Era 1: Vintage Golden Era (1960–1979)
  if (year < 1980) {
    return [
      {
        id: "date_60s_cinema",
        name: "Vintage Picturehouse & Milk Bar",
        category: "Casual",
        cost: Math.max(50, Math.round(350 * wageMod)),
        boost: 8,
        trustBoost: 5,
        description: "Classic cinema double-feature followed by handspun shakes and retro rock & roll jukebox.",
        partnerReactions: {
          positive: "Loved the quiet nostalgia and sharing a booth away from the noise.",
          neutral: "Had a pleasant and sweet afternoon together."
        }
      },
      {
        id: "date_60s_jazz",
        name: "Parisian Jazz Supper Club & Candlelight",
        category: "Romantic",
        cost: Math.max(250, Math.round(1800 * wageMod)),
        boost: 16,
        trustBoost: 10,
        description: "Intimate Parisian bistro with live saxophone, vintage champagne, and roasted duck breast.",
        partnerReactions: {
          positive: "The saxophone melodies and candlelit conversation made this truly unforgettable.",
          neutral: "Great food and music for an evening together."
        }
      },
      {
        id: "date_60s_cannes",
        name: "Cannes Film Festival Riviera Gala",
        category: "Glamour",
        cost: Math.max(1200, Math.round(9000 * wageMod)),
        boost: 26,
        trustBoost: 14,
        description: "Arrive in a vintage Alfa Romeo at the French Riviera film gala overlooking the sea.",
        partnerReactions: {
          positive: "Stepping onto the red carpet together under the flashbulbs was electric!",
          neutral: "A dazzling and high-profile evening."
        }
      },
      {
        id: "date_60s_montecarlo",
        name: "Monte Carlo Casino High-Roller Suite",
        category: "Ultra-Luxury",
        cost: Math.max(3500, Math.round(25000 * wageMod)),
        boost: 38,
        trustBoost: 20,
        description: "Black-tie evening in the Salle Blanche followed by a midnight cruise on a classic wooden Riva Aquarama.",
        partnerReactions: {
          positive: "Pure Mediterranean magic under the stars. We felt like royalty.",
          neutral: "An extravagant weekend in Monaco."
        }
      }
    ];
  }

  // Era 2: Classic 80s & 90s Era (1980–1999)
  if (year < 2000) {
    return [
      {
        id: "date_80s_trattoria",
        name: "Authentic Milanese Trattoria & Opera",
        category: "Romantic",
        cost: Math.max(200, Math.round(750 * wageMod)),
        boost: 9,
        trustBoost: 6,
        description: "Handcrafted pasta at an exclusive family-run trattoria followed by private box seats at La Scala Opera.",
        partnerReactions: {
          positive: "The singing and intimate Italian dining made it one of our favorite dates yet.",
          neutral: "Delicious dinner and elegant performance."
        }
      },
      {
        id: "date_80s_fashion",
        name: "Milan Fashion Week Front-Row & VIP Dinner",
        category: "Glamour",
        cost: Math.max(900, Math.round(3500 * wageMod)),
        boost: 18,
        trustBoost: 10,
        description: "Front-row seats at Armani & Versace runway shows followed by an exclusive rooftop cocktail gala.",
        partnerReactions: {
          positive: "Everyone in the fashion world was watching us. We stole the entire show!",
          neutral: "Glamorous and stylish evening."
        }
      },
      {
        id: "date_80s_supercar_tour",
        name: "Alpine Supercar Tour & Swiss Chateau",
        category: "Adventure",
        cost: Math.max(2800, Math.round(12000 * wageMod)),
        boost: 28,
        trustBoost: 16,
        description: "Drive your Ferrari or Porsche across scenic Swiss mountain passes with a weekend at a 5-star mountain chalet.",
        partnerReactions: {
          positive: "The winding alpine roads, mountain air, and fireside wine were sensational.",
          neutral: "Thrilling drive and cozy chalet stay."
        }
      },
      {
        id: "date_80s_yacht_escape",
        name: "Capri Private Sunseeker Yacht Cruise",
        category: "Ultra-Luxury",
        cost: Math.max(8000, Math.round(38000 * wageMod)),
        boost: 40,
        trustBoost: 22,
        description: "Private Sunseeker cruiser through the Faraglioni rocks with chilled champagne and secluded sea coves.",
        partnerReactions: {
          positive: "Crystal-clear waters and total privacy away from the press. Absolute paradise.",
          neutral: "Magnificent luxury yacht trip."
        }
      }
    ];
  }

  // Era 3: 2000s & Early 2010s Galácticos Era (2000–2014)
  if (year < 2015) {
    return [
      {
        id: "date_00s_chef",
        name: "Private Chef Gourmet Tasting at Home",
        category: "Romantic",
        cost: Math.max(600, Math.round(1500 * wageMod)),
        boost: 10,
        trustBoost: 8,
        description: "3-star Michelin chef prepares an intimate 7-course tasting menu with sommelier pairings in your private dining room.",
        partnerReactions: {
          positive: "Delicious culinary art without any paparazzi outside. Truly special quality time.",
          neutral: "Incredible food and peaceful evening."
        }
      },
      {
        id: "date_00s_premiere",
        name: "Film Festival Red Carpet & Afterparty",
        category: "Glamour",
        cost: Math.max(2200, Math.round(5500 * wageMod)),
        boost: 20,
        trustBoost: 12,
        description: "Walk the red carpet in bespoke tuxedo and designer gown, ending with champagne at the afterparty.",
        partnerReactions: {
          positive: "We looked incredible on all the global headlines tomorrow morning!",
          neutral: "Exciting and flashy night out."
        }
      },
      {
        id: "date_00s_ibiza",
        name: "Ibiza Cliffside Villa & Sunset Catamaran",
        category: "Adventure",
        cost: Math.max(8500, Math.round(22000 * wageMod)),
        boost: 30,
        trustBoost: 18,
        description: "Weekend retreat overlooking Es Vedrà with private DJ, infinity pool, and sunset catamaran voyage.",
        partnerReactions: {
          positive: "The golden hour sunset over Ibiza while we sailed together was pure magic.",
          neutral: "Energizing and sun-filled weekend."
        }
      },
      {
        id: "date_00s_maldives",
        name: "Private Atoll Water Villa in Maldives",
        category: "Ultra-Luxury",
        cost: Math.max(25000, Math.round(65000 * wageMod)),
        boost: 45,
        trustBoost: 25,
        description: "Overwater bungalow with glass floors, private seaplane charter, and starlight beach banquet.",
        partnerReactions: {
          positive: "The most romantic getaway of our lives. We talked about our future for hours.",
          neutral: "Unmatched tropical luxury."
        }
      }
    ];
  }

  // Era 4 & 5: Modern (2015–2024) & Future Era (2025+)
  const isFuture = year >= 2025;
  return [
    {
      id: "date_mod_skyline",
      name: isFuture ? "Holographic Skydeck Gourmet Dining" : "Rooftop Michelin 3-Star Tasting Experience",
      category: "Romantic",
      cost: isFuture ? 3500 : 2200,
      boost: 12,
      trustBoost: 9,
      description: isFuture 
        ? "Panoramic city skydeck featuring interactive flavor synthesis and private acoustic sound dome." 
        : "Floor-to-ceiling glass dining overlooking the illuminated metropolis skyline with bespoke wine cellar.",
      partnerReactions: {
        positive: "The view was breathtaking, but watching you smile across the table was the best part.",
        neutral: "Exquisite culinary craft and lovely scenery."
      }
    },
    {
      id: "date_mod_supercar",
      name: isFuture ? "Autonomous Hypercar Coastal Grand Tour" : "Coastal Supercar Grand Tour & Private Spa",
      category: "Adventure",
      cost: isFuture ? 14000 : 9500,
      boost: 22,
      trustBoost: 14,
      description: "Driving a 1000hp hybrid hypercar along the cliffs to a secluded thermal wellness retreat.",
      partnerReactions: {
        positive: "Thrilling drive combined with pure relaxation. We reconnected so deeply.",
        neutral: "Awesome drive and wonderful spa facilities."
      }
    },
    {
      id: "date_mod_metgala",
      name: "Met Gala Red Carpet & Exclusive Penthouse Ball",
      category: "Glamour",
      cost: isFuture ? 38000 : 28000,
      boost: 34,
      trustBoost: 18,
      description: "Custom couture outfits designed specifically for you two, dominating social media feeds worldwide.",
      partnerReactions: {
        positive: "Over 50 million likes on our photo! You looked mesmerizing tonight.",
        neutral: "High-octane glamour and global spotlight."
      }
    },
    {
      id: "date_mod_island",
      name: isFuture ? "Sub-Orbital Aurora Flight & Private Island Sanctuary" : "Private Island Helicopter Sanctuary Retreat",
      category: "Ultra-Luxury",
      cost: isFuture ? 85000 : 55000,
      boost: 50,
      trustBoost: 30,
      description: isFuture 
        ? "Sub-orbital twilight stargazing flight followed by a zero-emission luxury island sanctuary."
        : "Direct helicopter transfer to an ultra-exclusive private island with 24/7 private butler and chef.",
      partnerReactions: {
        positive: "Words cannot describe how perfect this was. I have never felt more in love and cherished.",
        neutral: "The absolute pinnacle of luxury and serenity."
      }
    }
  ];
}

export function getEraEngagementRings(year: number = 2024): EngagementRingOption[] {
  const { feeMod } = getEraEconomicFactors(year);

  return [
    {
      id: "ring_classic",
      name: "Classic Solitaire Platinum Band (1.8 Carat)",
      carat: 1.8,
      cut: "Round Brilliant",
      cost: Math.max(3500, Math.round(25000 * feeMod)),
      prestigeBoost: 10,
      description: "Timeless elegance crafted in pure platinum with flawless clarity."
    },
    {
      id: "ring_emerald",
      name: "Cartier Emerald-Cut Diamond Ring (3.5 Carat)",
      carat: 3.5,
      cut: "Emerald Cut",
      cost: Math.max(12000, Math.round(85000 * feeMod)),
      prestigeBoost: 22,
      description: "Sophisticated step-cut diamond radiating quiet luxury and refined prestige."
    },
    {
      id: "ring_tiffany",
      name: "Tiffany & Co. Pavé Cushion Diamond (5.2 Carat)",
      carat: 5.2,
      cut: "Cushion Cut",
      cost: Math.max(35000, Math.round(250000 * feeMod)),
      prestigeBoost: 40,
      description: "Spectacular cushion cut flanked by micro-pavé diamonds on a bespoke band."
    },
    {
      id: "ring_graff",
      name: "Graff Vivid Yellow Diamond Halo Ring (7.0 Carat)",
      carat: 7.0,
      cut: "Radiant Cut",
      cost: Math.max(90000, Math.round(650000 * feeMod)),
      prestigeBoost: 65,
      description: "Ultra-rare vivid canary yellow diamond surrounded by a halo of D-flawless stones."
    },
    {
      id: "ring_royal",
      name: "Harry Winston Imperial Pink Diamond Masterpiece (10.5 Carat)",
      carat: 10.5,
      cut: "Pear Shape",
      cost: Math.max(280000, Math.round(2200000 * feeMod)),
      prestigeBoost: 100,
      description: "Museum-grade natural pink diamond; a showstopping heirloom worthy of royalty."
    }
  ];
}

export function getEraWeddingVenues(year: number = 2024): WeddingVenueOption[] {
  const { feeMod } = getEraEconomicFactors(year);

  return [
    {
      id: "venue_chapel",
      name: "Historic Stone Countryside Chapel",
      location: "Tuscany, Italy",
      cost: Math.max(8000, Math.round(45000 * feeMod)),
      capacityGuests: 80,
      auraBoost: 12,
      happinessBoost: 25,
      description: "Intimate and heartfelt ceremony surrounded by cypress trees, vineyards, and acoustic strings."
    },
    {
      id: "venue_castle",
      name: "Highland Royal Scottish Castle & Loch",
      location: "Highlands, Scotland",
      cost: Math.max(25000, Math.round(160000 * feeMod)),
      capacityGuests: 200,
      auraBoost: 25,
      happinessBoost: 35,
      description: "Grand stone fortress with bagpipers, fireworks over the loch, and a banquet hall reception."
    },
    {
      id: "venue_lake_como",
      name: "Villa Balbianello Lake Como Palace",
      location: "Lake Como, Italy",
      cost: Math.max(65000, Math.round(450000 * feeMod)),
      capacityGuests: 300,
      auraBoost: 50,
      happinessBoost: 50,
      description: "Celebrity hotspot with botanical terraced gardens, private Riva boat arrivals, and orchestral concert."
    },
    {
      id: "venue_santorini",
      name: "Santorini Caldera Cliffside Pavilion",
      location: "Santorini, Greece",
      cost: Math.max(85000, Math.round(600000 * feeMod)),
      capacityGuests: 250,
      auraBoost: 60,
      happinessBoost: 55,
      description: "Whitewashed amphitheater overlooking the azure Aegean sea during an unforgettable sunset."
    },
    {
      id: "venue_chateau_versailles",
      name: "Palatial French Château Estate",
      location: "Loire Valley, France",
      cost: Math.max(180000, Math.round(1400000 * feeMod)),
      capacityGuests: 500,
      auraBoost: 85,
      happinessBoost: 70,
      description: "Aristocratic ballroom with crystal chandeliers, multi-tiered fountains, and global VIP attendees."
    },
    {
      id: "venue_monaco_royal",
      name: "Monaco Royal Oceanfront Palace & Superyacht Fleet",
      location: "Monte Carlo, Monaco",
      cost: Math.max(450000, Math.round(3500000 * feeMod)),
      capacityGuests: 650,
      auraBoost: 100,
      happinessBoost: 90,
      description: "The wedding of the century. 3-day royal festival with private superyacht flotilla and global media broadcast."
    }
  ];
}

export function generateSpontaneousRelationshipEvent(relationship: Relationship, year: number): RelationshipStoryDilemma | null {
  const roll = Math.random();

  if (relationship.status === "dating" && relationship.happiness >= 75 && relationship.yearsTogether >= 2 && !relationship.engagementRing) {
    return {
      id: "event_proposal_hint",
      title: "💍 A Look Toward the Future",
      prompt: `During a quiet dinner, ${relationship.partnerName} lovingly looks at your hand and mentions how several of your close friends and teammates have recently gotten married.`,
      partnerQuote: `"We've been through so many victories and setbacks together. Where do you see us in five years?"`,
      choices: [
        {
          text: "Reassure them with full heart and promise a grand proposal soon.",
          happinessDelta: 15,
          trustDelta: 10,
          moneyCost: 0,
          outcomeStory: `${relationship.partnerName}'s eyes lit up with joy and emotional warmth.`
        },
        {
          text: "Surprise them on the spot with an intimate promise necklace.",
          happinessDelta: 25,
          trustDelta: 15,
          moneyCost: 15000,
          outcomeStory: `${relationship.partnerName} was deeply moved by your spontaneous romantic gesture.`
        },
        {
          text: "Say you want to stay 100% focused on football trophies for now.",
          happinessDelta: -18,
          trustDelta: -10,
          moneyCost: 0,
          outcomeStory: `${relationship.partnerName} looked visibly disheartened, creating subtle emotional distance.`
        }
      ]
    };
  }

  if (roll < 0.3) {
    return {
      id: "event_paparazzi_dinner",
      title: "📸 Paparazzi Swarm Outside Restaurant",
      prompt: `As you and ${relationship.partnerName} exit a private restaurant, over 40 paparazzi and vloggers aggressively flash their cameras into your faces.`,
      partnerQuote: `"This is suffocating! Can't we just have one normal evening together without flashbulbs in my eyes?"`,
      choices: [
        {
          text: "Shield your partner with your coat, escort them calmly into the waiting chauffeur car.",
          happinessDelta: 12,
          trustDelta: 15,
          moneyCost: 0,
          outcomeStory: `${relationship.partnerName} felt completely protected and appreciated your composed chivalry.`
        },
        {
          text: "Hire an elite full-time private security motorcade on monthly retainer.",
          happinessDelta: 20,
          trustDelta: 10,
          moneyCost: 25000,
          outcomeStory: "Your partner now travels with complete peace of mind and maximum privacy."
        },
        {
          text: "Stop and pose for the photographers, soaking in the celebrity attention.",
          happinessDelta: -15,
          trustDelta: -8,
          moneyCost: 0,
          careerEffect: "+50,000 Social Media Clout",
          outcomeStory: `${relationship.partnerName} was frustrated that you prioritized celebrity vanity over their comfort.`
        }
      ]
    };
  }

  if (roll < 0.6) {
    return {
      id: "event_transfer_relocation",
      title: "✈️ City Relocation & Career Discussion",
      prompt: `Transfer rumors link you to a massive club in another country. ${relationship.partnerName} asks how this might affect your shared life.`,
      partnerQuote: `"If we move abroad, I will need to adapt my career and find new roots. Let's make sure we decide together."`,
      choices: [
        {
          text: "Promise that their happiness and career opportunities come first in any contract talks.",
          happinessDelta: 18,
          trustDelta: 20,
          moneyCost: 0,
          outcomeStory: `Your mutual bond grew stronger than ever. ${relationship.partnerName} fully supports your ambition.`
        },
        {
          text: "Purchase a luxury home in their favorite city as a dual residence.",
          happinessDelta: 25,
          trustDelta: 12,
          moneyCost: 150000,
          outcomeStory: `${relationship.partnerName} loved having an anchor home in both countries.`
        },
        {
          text: "Tell them football transfers are purely professional and non-negotiable.",
          happinessDelta: -20,
          trustDelta: -15,
          moneyCost: 0,
          outcomeStory: `A heavy silence lingered over dinner, creating tension in the relationship.`
        }
      ]
    };
  }

  return {
    id: "event_charity_gala",
    title: "🌟 Joint Charity Foundation Gala",
    prompt: `You and ${relationship.partnerName} are invited to co-host a major children's hospital gala in front of international media.`,
    partnerQuote: `"We have such a powerful platform together. Let's give back to children who truly need hope."`,
    choices: [
      {
        text: "Make a generous personal donation and deliver a heartfelt joint speech.",
        happinessDelta: 20,
        trustDelta: 18,
        moneyCost: 50000,
        careerEffect: "+10 Global Reputation",
        outcomeStory: "The gala raised record funds. The press praised you both as an inspiring couple."
      },
      {
        text: "Co-host the evening smoothly with charm and warmth.",
        happinessDelta: 10,
        trustDelta: 8,
        moneyCost: 0,
        outcomeStory: "The event was a wonderful success, strengthening your social standing."
      },
      {
        text: "Skip the gala to rest ahead of training tomorrow morning.",
        happinessDelta: -12,
        trustDelta: -5,
        moneyCost: 0,
        outcomeStory: `${relationship.partnerName} attended alone and wished you had been there by their side.`
      }
    ]
  };
}
