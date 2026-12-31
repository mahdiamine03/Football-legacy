import { getEraEconomicFactors } from "../utils/transferEconomics";

export interface EraLifestyleItem {
  name: string;
  tier?: string;
  price: number;
  minYear?: number;
  maxYear?: number;
  description?: string;
  eraHighlight?: string;
}

export interface EraCarCollection {
  Economy: string[];
  Premium: string[];
  Luxury: string[];
  Supercars: string[];
  Hypercars: string[];
  SUVs: string[];
}

export interface EraLifestyleStoreData {
  homes: Array<{ 
    name: string; 
    tier: string; 
    price: number; 
    annualYield?: number; 
    appreciationPct?: number; 
    location?: string;
    description?: string 
  }>;
  homeUpgrades: Array<{ name: string; price: number; recoveryBonus?: number; auraBonus?: number; description?: string }>;
  cars: EraCarCollection;
  transport: Array<{ 
    name: string; 
    type: "jet" | "helicopter" | "yacht" | "turboprop"; 
    price: number; 
    annualCharterYield: number; 
    fatigueReductionPct: number; 
    speedMph: number;
    description?: string 
  }>;
  staff: Array<{ name: string; costPerYear: number; roleDescription?: string; perkBonus?: string }>;
  luxuryItems: {
    Watches: string[];
    Jewelry: string[];
    Fashion: string[];
    FineArt?: string[];
  };
  businesses: Array<{
    name: string;
    type: string;
    price: number;
    risk: number;
    maxIncome: number;
    annualYieldPct?: number;
    description?: string;
  }>;
  hobbies: string[];
}

/**
 * Returns era-accurate lifestyle store items, cars, properties, watches,
 * transport, and business ventures scaled to historical inflation across 5 distinct eras.
 */
export function getEraLifestyleStore(year: number = 2024): EraLifestyleStoreData {
  const { feeMod, wageMod } = getEraEconomicFactors(year);

  // ==========================================
  // ERA 1: Vintage Golden Era (1960 – 1979)
  // ==========================================
  if (year < 1980) {
    return {
      homes: [
        { name: "Victorian Flat near Ground", tier: "Starter", price: Math.max(8000, Math.round(50000 * feeMod)), annualYield: 0.07, appreciationPct: 4, location: "North London, UK", description: "Cozy red-brick flat walking distance to the stadium gates." },
        { name: "Semi-Detached Suburb Residence", tier: "Starter", price: Math.max(18000, Math.round(150000 * feeMod)), annualYield: 0.06, appreciationPct: 5, location: "Cheshire Suburbs, UK", description: "Classic mid-century family residence with cobblestone driveway." },
        { name: "Townhouse in Capital", tier: "Middle Class", price: Math.max(45000, Math.round(400000 * feeMod)), annualYield: 0.065, appreciationPct: 6, location: "Kensington, London", description: "Refined multi-story Georgian townhouse with private courtyard garden." },
        { name: "Country Manor & Apple Orchard", tier: "Middle Class", price: Math.max(90000, Math.round(750000 * feeMod)), annualYield: 0.05, appreciationPct: 6.5, location: "Cotswolds, England", description: "Quiet countryside escape with horse stables and private fireplace parlor." },
        { name: "French Riviera Summer Villa", tier: "Luxury", price: Math.max(250000, Math.round(2500000 * feeMod)), annualYield: 0.08, appreciationPct: 8, location: "Saint-Tropez, France", description: "Overlooking the Mediterranean azure sea with private terrace and citrus grove." },
        { name: "Historic Aristocratic Country Estate", tier: "Elite", price: Math.max(800000, Math.round(10000000 * feeMod)), annualYield: 0.045, appreciationPct: 9, location: "Tuscany / Lake Como", description: "Gated 50-acre estate with private football pitch, wine cellar, and stone chapel." },
      ],
      homeUpgrades: [
        { name: "Vinyl Hi-Fi Sound Lounge", price: Math.max(3000, Math.round(50000 * feeMod)), auraBonus: 4, recoveryBonus: 3, description: "Handcrafted mahogany turntable setup for jazz and rock records." },
        { name: "Timber Finnish Sauna & Cold Plunge", price: Math.max(6000, Math.round(120000 * feeMod)), auraBonus: 3, recoveryBonus: 6, description: "Traditional Scandinavian cedarwood steam sauna and ice-water bath." },
        { name: "Iron Dumbbell Private Gym", price: Math.max(5000, Math.round(100000 * feeMod)), auraBonus: 4, recoveryBonus: 5, description: "Heavy-duty cast iron weights, leather bench, and wooden medicine balls." },
        { name: "Solid Mahogany Trophy Display Cabinet", price: Math.max(2500, Math.round(60000 * feeMod)), auraBonus: 6, recoveryBonus: 1, description: "Lit glass cabinet showcasing match balls, medals, and caps." },
        { name: "Private Grass Training Pitch", price: Math.max(12000, Math.round(250000 * feeMod)), auraBonus: 8, recoveryBonus: 8, description: "Manicured lawn pitch equipped with wooden goalposts for solo drills." },
        { name: "Underground Vintage Wine Cellar", price: Math.max(4000, Math.round(80000 * feeMod)), auraBonus: 5, recoveryBonus: 2, description: "Temperature-regulated cellar holding premier Bordeaux and Chianti vintages." },
      ],
      cars: {
        Economy: [
          "Austin Mini Cooper S (8k)",
          "Volkswagen Beetle 1300 (6k)",
          "Ford Cortina Mk II GT (7k)",
          "Fiat 500 L Cinquecento (5k)"
        ],
        Premium: [
          "Alfa Romeo 2000 GTV (18k)",
          "BMW 2002 Turbo (24k)",
          "Mercedes-Benz 280 SE W108 (26k)",
          "Triumph TR6 Roadster (16k)"
        ],
        Luxury: [
          "Jaguar E-Type Series 3 V12 (45k)",
          "Mercedes-Benz 450 SEL 6.9 (55k)",
          "Rolls-Royce Silver Shadow (65k)",
          "Maserati Ghibli SS (60k)"
        ],
        Supercars: [
          "Lamborghini Miura P400 (85k)",
          "Ferrari 365 GTB/4 Daytona (90k)",
          "Porsche 911 Carrera RS 2.7 (75k)",
          "Aston Martin V8 Vantage (70k)",
          "De Tomaso Pantera (55k)"
        ],
        Hypercars: [
          "Ford GT40 Mk I Road Car (180k)",
          "Ferrari 250 GTO Historic (350k)",
          "Lancia Stratos HF Stradale (140k)",
          "Porsche 917 Street Legal (250k)"
        ],
        SUVs: [
          "Range Rover Classic 1970 (22k)",
          "Land Rover Series III 88 (14k)",
          "Toyota Land Cruiser FJ40 (16k)",
          "International Harvester Scout (15k)"
        ]
      },
      transport: [
        { name: "Twin-Engine Beechcraft King Air", type: "turboprop", price: Math.max(120000, Math.round(2500000 * feeMod)), annualCharterYield: 18000, fatigueReductionPct: 30, speedMph: 310, description: "Private twin-engine aircraft for European fixture travel." },
        { name: "Classic Riva Aquarama Wooden Yacht", type: "yacht", price: Math.max(85000, Math.round(1800000 * feeMod)), annualCharterYield: 12000, fatigueReductionPct: 20, speedMph: 45, description: "Handcrafted mahogany-hulled Italian luxury runabout." },
        { name: "Helicopter Bell 206 JetRanger", type: "helicopter", price: Math.max(95000, Math.round(2000000 * feeMod)), annualCharterYield: 14000, fatigueReductionPct: 25, speedMph: 130, description: "Direct rooftop VIP transit to match stadiums." }
      ],
      staff: [
        { name: "Old-School Physical Conditioning Trainer", costPerYear: Math.max(3500, Math.round(45000 * wageMod)), roleDescription: "Stamina builder", perkBonus: "+4 Stamina & Muscle Tone" },
        { name: "Club Legend Tactics Mentor", costPerYear: Math.max(4000, Math.round(60000 * wageMod)), roleDescription: "Mentorship", perkBonus: "+5 Composure in Derby Matches" },
        { name: "Sports Masseuse & Bath Specialist", costPerYear: Math.max(3000, Math.round(40000 * wageMod)), roleDescription: "Recovery", perkBonus: "-15% Fatigue between games" },
        { name: "Orthopedic Physician", costPerYear: Math.max(6000, Math.round(90000 * wageMod)), roleDescription: "Medical", perkBonus: "-25% Serious Injury Duration" },
        { name: "Personal Chauffeur & Driver", costPerYear: Math.max(2500, Math.round(35000 * wageMod)), roleDescription: "Transit", perkBonus: "+3 Morale & Punctuality" },
        { name: "Financial Solicitor & Estate Agent", costPerYear: Math.max(5000, Math.round(75000 * wageMod)), roleDescription: "Wealth", perkBonus: "+5% Investment Return" }
      ],
      luxuryItems: {
        Watches: [
          "Rolex Submariner 'Red' Ref. 1680 (12k)",
          "Heuer Carrera Chronograph (8k)",
          "Cartier Santos 1970s Gold (9k)",
          "Omega Speedmaster Professional Moonwatch (10k)",
          "Audemars Piguet Royal Oak 'Jumbo' 5402 (25k)"
        ],
        Jewelry: [
          "Gold Sovereign Signet Ring (2k)",
          "Solid Gold Figaro 18k Chain (3k)",
          "Diamond Encrusted Cufflinks (4k)"
        ],
        Fashion: [
          "Savile Row Bespoke Three-Piece Suit (2.5k)",
          "Vintage Italian Leather Trench Coat (1.8k)",
          "Tailored Silk Camp Shirts (1k)",
          "Handmade Oxford Brogues (1.2k)"
        ],
        FineArt: [
          "Original Picasso Lithograph (15k)",
          "Vintage 1968 Monaco GP Race Poster (5k)",
          "Andy Warhol Screenprint 'Flowers' (28k)"
        ]
      },
      businesses: [
        { name: "Traditional Sportsman's Pub", type: "Hospitality", price: Math.max(30000, Math.round(400000 * feeMod)), risk: 0.15, maxIncome: Math.max(6000, Math.round(75000 * wageMod)), annualYieldPct: 18, description: "Popular social pub filled with match memorabilia and roaring fireplaces." },
        { name: "Sporting Goods & Boot Shop", type: "Retail", price: Math.max(25000, Math.round(300000 * feeMod)), risk: 0.2, maxIncome: Math.max(5000, Math.round(60000 * wageMod)), annualYieldPct: 16, description: "Local high-street store supplying leather boots, jerseys, and balls." },
        { name: "Automobile Dealership", type: "Automotive", price: Math.max(80000, Math.round(1200000 * feeMod)), risk: 0.25, maxIncome: Math.max(16000, Math.round(200000 * wageMod)), annualYieldPct: 20, description: "Selling imported German and Italian sports cars." },
        { name: "Commercial High-Street Real Estate", type: "Real Estate", price: Math.max(150000, Math.round(2500000 * feeMod)), risk: 0.05, maxIncome: Math.max(22000, Math.round(260000 * wageMod)), annualYieldPct: 12, description: "Prime retail leases delivering reliable quarterly income." },
        { name: "Youth Football Coaching School", type: "Academy", price: Math.max(40000, Math.round(500000 * feeMod)), risk: 0.1, maxIncome: Math.max(8000, Math.round(90000 * wageMod)), annualYieldPct: 15, description: "Grassroots academy mentoring local youth prospects." }
      ],
      hobbies: [
        "Horse Riding", "Golf", "Classic Car Rallying", "Billiards & Snooker", "Fly Fishing", "Vinyl Record Collecting", "Tennis"
      ]
    };
  }

  // ==========================================
  // ERA 2: Classic 80s & 90s Era (1980 – 1999)
  // ==========================================
  if (year < 2000) {
    return {
      homes: [
        { name: "City Center Modern Flat", tier: "Starter", price: Math.max(35000, Math.round(90000 * feeMod)), annualYield: 0.065, appreciationPct: 5, location: "Milan / Manchester", description: "Spacious urban apartment with underground private parking." },
        { name: "Detached Footballer Villa", tier: "Middle Class", price: Math.max(120000, Math.round(350000 * feeMod)), annualYield: 0.06, appreciationPct: 6, location: "Alderley Edge / Lake Como", description: "High-ceiling detached residence in prestigious player enclave." },
        { name: "Cheshire Gated Mansion", tier: "Luxury", price: Math.max(380000, Math.round(1200000 * feeMod)), annualYield: 0.055, appreciationPct: 7, location: "Cheshire Golden Triangle", description: "Secured mansion with heated indoor pool, jacuzzi, and tennis court." },
        { name: "Mediterranean Oceanfront Villa", tier: "Luxury", price: Math.max(650000, Math.round(2200000 * feeMod)), annualYield: 0.075, appreciationPct: 8, location: "Marbella / Positano", description: "Sun-drenched villa with infinity terraces overlooking the Mediterranean." },
        { name: "Italian Renaissance Country Palace", tier: "Elite", price: Math.max(1800000, Math.round(6000000 * feeMod)), annualYield: 0.05, appreciationPct: 9, location: "Tuscany, Italy", description: "Grand 17th-century palazzo featuring private football pitch and helicopter pad." }
      ],
      homeUpgrades: [
        { name: "Home Cinema with LaserDisc & Surround Sound", price: Math.max(12000, Math.round(150000 * feeMod)), auraBonus: 5, recoveryBonus: 4, description: "State of the art 90s audio-visual theater with Dolby Pro Logic." },
        { name: "Hydrotherapy Jet Pool & Thermal Spa", price: Math.max(25000, Math.round(300000 * feeMod)), auraBonus: 6, recoveryBonus: 8, description: "Thermal rehabilitation jets for rapid joint and tendon recovery." },
        { name: "Championship Floodlit Tennis Court", price: Math.max(18000, Math.round(220000 * feeMod)), auraBonus: 5, recoveryBonus: 4, description: "Championship-standard acrylic hard court with automated lighting." },
        { name: "Underground 6-Supercar Security Vault", price: Math.max(20000, Math.round(250000 * feeMod)), auraBonus: 8, recoveryBonus: 2, description: "Climate-controlled subterranean garage with hydraulic car lifts." },
        { name: "Private Pitch with Electronic Scoreboard", price: Math.max(35000, Math.round(400000 * feeMod)), auraBonus: 10, recoveryBonus: 10, description: "Full grass pitch equipped with floodlights for evening shooting sessions." }
      ],
      cars: {
        Economy: [
          "Peugeot 205 GTi 1.9 (18k)",
          "Volkswagen Golf Mk2 GTI 16V (22k)",
          "Ford Sierra RS Cosworth (32k)",
          "Honda CRX VTEC (16k)"
        ],
        Premium: [
          "BMW M3 E30 Sport Evolution (58k)",
          "Mercedes-Benz 190E 2.5-16 Evo II (65k)",
          "Audi Quattro Turbo 20V (48k)",
          "Lancia Delta HF Integrale Evoluzione (52k)"
        ],
        Luxury: [
          "BMW M5 E34 (75k)",
          "Mercedes-Benz 500E W124 (80k)",
          "Porsche 928 GTS (88k)",
          "Jaguar XJR Supercharged (72k)"
        ],
        Supercars: [
          "Ferrari Testarossa (140k)",
          "Ferrari F40 (380k)",
          "Lamborghini Countach 25th Anniv (190k)",
          "Lamborghini Diablo VT (240k)",
          "Porsche 959 (350k)",
          "Porsche 911 (993) Turbo (135k)"
        ],
        Hypercars: [
          "McLaren F1 (850k)",
          "Ferrari F50 (550k)",
          "Jaguar XJ220 (450k)",
          "Bugatti EB110 Super Sport (600k)"
        ],
        SUVs: [
          "Range Rover 4.6 HSE Vogue (65k)",
          "Mercedes-Benz G-Class 500 GE (75k)",
          "Jeep Grand Cherokee V8 (35k)",
          "Mitsubishi Pajero Evolution (38k)"
        ]
      },
      transport: [
        { name: "Learjet 35 Private Jet", type: "jet", price: Math.max(650000, Math.round(5000000 * feeMod)), annualCharterYield: 90000, fatigueReductionPct: 50, speedMph: 530, description: "Twin-engine business jet with trans-continental range." },
        { name: "Sunseeker Predator 60 Yacht", type: "yacht", price: Math.max(450000, Math.round(3500000 * feeMod)), annualCharterYield: 60000, fatigueReductionPct: 35, speedMph: 42, description: "British luxury performance yacht for Riviera weekends." },
        { name: "Agusta A109 Power Helicopter", type: "helicopter", price: Math.max(380000, Math.round(2800000 * feeMod)), annualCharterYield: 45000, fatigueReductionPct: 40, speedMph: 175, description: "Twin-turbine executive helicopter with VIP cabin." }
      ],
      staff: [
        { name: "Elite Personal Fitness Coach", costPerYear: Math.max(12000, Math.round(75000 * wageMod)), roleDescription: "Conditioning", perkBonus: "+5 Physical Power" },
        { name: "European Sports Nutritionist", costPerYear: Math.max(10000, Math.round(65000 * wageMod)), roleDescription: "Diet", perkBonus: "+15% Stamina Recovery" },
        { name: "Private Physiotherapist & Chiropractor", costPerYear: Math.max(15000, Math.round(95000 * wageMod)), roleDescription: "Medical", perkBonus: "-30% Muscle Sprain Risk" },
        { name: "FIFA Super Agent & PR Handler", costPerYear: Math.max(25000, Math.round(180000 * wageMod)), roleDescription: "Brand", perkBonus: "+25% Sponsor Contract Values" },
        { name: "Personal Chef for Athlete Nutrition", costPerYear: Math.max(11000, Math.round(70000 * wageMod)), roleDescription: "Nutrition", perkBonus: "+4 Match Energy" },
        { name: "Close Protection Security Team", costPerYear: Math.max(18000, Math.round(120000 * wageMod)), roleDescription: "Security", perkBonus: "Zero Paparazzi Harassment" }
      ],
      luxuryItems: {
        Watches: [
          "Rolex Daytona Cosmograph Ref. 16520 'Zenith' (28k)",
          "Audemars Piguet Royal Oak Jumbo 14802 (40k)",
          "Breitling Chronomat Automatic (12k)",
          "Patek Philippe Golden Ellipse (22k)",
          "Cartier Panthère Gold (18k)"
        ],
        Jewelry: [
          "Heavy Diamond Cuban Link (12k)",
          "Gold Italian Rope Necklace (6k)",
          "Platinum Diamond Ring (15k)"
        ],
        Fashion: [
          "Gianni Versace Silk Baroque Shirts (3.5k)",
          "Armani Tailored Red Carpet Tuxedo (5k)",
          "Prada Sport Nylon Line (2.5k)",
          "Dolce & Gabbana Signature Leather Jacket (4k)"
        ],
        FineArt: [
          "Basquiat Original Crayon Drawing (90k)",
          "Keith Haring Pop Shop Litho (35k)",
          "Damien Hirst 'Spot' Print (45k)"
        ]
      },
      businesses: [
        { name: "VIP Nightclub & Cocktail Lounge", type: "Nightlife", price: Math.max(180000, Math.round(1500000 * feeMod)), risk: 0.35, maxIncome: Math.max(45000, Math.round(350000 * wageMod)), annualYieldPct: 24, description: "High society hotspot frequented by celebrities and football stars." },
        { name: "Designer Fashion Boutique", type: "Fashion", price: Math.max(120000, Math.round(1000000 * feeMod)), risk: 0.25, maxIncome: Math.max(28000, Math.round(220000 * wageMod)), annualYieldPct: 20, description: "High-end Milan streetwear and designer boutique." },
        { name: "Italian Fine Dining Trattoria", type: "Food", price: Math.max(140000, Math.round(1200000 * feeMod)), risk: 0.2, maxIncome: Math.max(32000, Math.round(250000 * wageMod)), annualYieldPct: 22, description: "Michelin-recognized dining experience in central Milan." },
        { name: "Music Record Label & Studio", type: "Media", price: Math.max(250000, Math.round(2000000 * feeMod)), risk: 0.45, maxIncome: Math.max(60000, Math.round(450000 * wageMod)), annualYieldPct: 26, description: "Producing European dance and hip-hop albums." },
        { name: "Commercial Real Estate Holdings", type: "Real Estate", price: Math.max(400000, Math.round(4000000 * feeMod)), risk: 0.05, maxIncome: Math.max(50000, Math.round(400000 * wageMod)), annualYieldPct: 14, description: "Prime city-center commercial and retail leases." }
      ],
      hobbies: [
        "Golf", "Supercar Track Days", "Tennis", "Scuba Diving in Monaco", "Yacht Sailing", "Poker Tournaments", "Fashion Week Front Row"
      ]
    };
  }

  // ==========================================
  // ERA 3: 2000s & Early 2010s (2000 – 2014)
  // ==========================================
  if (year < 2015) {
    return {
      homes: [
        { name: "Luxury City Penthouse", tier: "Starter", price: Math.max(180000, Math.round(500000 * feeMod)), annualYield: 0.06, appreciationPct: 6, location: "Madrid / London", description: "Panoramic glass walls overlooking the metropolis with private terrace." },
        { name: "Modern Suburban Villa", tier: "Middle Class", price: Math.max(450000, Math.round(1400000 * feeMod)), annualYield: 0.055, appreciationPct: 7, location: "La Finca / Surrey", description: "Private family home in gated 24/7 security compound." },
        { name: "La Finca Ultra-Modern Mansion", tier: "Luxury", price: Math.max(1400000, Math.round(4500000 * feeMod)), annualYield: 0.05, appreciationPct: 8, location: "Madrid, Spain", description: "Architect-designed mansion with indoor infinity pool, spa, and home theater." },
        { name: "Ibiza Cliffside Retreat", tier: "Luxury", price: Math.max(2200000, Math.round(7000000 * feeMod)), annualYield: 0.08, appreciationPct: 9, location: "Ibiza, Spain", description: "Stunning Mediterranean views with private cove and helipad." },
        { name: "Mega Sports Compound & Estate", tier: "Elite", price: Math.max(5500000, Math.round(18000000 * feeMod)), annualYield: 0.045, appreciationPct: 10, location: "Miami / Marbella", description: "Full grass pitch, tennis court, cryo clinic, and 12-car showroom." }
      ],
      homeUpgrades: [
        { name: "Cryotherapy Chamber & Hydro Spa", price: Math.max(45000, Math.round(250000 * feeMod)), auraBonus: 8, recoveryBonus: 12, description: "Sub-zero recovery pod for rapid lactic acid clearance and tissue repair." },
        { name: "State-of-the-Art Home Cinema & Gaming Lounge", price: Math.max(35000, Math.round(200000 * feeMod)), auraBonus: 6, recoveryBonus: 5, description: "4K digital projector, leather reclining loungers, and custom arcade." },
        { name: "FIFA-Standard Grass Pitch & Floodlights", price: Math.max(65000, Math.round(350000 * feeMod)), auraBonus: 12, recoveryBonus: 10, description: "Pro-standard turf for solo shooting, passing, and free-kick sessions." },
        { name: "Smart Home Automated Security & Biometrics", price: Math.max(25000, Math.round(140000 * feeMod)), auraBonus: 5, recoveryBonus: 3, description: "Biometric entry, thermal perimeter sensors, and smart environmental automation." },
        { name: "10-Supercar Display Showroom", price: Math.max(40000, Math.round(220000 * feeMod)), auraBonus: 10, recoveryBonus: 2, description: "Rotating LED platform and custom vehicle detailing bay." }
      ],
      cars: {
        Economy: [
          "Audi S3 8L Turbo (35k)",
          "Volkswagen Golf R32 Mk5 (38k)",
          "Honda Civic Type R EP3 (28k)",
          "Mini Cooper S John Cooper Works (32k)"
        ],
        Premium: [
          "BMW M3 E46 (65k)",
          "Audi RS4 B7 4.2 V8 (78k)",
          "Mercedes-Benz C55 AMG (72k)",
          "Alfa Romeo 147 GTA V6 (45k)"
        ],
        Luxury: [
          "BMW M5 E60 V10 (110k)",
          "Mercedes-Benz CLS 55 AMG (115k)",
          "Bentley Continental GT W12 (180k)",
          "Maserati GranTurismo S (135k)"
        ],
        Supercars: [
          "Ferrari 458 Italia (240k)",
          "Lamborghini Gallardo LP560-4 (210k)",
          "Lamborghini Murciélago LP640 (320k)",
          "Porsche 911 (997) GT3 RS (165k)",
          "Aston Martin DBS V12 (270k)",
          "Audi R8 V10 5.2 (160k)"
        ],
        Hypercars: [
          "Bugatti Veyron 16.4 (1.4M)",
          "Porsche Carrera GT V10 (450k)",
          "Ferrari Enzo (670k)",
          "Pagani Zonda F (750k)",
          "Mercedes-Benz SLR McLaren (480k)"
        ],
        SUVs: [
          "Range Rover Vogue Supercharged (110k)",
          "Porsche Cayenne Turbo (125k)",
          "BMW X5 M (105k)",
          "Mercedes-Benz G55 AMG Kompressor (130k)"
        ]
      },
      transport: [
        { name: "Bombardier Challenger 300 Jet", type: "jet", price: Math.max(3500000, Math.round(15000000 * feeMod)), annualCharterYield: 450000, fatigueReductionPct: 65, speedMph: 540, description: "Super-midsize business jet connecting European capitals with zero hassle." },
        { name: "45m Sunseeker Mega Yacht", type: "yacht", price: Math.max(4500000, Math.round(22000000 * feeMod)), annualCharterYield: 600000, fatigueReductionPct: 45, speedMph: 32, description: "Tri-deck luxury yacht with jacuzzi, jet-ski garage, and private beach club." },
        { name: "Eurocopter EC130 Executive", type: "helicopter", price: Math.max(850000, Math.round(3500000 * feeMod)), annualCharterYield: 110000, fatigueReductionPct: 45, speedMph: 160, description: "Silent, spacious panoramic VIP helicopter." }
      ],
      staff: [
        { name: "Private Biomechanics & Performance Coach", costPerYear: Math.max(35000, Math.round(100000 * wageMod)), roleDescription: "Speed & Power", perkBonus: "+6 Acceleration & Agility" },
        { name: "Celebrity Sports Nutritionist & Chef", costPerYear: Math.max(30000, Math.round(85000 * wageMod)), roleDescription: "Nutrition", perkBonus: "+18% Recovery Speed" },
        { name: "Personal Sports Medicine Physio", costPerYear: Math.max(45000, Math.round(130000 * wageMod)), roleDescription: "Medical", perkBonus: "-35% Injury Risk" },
        { name: "Global Brand Manager & PR Agency", costPerYear: Math.max(60000, Math.round(180000 * wageMod)), roleDescription: "Commercial", perkBonus: "+35% Endorsement Payouts" },
        { name: "Sports Psychologist & Mental Coach", costPerYear: Math.max(40000, Math.round(110000 * wageMod)), roleDescription: "Psychology", perkBonus: "+8 Penalty & Final Composure" },
        { name: "Executive Security Detail", costPerYear: Math.max(50000, Math.round(150000 * wageMod)), roleDescription: "Security", perkBonus: "Total Family Safety" }
      ],
      luxuryItems: {
        Watches: [
          "Hublot Big Bang Gold Ceramic (25k)",
          "Audemars Piguet Royal Oak Offshore 'Volcano' (38k)",
          "Rolex Daytona Everose Gold (35k)",
          "Franck Muller Crazy Hours (30k)",
          "Richard Mille RM 005 (85k)"
        ],
        Jewelry: [
          "Custom Diamond Pendant & Chain (35k)",
          "Cartier Love Bracelet White Gold Diamonds (18k)",
          "Platinum Diamond Tennis Bracelet (25k)"
        ],
        Fashion: [
          "Dolce & Gabbana Runway Suit (6k)",
          "Dsquared2 Distressed Denim & Leather (3k)",
          "Louis Vuitton Monogram Travel Trunk Set (12k)",
          "Gucci Custom Bomber Jacket (4.5k)"
        ],
        FineArt: [
          "Banksy Screenprint 'Girl with Balloon' (85k)",
          "Takashi Murakami Original Canvas (110k)",
          "KAWS Bronze Sculpture (65k)"
        ]
      },
      businesses: [
        { name: "National Gym & Fitness Chain", type: "Fitness", price: Math.max(600000, Math.round(2500000 * feeMod)), risk: 0.2, maxIncome: Math.max(120000, Math.round(450000 * wageMod)), annualYieldPct: 20, description: "State of the art gym franchises across major metropolitan cities." },
        { name: "Luxury Restaurant & Lounge Group", type: "Hospitality", price: Math.max(750000, Math.round(3000000 * feeMod)), risk: 0.25, maxIncome: Math.max(160000, Math.round(600000 * wageMod)), annualYieldPct: 22, description: "Upscale fusion dining venues in Madrid, London, and Dubai." },
        { name: "Global Streetwear Clothing Brand", type: "Fashion", price: Math.max(400000, Math.round(1500000 * feeMod)), risk: 0.3, maxIncome: Math.max(140000, Math.round(500000 * wageMod)), annualYieldPct: 28, description: "Athletic lifestyle apparel shipped worldwide to millions of fans." },
        { name: "Sports Hydration & Energy Drink", type: "Beverage", price: Math.max(900000, Math.round(3800000 * feeMod)), risk: 0.35, maxIncome: Math.max(220000, Math.round(750000 * wageMod)), annualYieldPct: 25, description: "Electrolyte drinks endorsed by superstar athletes." },
        { name: "Prime Commercial Real Estate Portfolio", type: "Real Estate", price: Math.max(2500000, Math.round(10000000 * feeMod)), risk: 0.05, maxIncome: Math.max(250000, Math.round(1000000 * wageMod)), annualYieldPct: 12, description: "Institutional grade commercial towers delivering strong dividends." }
      ],
      hobbies: [
        "Golf", "F1 Grand Prix Weekends", "Superyacht Cruising", "Gaming & Simulators", "High Stakes Poker", "Sneaker Collecting", "Music Production"
      ]
    };
  }

  // ==========================================
  // ERA 4: Modern Era (2015 – 2024)
  // ==========================================
  if (year < 2025) {
    return {
      homes: [
        { name: "Modern City High-Rise Penthouse", tier: "Starter", price: 1500000, annualYield: 0.055, appreciationPct: 6, location: "London / Madrid", description: "Floor-to-ceiling glass, private elevator, rooftop infinity pool, and city views." },
        { name: "Gated Designer Villa in La Finca", tier: "Middle Class", price: 4200000, annualYield: 0.05, appreciationPct: 7, location: "Madrid, Spain", description: "Minimalist architecture in ultra-secure footballer community." },
        { name: "Architectural Mega Mansion", tier: "Luxury", price: 12500000, annualYield: 0.045, appreciationPct: 8, location: "Beverly Hills / London", description: "Compound with indoor and outdoor pools, gym, cinema, and private pitch." },
        { name: "Monaco Waterfront Palace", tier: "Luxury", price: 28000000, annualYield: 0.065, appreciationPct: 9, location: "Monte Carlo, Monaco", description: "Overlooking Port Hercule with tax residency status and yacht mooring." },
        { name: "Private Island Sports Compound", tier: "Elite", price: 65000000, annualYield: 0.04, appreciationPct: 10, location: "Caribbean / Mediterranean", description: "Private helicopter pad, yacht marina, full regulation pitch, and recovery center." }
      ],
      homeUpgrades: [
        { name: "Hyperbaric Oxygen & Cryo Recovery Pods", price: 450000, auraBonus: 10, recoveryBonus: 16, description: "Accelerates cellular tissue regeneration and cuts muscular fatigue in half." },
        { name: "Biometric Sleep & Isolation Sanctuary", price: 280000, auraBonus: 8, recoveryBonus: 14, description: "Circadian lighting, sound isolation, and biometric mattress telemetry." },
        { name: "FIFA-Regulation Grass Pitch with Automated Ball Delivery", price: 750000, auraBonus: 15, recoveryBonus: 12, description: "Laser-leveled hybrid grass with AI analytics cameras." },
        { name: "State-of-the-Art VR Training & Esports Lounge", price: 350000, auraBonus: 8, recoveryBonus: 6, description: "Immersive tactical game simulation and esports setup." },
        { name: "Private Helipad & Secured Transport Hangar", price: 1200000, auraBonus: 14, recoveryBonus: 5, description: "FAA/EASA certified helipad with rapid departure clearance." }
      ],
      cars: {
        Economy: [
          "Mercedes-AMG A45 S (75k)",
          "Audi RS3 Sportback (70k)",
          "BMW M2 CS (85k)",
          "Volkswagen Golf 8 R (55k)"
        ],
        Premium: [
          "BMW M3 Competition G80 (110k)",
          "Audi RS6 Avant Quattro (145k)",
          "Mercedes-AMG C63 S E-Performance (115k)",
          "Porsche Taycan Turbo S (190k)"
        ],
        Luxury: [
          "BMW M8 Competition Gran Coupe (165k)",
          "Mercedes-AMG GT 63 S 4-Door (185k)",
          "Porsche Panamera Turbo S E-Hybrid (210k)",
          "Bentley Continental GT Speed (280k)"
        ],
        Supercars: [
          "Ferrari 296 GTB Hybrid (350k)",
          "Ferrari SF90 Stradale (520k)",
          "Lamborghini Huracán Tecnica (310k)",
          "Lamborghini Revuelto V12 (600k)",
          "McLaren 750S (340k)",
          "Porsche 911 (992) GT3 RS (290k)"
        ],
        Hypercars: [
          "Bugatti Chiron Pur Sport (3.8M)",
          "Bugatti Tourbillon (4.4M)",
          "Koenigsegg Jesko Attack (3.2M)",
          "Rimac Nevera All-Electric (2.6M)",
          "Pagani Utopia (2.9M)"
        ],
        SUVs: [
          "Lamborghini Urus Performante (280k)",
          "Rolls-Royce Cullinan Black Badge (450k)",
          "Ferrari Purosangue V12 (420k)",
          "Range Rover SV Autobiography (230k)",
          "Aston Martin DBX707 (250k)"
        ]
      },
      transport: [
        { name: "Gulfstream G650ER Private Jet", type: "jet", price: 45000000, annualCharterYield: 1800000, fatigueReductionPct: 75, speedMph: 590, description: "Intercontinental ultra-long-range jet cruising at Mach 0.90." },
        { name: "65m Custom Benetti Mega Superyacht", type: "yacht", price: 55000000, annualCharterYield: 2400000, fatigueReductionPct: 55, speedMph: 28, description: "Helipad, beach club, submarine, and infinity pool on deck." },
        { name: "Airbus ACH145 Luxury Helicopter", type: "helicopter", price: 8500000, annualCharterYield: 450000, fatigueReductionPct: 50, speedMph: 155, description: "Twin-engine VIP helicopter with whisper-quiet cabin." }
      ],
      staff: [
        { name: "Personal Biohacking & Longevity Specialist", costPerYear: 160000, roleDescription: "Longevity", perkBonus: "+2 Career Longevity Years" },
        { name: "Data-Driven Tactical Analyst & Coach", costPerYear: 140000, roleDescription: "Tactics", perkBonus: "+7 Tactical Awareness" },
        { name: "Master Michelin Private Chef", costPerYear: 120000, roleDescription: "Diet", perkBonus: "+20% Muscle Recovery" },
        { name: "Lead Sports Physiotherapist & Rehabilitation Doctor", costPerYear: 210000, roleDescription: "Medical", perkBonus: "-45% Severe Injury Chance" },
        { name: "Global Wealth Manager & Family Office Partner", costPerYear: 280000, roleDescription: "Finances", perkBonus: "+8% Annual Portfolio Yield" },
        { name: "Elite 24/7 Security & Close Protection Detail", costPerYear: 240000, roleDescription: "Security", perkBonus: "Total Privacy & Safety" }
      ],
      luxuryItems: {
        Watches: [
          "Richard Mille RM 11-03 Flyback Chronograph (280k)",
          "Patek Philippe Nautilus 5711/1R (140k)",
          "Audemars Piguet Royal Oak Double Balance Wheel (95k)",
          "Jacob & Co Astronomia Tourbillon (450k)",
          "Rolex Daytona 'Rainbow' Gem-Set (350k)"
        ],
        Jewelry: [
          "Custom VVS Diamond Tennis Choker & Cuban (75k)",
          "Bespoke Diamond Encrusted Number Pendant (45k)",
          "Emerald Cut Diamond Ring (60k)"
        ],
        Fashion: [
          "Balenciaga Couture Runway Ensemble (12k)",
          "Chrome Hearts Custom Leather Jacket (25k)",
          "Dior Men Haute Couture Tailored Look (9k)",
          "Amiri Custom Silk & Suede Bomber (6k)"
        ],
        FineArt: [
          "George Condo Contemporary Portrait (450k)",
          "Yayoi Kusama 'Infinity Net' Canvas (650k)",
          "Daniel Arsham Eroded Bronze Relic (120k)"
        ]
      },
      businesses: [
        { name: "Sports Tech & AI Tracking Venture", type: "Tech", price: 3000000, risk: 0.45, maxIncome: 1200000, annualYieldPct: 35, description: "Computer-vision AI for player movement and scouting." },
        { name: "Global Esports & Gaming Organization", type: "Gaming", price: 5000000, risk: 0.35, maxIncome: 950000, annualYieldPct: 22, description: "Franchised teams competing in world championships." },
        { name: "Next-Gen Hydration & Energy Brand", type: "Beverage", price: 6000000, risk: 0.25, maxIncome: 1600000, annualYieldPct: 28, description: "Mass-distributed sports drinks with global supermarket shelf presence." },
        { name: "Media Production & YouTube Empire", type: "Media", price: 1500000, risk: 0.15, maxIncome: 650000, annualYieldPct: 30, description: "High-production sports content reaching millions of weekly viewers." },
        { name: "Venture Capital & Real Estate Fund", type: "Investment", price: 15000000, risk: 0.08, maxIncome: 2200000, annualYieldPct: 15, description: "Institutional capital diversified across logistics and tech." },
        { name: "Majority Professional Football Club Ownership", type: "Sports Franchise", price: 85000000, risk: 0.1, maxIncome: 6500000, annualYieldPct: 10, description: "Building a global multi-club football empire." }
      ],
      hobbies: [
        "Sim Racing / Formula 1", "Golf", "Yacht Cruising", "Padel Tennis", "Streetwear & Sneaker Auctions", "High-Stakes Poker", "Helicopter Skiing"
      ]
    };
  }

  // ==========================================
  // ERA 5: Next-Gen Futuristic Era (2025 – 2040+)
  // ==========================================
  return {
    homes: [
      { name: "Autonomous Smart Penthouse Tower", tier: "Starter", price: 2800000, annualYield: 0.055, appreciationPct: 7, location: "Neo-London / Dubai Sky City", description: "Holographic interface, drone landing pad, and private zero-gravity recovery room." },
      { name: "Biophilic Sustainable Eco-Mansion", tier: "Middle Class", price: 7500000, annualYield: 0.05, appreciationPct: 8, location: "Zurich / Silicon Valley", description: "Zero-emission solar glass architecture with automated indoor organic gardens." },
      { name: "Sub-Orbital View Cliffside Fortress", tier: "Luxury", price: 22000000, annualYield: 0.045, appreciationPct: 9, location: "Monaco / Aspen Hills", description: "Built into bedrock with AI security drone swarms and Olympic-standard hyper-hydro facilities." },
      { name: "Neom Artificial Island Palace", tier: "Luxury", price: 48000000, annualYield: 0.065, appreciationPct: 11, location: "Red Sea Megaproject", description: "Ultra-futuristic marine palace with climate-controlled outdoor microclimate." },
      { name: "Orbital-Connected Private Island Kingdom", tier: "Elite", price: 110000000, annualYield: 0.04, appreciationPct: 12, location: "Polynesia / Mediterranean", description: "Private sovereign sports retreat with sub-orbital launchpad, stadium, and robotic staff." }
    ],
    homeUpgrades: [
      { name: "Quantum Cellular Regeneration Pod", price: 850000, auraBonus: 15, recoveryBonus: 22, description: "Infrared quantum magnetic resonance repairing micro-tears during REM sleep." },
      { name: "Neural Tactical Simulation Dome", price: 650000, auraBonus: 14, recoveryBonus: 10, description: "Direct neural link simulation replaying upcoming opponent match scenarios." },
      { name: "AI Pitch with Dynamic Friction & Robotic Defenders", price: 1400000, auraBonus: 20, recoveryBonus: 15, description: "Adaptive smart-turf with robotic agile defenders simulating match pressure." },
      { name: "Drone Security Net & EMP Defense Vault", price: 500000, auraBonus: 10, recoveryBonus: 5, description: "Autonomous drone patrol perimeter with zero intrusion tolerance." },
      { name: "Private Hyperloop & Evacuation Pod Hangar", price: 2500000, auraBonus: 25, recoveryBonus: 8, description: "Pneumatic high-speed transit tunnel directly connecting to major stadiums." }
    ],
    cars: {
      Economy: [
        "Tesla Model 3 Performance Ludicrous (65k)",
        "Porsche Macan EV Turbo (110k)",
        "Polestar 5 GT (95k)",
        "Audi e-tron GT RS (135k)"
      ],
      Premium: [
        "Porsche Taycan Turbo GT (230k)",
        "Lucid Air Sapphire Tri-Motor (250k)",
        "Mercedes-AMG GT EV Hyper-Sedan (180k)",
        "BMW iM Vision Quad-Motor (195k)"
      ],
      Luxury: [
        "Rolls-Royce Spectre Black Badge (520k)",
        "Bentley Batur Electric (1.8M)",
        "Cadillac Celestiq Ultra-Luxury (340k)",
        "Mercedes-Maybach EQS 680 (210k)"
      ],
      Supercars: [
        "Ferrari Hyper-Electric F80 (3.6M)",
        "Lamborghini Lanzador Ultra-GT (450k)",
        "McLaren W1 Hybrid (2.1M)",
        "Porsche Mission X Concept Road (2.4M)",
        "Aston Martin Valhalla Hybrid (800k)"
      ],
      Hypercars: [
        "Rimac Nevera Time Attack (3.2M)",
        "Bugatti Tourbillon V16 Hybrid (4.6M)",
        "Koenigsegg Gemera V8 Hybrid (2.8M)",
        "Czinger 21C 3D-Printed Hypercar (2.2M)",
        "Pagani Huayra R Evo (3.5M)"
      ],
      SUVs: [
        "Ferrari Purosangue Mansory Edition (650k)",
        "Rolls-Royce Cullinan Series II (480k)",
        "Lamborghini Urus SE Plug-in (320k)",
        "Rezvani Vengeance Armored SUV (390k)"
      ]
    },
    transport: [
      { name: "Boom Overture Supersonic VIP Bizjet", type: "jet", price: 75000000, annualCharterYield: 3500000, fatigueReductionPct: 88, speedMph: 1120, description: "Mach 1.7 supersonic private jet flying London to New York in 3.5 hours." },
      { name: "Hydrogen-Powered 85m Lurssen Gigayacht", type: "yacht", price: 95000000, annualCharterYield: 4200000, fatigueReductionPct: 65, speedMph: 35, description: "Zero-emission hydrogen mega-yacht with onboard cryogenic health spa and submarine." },
      { name: "Autonomous Electric eVTOL Sky Commuter", type: "helicopter", price: 4500000, annualCharterYield: 320000, fatigueReductionPct: 60, speedMph: 200, description: "Quiet electric vertical takeoff vehicle landing directly at stadium centers." }
    ],
    staff: [
      { name: "AI Health & Cellular Longevity Director", costPerYear: 280000, roleDescription: "Longevity", perkBonus: "+3 Active Career Longevity Years" },
      { name: "Neural Performance & Vision Trainer", costPerYear: 220000, roleDescription: "Vision", perkBonus: "+10 Decision Making Speed" },
      { name: "Personal Bio-Synthetic Chef & Nutritionist", costPerYear: 180000, roleDescription: "Diet", perkBonus: "+25% Rapid Energy Recovery" },
      { name: "Chief Medical Scientist & Gene Specialist", costPerYear: 350000, roleDescription: "Medical", perkBonus: "-55% Injury Occurrence" },
      { name: "Global Sovereign Family Office Director", costPerYear: 450000, roleDescription: "Wealth", perkBonus: "+12% Annual Portfolio Yield" },
      { name: "Cyber-Physical Defense & Drone Detail", costPerYear: 320000, roleDescription: "Security", perkBonus: "Total Digital & Physical Defense" }
    ],
    luxuryItems: {
      Watches: [
        "Richard Mille RM UP-01 Ultraflat Ferrari (1.9M)",
        "Jacob & Co Bugatti Chiron Sapphire Tourbillon (1.2M)",
        "Patek Philippe Grandmaster Chime 6300G (3.5M)",
        "MB&F Legacy Machine Sequential EVO (180k)",
        "Audemars Piguet Concept Laptimer Michael Schumacher (250k)"
      ],
      Jewelry: [
        "Bespoke Flawless Blue Diamond Choker (850k)",
        "VVS Emerald & Platinum Custom Armor Ring (220k)",
        "Titanium & Diamond Cuban Link Chain (140k)"
      ],
      Fashion: [
        "Bespoke Smart-Fabric Thermal Tuxedo (35k)",
        "Custom 3D-Laser Sintered Runway Armor (45k)",
        "Hermès Custom Matte Crocodile Travel Set (120k)"
      ],
      FineArt: [
        "Refik Anadol Generative AI Masterpiece (800k)",
        "Original Banksy Deconstructed Canvas (1.4M)",
        "Yayoi Kusama Monumental Bronze Pumpkin (2.2M)"
      ]
    },
    businesses: [
      { name: "Neural Sports Brain-Interface Venture", type: "DeepTech", price: 12000000, risk: 0.4, maxIncome: 4500000, annualYieldPct: 38, description: "Non-invasive brain stimulation tech for elite athletic reaction speeds." },
      { name: "Global Clean Energy & Fusion Holdings", type: "Energy", price: 25000000, risk: 0.15, maxIncome: 5000000, annualYieldPct: 22, description: "Clean solar and modular fusion infrastructure projects." },
      { name: "Synthetic Protein & Bio-Nutrition Corp", type: "Biotech", price: 18000000, risk: 0.25, maxIncome: 4200000, annualYieldPct: 26, description: "Revolutionary plant-cellular nutrition supplying world sports federations." },
      { name: "Virtual Reality Metaverse Stadium Network", type: "Media", price: 8000000, risk: 0.3, maxIncome: 2400000, annualYieldPct: 30, description: "Selling virtual VIP front-row tickets to global football matches." },
      { name: "Sovereign Multi-Club Football Group", type: "Sports Franchise", price: 150000000, risk: 0.08, maxIncome: 14000000, annualYieldPct: 12, description: "Ownership of 5 interconnected premier clubs worldwide." }
    ],
    hobbies: [
      "Sub-Orbital Space Flight", "Hypercar Racing", "Private Island Conservation", "Biohacking Protocols", "High-Stakes AI Chess", "Deep-Sea Submarine Exploration"
    ]
  };
}

export const LIFESTYLE_STORE = getEraLifestyleStore(2024);

export function getEraName(year: number = 2024): string {
  if (year < 1980) return "Vintage Golden Era (1960–1979)";
  if (year < 2000) return "Classic Calcio & 80s/90s Era (1980–1999)";
  if (year < 2015) return "Millennium Galácticos Era (2000–2014)";
  if (year < 2025) return "Modern Superclub Era (2015–2024)";
  return "Next-Gen Futuristic Hyper-Era (2025–2040+)";
}

export interface StructuredVehicleItem {
  id: string;
  name: string;
  category: "Economy" | "Premium" | "Luxury" | "Supercars" | "Hypercars" | "SUVs";
  price: number;
  auraBonus: number;
  moraleBonus: number;
  speedRating: number;
  topSpeedMph: number;
  zeroToSixtySec: number;
  horsepower: number;
  rarityTier: "Standard" | "Rare" | "Exotic" | "Collector Grail";
  description: string;
}

export function parsePriceFromString(str: string, fallbackPrice: number = 50000): { name: string; price: number } {
  const match = str.match(/^(.*?)\s*\(([\d.]+)(k|M)\)$/i);
  if (!match) {
    return { name: str, price: fallbackPrice };
  }
  const cleanName = match[1].trim();
  const num = parseFloat(match[2]);
  const unit = match[3].toLowerCase();
  const price = unit === "m" ? Math.round(num * 1000000) : Math.round(num * 1000);
  return { name: cleanName, price };
}

export function getEraStructuredVehicles(year: number = 2024): StructuredVehicleItem[] {
  const store = getEraLifestyleStore(year);
  const result: StructuredVehicleItem[] = [];

  const categoryMetaMap: Record<string, { 
    aura: number; 
    morale: number; 
    speed: number; 
    topSpeed: number;
    zeroToSixty: number;
    hp: number;
    rarity: "Standard" | "Rare" | "Exotic" | "Collector Grail";
    desc: string;
  }> = {
    Economy: { aura: 1, morale: 2, speed: 65, topSpeed: 135, zeroToSixty: 6.2, hp: 220, rarity: "Standard", desc: "Reliable, punchy daily commuter for training ground transit." },
    Premium: { aura: 3, morale: 4, speed: 78, topSpeed: 175, zeroToSixty: 4.4, hp: 450, rarity: "Rare", desc: "Executive European performance saloon with supreme comfort." },
    Luxury: { aura: 6, morale: 6, speed: 85, topSpeed: 195, zeroToSixty: 3.8, hp: 600, rarity: "Rare", desc: "Ultra-plush grand tourer with handcrafted interior and road presence." },
    Supercars: { aura: 10, morale: 10, speed: 94, topSpeed: 215, zeroToSixty: 3.0, hp: 750, rarity: "Exotic", desc: "Throaty mid-engine exotic sports car that commands attention at every light." },
    Hypercars: { aura: 20, morale: 15, speed: 99, topSpeed: 260, zeroToSixty: 2.3, hp: 1200, rarity: "Collector Grail", desc: "Pinnacle engineering masterpiece; ultra-rare multi-million hypercar." },
    SUVs: { aura: 5, morale: 5, speed: 80, topSpeed: 190, zeroToSixty: 3.6, hp: 650, rarity: "Rare", desc: "Commanding luxury all-terrain SUV for family security, privacy, and power." },
  };

  (Object.keys(store.cars) as Array<keyof EraCarCollection>).forEach((cat) => {
    const list = store.cars[cat] || [];
    const meta = categoryMetaMap[cat] || categoryMetaMap.Economy;

    list.forEach((itemStr, idx) => {
      const { name, price } = parsePriceFromString(itemStr, 40000);
      result.push({
        id: `car_${cat.toLowerCase()}_${idx}_${year < 1980 ? "70s" : year < 2000 ? "90s" : year < 2015 ? "00s" : year < 2025 ? "mod" : "fut"}`,
        name,
        category: cat as any,
        price,
        auraBonus: meta.aura,
        moraleBonus: meta.morale,
        speedRating: meta.speed,
        topSpeedMph: meta.topSpeed,
        zeroToSixtySec: meta.zeroToSixty,
        horsepower: meta.hp,
        rarityTier: meta.rarity,
        description: meta.desc,
      });
    });
  });

  return result;
}

export interface StructuredLuxuryItem {
  id: string;
  name: string;
  category: "Watches" | "Jewelry" | "Fashion" | "FineArt";
  price: number;
  auraBonus: number;
  description: string;
}

export function getEraStructuredLuxuryItems(year: number = 2024): StructuredLuxuryItem[] {
  const store = getEraLifestyleStore(year);
  const result: StructuredLuxuryItem[] = [];

  const categoryMeta: Record<string, { aura: number; desc: string }> = {
    Watches: { aura: 8, desc: "Masterpiece horology timepiece showcasing prestige, heritage, and elite taste." },
    Jewelry: { aura: 6, desc: "Fine handcrafted precious jewelry and bespoke diamond accessories." },
    Fashion: { aura: 5, desc: "Tailored red carpet couture and runway fashion wardrobe." },
    FineArt: { aura: 12, desc: "Museum-grade fine art canvas and iconic contemporary sculpture investment." },
  };

  (["Watches", "Jewelry", "Fashion", "FineArt"] as const).forEach((cat) => {
    const list = (store.luxuryItems as any)[cat] || [];
    const meta = categoryMeta[cat] || { aura: 5, desc: "Luxury Item" };

    list.forEach((itemStr: string, idx: number) => {
      const { name, price } = parsePriceFromString(itemStr, 15000);
      result.push({
        id: `lux_${cat.toLowerCase()}_${idx}_${year < 1980 ? "70s" : year < 2000 ? "90s" : year < 2015 ? "00s" : year < 2025 ? "mod" : "fut"}`,
        name,
        category: cat as any,
        price,
        auraBonus: meta.aura,
        description: meta.desc,
      });
    });
  });

  return result;
}

export interface EraDatingActivity {
  name: string;
  cost: number;
  boost: number;
  description: string;
}

export function getEraDatingActivities(year: number = 2024): EraDatingActivity[] {
  const { wageMod } = getEraEconomicFactors(year);

  if (year < 1980) {
    return [
      { name: "Classic Picturehouse Cinema & Milk Bar", cost: Math.max(80, Math.round(500 * wageMod)), boost: 6, description: "Cozy movie night and retro dining." },
      { name: "Jazz Supper Club & Parisian Bistro Date", cost: Math.max(350, Math.round(2500 * wageMod)), boost: 14, description: "Live saxophone, candlelight, and vintage champagne." },
      { name: "Weekend at Cannes Film Festival & Casino", cost: Math.max(1800, Math.round(18000 * wageMod)), boost: 28, description: "Riviera sun, grand casino gala, and seaside luxury." },
    ];
  }

  if (year < 2000) {
    return [
      { name: "Italian Trattoria & Classic Theatre Night", cost: Math.max(300, Math.round(800 * wageMod)), boost: 6, description: "Traditional candlelit pasta and theatrical performance." },
      { name: "Milan Fashion Show & VIP Afterparty", cost: Math.max(1200, Math.round(4000 * wageMod)), boost: 14, description: "Front-row designer showcase and high-society cocktails." },
      { name: "Monte Carlo Casino Weekend & Helicopter Tour", cost: Math.max(6500, Math.round(25000 * wageMod)), boost: 28, description: "High-roller suite overlooking Monaco marina." },
    ];
  }

  if (year < 2015) {
    return [
      { name: "Private Chef 5-Course Candlelit Dinner", cost: Math.max(800, Math.round(1200 * wageMod)), boost: 6, description: "Intimate gourmet dinner at home with private sommelier." },
      { name: "VIP Red Carpet Movie Premiere & Lounge", cost: Math.max(3000, Math.round(6000 * wageMod)), boost: 14, description: "Paparazzi entrance and private VIP lounge booth." },
      { name: "Ibiza Villa & Private Yacht Charter Escape", cost: Math.max(15000, Math.round(35000 * wageMod)), boost: 28, description: "Sun-drenched Mediterranean luxury cruise." },
    ];
  }

  if (year < 2025) {
    return [
      { name: "Rooftop Michelin-Star Tasting Menu", cost: 1500, boost: 6, description: "Scenic skyline views with multi-course artisanal cuisine." },
      { name: "Supercar Scenic Coastal Tour & Thermal Spa", cost: 7500, boost: 14, description: "Winding coastal mountain roads and private hydro-spa relaxation." },
      { name: "Private Island Retreat by Helicopter", cost: 45000, boost: 28, description: "Ultra-exclusive private island getaway with 24/7 personal staff." },
    ];
  }

  return [
    { name: "Holographic Skydeck Gourmet Dining", cost: 3500, boost: 8, description: "Interactive flavor synthesis with private acoustic sound dome." },
    { name: "Autonomous Hypercar Coastal Grand Tour", cost: 14000, boost: 18, description: "1000hp hybrid coastal drive to a thermal bio-spa." },
    { name: "Sub-Orbital Aurora Flight & Private Island Sanctuary", cost: 85000, boost: 36, description: "Stargazing sub-orbital flight and luxury island retreat." }
  ];
}
