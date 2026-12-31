import { makeUniqueId } from "../utils/uniqueId";
import { formatMoneyRaw } from "../utils/contractFormatter";
import { getCurrency } from "../utils/currency";
import React from "react";
import { JourneyState, CustomPlayer } from "../types";
import {
  Crown,
  CheckCircle2,
  TrendingUp,
  Gem,
  Shield,
  Star,
  Award,
  Building,
  Plane,
  Clock,
  Sparkles,
  Zap,
} from "lucide-react";
import { getEraEconomicFactors } from "../utils/transferEconomics";
import { getEraName } from "../data/lifestyleData";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  setState: React.Dispatch<React.SetStateAction<JourneyState>>;
  setActivePlayer: React.Dispatch<React.SetStateAction<CustomPlayer>>;
  playSound: (sound: string) => void;
  showToast: (msg: string, type: "success" | "warning" | "info") => void;
  completedActions: string[];
  setCompletedActions: React.Dispatch<React.SetStateAction<string[]>>;
}

export const EliteAssetsTab: React.FC<Props> = ({
  player,
  state,
  setState,
  setActivePlayer,
  playSound,
  showToast,
  completedActions,
  setCompletedActions,
}) => {
  const currentYear = state.year || 2024;
  const { feeMod, wageMod } = getEraEconomicFactors(currentYear);
  const eraTitle = getEraName(currentYear);

  const logLifestyleEvent = (title: string, desc: string) => {
    setActivePlayer((p) => {
      if (!p.lifestyle) return p;
      return {
        ...p,
        lifestyle: {
          ...p.lifestyle,
          timeline: [
            ...p.lifestyle.timeline,
            {
              year: state.year,
              type: "lifestyle",
              title,
              description: desc,
            },
          ],
        },
      };
    });
  };

  // Costs dynamically scaled to era economics
  const supercarCost = Math.max(15000, Math.round(450000 * feeMod));
  const psychologistCost = Math.max(18000, Math.round(850000 * wageMod));
  const physioCost = Math.max(45000, Math.round(2500000 * wageMod));
  const trainingComplexCost = Math.max(85000, Math.round(4500000 * feeMod));
  const businessLabelCost = Math.max(250000, Math.round(15000000 * feeMod));
  const mansionCost = Math.max(450000, Math.round(25000000 * feeMod));
  const jetCost = Math.max(850000, Math.round(45000000 * feeMod));
  const rareVaultCost = Math.max(60000, Math.round(3500000 * feeMod));
  const clubOwnershipCost = Math.max(2200000, Math.round(120000000 * feeMod));

  // Era-Authentic Asset Titles & Lore
  const getSupercarMeta = () => {
    if (currentYear < 1980) {
      return {
        title: "Lamborghini Miura & Jaguar E-Type V12",
        desc: "Turn heads at the ground in iconic Italian & British golden-era sports coupés with quad exhaust roar.",
      };
    }
    if (currentYear < 2000) {
      return {
        title: "Ferrari F40 & Testarossa V12",
        desc: "The pinnacle of 80s/90s poster supercars. Twin-turbocharged racing heritage for the matchday commute.",
      };
    }
    if (currentYear < 2015) {
      return {
        title: "Ferrari 458 Italia & Gallardo LP560",
        desc: "Naturally aspirated screaming V8 and V10 exotics parked right outside the players' tunnel.",
      };
    }
    if (currentYear < 2025) {
      return {
        title: "Ferrari SF90 & Lamborghini Revuelto",
        desc: "1,000+ horsepower hybrid hypercars with bespoke carbon weave and aerodynamic active aero.",
      };
    }
    return {
      title: "Bugatti Tourbillon V16 & Rimac Nevera Time Attack",
      desc: "1,800+ hp quad-motor & hybrid hypercars with aerodynamic morphing wings and 0-60 in 1.9 seconds.",
    };
  };

  const getTransportMeta = () => {
    if (currentYear < 1980) {
      return {
        title: "Twin-Engine Beechcraft King Air & Riva Yacht",
        desc: "Fly privately to European fixtures or cruise the Mediterranean aboard a mahogany-hulled Riva Aquarama.",
      };
    }
    if (currentYear < 2000) {
      return {
        title: "Learjet 35 Jet & Sunseeker Predator Yacht",
        desc: "Transcontinental private jet and 60ft British performance yacht for weekend Monaco escapes.",
      };
    }
    if (currentYear < 2015) {
      return {
        title: "Bombardier Challenger 300 & Mega Yacht",
        desc: "Super-midsize business jet and tri-deck yacht with jacuzzi to eliminate commercial travel fatigue.",
      };
    }
    if (currentYear < 2025) {
      return {
        title: "Gulfstream G650ER Jet & 65m Benetti Yacht",
        desc: "Intercontinental ultra-long-range jet cruising Mach 0.90, paired with a custom superyacht and helipad.",
      };
    }
    return {
      title: "Boom Supersonic Mach 1.7 Jet & 85m Hydrogen Gigayacht",
      desc: "Mach 1.7 supersonic private jet and zero-emission hydrogen mega-yacht with onboard cryogenic health spa.",
    };
  };

  const getPhysioMeta = () => {
    if (currentYear < 1980) {
      return {
        title: "Master Masseur & Mineral Hydrotherapy Unit",
        desc: "Dedicated personal masseurs, thermal hot-cold hydro-baths, and orthopedic specialists on private retainer.",
      };
    }
    if (currentYear < 2000) {
      return {
        title: "Private European Physio & Chiropractic Unit",
        desc: "Personal sports medicine team utilizing early ultrasound therapy, electro-stimulation, and deep tissue rehabilitation.",
      };
    }
    if (currentYear < 2015) {
      return {
        title: "Personal Sports Medicine Physio & Biomechanics Coach",
        desc: "High-level biomechanical motion capture, muscle activation therapy, and elite bespoke nutrition.",
      };
    }
    if (currentYear < 2025) {
      return {
        title: "Cryo Pods, Hyperbaric Chambers & Bio-Physio",
        desc: "Sub-zero recovery chambers, hyperbaric oxygen therapy, and cellular muscle regeneration specialists.",
      };
    }
    return {
      title: "Quantum Cellular Regeneration & AI Bio-Optima Lab",
      desc: "Infrared quantum magnetic resonance pods, cellular gene repair protocols, and AI metabolic monitoring.",
    };
  };

  const getComplexMeta = () => {
    if (currentYear < 1980) {
      return {
        title: "Private Floodlit Grass Pitch & Stables",
        desc: "Championship grass pitch with floodlights and private gymnasium built on your estate grounds.",
      };
    }
    if (currentYear < 2000) {
      return {
        title: "Private Pro Turf with Electronic Scoreboard",
        desc: "Full-sized regulation turf pitch, hardcourt tennis court, and indoor training mezzanine.",
      };
    }
    if (currentYear < 2015) {
      return {
        title: "FIFA Grass Pitch & High-Tech Recovery Mezzanine",
        desc: "Regulation turf with laser alignment, automated ball rebounders, and sports science analysis station.",
      };
    }
    if (currentYear < 2025) {
      return {
        title: "Smart Pitch with AI GPS & Automated Ball Feeders",
        desc: "FIFA-standard hybrid pitch equipped with optical tracking cameras, automated target drills, and bio-sensors.",
      };
    }
    return {
      title: "AI Smart-Turf Pitch with Robotic Defenders & VR Holo-Dome",
      desc: "Dynamic friction smart-turf with robotic agile defenders simulating matchday high-press tactics.",
    };
  };

  const getBusinessMeta = () => {
    if (currentYear < 1980) {
      return {
        title: "Sporting Goods & Boot Manufacturing Brand",
        desc: "Own your branded leather football boots and sporting goods line distributed in high-street shops.",
      };
    }
    if (currentYear < 2000) {
      return {
        title: "Milan Luxury Fashion Boutique & Label",
        desc: "Launch an internationally acclaimed designer fashion label and exclusive Milan flagship showroom.",
      };
    }
    if (currentYear < 2015) {
      return {
        title: "Global Streetwear & Lifestyle Apparel Brand",
        desc: "Global lifestyle streetwear brand with direct-to-consumer online distribution and celebrity ambassadors.",
      };
    }
    if (currentYear < 2025) {
      return {
        title: "Sports Tech AI & Global Media Production Hub",
        desc: "Computer-vision scouting platform and multi-channel sports entertainment studio reaching millions.",
      };
    }
    return {
      title: "Neural Sports Interface & Global Clean Energy Venture",
      desc: "Pioneering athletic neural stimulation tech and modular fusion infrastructure holdings.",
    };
  };

  const getMansionMeta = () => {
    if (currentYear < 1980) {
      return {
        title: "French Riviera Country Chateâu & Orchard",
        desc: "Historic Mediterranean estate with private vineyards, swimming pool, and sweeping sea views.",
      };
    }
    if (currentYear < 2000) {
      return {
        title: "Cheshire Gated Mansion & Swimming Palace",
        desc: "High-security luxury compound with indoor heated swimming pool, 6-car vault, and landscaped gardens.",
      };
    }
    if (currentYear < 2015) {
      return {
        title: "La Finca Designer Villa & Spa Complex",
        desc: "Gated celebrity mansion in Madrid with indoor infinity pools, private cinema, and guest lodge.",
      };
    }
    if (currentYear < 2025) {
      return {
        title: "Monaco Glass Sky-Palace & Waterfront Villa",
        desc: "Tax-free sovereign state residence with private harbor mooring, rooftop helipad, and panoramic bay views.",
      };
    }
    return {
      title: "Orbital-Connected Private Island Sovereign Compound",
      desc: "Sovereign private island retreat with eVTOL drone hangar, stadium, and zero-emission solar glass palace.",
    };
  };

  const getVaultMeta = () => {
    if (currentYear < 1980) {
      return {
        title: "Vintage Horology Vault: Rolex 1680 & AP 5402",
        desc: "Rare vintage 'Red' Submariner, Audemars Piguet Royal Oak Jumbo 5402, and solid gold signet rings.",
      };
    }
    if (currentYear < 2000) {
      return {
        title: "Golden Horology Vault: Daytona Zenith & Patek",
        desc: "Rolex Daytona Zenith 16520, Patek Philippe Golden Ellipse, and heavy platinum diamond link necklaces.",
      };
    }
    if (currentYear < 2015) {
      return {
        title: "Iconic Watch Vault: Hublot Big Bang & RM 005",
        desc: "Hublot Big Bang Ceramic, Audemars Piguet Offshore Volcano, and early Richard Mille tourbillons.",
      };
    }
    if (currentYear < 2025) {
      return {
        title: "Haute Horlogerie Vault: Richard Mille & Tourbillons",
        desc: "Richard Mille RM 11-03 Flyback, Patek 5711/1R, and Jacob & Co Astronomia Tourbillon with VVS diamonds.",
      };
    }
    return {
      title: "Grail Timepiece Vault: RM UP-01 Ultraflat & Patek 6300G",
      desc: "Richard Mille RM UP-01 Ferrari Ultraflat, Patek Philippe Grandmaster Chime, and Refik Anadol digital masterpieces.",
    };
  };

  const supercarMeta = getSupercarMeta();
  const transportMeta = getTransportMeta();
  const physioMeta = getPhysioMeta();
  const complexMeta = getComplexMeta();
  const businessMeta = getBusinessMeta();
  const mansionMeta = getMansionMeta();
  const vaultMeta = getVaultMeta();

  const assets = [
    {
      id: "luxury_supercar",
      title: supercarMeta.title,
      desc: supercarMeta.desc,
      cost: supercarCost,
      icon: <Gem className="w-5 h-5 text-amber-500" />,
      effect: "+12 Morale, +8 Aura",
      action: () => {
        setState((s) => ({
          ...s,
          money: (s.money || 0) - supercarCost,
          morale: Math.min(100, (s.morale || 50) + 12),
          aura: Math.min(100, (s.aura || 0) + 8),
          investments: [...(s.investments || []), "luxury_supercar"],
        }));
        setActivePlayer((p) => {
          if (!p.lifestyle) return p;
          return {
            ...p,
            lifestyle: {
              ...p.lifestyle,
              cars: [...(p.lifestyle.cars || []), supercarMeta.title],
            },
          };
        });
        logLifestyleEvent(supercarMeta.title, `Purchased ${supercarMeta.title} for $${supercarCost.toLocaleString()}.`);
      },
    },
    {
      id: "sports_psychologist",
      title: currentYear < 1990 ? "Club Legend Tactics & Mindset Mentor" : "Elite Neuro-Performance Mindset Team",
      desc: "Private mindset conditioning squad on 24/7 retainer to maintain supreme ice-cold composure under intense cup finals pressure.",
      cost: psychologistCost,
      icon: <Star className="w-5 h-5 text-amber-500" />,
      effect: "+8 Composure, +8 Positioning, +5 Morale",
      action: () => {
        setState((s) => ({
          ...s,
          money: (s.money || 0) - psychologistCost,
          morale: Math.min(100, (s.morale || 50) + 5),
          investments: [...(s.investments || []), "sports_psychologist"],
        }));
        setActivePlayer((p) => {
          const newAttrs = { ...p.attributes };
          newAttrs.composure = Math.min(99, (newAttrs.composure || 0) + 8);
          newAttrs.positioning = Math.min(99, (newAttrs.positioning || 0) + 8);
          const lifestyle = p.lifestyle
            ? {
                ...p.lifestyle,
                staff: [...(p.lifestyle.staff || []), "Elite Mindset Specialist"],
                timeline: [
                  ...p.lifestyle.timeline,
                  {
                    year: state.year,
                    type: "lifestyle" as const,
                    title: "Mindset Specialist On Retainer",
                    description: `Retained an elite mindset coaching team for $${psychologistCost.toLocaleString()}.`,
                  },
                ],
              }
            : p.lifestyle;
          return { ...p, attributes: newAttrs, lifestyle };
        });
      },
    },
    {
      id: "personal_physio_team",
      title: physioMeta.title,
      desc: physioMeta.desc,
      cost: physioCost,
      icon: <Shield className="w-5 h-5 text-amber-500" />,
      effect: "+5 Stamina, +4 Pace, -40% Injury Probability",
      action: () => {
        setState((s) => ({
          ...s,
          money: (s.money || 0) - physioCost,
          investments: [...(s.investments || []), "personal_physio_team"],
        }));
        setActivePlayer((p) => {
          const newAttrs = { ...p.attributes };
          newAttrs.stamina = Math.min(99, (newAttrs.stamina || 0) + 5);
          newAttrs.pace = Math.min(99, (newAttrs.pace || 0) + 4);
          newAttrs.acceleration = Math.min(99, (newAttrs.acceleration || 0) + 4);
          const lifestyle = p.lifestyle
            ? {
                ...p.lifestyle,
                staff: [...(p.lifestyle.staff || []), "Personal Physio Team"],
                timeline: [
                  ...p.lifestyle.timeline,
                  {
                    year: state.year,
                    type: "lifestyle" as const,
                    title: "Private Physio & Recovery Unit",
                    description: `Commissioned a dedicated physical recovery lab for $${physioCost.toLocaleString()}.`,
                  },
                ],
              }
            : p.lifestyle;
          return { ...p, attributes: newAttrs, lifestyle };
        });
      },
    },
    {
      id: "private_training_complex",
      title: complexMeta.title,
      desc: complexMeta.desc,
      cost: trainingComplexCost,
      icon: <Award className="w-5 h-5 text-amber-500" />,
      effect: "+5 Finishing, +5 Ball Control, +5 Passing",
      action: () => {
        setState((s) => ({
          ...s,
          money: (s.money || 0) - trainingComplexCost,
          investments: [...(s.investments || []), "private_training_complex"],
        }));
        setActivePlayer((p) => {
          const newAttrs = { ...p.attributes };
          newAttrs.finishing = Math.min(99, (newAttrs.finishing || 0) + 5);
          newAttrs.ballControl = Math.min(99, (newAttrs.ballControl || 0) + 5);
          newAttrs.dribbling = Math.min(99, (newAttrs.dribbling || 0) + 5);
          newAttrs.passing = Math.min(99, (newAttrs.passing || 0) + 5);
          const lifestyle = p.lifestyle
            ? {
                ...p.lifestyle,
                timeline: [
                  ...p.lifestyle.timeline,
                  {
                    year: state.year,
                    type: "lifestyle" as const,
                    title: "Private Complex Constructed",
                    description: `Constructed private training facilities for $${trainingComplexCost.toLocaleString()}.`,
                  },
                ],
              }
            : p.lifestyle;
          return { ...p, attributes: newAttrs, lifestyle };
        });
      },
    },
    {
      id: "fashion_label",
      title: businessMeta.title,
      desc: businessMeta.desc,
      cost: businessLabelCost,
      icon: <Crown className="w-5 h-5 text-amber-500" />,
      effect: "+25 Reputation, +15 Aura, +Passive Dividends",
      action: () => {
        const annualReturn = Math.round(businessLabelCost * 0.12);
        setState((s) => ({
          ...s,
          money: (s.money || 0) - businessLabelCost,
          reputation: Math.min(100, (s.reputation || 50) + 25),
          aura: Math.min(100, (s.aura || 0) + 15),
          investments: [...(s.investments || []), "fashion_label"],
        }));
        setActivePlayer((p) => {
          if (!p.lifestyle) return p;
          return {
            ...p,
            lifestyle: {
              ...p.lifestyle,
              businesses: [
                ...p.lifestyle.businesses,
                {
                  id: makeUniqueId("business"),
                  name: businessMeta.title,
                  type: "Commercial",
                  status: "active",
                  incomePerSeason: annualReturn,
                  cost: businessLabelCost,
                },
              ],
              timeline: [
                ...p.lifestyle.timeline,
                {
                  year: state.year,
                  type: "lifestyle",
                  title: "Commercial Enterprise Founded",
                  description: `Launched ${businessMeta.title} with an initial investment of $${businessLabelCost.toLocaleString()}.`,
                },
              ],
            },
          };
        });
      },
    },
    {
      id: "monaco_mansion",
      title: mansionMeta.title,
      desc: mansionMeta.desc,
      cost: mansionCost,
      icon: <Building className="w-5 h-5 text-amber-500" />,
      effect: "+20 Aura, +15 Reputation, +20 Family Happiness",
      action: () => {
        setState((s) => ({
          ...s,
          money: (s.money || 0) - mansionCost,
          aura: Math.min(100, (s.aura || 0) + 20),
          reputation: Math.min(100, (s.reputation || 50) + 15),
          investments: [...(s.investments || []), "monaco_mansion"],
        }));
        setActivePlayer((p) => {
          if (!p.lifestyle) return p;
          return {
            ...p,
            lifestyle: {
              ...p.lifestyle,
              home: {
                name: mansionMeta.title,
                tier: "Elite",
                upgrades: ["Wine Cellar", "Private Gym", "Swimming Pool"],
              },
              timeline: [
                ...p.lifestyle.timeline,
                {
                  year: state.year,
                  type: "lifestyle",
                  title: "Estate Acquired",
                  description: `Acquired ${mansionMeta.title} for $${mansionCost.toLocaleString()}.`,
                },
              ],
            },
          };
        });
      },
    },
    {
      id: "private_jet",
      title: transportMeta.title,
      desc: transportMeta.desc,
      cost: jetCost,
      icon: <Plane className="w-5 h-5 text-amber-500" />,
      effect: "+25 Fitness, +18 Aura, Zero Travel Fatigue",
      action: () => {
        setState((s) => ({
          ...s,
          money: (s.money || 0) - jetCost,
          fitness: Math.min(100, (s.fitness || 80) + 25),
          aura: Math.min(100, (s.aura || 0) + 18),
          investments: [...(s.investments || []), "private_jet"],
        }));
        setActivePlayer((p) => {
          if (!p.lifestyle) return p;
          return {
            ...p,
            lifestyle: {
              ...p.lifestyle,
              transport: [...p.lifestyle.transport, transportMeta.title],
              timeline: [
                ...p.lifestyle.timeline,
                {
                  year: state.year,
                  type: "lifestyle",
                  title: "Private Transport Commissioned",
                  description: `Acquired ${transportMeta.title} for $${jetCost.toLocaleString()}.`,
                },
              ],
            },
          };
        });
      },
    },
    {
      id: "rare_horology_vault",
      title: vaultMeta.title,
      desc: vaultMeta.desc,
      cost: rareVaultCost,
      icon: <Clock className="w-5 h-5 text-amber-500" />,
      effect: "+15 Aura, +10 Media Charisma, +Asset Value",
      action: () => {
        setState((s) => ({
          ...s,
          money: (s.money || 0) - rareVaultCost,
          aura: Math.min(100, (s.aura || 0) + 15),
          investments: [...(s.investments || []), "rare_horology_vault"],
        }));
        setActivePlayer((p) => {
          if (!p.lifestyle) return p;
          return {
            ...p,
            lifestyle: {
              ...p.lifestyle,
              luxuryItems: [...(p.lifestyle.luxuryItems || []), vaultMeta.title],
              timeline: [
                ...p.lifestyle.timeline,
                {
                  year: state.year,
                  type: "lifestyle",
                  title: "Haute Horlogerie Vault Built",
                  description: `Acquired rare historic timepiece collection for $${rareVaultCost.toLocaleString()}.`,
                },
              ],
            },
          };
        });
      },
    },
    {
      id: "football_club",
      title: "Majority Professional Club Takeover",
      desc: "Acquire majority controlling stake of a professional football club to forge an everlasting sports dynasty.",
      cost: clubOwnershipCost,
      icon: <Building className="w-5 h-5 text-amber-500" />,
      effect: "Legendary Empire, +35 Aura, +Annual Club Dividends",
      action: () => {
        const clubDividends = Math.round(clubOwnershipCost * 0.08);
        setState((s) => ({
          ...s,
          money: (s.money || 0) - clubOwnershipCost,
          aura: Math.min(100, (s.aura || 0) + 35),
          investments: [...(s.investments || []), "football_club"],
        }));
        setActivePlayer((p) => {
          if (!p.lifestyle) return p;
          return {
            ...p,
            lifestyle: {
              ...p.lifestyle,
              businesses: [
                ...p.lifestyle.businesses,
                {
                  id: makeUniqueId("club"),
                  name: "Majority Owned Football Club",
                  type: "Sports Franchise",
                  status: "active",
                  incomePerSeason: clubDividends,
                  cost: clubOwnershipCost,
                },
              ],
              timeline: [
                ...p.lifestyle.timeline,
                {
                  year: state.year,
                  type: "lifestyle",
                  title: "Football Club Takeover",
                  description: `Completed majority takeover of a professional football club for $${clubOwnershipCost.toLocaleString()}.`,
                },
              ],
            },
          };
        });
      },
    },
  ];

  return (
    <div className="space-y-4 animate-slideUp">
      {/* Era Header & Overview */}
      <div className="paper-bg p-5 rounded-md border border-[var(--border-color)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-bold text-amber-600 text-lg flex items-center gap-2">
              <Crown className="w-5 h-5" /> Elite Assets & Global Empire
            </h4>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-600 border border-amber-500/30">
              {eraTitle}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Assets, vehicles, recovery facilities, and commercial empires authentic to your active career era.
          </p>
        </div>
        <div className="text-left md:text-right">
          <p className="text-[10px] text-[var(--text-faint)] font-mono font-bold uppercase tracking-wider mb-0.5">
            AVAILABLE FUNDS
          </p>
          <div className="text-2xl font-black text-emerald-600 font-mono">
            {formatMoneyRaw(state.money || 0)}
          </div>
        </div>
      </div>

      {/* Grid of Era-Calibrated Assets */}
      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4.5">
        {assets.map((asset) => {
          const isPurchased = (state.investments || []).includes(asset.id);
          const canAfford = (state.money || 0) >= asset.cost;

          return (
            <div
              key={asset.id}
              className={`p-5 rounded-sm border flex flex-col justify-between transition-all ${
                isPurchased
                  ? "paper-bg border-[var(--border-color)] opacity-75"
                  : "paper-bg border-[var(--border-color)] hover:border-amber-500/50"
              }`}
            >
              <div className="mb-4">
                <div className="flex justify-between items-start mb-2">
                  <h5 className="font-bold text-sm text-[var(--text-secondary)] flex items-center gap-2">
                    {asset.icon} {asset.title}
                  </h5>
                </div>
                <p className="text-xs text-[var(--text-muted)] mb-3 leading-relaxed">
                  {asset.desc}
                </p>
                <div className="inline-block px-2 py-1 rounded paper-darker text-[10px] text-amber-600 font-bold tracking-wider uppercase">
                  {asset.effect}
                </div>
              </div>

              <div className="flex items-center justify-between mt-auto pt-3 border-t border-[var(--border-color)]/60">
                <div className="font-mono font-bold text-emerald-600 text-sm">
                  {formatMoneyRaw(asset.cost)}
                </div>
                <button
                  disabled={isPurchased || !canAfford}
                  onClick={() => {
                    playSound(asset.cost >= 5000000 ? "trophy" : "milestone");
                    asset.action();
                    showToast(`Acquired ${asset.title}!`, "success");
                  }}
                  className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                    isPurchased
                      ? "paper-darker text-[var(--text-faint)] border border-[var(--border-color)]"
                      : canAfford
                      ? "bg-amber-600 hover:bg-amber-500 text-white shadow-sm cursor-pointer"
                      : "paper-darker text-[var(--text-faint)] cursor-not-allowed border border-[var(--border-color)]"
                  }`}
                >
                  {isPurchased ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Acquired
                    </>
                  ) : canAfford ? (
                    "Acquire Asset"
                  ) : (
                    "Insufficient Funds"
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
