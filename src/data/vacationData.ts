import { getCurrency } from "../utils/currency";
import { CustomPlayer, JourneyState } from "../types";

export interface VacationDestination {
  id: string;
  name: string;
  location: string;
  country: string;
  flag: string;
  tagline: string;
  description: string;
  theme: "luxury_party" | "wellness_recovery" | "celebrity_bootcamp" | "zen_mindset" | "charity_roots" | "alpine_endurance" | "family_estate";
  cost: number; // in currency
  minAge?: number;
  perks: {
    fitnessChange: number;
    moraleChange: number;
    fansRelChange: number;
    teammatesRelChange: number;
    managerRelChange?: number;
    cloutBonus?: number;
    attributeBoost?: {
      attribute: string;
      amount: number;
    };
    injuryResistanceBonus?: boolean;
    specialTitle?: string;
  };
  activities: {
    id: string;
    title: string;
    description: string;
    icon: string;
    outcomeSummary: string;
    statMod?: { [key: string]: number | string };
  }[];
  randomEvents: {
    title: string;
    description: string;
    outcome: string;
    type: "positive" | "controversial" | "inspiring" | "viral";
  }[];
  polaroidCaption: string;
  atmosphereBg: string;
}

export interface SummerVacationRecord {
  year: number;
  destinationId: string;
  destinationName: string;
  location: string;
  activityTitle: string;
  cost: number;
  notes: string;
  polaroidCaption: string;
  dateRange: string;
  statSummary: string;
}

export const VACATION_DESTINATIONS: VacationDestination[] = [
  {
    id: "ibiza_superyacht",
    name: "Ibiza & Formentera VIP Yacht Cruise",
    location: "Balearic Islands",
    country: "Spain",
    flag: "🇪🇸",
    tagline: "Sun, Superyachts & World-Class DJ Nightlife",
    description: "Charter a 150-foot luxury yacht cruising between Ibiza and Formentera. VIP access to exclusive cliffside beach clubs, celebrity DJ booths, and private Mediterranean coves.",
    theme: "luxury_party",
    cost: 35000,
    perks: {
      fitnessChange: -5, // Late night partying takes a minor physical toll
      moraleChange: 25,
      fansRelChange: 15,
      teammatesRelChange: 10,
      cloutBonus: 20,
      specialTitle: "VIP Socialite",
    },
    activities: [
      {
        id: "dj_booth",
        title: "Guest DJ Set at Ushuaïa Beach Club",
        description: "Join a world-famous DJ on stage in front of 8,000 raving fans in an electric open-air set.",
        icon: "🎧",
        outcomeSummary: "Viral TikTok clip reached 12M views. Social media engagement skyrocketed.",
        statMod: { clout: 15, morale: 10 },
      },
      {
        id: "seabob_race",
        title: "Seabob Underwater Jet Sprints with Friends",
        description: "High-speed water propulsion racing in crystal turquoise waters of Ses Illetes.",
        icon: "🚤",
        outcomeSummary: "Pure adrenaline in the sun. Enjoyed carefree competition without match pressure.",
        statMod: { morale: 15, agility: 1 },
      },
      {
        id: "sunset_dinner",
        title: "Private Chef Sunset Feast at Es Vedrà",
        description: "Fresh Mediterranean seafood and paella overlooking the legendary mystical rock of Es Vedrà.",
        icon: "🦞",
        outcomeSummary: "Unforgettable sunset views with your closest inner circle.",
        statMod: { morale: 12 },
      },
    ],
    randomEvents: [
      {
        title: "Paparazzi Yacht Snap Goes Viral",
        description: "Photographers snapped you relaxing on the deck in designer sunglasses. Fashion magazines praised your summer aesthetics.",
        outcome: "Style icon status elevated (+10 Clout)",
        type: "viral",
      },
      {
        title: "Bumping Into a Legendary Rival Forward",
        description: "You bumped into an elite rival striker at a private beach club. You shared champagne and laughed about on-pitch derby battles.",
        outcome: "Mutual respect established (+10 Teammates/Reputation)",
        type: "positive",
      },
    ],
    polaroidCaption: "Unforgettable Ibiza summer nights • Pure freedom on the Mediterranean",
    atmosphereBg: "from-amber-600/30 via-orange-950/40 to-slate-950",
  },
  {
    id: "maldives_sanctuary",
    name: "Maldives Overwater Lagoon Sanctuary",
    location: "Baa Atoll",
    country: "Maldives",
    flag: "🇲🇻",
    tagline: "Total Mind & Body Reset in Turquoise Solitude",
    description: "An ultra-exclusive overwater villa floating above a private coral reef. Complete digital detox, Ayurvedic recovery treatments, open-air ocean massages, and deep restorative sleep.",
    theme: "wellness_recovery",
    cost: 50000,
    perks: {
      fitnessChange: 35, // 100% full recharge
      moraleChange: 30,
      fansRelChange: 5,
      teammatesRelChange: 5,
      injuryResistanceBonus: true,
      specialTitle: "Zen Athlete",
    },
    activities: [
      {
        id: "manta_snorkeling",
        title: "Snorkeling with Giant Manta Rays",
        description: "Glide silently alongside majestic manta rays and sea turtles in a UNESCO biosphere reserve.",
        icon: "🤿",
        outcomeSummary: "Breathtaking ocean serenity that cleared away every ounce of season mental fatigue.",
        statMod: { morale: 20 },
      },
      {
        id: "ayurvedic_therapy",
        title: "Deep Tissue Cryo-Ayurvedic Massage",
        description: "Specialized recovery therapists relieve micro-tears in hamstrings, calves, and lower back joints.",
        icon: "💆‍♂️",
        outcomeSummary: "Physical body restored to 100% baseline resilience with zero inflammation.",
        statMod: { fitness: 25 },
      },
      {
        id: "starlit_cinema",
        title: "Private Sandbank Cinema Under the Stars",
        description: "A private projector screen set up on an isolated sandbank surrounded by the Indian Ocean.",
        icon: "✨",
        outcomeSummary: "Absolute tranquility under a blanket of shooting stars.",
        statMod: { morale: 15 },
      },
    ],
    randomEvents: [
      {
        title: "Deep Mental Breakthrough",
        description: "Weeks without social media noise or tabloid headlines re-ignited your deep childlike love for the sport.",
        outcome: "Composure and focus sharpened for the upcoming season (+1 Composure)",
        type: "positive",
      },
      {
        title: "Bioluminescent Night Swim",
        description: "Night waters lit up with glowing blue plankton as you swam under the midnight moon.",
        outcome: "A once-in-a-lifetime spiritual memory (+15 Morale)",
        type: "inspiring",
      },
    ],
    polaroidCaption: "Floating above paradise in the Baa Atoll • Ready to conquer the next season",
    atmosphereBg: "from-cyan-600/30 via-teal-950/40 to-slate-950",
  },
  {
    id: "la_celebrity_compound",
    name: "Los Angeles & Hollywood Hills Retreat",
    location: "Beverly Hills & Venice Beach",
    country: "United States",
    flag: "🇺🇸",
    tagline: "High-Performance Compound & Hollywood Glamour",
    description: "Rent a gated modern mansion in the Hollywood Hills. Train at elite private facilities with celebrity trainers, attend VIP premieres, and network with global music and film stars.",
    theme: "celebrity_bootcamp",
    cost: 45000,
    perks: {
      fitnessChange: 15,
      moraleChange: 20,
      fansRelChange: 20,
      teammatesRelChange: 5,
      cloutBonus: 25,
      attributeBoost: {
        attribute: "pace",
        amount: 1,
      },
      specialTitle: "Global Icon",
    },
    activities: [
      {
        id: "prive_track",
        title: "Sprint Mechanics at UCLA Olympic Track",
        description: "Work with an elite Olympic biomechanics sprint coach to shave fractions off your initial acceleration.",
        icon: "🏃‍♂️",
        outcomeSummary: "First-step burst noticeably improved. Explosive power honed to perfection.",
        statMod: { pace: 1, acceleration: 1 },
      },
      {
        id: "red_carpet",
        title: "VIP Movie Premiere at TCL Chinese Theatre",
        description: "Walk the red carpet alongside A-list Hollywood actors and directors in a custom Italian tuxedo.",
        icon: "🎬",
        outcomeSummary: "International press photographed you across GQ, Variety, and Vogue.",
        statMod: { clout: 20 },
      },
      {
        id: "venice_run",
        title: "Sunrise Venice Beach & Muscle Beach Run",
        description: "6:30 AM endurance run along the Pacific boardwalk with personal security and fellow athletes.",
        icon: "🌴",
        outcomeSummary: "Cardiovascular stamina maintained at an elite professional standard.",
        statMod: { stamina: 1 },
      },
    ],
    randomEvents: [
      {
        title: "Major US Brand Sponsorship Approach",
        description: "A major California tech & apparel company invited you to their headquarters to discuss a multi-million endorsement deal.",
        outcome: "Lucrative commercial buzz generated (+$25k bonus)",
        type: "positive",
      },
      {
        title: "Courtside at NBA Celebrity Exhibition Game",
        description: "Sitting front row, you were shown on the Jumbotron to a roar from 19,000 fans.",
        outcome: "North American fan base expanded (+15 Fans)",
        type: "viral",
      },
    ],
    polaroidCaption: "Hollywood lights & 6 AM track sessions • Building an empire on and off the pitch",
    atmosphereBg: "from-rose-600/30 via-purple-950/40 to-slate-950",
  },
  {
    id: "kyoto_zen_retreat",
    name: "Kyoto & Mount Fuji Zen Temple Sanctuary",
    location: "Kyoto & Hakone",
    country: "Japan",
    flag: "🇯🇵",
    tagline: "Ancient Onsen Springs, Meditation & Mental Discipline",
    description: "Stay in a traditional 400-year-old Ryokan nestled in the Kyoto bamboo forests. Practice Zazen meditation with Zen masters, bathe in mineral hot springs, and master the art of calm focus.",
    theme: "zen_mindset",
    cost: 25000,
    perks: {
      fitnessChange: 20,
      moraleChange: 25,
      fansRelChange: 10,
      teammatesRelChange: 15,
      attributeBoost: {
        attribute: "composure",
        amount: 1,
      },
      specialTitle: "Master of Zen",
    },
    activities: [
      {
        id: "zazen_meditation",
        title: "5:00 AM Zazen Meditation at Ryoan-ji Temple",
        description: "Learn controlled diaphragmatic breathing to master emotional control in chaotic 90th-minute match moments.",
        icon: "🧘‍♂️",
        outcomeSummary: "Achieved absolute mental stillness and unwavering emotional poise under pressure.",
        statMod: { composure: 1, vision: 1 },
      },
      {
        id: "onsen_mineral",
        title: "Hakone Geothermal Mineral Onsen Soak",
        description: "Natural volcanic mineral waters relieve joint stiffness and restore muscle fiber elasticity.",
        icon: "♨️",
        outcomeSummary: "Deep cellular recovery for joints, ankles, and knees.",
        statMod: { fitness: 15 },
      },
      {
        id: "bamboo_run",
        title: "Trail Run Through Arashiyama Bamboo Groves",
        description: "Rhythmic morning jogging amidst towering emerald bamboo stalks as mist rises from the mountains.",
        icon: "🎋",
        outcomeSummary: "Pure mental clarity and oxygen-rich aerobic conditioning.",
        statMod: { stamina: 1 },
      },
    ],
    randomEvents: [
      {
        title: "Meeting an 85-Year-Old Kendo Master",
        description: "A legendary martial arts sensei shared ancient wisdom on spatial timing, intuition, and reading opponents' intentions.",
        outcome: "Anticipation and positioning sharpened (+1 Positioning)",
        type: "inspiring",
      },
      {
        title: "Gift of a Custom Handcrafted Samurai Cleat Charm",
        description: "A master Kyoto craftsman gifted you an engraved talisman for victory and longevity.",
        outcome: "A prized career keepsake added to your collection (+10 Morale)",
        type: "positive",
      },
    ],
    polaroidCaption: "Kyoto bamboo stillness • Finding calm in the center of the storm",
    atmosphereBg: "from-emerald-600/30 via-slate-900 to-slate-950",
  },
  {
    id: "rio_charity_roots",
    name: "Rio de Janeiro & Hometown Charity Cup",
    location: "Rio de Janeiro & Favelas",
    country: "Brazil",
    flag: "🇧🇷",
    tagline: "Street Footvolley, Grassroots Roots & Community Giving",
    description: "Return to the vibrant street culture where pure football was born. Host a free grassroots charity tournament for 500 local kids, play barefoot beach footvolley on Copacabana, and reconnect with family.",
    theme: "charity_roots",
    cost: 15000,
    perks: {
      fitnessChange: 15,
      moraleChange: 35,
      fansRelChange: 35,
      teammatesRelChange: 20,
      managerRelChange: 10,
      attributeBoost: {
        attribute: "dribbling",
        amount: 1,
      },
      specialTitle: "People's Champion",
    },
    activities: [
      {
        id: "charity_tournament",
        title: "Hosting the 'Youth Dreams' Grassroots Cup",
        description: "Fund and host a 2-day tournament providing new boots, jerseys, and school supplies to 500 neighborhood kids.",
        icon: "🏆",
        outcomeSummary: "Tears of joy from parents and kids. Named an Honorary Ambassador of the community.",
        statMod: { fansRel: 25, morale: 20 },
      },
      {
        id: "copacabana_footvolley",
        title: "Barefoot Sunset Footvolley on Copacabana",
        description: "High-intensity sand rallies testing aerial ball control, bicycle kicks, and quick-reflex headers.",
        icon: "🏖️",
        outcomeSummary: "Incredible flair, balance, and acrobatic touch honed on the deep sand.",
        statMod: { dribbling: 1, agility: 1 },
      },
      {
        id: "favelas_bbq",
        title: "Community Churrasco Feast with Childhood Friends",
        description: "An authentic open-fire barbecue with live samba music, drums, and childhood memories.",
        icon: "🥩",
        outcomeSummary: "Grounding and heartwarming connection to where everything began.",
        statMod: { morale: 20 },
      },
    ],
    randomEvents: [
      {
        title: "Inspiring a Future Wonderkid",
        description: "A 10-year-old orphan wearing your jersey scored a stunning goal in the tournament final and dedicated it to you.",
        outcome: "Heartwarming moment broadcast on national TV (+25 Fan Devotion)",
        type: "inspiring",
      },
      {
        title: "Viral Barefoot Juggling Session on the Beach",
        description: "A tourist recorded you performing a jaw-dropping 50-touch juggle routine with an orange. 20M views online.",
        outcome: "Global football fans celebrated your pure Joga Bonito soul (+15 Clout)",
        type: "viral",
      },
    ],
    polaroidCaption: "Back where the dream started • Giving back to the streets that made me",
    atmosphereBg: "from-yellow-600/30 via-emerald-950/40 to-slate-950",
  },
  {
    id: "swiss_alps_bootcamp",
    name: "Swiss Alpine High-Altitude Hypoxia Camp",
    location: "St. Moritz & Zermatt",
    country: "Switzerland",
    flag: "🇨🇭",
    tagline: "Glacier Runs, Thin Mountain Air & Elite Stamina",
    description: "A ruthless high-altitude sports science training camp perched at 2,400 meters in the Swiss Alps. Glacier sprints, cryo-ice chambers, and hypoxia conditioning to enter pre-season like a freight train.",
    theme: "alpine_endurance",
    cost: 30000,
    perks: {
      fitnessChange: 25,
      moraleChange: 10, // Demanding grind
      fansRelChange: 10,
      teammatesRelChange: 15,
      managerRelChange: 20, // Managers love pre-season dedication
      attributeBoost: {
        attribute: "stamina",
        amount: 2,
      },
      specialTitle: "Alpine Machine",
    },
    activities: [
      {
        id: "glacier_sprints",
        title: "Hypoxic Uphill Glacier Incline Sprints",
        description: "High-incline interval sprints in thin mountain air designed to increase red blood cell oxygen capacity.",
        icon: "🏔️",
        outcomeSummary: "VO2 Max pushed to historic levels. Lungs feel like iron furnaces.",
        statMod: { stamina: 2, pace: 1 },
      },
      {
        id: "cryo_ice_plunge",
        title: "-110°C Whole-Body Cryo & Alpine Ice Plunge",
        description: "Sub-zero recovery chambers followed by natural mountain river plunge pools to eliminate all fatigue.",
        icon: "❄️",
        outcomeSummary: "Joint inflammation eradicated. Recovery speed dramatically enhanced.",
        statMod: { fitness: 20 },
      },
      {
        id: "mountain_bike",
        title: "Downhill & Alpine Ridge Mountain Biking",
        description: "High-speed technical trail riding testing quad power, reaction time, and core stability.",
        icon: "🚵‍♂️",
        outcomeSummary: "Leg strength and balance significantly amplified.",
        statMod: { strength: 1, balance: 1 },
      },
    ],
    randomEvents: [
      {
        title: "Manager Receives Fitness Biometric Report",
        description: "Your club manager saw your mountain training logs and praised your elite professional mindset to the press.",
        outcome: "Manager trust surged before pre-season even begins (+15 Manager Trust)",
        type: "positive",
      },
      {
        title: "Peak Summit Reflection at Sunrise",
        description: "Standing atop the Matterhorn ridge at dawn with the world beneath your feet.",
        outcome: "Steely determination forged for title pursuit (+15 Morale)",
        type: "inspiring",
      },
    ],
    polaroidCaption: "Pushing past human limits in the Alps • Fueling the engine for next season",
    atmosphereBg: "from-blue-600/30 via-slate-900 to-slate-950",
  },
  {
    id: "tuscany_family_estate",
    name: "Tuscan Countryside Vineyard & Family Estate",
    location: "Chianti & Val d'Orcia",
    country: "Italy",
    flag: "🇮🇹",
    tagline: "Rustic Vineyard, Homemade Feasts & Family Warmth",
    description: "Rent a centuries-old rustic stone villa nestled among rolling olive groves and cypress hills in Tuscany. Spend peaceful days cooking handmade pasta with family, tasting local olive oil, and unwinding completely.",
    theme: "family_estate",
    cost: 20000,
    perks: {
      fitnessChange: 20,
      moraleChange: 30,
      fansRelChange: 10,
      teammatesRelChange: 15,
      specialTitle: "Grounded Champion",
    },
    activities: [
      {
        id: "handmade_pasta",
        title: "Grand Family Culinary Masterclass",
        description: "Learning the secrets of fresh hand-rolled pasta, wood-fired bread, and farm-fresh truffles with family.",
        icon: "🍝",
        outcomeSummary: "Hearty laughter, incredible food, and deep family bonding away from media cameras.",
        statMod: { morale: 25 },
      },
      {
        id: "cypress_jog",
        title: "Sunset Jog Along Cypress-Lined Hills",
        description: "Gentle 8km aerobic maintenance run as golden evening light washes over the rolling vineyards.",
        icon: "🍇",
        outcomeSummary: "Relaxed cardio keeping fitness sharp without any joint strain.",
        statMod: { fitness: 15 },
      },
      {
        id: "poolside_reading",
        title: "Peaceful Poolside Reading & Tactics Study",
        description: "Lounging with espresso and books on leadership, psychology, and tactical mastery.",
        icon: "📖",
        outcomeSummary: "Calm intellectual enrichment and emotional serenity.",
        statMod: { composure: 1 },
      },
    ],
    randomEvents: [
      {
        title: "Local Village Welcomes You Like Family",
        description: "The small Tuscan village celebrated your presence by presenting a bottle of 1985 vintage reserve wine.",
        outcome: "Heartwarming Italian hospitality (+10 Morale)",
        type: "positive",
      },
      {
        title: "Pure Family Unplugged Peace",
        description: "Two weeks of zero phone screens or transfer rumors left you feeling completely refreshed and grounded.",
        outcome: "Total emotional recharge (+20 Morale)",
        type: "inspiring",
      },
    ],
    polaroidCaption: "Golden Tuscan sunsets with the people who matter most • Recharged & ready",
    atmosphereBg: "from-amber-700/30 via-yellow-950/40 to-slate-950",
  },
];

export const generateSummerVacationDates = (year: number): string => {
  return `June 12 – July 6, ${year}`;
};
