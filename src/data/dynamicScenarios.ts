import { formatMoneyRaw } from "../utils/contractFormatter";
import { getCurrency } from "../utils/currency";
import { CustomPlayer, JourneyState, Club, Manager } from "../types";
import { CLUBS } from "./db";
import { sample, MANAGERS } from "../engine/SimulationEngine";

// Extra databases for procedural narratives
const JOURNALISTS = [
  "Fabrizio Romano",
  "David Ornstein",
  "Gianluca Di Marzio",
  "Gerard Romero",
  "Julien Laurens",
];
export const getEraMediaOutlets = (year: number) => {
  if (year < 1980) return ["Local Newspaper", "Gazzetta dello Sport", "L'Equipe", "Marca", "Radio Broadcast", "The Sun"];
  if (year < 2000) return ["Match of the Day", "Football Italia", "Teletext Feature", "MTV Sports", "Kicker", "Don Balon"];
  if (year < 2010) return ["Sky Sports Sunday Supplement", "Soccer AM", "GQ Magazine", "FourFourTwo", "BBC Sport"];
  return ["The Overlap / Stick to Football", "CBS Sports Golazo", "Hot Ones", "Twitch Stream (IShowSpeed/Kai Cenat)", "Fabrizio Romano Exclusive", "Netflix Documentary Series", "Amazon Prime Doc", "Piers Morgan Uncensored", "The Athletic"];
};

export const getEraSponsors = (year: number) => {
  if (year < 1980) return ["Puma (Puma King)", "Adidas (Copa Mundial)", "Diadora", "Umbro", "Gola", "Mitre", "Jägermeister", "Admiral", "Le Coq Sportif", "Kappa"];
  if (year < 2000) return ["Nike (Tiempo/Mercurial)", "Adidas (Predator)", "Reebok", "Lotto", "Kappa", "Mizuno", "Asics", "JVC", "Pepsi", "Coca-Cola", "Sharp", "Pirelli", "Sony", "Umbro", "Fila"];
  if (year < 2010) return ["Nike (Joga Bonito/T90)", "Adidas (F50)", "Puma (v1.06)", "Umbro", "EA Sports (FIFA Cover)", "Konami (PES Cover)", "Gillette", "Pepsi", "Carlsberg", "O2", "Vodafone", "Samsung", "AIG", "Bwin"];
  return ["Nike (Phantom/Mercurial)", "Adidas (X/Nemeziz)", "Puma (Future/Ultra)", "New Balance", "Under Armour", "Skechers", "EA Sports FC", "Beats by Dre", "Crypto.com", "Binance", "Sorare", "Prime Hydration", "Red Bull", "Rolex", "Hublot", "TAG Heuer", "Spotify", "Spotify (Drake/Rosalia Kit)", "Socios"];
};

const TEAMMATE_FIRSTS = [
  "Marcus",
  "Kylian",
  "Erling",
  "Bukayo",
  "Jude",
  "Virgil",
  "Mohamed",
  "Bruno",
  "Luka",
  "Antoine",
  "Lucas",
  "Leandro",
  "Serge",
  "Mateo",
  "Enzo",
  "Alvaro",
  "Theo",
  "Joao",
];
const TEAMMATE_LASTS = [
  "Rashford",
  "Mbappe",
  "Haaland",
  "Saka",
  "Bellingham",
  "van Dijk",
  "Salah",
  "Fernandes",
  "Modric",
  "Griezmann",
  "Silva",
  "Gomez",
  "Mendes",
  "Nunez",
  "Alvarez",
  "Tevez",
  "Guedes",
  "Pinto",
];

const LUXURY_BRANDS = [
  "Rolex",
  "Hublot",
  "Balenciaga",
  "Gucci",
  "Prada",
  "Audemars Piguet",
];
const CRYPTO_STARTUPS = [
  "AeroToken",
  "ApexDAO",
  "BullRun NFT",
  "CoreChain Finance",
  "GoalHash Crypto",
];

// Helper to generate a random football teammate or rival name
const getTeammateName = (): string => {
  const f = TEAMMATE_FIRSTS[Math.floor(Math.random() * TEAMMATE_FIRSTS.length)];
  const l = TEAMMATE_LASTS[Math.floor(Math.random() * TEAMMATE_LASTS.length)];
  return `${f} ${l}`;
};

// Interface for choices returned
export interface JourneyChoice {
  text: string;
  effectText: string;
  onChoose: (state: JourneyState) => JourneyState;
  riskReward?: "Safe & Steady" | "High Risk / High Reward" | "Calculated Ambition" | "Controversial & Bold" | "Selfless Leadership";
  tag?: string;
  category?: string;
  agentCounsel?: string;
}

export interface JourneyScenario {
  id: string;
  title: string;
  description: string;
  imageType:
    | "press"
    | "dressing_room"
    | "pitch"
    | "manager"
    | "transfer"
    | "social"
    | "medical"
    | "training"
    | "contract"
    | "media";
  category?: "Tactical Dilemma" | "Locker Room & Chemistry" | "Manager Relationship" | "Media & Press Headline" | "Agent & Boardroom" | "Personal Lifestyle & Ethics" | "Sponsor & Commercial" | "Training & Physicality";
  urgency?: "Normal" | "Crucial" | "Controversial" | "High Stakes";
  contextPill?: string;
  choices: JourneyChoice[];
  customData?: any;
}

export const generateVastDynamicScenario = (
  player: CustomPlayer,
  state: JourneyState,
): JourneyScenario => {
  const teammate = getTeammateName();
  const journalist =
    JOURNALISTS[Math.floor(Math.random() * JOURNALISTS.length)];
  const eraMedia = getEraMediaOutlets(state.year);
  const media = eraMedia[Math.floor(Math.random() * eraMedia.length)];
  const eraSponsors = getEraSponsors(state.year);
  const sponsor = eraSponsors[Math.floor(Math.random() * eraSponsors.length)];
  const luxury =
    LUXURY_BRANDS[Math.floor(Math.random() * LUXURY_BRANDS.length)];
  const crypto =
    CRYPTO_STARTUPS[Math.floor(Math.random() * CRYPTO_STARTUPS.length)];

  // Determine player position context
  const position = player.position || "Forward";

  // Categories pool which dynamically filter based on state context
  const categories: (() => JourneyScenario)[] = [];

  
  // CATEGORY X: PLAYSTYLE EVOLUTION (Age 30-32)
  if (state.age >= 30 && state.age <= 32 && !state.hasEvolvedPlaystyle) {
    categories.push(() => {
      const isWinger = ["LW", "RW", "LM", "RM"].includes(position);
      const isStriker = ["ST", "CF"].includes(position);
      const isMidfielder = ["CM", "CAM", "AM"].includes(position);
      
      const choices: JourneyChoice[] = [];

      if (isWinger || isStriker) {
        choices.push({
          text: `Drop Deeper (Playmaker/CAM)`,
          effectText: `Evolve into a Playmaker. -15 Pace/Agility, +15 Passing/Vision. Position -> CAM.`,
          onChoose: (s) => ({
            ...s,
            hasEvolvedPlaystyle: true,
            historyEvents: [...s.historyEvents, `Evolved playstyle to a deeper Playmaking role to extend career longevity.`],
            latestScenarioOutcome: `🧠 REINVENTION: You've adapted your game. You are now a Central Attacking Midfielder, orchestrating attacks rather than relying on pure pace.`,
            playstyleEvolution: {
              newPosition: "CAM",
              adjustments: {
                pace: -15, acceleration: -15, agility: -10,
                passing: 15, vision: 15, composure: 10
              }
            }
          } as any)
        });
      }

      if (isWinger || isMidfielder || isStriker) {
        choices.push({
          text: `Move Central & Higher (Pure Poacher/ST)`,
          effectText: `Evolve into a Poacher. -10 Pace/Stamina, +15 Finishing/Positioning. Position -> ST.`,
          onChoose: (s) => ({
            ...s,
            hasEvolvedPlaystyle: true,
            historyEvents: [...s.historyEvents, `Evolved playstyle to a Poacher to conserve energy and focus purely on finishing.`],
            latestScenarioOutcome: `🎯 REINVENTION: You've moved centrally to become a pure finisher, extending your career at the cost of mobility.`,
            playstyleEvolution: {
              newPosition: "ST",
              adjustments: {
                pace: -10, stamina: -15, acceleration: -10,
                finishing: 15, positioning: 15, heading: 10
              }
            }
          } as any)
        });
      }

      if (isStriker) {
        choices.push({
          text: `Bulldozer / Target Man`,
          effectText: `Evolve into a Target Man. -10 Pace/Agility, +15 Strength/Heading. Position -> ST.`,
          onChoose: (s) => ({
            ...s,
            hasEvolvedPlaystyle: true,
            historyEvents: [...s.historyEvents, `Evolved playstyle to a Target Man, using strength and hold-up play.`],
            latestScenarioOutcome: `🧱 REINVENTION: You've bulked up to become a classic Target Man. Defenders bounce off you as you hold up play.`,
            playstyleEvolution: {
              newPosition: "ST",
              adjustments: {
                pace: -15, agility: -10, jumping: 10,
                strength: 15, heading: 15
              }
            }
          } as any)
        });
      }

      choices.push({
        text: `Refuse to adapt. Play my natural game.`,
        effectText: `Maintain current style. Risk faster physical decline as you age.`,
        onChoose: (s) => ({
          ...s,
          hasEvolvedPlaystyle: true,
          historyEvents: [...s.historyEvents, `Refused to adapt playstyle, relying on natural physical attributes despite aging.`],
          latestScenarioOutcome: `🏃 REJECTION: You decided to stick to what you know. Your body might not thank you later.`
        })
      });

      return {
        id: "dyn_playstyle_evolution",
        title: "🧠 The Veteran's Crossroad: Reinvention",
        description: `The media notes you've lost a step. Analysts say your current playstyle is unsustainable as you age. You are at a turning point in your career. How will you adapt your game to survive at the elite level?`,
        imageType: "training",
        choices: choices
      };
    });
  }
  
  
  // IMMERSION: THE WONDERKID APPRENTICE (Age 28+)
  if (state.age >= 28 && !state.historyEvents.some(e => e.includes("wonderkid apprentice"))) {
    categories.push(() => {
      const wonderkidName = "El Niño Prodigio";
      return {
        id: "dyn_wonderkid_apprentice",
        title: "👶 The New Wonderkid",
        description: `The club has just broken the transfer record for a 17-year-old wonderkid, ${wonderkidName}, who plays in your exact position. The media is calling him "your replacement." How do you handle this?`,
        imageType: "training",
        choices: [
          {
            text: `Mentor him. Take him under your wing.`,
            effectText: `+25 Aura, +20 Teammates Chem, -5 Pace/Stamina (Time spent mentoring), creates a lasting legacy.`,
            onChoose: (s) => ({
              ...s,
              aura: Math.min(100, (s.aura || 0) + 25),
              teammatesRel: Math.min(100, s.teammatesRel + 20),
              historyEvents: [...s.historyEvents, `Mentored the wonderkid apprentice, securing a lasting legacy at the club.`],
              latestScenarioOutcome: `🤝 MENTOR: You took the kid under your wing. He respects you endlessly, and the squad chemistry is sky-high, though the extra sessions took a slight toll on your legs.`,
              playstyleEvolution: {
                adjustments: {
                  pace: -5, stamina: -5
                }
              }
            } as any)
          },
          {
            text: `Freeze him out. Show him who's boss.`,
            effectText: `+15 Form/Motivation, -25 Teammates Chem, -15 Manager Trust.`,
            onChoose: (s) => ({
              ...s,
              teammatesRel: Math.max(0, s.teammatesRel - 25),
              managerRel: Math.max(0, s.managerRel - 15),
              morale: Math.min(100, s.morale + 15),
              historyEvents: [...s.historyEvents, `Froze out the new wonderkid apprentice to protect your spot in the starting XI.`],
              latestScenarioOutcome: `🧊 ICE COLD: You ignored him in training and refused to pass to him in matches. You kept your spot, but the dressing room thinks you're selfish.`
            } as any)
          },
          {
            text: `Demand the board loan him out immediately.`,
            effectText: `Requires High Aura/Clout. 50% chance they agree, 50% chance they tell you you're next.`,
            onChoose: (s) => {
              if (Math.random() < ((s.aura || 50) / 100)) {
                return {
                  ...s,
                  managerRel: Math.max(0, s.managerRel - 10),
                  historyEvents: [...s.historyEvents, `Used your influence to force the club to loan out the wonderkid apprentice.`],
                  latestScenarioOutcome: `✈️ EXILED: The board listened to your demands. The kid is gone on loan, and the kingdom is yours. The manager isn't thrilled about your power play, though.`
                } as any;
              } else {
                return {
                  ...s,
                  managerRel: Math.max(0, s.managerRel - 30),
                  teammatesRel: Math.max(0, s.teammatesRel - 20),
                  morale: Math.max(0, s.morale - 25),
                  historyEvents: [...s.historyEvents, `Tried to force out the wonderkid apprentice but the board backed the youngster.`],
                  latestScenarioOutcome: `❌ POWER GRAB FAILED: The board told you that HE is the future, not you. You've been benched for the next 3 matches.`
                } as any;
              }
            }
          }
        ]
      };
    });
  }

  // IMMERSION: BILLIONAIRE TAKEOVER
  if (state.age <= 34 && state.club && state.club.tier >= 2 && !state.historyEvents.some(e => e.includes("billionaire takeover"))) {
    categories.push(() => {
      const ownerName = "Sheikh Al-Fahad";
      return {
        id: "dyn_billionaire_takeover",
        title: "🚁 Billionaire Club Takeover",
        description: `Breaking News! Your club has been purchased by a billionaire consortium led by ${ownerName}. They have promised unlimited funds. The new owner calls you into his office and asks for your vision for the club.`,
        imageType: "contract",
        choices: [
          {
            text: `"Build a super-team. Sign the best players in the world."`,
            effectText: `Club upgrades to Tier 1 instantly. You might face extreme competition for your spot. -10 Manager Trust.`,
            onChoose: (s) => ({
              ...s,
              club: {
                ...s.club,
                tier: 1,
                reputation: 95
              },
              managerRel: Math.max(0, s.managerRel - 10),
              historyEvents: [...s.historyEvents, `Advised the new billionaire owner to build a Galactico super-team.`],
              latestScenarioOutcome: `🌍 GALACTICOS: The owner loved your ambition. He sacked the sporting director and immediately spent £300M. The club is now an elite powerhouse, but you better perform, or you'll be replaced.`
            } as any)
          },
          {
            text: `"Invest in the academy and facilities. Sustainable growth."`,
            effectText: `+20 Fans Relation, +15 Manager Trust, Club reputation slowly grows.`,
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 20),
              managerRel: Math.min(100, s.managerRel + 15),
              historyEvents: [...s.historyEvents, `Advised the new billionaire owner to invest in youth and infrastructure.`],
              latestScenarioOutcome: `🏗️ THE PROJECT: The owner agreed to build a sustainable dynasty. Fans love your commitment to the club's soul. The manager is relieved he won't have to manage 15 divas.`
            } as any)
          },
          {
            text: `"Give me a massive contract extension, or I leave."`,
            effectText: `High risk greedy move. Massive wage boost if successful, transfer listed if failed.`,
            onChoose: (s) => {
              if (Math.random() < 0.5) {
                return {
                  ...s,
                  currentWage: (s.currentWage || 50) * 3,
                  fansRel: Math.max(0, s.fansRel - 20),
                  historyEvents: [...s.historyEvents, `Leveraged the billionaire takeover to secure a massive 3x wage increase.`],
                  latestScenarioOutcome: `💰 SECURED THE BAG: The owner didn't want to lose the star player on day one. Your wages have been tripled! The fans are calling you a mercenary, though.`
                } as any;
              } else {
                return {
                  ...s,
                  managerRel: 0,
                  fansRel: Math.max(0, s.fansRel - 40),
                  isForcingTransfer: true,
                  historyEvents: [...s.historyEvents, `Demanded a massive contract from the new owner and was transfer listed for greed.`],
                  latestScenarioOutcome: `🚪 TRANSFER LISTED: The billionaire laughed in your face and told the press about your greed. You are forcing a transfer immediately.`
                } as any;
              }
            }
          }
        ]
      };
    });
  }


  
  // IMMERSION: THE ACL / DEVASTATING INJURY
  if (state.age <= 35 && Math.random() < 0.05 && !state.historyEvents.some(e => e.includes("ACL rupture"))) {
    categories.push(() => {
      return {
        id: "dyn_acl_injury_crisis",
        title: "🚑 The Devastating Injury",
        description: `CRACK. During a meaningless league match, you go down clutching your knee. The MRI confirms every player's worst nightmare: a complete ACL rupture. Your season is over. The medical team offers you three paths for recovery.`,
        imageType: "training",
        choices: [
          {
            text: `Experimental Quick Surgery (Stem Cells)`,
            effectText: `High Risk. 60% chance of full recovery (no stat loss). 40% chance of catastrophic failure (-25 Pace/Agility).`,
            onChoose: (s) => {
              if (Math.random() < 0.6) {
                return {
                  ...s,
                  historyEvents: [...s.historyEvents, `Suffered an ACL rupture but made a miraculous full recovery using experimental stem cell surgery.`],
                  latestScenarioOutcome: `🧬 MEDICAL MIRACLE: The experimental surgery was a complete success! You missed the season, but your athleticism is fully intact.`
                } as any;
              } else {
                return {
                  ...s,
                  historyEvents: [...s.historyEvents, `Suffered an ACL rupture and botched experimental surgery destroyed your explosive pace forever.`],
                  latestScenarioOutcome: `🩼 DISASTER: The experimental surgery failed. Your knee is a mess. You've lost your explosive pace permanently (-25 Pace/Agility).`,
                  playstyleEvolution: {
                    adjustments: {
                      pace: -25, acceleration: -25, agility: -20
                    }
                  }
                } as any;
              }
            }
          },
          {
            text: `Traditional Rehab (12 Months)`,
            effectText: `Safe but slow. Guaranteed -10 Pace/Stamina drop due to long layoff.`,
            onChoose: (s) => ({
              ...s,
              historyEvents: [...s.historyEvents, `Suffered an ACL rupture and took the long, traditional 12-month rehab path.`],
              latestScenarioOutcome: `🕰️ THE LONG ROAD: You spent a grueling year in the gym. Your knee is stable, but you've lost a step you'll never get back (-10 Pace/Stamina).`,
              playstyleEvolution: {
                adjustments: {
                  pace: -10, stamina: -10, acceleration: -10
                }
              }
            } as any)
          },
          {
            text: `Reinvent Playstyle Early During Rehab`,
            effectText: `Spend the rehab year studying the game. -15 Pace/Agility, but +15 Passing/Vision/Composure.`,
            onChoose: (s) => ({
              ...s,
              historyEvents: [...s.historyEvents, `Suffered an ACL rupture and used the rehab time to completely reinvent your playstyle into a deep-lying playmaker.`],
              latestScenarioOutcome: `🧠 REBIRTH: While you couldn't run, you studied tape for 12 months. You've lost your pace (-15), but your football IQ and passing have become world-class (+15).`,
              playstyleEvolution: {
                adjustments: {
                  pace: -15, acceleration: -15, agility: -15,
                  passing: 15, vision: 15, composure: 15
                }
              }
            } as any)
          }
        ]
      };
    });
  }


  
  // IMMERSION: NATIONAL TEAM MUTINY (High Reputation)
  if (state.reputation > 70 && Math.random() < 0.1 && !state.historyEvents.some(e => e.includes("national team mutiny"))) {
    categories.push(() => {
      return {
        id: "dyn_national_team_mutiny",
        title: "🌍 National Team Mutiny",
        description: `The National Team manager is employing an ancient, defensive tactic that is wasting the golden generation. The federation loves him, but the players are miserable. Before a major tournament, the squad asks you to lead a strike.`,
        imageType: "press",
        choices: [
          {
            text: `Lead the strike. Give the Federation an ultimatum.`,
            effectText: `High risk. 50% chance the manager is sacked (Hero). 50% chance you are exiled from the National Team (-30 Rep, -50 Fans).`,
            onChoose: (s) => {
              if (Math.random() < 0.5) {
                return {
                  ...s,
                  reputation: Math.min(100, s.reputation + 20),
                  historyEvents: [...s.historyEvents, `Led a successful player strike that forced the national team to sack their incompetent manager.`],
                  latestScenarioOutcome: `✊ VIVA LA REVOLUCION! The Federation panicked under public pressure and sacked the manager. You are hailed as a hero who saved the national team's golden generation.`
                } as any;
              } else {
                return {
                  ...s,
                  reputation: Math.max(0, s.reputation - 30),
                  fansRel: Math.max(0, s.fansRel - 50),
                  historyEvents: [...s.historyEvents, `Led a failed player strike and was indefinitely exiled from the national team.`],
                  latestScenarioOutcome: `❌ EXILED: The Federation called your bluff. You and three others were expelled from the national team camp. The media is labeling you a traitor to your country.`
                } as any;
              }
            }
          },
          {
            text: `Refuse to join the strike. Be professional.`,
            effectText: `+20 Manager Trust, -20 Teammates Chem. You play the tournament in a toxic environment.`,
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 20),
              teammatesRel: Math.max(0, s.teammatesRel - 20),
              historyEvents: [...s.historyEvents, `Refused to participate in a national team player strike, maintaining professionalism despite a toxic environment.`],
              latestScenarioOutcome: `🤐 COMPANY MAN: You kept your head down. The strike fizzled out, but the locker room is completely fractured. The tournament will be a nightmare, but you kept your spot.`
            } as any)
          },
          {
            text: `Retire from international football early.`,
            effectText: `Massive shock. +30 Club Manager Trust (You focus fully on club), -40 Fans Rel (National fans hate you).`,
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 30),
              fansRel: Math.max(0, s.fansRel - 40),
              historyEvents: [...s.historyEvents, `Shocked the world by retiring early from international football due to federation incompetence.`],
              latestScenarioOutcome: `🎤 MIC DROP: You announced your international retirement on Twitter. The country is in mourning/rage, but your club manager is thrilled you won't be playing meaningless friendlies anymore.`
            } as any)
          }
        ]
      };
    });
  }


  
  // IMMERSION: DEADLINE DAY SAGA
  if (state.reputation >= 60 && state.club && state.club.tier > 1 && Math.random() < 0.1 && !state.historyEvents.some(e => e.includes("deadline day saga"))) {
    categories.push(() => {
      const targetClub = "Real Madrid";
      return {
        id: "dyn_deadline_day_saga",
        title: "⏳ Deadline Day Saga",
        description: `It's the final hours of Transfer Deadline Day. ${targetClub} has just submitted a massive 150M bid for you. It's your dream move. However, your current club Chairman has outright rejected it, stating you are "not for sale at any price."`,
        imageType: "transfer",
        choices: [
          {
            text: `Go on strike. Refuse to train.`,
            effectText: `High risk of severe discipline. 50% chance the transfer goes through, 50% chance you rot in the reserves.`,
            onChoose: (s) => {
              if (Math.random() < 0.5) {
                return {
                  ...s,
                  isForcingTransfer: true,
                  historyEvents: [...s.historyEvents, `Went on strike on deadline day and successfully forced a blockbuster transfer.`],
                  latestScenarioOutcome: `✈️ HE GONE: Your strike worked! The Chairman panicked about a toxic dressing room and accepted the bid at the 11th hour. You're packing your bags!`
                } as any;
              } else {
                return {
                  ...s,
                  managerRel: 0,
                  teammatesRel: Math.max(0, s.teammatesRel - 40),
                  fansRel: 0,
                  morale: 0,
                  historyEvents: [...s.historyEvents, `Went on strike on deadline day but the club held firm, banishing you to the reserves.`],
                  latestScenarioOutcome: `🛑 PRISONER: The Chairman called your bluff. The window slammed shut. You are now hated by the fans (0%), banished by the manager (0%), and trapped at the club until January.`
                } as any;
              }
            }
          },
          {
            text: `Submit a formal written Transfer Request.`,
            effectText: `Lose all loyalty bonuses. -30 Fans Rel, but forces the club to negotiate.`,
            onChoose: (s) => ({
              ...s,
              fansRel: Math.max(0, s.fansRel - 30),
              isForcingTransfer: true,
              historyEvents: [...s.historyEvents, `Handed in a formal written transfer request to force a deadline day move.`],
              latestScenarioOutcome: `📝 BRIDGES BURNED: You handed in the official request, waiving your loyalty bonuses. The fans are burning your shirt outside the stadium, but the club is now listening to offers.`
            } as any)
          },
          {
            text: `Accept the Chairman's decision. Release a loyalty statement.`,
            effectText: `+40 Fans Rel, +20 Manager Trust. You miss your dream move, but become a club legend.`,
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 40),
              managerRel: Math.min(100, s.managerRel + 20),
              historyEvents: [...s.historyEvents, `Rejected a dream move on deadline day to pledge absolute loyalty to the club.`],
              latestScenarioOutcome: `💙 'I'M NOT LEAVING': You posted a video tapping the club badge. The internet broke. You missed out on Madrid, but you are now a living god in this city.`
            } as any)
          }
        ]
      };
    });
  }


  
  // IMMERSION: THE ULTIMATE BETRAYAL (RIVAL TRANSFER)
  if (state.reputation > 60 && state.club && Math.random() < 0.08 && !state.historyEvents.some(e => e.includes("ultimate betrayal"))) {
    categories.push(() => {
      return {
        id: "dyn_ultimate_betrayal",
        title: "🐍 The Ultimate Betrayal",
        description: `Your agent has secretly negotiated a massive contract with your current club's absolute fiercest rival. They are willing to trigger your release clause and double your wages. If you accept, you will instantly become the most hated man in the city.`,
        imageType: "transfer",
        choices: [
          {
            text: `Sign the contract. Football is a business.`,
            effectText: `Double your wages, but -100 Fans Relation (Permanent hatred). Transfer forced.`,
            onChoose: (s) => ({
              ...s,
              currentWage: (s.currentWage || 50) * 2,
              fansRel: 0,
              isForcingTransfer: true,
              historyEvents: [...s.historyEvents, `Committed the ultimate betrayal by signing for a bitter rival for double the money.`],
              latestScenarioOutcome: `🐷 LUÍS FIGO TREATMENT: You signed the contract. When you return to your old stadium, fans throw fake money (and maybe a pig's head) at you. You are rich, but you are a villain.`
            } as any)
          },
          {
            text: `Reject it. I would never betray these fans.`,
            effectText: `+30 Fans Rel, +15 Morale. You become a certified cult hero.`,
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 30),
              morale: Math.min(100, s.morale + 15),
              historyEvents: [...s.historyEvents, `Rejected a highly lucrative offer from a bitter rival out of loyalty to the fans.`],
              latestScenarioOutcome: `🛡️ CULT HERO: The media leaked that you rejected the rival's offer. The fans unveiled a massive tifo of you at the next home game. You are a legend here.`
            } as any)
          }
        ]
      };
    });
  }

  // IMMERSION: THE BOYHOOD CLUB HOMECOMING
  if (state.age >= 34 && state.club && state.club.tier <= 2 && Math.random() < 0.15 && !state.historyEvents.some(e => e.includes("boyhood homecoming"))) {
    categories.push(() => {
      return {
        id: "dyn_boyhood_homecoming",
        title: "🏡 The Romantic Homecoming",
        description: `Your boyhood club, currently struggling in a lower division, has reached out. They can't offer much money, but they need their hometown hero to return for one last dance to save them from relegation.`,
        imageType: "press",
        choices: [
          {
            text: `Tear up my elite contract and go home.`,
            effectText: `Drop to 520k/yr salary. +50 Fans Rel, +30 Aura. A beautiful, romantic end to your career.`,
            onChoose: (s) => ({
              ...s,
              currentWage: 10,
              fansRel: 100,
              aura: Math.min(100, (s.aura || 0) + 30),
              isForcingTransfer: true,
              historyEvents: [...s.historyEvents, `Took a massive pay cut to return to your boyhood club for one last romantic chapter.`],
              latestScenarioOutcome: `👑 THE RETURN OF THE KING: You packed your bags and went home. The entire town showed up for your presentation. You are playing for the badge, not the money.`
            } as any)
          },
          {
            text: `Decline politely. I need to compete at the highest level.`,
            effectText: `Maintain current elite status, but miss out on a fairytale ending.`,
            onChoose: (s) => ({
              ...s,
              historyEvents: [...s.historyEvents, `Declined a romantic return to your boyhood club to stay at the elite level.`],
              latestScenarioOutcome: `💼 PURE BUSINESS: You decided your body can still handle elite football. The fairytale return will have to wait—or maybe it will never happen.`
            } as any)
          }
        ]
      };
    });
  }

  // IMMERSION: THE TACTICAL CLASH WITH A NEW MANAGER
  if (state.isMidSeason && Math.random() < 0.1 && !state.historyEvents.some(e => e.includes("tactical clash"))) {
    categories.push(() => {
      return {
        id: "dyn_tactical_clash",
        title: "📋 The Tactical Revolution",
        description: `A string of bad results led to the manager's sacking. The board has brought in a rigid, philosophical coach who plays a system that completely contradicts your natural playstyle. He calls you into his office.`,
        imageType: "manager",
        choices: [
          {
            text: `"I'll adapt to whatever the team needs, boss."`,
            effectText: `+30 Manager Trust, -10 to your primary attributes as you learn a new system.`,
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 30),
              historyEvents: [...s.historyEvents, `Sacrificed your natural playstyle to adapt to a new manager's rigid tactical system.`],
              latestScenarioOutcome: `🛠️ ADAPTABLE: You are playing out of position and your stats are suffering, but the manager trusts you implicitly. You are the system now.`,
              playstyleEvolution: {
                adjustments: { pace: -5, dribbling: -5, finishing: -5, defensiveAwareness: 10, passing: 5 }
              }
            } as any)
          },
          {
            text: `"Build the system around me, or I'm not playing."`,
            effectText: `Requires high Aura/Reputation. 50% chance he caves, 50% chance you are banished.`,
            onChoose: (s) => {
              if (Math.random() < ((s.aura || 50) / 100)) {
                return {
                  ...s,
                  managerRel: Math.max(0, s.managerRel - 10),
                  morale: Math.min(100, s.morale + 20),
                  historyEvents: [...s.historyEvents, `Forced the new manager to abandon his philosophy and build the team around you.`],
                  latestScenarioOutcome: `👑 STAR POWER: The manager realized he can't win a war against the fans' favorite. He scrapped his philosophy to suit your game.`
                } as any;
              } else {
                return {
                  ...s,
                  managerRel: 0,
                  morale: Math.max(0, s.morale - 30),
                  historyEvents: [...s.historyEvents, `Clashed with the new manager over tactics and was completely frozen out of the squad.`],
                  latestScenarioOutcome: `🧊 FROZEN OUT: "No player is bigger than my system," he said. You are training with the U21s until you apologize or leave.`
                } as any;
              }
            }
          }
        ]
      };
    });
  }


  // CATEGORY 100: SPONSORSHIP OFFERS
  if (state.reputation > 30 && Math.random() < 0.4) {
    categories.push(() => {
      const isShoeDeal = Math.random() < 0.5;
      const type = isShoeDeal ? "Boot Deal" : "Brand Endorsement";
      const playerTier = state.club?.tier || 4;
      const playerOvr = state.ovr || 50;
      let baseBonus = 15000;
      if (playerOvr >= 85 || playerTier === 1) baseBonus = 350000 + (state.reputation * 5000);
      else if (playerOvr >= 75 || playerTier === 2) baseBonus = 70000 + (state.reputation * 1500);
      else baseBonus = 10000 + (state.reputation * 400);

      const money = Math.round(baseBonus * (0.8 + Math.random() * 0.4));
      return {
        id: `dyn_sponsor_offer_${sponsor.toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
        title: `💼 Commercial Offer: ${sponsor}`,
        description: `Your agent calls: "${sponsor} wants to sign you for a massive ${type}. It will pay ${formatMoneyRaw(money)} and boost your global profile. Do you accept?"`,
        imageType: "contract",
        choices: [
          {
            text: `Sign with ${sponsor}`,
            effectText: `+${formatMoneyRaw(money)}, +1 Aura, +200k Fans`,
            onChoose: (s) => ({
              ...s,
              money: s.money + money,
              aura: (s.aura || 10) + 1,
              fans: (s.fans || 0) + 200000,
              historyEvents: [...s.historyEvents, `Signed a lucrative ${type} with ${sponsor}.`]
            })
          },
          {
            text: `Reject the offer`,
            effectText: "Wait for a better brand",
            onChoose: (s) => ({
              ...s,
              historyEvents: [...s.historyEvents, `Rejected a sponsorship offer from ${sponsor}.`]
            })
          }
        ]
      };
    });
  }

  // CATEGORY 101: MEDIA INTERVIEWS
  if (state.reputation > 40 && Math.random() < 0.4) {
    categories.push(() => {
      return {
        id: `dyn_media_interview_${media.toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
        title: `🎙️ Media Request: ${media}`,
        description: `${media} has requested an exclusive sit-down interview with you. It's a huge platform, but they might ask tough questions about your form and manager.`,
        imageType: "media",
        choices: [
          {
            text: `Do the interview (PR Mode)`,
            effectText: `+1.5M Fans, +Morale`,
            onChoose: (s) => ({
              ...s,
              fans: (s.fans || 0) + 1500000,
              morale: Math.min(100, s.morale + 10),
              historyEvents: [...s.historyEvents, `Gave a highly-praised interview to ${media}.`]
            })
          },
          {
            text: `Do the interview (Spill the Truth)`,
            effectText: `+3 Aura, +3M Fans, -Manager Rel`,
            onChoose: (s) => ({
              ...s,
              fans: (s.fans || 0) + 3000000,
              aura: (s.aura || 10) + 3,
              managerRel: Math.max(0, s.managerRel - 20),
              historyEvents: [...s.historyEvents, `Caused a stir with controversial comments on ${media}.`]
            })
          },
          {
            text: `Decline the request`,
            effectText: "Stay focused on football",
            onChoose: (s) => s
          }
        ]
      };
    });
  }


  // ==========================================
  // CATEGORY 0: AGENT JORGE EVOLUTION
  // ==========================================
  if ((state.agentLevel || 1) < 3 && state.money > 2000000) {
    categories.push(() => {
      const currentLevel = state.agentLevel || 1;
      const feeRequired = currentLevel === 1 ? 500000 : 1500000;
      return {
        id: `dyn_agent_upgrade`,
        title: "📈 Agent Jorge's Master Plan",
        description: `Agent Jorge visits your mansion. "Kid, we're doing great, but I need to expand my agency to compete with the big sharks (Mendes, Raiola). I need a ${formatMoneyRaw(feeRequired)} investment from you to open an office in London. Do this, and I become a Super Agent. I'll get you doors you didn't even know existed."`,
        imageType: "manager",
        choices: [
          {
            text: `Jorge: "Here is the ${formatMoneyRaw(feeRequired)}. Make us an empire."`,
            effectText: `- ${formatMoneyRaw(feeRequired)} Cash | Agent Jorge Levels Up! Unlocks Super Agent Transfer Options.`,
            onChoose: (s) => ({
              ...s,
              money: s.money - feeRequired,
              agentLevel: (s.agentLevel || 1) + 1,
              agentTrust: Math.min(100, (s.agentTrust || 50) + 20),
              latestScenarioOutcome: `📈 AGENCY EXPANDED! Agent Jorge has leveled up to Level ${(s.agentLevel || 1) + 1}. He now wields immense power in the transfer market.`,
              historyEvents: [
                ...s.historyEvents,
                `Funded Agent Jorge's new global agency office, elevating him to Super Agent status.`,
              ],
            }),
          },
          {
            text: `You: "No, Jorge. Focus on your current clients."`,
            effectText: `-15 Agent Trust, +$0`,
            onChoose: (s) => ({
              ...s,
              agentTrust: Math.max(0, (s.agentTrust || 50) - 15),
              latestScenarioOutcome: `🚫 Jorge was visibly disappointed, but he'll keep working.`,
              historyEvents: s.historyEvents,
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 1: TRANSFERS & CONTRACT DRAMAS
  // ==========================================
  if (state.reputation >= 30 || state.isMidSeason) {
    categories.push(() => {
      let targetClubs = CLUBS.filter((c) => c.name !== state.club.name);
      if (targetClubs.length === 0) targetClubs = CLUBS;
      const targetClub =
        targetClubs[Math.floor(Math.random() * targetClubs.length)];
      const agentFee = Math.round((state.currentWage || 5) * 1000 * 12 + state.reputation * 1000);

      return {
        id: `dyn_secret_agent_clash`,
        title: "🕵️ Agent Jorge's Secret Zurich Meeting",
        description: `Your agent, Jorge, secretly arranges a late-night dinner in a private suite in Zurich. Representative agents from ${targetClub.name} are offering a huge double-your-wage contract if you submit a transfer request next month. Jorge slides the contract across the table. "Your current club, ${state.club.name}, has no idea we are here. Sign the pre-agreement."`,
        imageType: "transfer",
        choices: [
          {
            text: `Jorge: "Sign the pre-agreement privately."`,
            effectText: `💰 60% Chance of Deal: +${formatMoneyRaw(agentFee)} Signing Bonus, +15 Reputation | 40% Leak Risk: -25 Manager Trust, -20 Fans Relation`,
            onChoose: (s) => {
              const roll = Math.random();
              if (roll < 0.6) {
                return {
                  ...s,
                  money: s.money + agentFee,
                  reputation: Math.min(100, s.reputation + 15),
                  latestScenarioOutcome: `🎉 SUCCESS! The secret talks remained confidential. You pocketed a legal signing guarantee of €${agentFee.toLocaleString()}, boosting your reputation (+15).`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Jorge secured a lucrative secret pre-contract with ${targetClub.name} behind closed doors.`,
                  ],
                };
              } else {
                return {
                  ...s,
                  managerRel: Math.max(10, s.managerRel - 25),
                  fansRel: Math.max(10, s.fansRel - 20),
                  latestScenarioOutcome: `⚠️ LEAKED! A photo of Jorge leaving the Zurich suite was posted by ${journalist} on ${media}. Manager ${s.manager.name} is furious and fans label you a mercenary.`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Secret transfer talks led by Agent Jorge leaked to the tabloids, inciting supporter protests.`,
                  ],
                };
              }
            },
          },
          {
            text: `You: "No, Jorge. Tell ${state.manager.name} immediately."`,
            effectText: `+20 Manager Trust, +15 Teammates Chemistry, +10 Fans Relation (Supporters celebrate your Loyalty)`,
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 20),
              teammatesRel: Math.min(100, s.teammatesRel + 15),
              fansRel: Math.min(100, s.fansRel + 10),
              latestScenarioOutcome: `🤝 LOYALTY DEFENSE! You handed Jorge's call logs to ${s.manager.name}. The locker room respects you immensely (+15 Chem) and your manager praises your absolute integrity.`,
              historyEvents: [
                ...s.historyEvents,
                `Exposed an illegal poaching attempt by ${targetClub.name}, earning the complete trust of the locker room.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 1.5: AGENT JORGE CONTRACT DISPUTE
  // ==========================================
  if (state.reputation >= 35 && (state.contractYearsLeft || 3) <= 2) {
    categories.push(() => {
      const contractBonus = Math.round((state.currentWage || 5) * 1000 * 18 + state.reputation * 1500);
      return {
        id: `dyn_agent_contract_dispute`,
        title: "📞 Agent Jorge's Wage War",
        description: `Agent Jorge calls you in a frenzy. "The club's merchandise sales are through the roof. They are printing money off your name, but they refuse to trigger the wage increase clause we discussed! Let me go to the media and threaten a strike. I'll get you what you deserve."`,
        imageType: "manager",
        choices: [
          {
            text: `Jorge: "Leak it to ${media}. Threaten a strike."`,
            effectText: `💰 50% Win: +${formatMoneyRaw(contractBonus)} Signing Bump, +10 Rep | 50% Loss: -30 Manager Trust, -25 Fans Rel, Benched.`,
            onChoose: (s) => {
              if (Math.random() > 0.5) {
                return {
                  ...s,
                  money: s.money + contractBonus,
                  reputation: Math.min(100, s.reputation + 10),
                  latestScenarioOutcome: `💰 JORGE WINS! The board panicked under media pressure. They handed Jorge a revised wage package for you!`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Agent Jorge successfully strong-armed the board into a mid-season wage adjustment.`,
                  ],
                };
              } else {
                return {
                  ...s,
                  managerRel: Math.max(0, s.managerRel - 30),
                  fansRel: Math.max(0, s.fansRel - 25),
                  latestScenarioOutcome: `💥 BACKFIRE! The club president called Jorge's bluff. You were benched for a month and the fans turned on you!`,
                  historyEvents: [
                    ...s.historyEvents,
                    `A failed wage-strike attempt organized by Agent Jorge severely damaged relations with the fans and manager.`,
                  ],
                };
              }
            },
          },
          {
            text: `You: "Jorge, stand down. I'll do my talking on the pitch."`,
            effectText: `+15 Manager Trust, +10 Fans Relation, +15 Morale`,
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 15),
              fansRel: Math.min(100, s.fansRel + 10),
              morale: Math.min(100, s.morale + 15),
              latestScenarioOutcome: `🤝 PROFESSIONAL! Manager ${s.manager.name} caught wind that you restrained your agent. He respects your absolute focus.`,
              historyEvents: [
                ...s.historyEvents,
                `Showcased ultimate professionalism by stopping Agent Jorge from inciting a media wage-war.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 1.6: AGENT JORGE ENDORSEMENT CLASH
  // ==========================================
  if (state.reputation >= 40 || (state.aura || 0) >= 35) {
    categories.push(() => {
      const commercialPay = Math.round((state.currentWage || 5) * 1000 * 14 + (state.aura || 10) * 1200);
      return {
        id: `dyn_agent_endorsement_clash`,
        title: "📸 Commercial Campaign Controversy",
        description: `Your agent calls: "Listen, ${sponsor} wants you for a major advertising campaign. But we need to skip the club's mandatory open training session to fly out for the shoot. The club won't allow it, so we'll have to call in with fatigue."`,
        imageType: "press",
        choices: [
          {
            text: `Take the shoot: Fly out for the campaign`,
            effectText: `💰 +${formatMoneyRaw(commercialPay)} Cash, +10 Aura | ⚠️ -20 Manager Trust, -15 Teammates Chem`,
            onChoose: (s) => ({
              ...s,
              money: s.money + commercialPay,
              aura: Math.min(100, (s.aura || 0) + 10),
              managerRel: Math.max(0, s.managerRel - 20),
              teammatesRel: Math.max(0, s.teammatesRel - 15),
              latestScenarioOutcome: `📸 SUCCESS... BUT COSTLY. You got the commercial payout (+${formatMoneyRaw(commercialPay)}) and looked great on billboards (+10 Aura), but your teammates know you skipped training.`,
              historyEvents: [
                ...s.historyEvents,
                `Skipped training to shoot an endorsement campaign for ${sponsor}.`,
              ],
            }),
          },
          {
            text: `Refuse: "The club comes first."`,
            effectText: `+15 Manager Trust, +15 Fans Relation, -5 Aura`,
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 15),
              fansRel: Math.min(100, s.fansRel + 15),
              aura: Math.max(0, (s.aura || 0) - 5),
              latestScenarioOutcome: `🛡️ DEDICATED! You attended the open training and stayed late signing autographs. Fans loved it!`,
              historyEvents: [
                ...s.historyEvents,
                `Rejected a commercial shoot to honor club commitments, cementing fan favorite status.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 2: SQUAD ROLES & PRODIGY THREATS
  // ==========================================
  if (state.age >= 24 && (state.ovr || 70) >= 75) {
    categories.push(() => {
      return {
        id: `dyn_wonderkid_threat`,
        title: "⭐ Academy Wonderkid Outbreak",
        description: `The club's academy has produced a phenomenal 16-year-old talent, ${teammate}, who plays your exact role in the ${position} position. The media, starting with ${journalist}, is calling for him to get more minutes. ${state.manager.name} suggests you share minutes and mentor the prospect.`,
        imageType: "dressing_room",
        choices: [
          {
            text: `Mentor the prodigy and share minutes`,
            effectText: `+20 Teammates Chem, +15 Manager Trust, +10 Fans Rel, -5 Morale (Sharing the spotlight)`,
            onChoose: (s) => ({
              ...s,
              teammatesRel: Math.min(100, s.teammatesRel + 20),
              managerRel: Math.min(100, s.managerRel + 15),
              fansRel: Math.min(100, s.fansRel + 10),
              morale: Math.max(10, s.morale - 5),
              latestScenarioOutcome: `🤝 CLASS ACT! You took young ${teammate} under your wing. He calls you his football idol in a post-match interview, skyrocketing your local standing (+10 Fans).`,
              historyEvents: [
                ...s.historyEvents,
                `Generously mentored the club's rising starlet ${teammate}, earning praise from board directors.`,
              ],
            }),
          },
          {
            text: `Demand your unquestioned starting spot`,
            effectText: `🔥 70% Elite Dominance: +15 Morale | 30% Dressing Room Tension: -15 Teammates Chem, -15 Manager Trust`,
            onChoose: (s) => {
              const roll = Math.random();
              if (roll < 0.7) {
                return {
                  ...s,
                  morale: Math.min(100, s.morale + 15),
                  latestScenarioOutcome: `⚡ DOMINANCE SUSTAINED! You ramped up training intensity and delivered a masterclass on matchday. The manager conceded that you are completely un-droppable!`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Stifled the threat of academy rival ${teammate} with a string of world-class performances.`,
                  ],
                };
              } else {
                return {
                  ...s,
                  teammatesRel: Math.max(15, s.teammatesRel - 15),
                  managerRel: Math.max(15, s.managerRel - 15),
                  latestScenarioOutcome: `⚠️ FACTION TENSION! Teammates feel your attitude towards youngster ${teammate} is cold. Manager ${s.manager.name} reminds you that squad harmony comes first.`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Faced locker-room tension after a dispute over squad rotation with an academy youngster.`,
                  ],
                };
              }
            },
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 3: TRAINING FOCUS & RAW BIOHACKING
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_biohacking_diet`,
      title: "🧪 Extreme Biohacking Trial",
      description: `An expensive, high-society lifestyle performance consultant offers you a radical "Neuro-Biohacking" physical regime. It involves heavy altitude chamber training, synthetic raw-egg protein infusions, and circadian red-light isolation. It claims to supercharge your stamina and speed overnight, but has never been certified by the league's medical staff.`,
      imageType: "medical",
      choices: [
        {
          text: `Approve the elite biohacking trial`,
          effectText: `⚡ 55% Supercharge: +20 Fitness, +15 Stamina, +12 Pace | 45% Chronic Toxicity Roll: Severe Gastrointestinal crash (-30 Fitness, -25 Fans Rel as photos leak)`,
          onChoose: (s) => {
            const roll = Math.random();
            if (roll < 0.55) {
              return {
                ...s,
                fitness: Math.min(100, s.fitness + 20),
                latestScenarioOutcome: `🚀 ASCENT! The biohacking worked perfectly. Your oxygen intake has broken club records, leaving you in the absolute peak physical conditions of your life! (+15 Stamina, +12 Pace)`,
                historyEvents: [
                  ...s.historyEvents,
                  `Successfully undertook an extreme circadian oxygen treatment to maximize physical output.`,
                ],
              };
            } else {
              return {
                ...s,
                fitness: Math.max(10, s.fitness - 30),
                fansRel: Math.max(10, s.fansRel - 25),
                latestScenarioOutcome: `🤮 TOXIC REACTION! Your body completely rejected the treatment. You were hospitalized during a pre-season travel flight. Tabloid headlines mocked your "alien raw egg diet".`,
                historyEvents: [
                  ...s.historyEvents,
                  `Fell severely ill after trying unverified scientific sports nutrition trials.`,
                ],
              };
            }
          },
        },
        {
          text: `Stick to the conservative club dietitian programs`,
          effectText: `+10 Fitness, +5 Manager Trust (Respecting club staff guidelines)`,
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 10),
            managerRel: Math.min(100, s.managerRel + 5),
            latestScenarioOutcome: `🥦 PROFESSIONALISM! You respected the club's medical protocol. Head dietitian thanks you for supporting standard routines.`,
            historyEvents: [
              ...s.historyEvents,
              `Politely declined dangerous experimental supplements to back the club's medical department.`,
            ],
          }),
        },
      ],
    };
  });

  // ==========================================
  // CATEGORY 4: DUAL CITIZENSHIP & NATION CHOICE
  // ==========================================
  if (state.age <= 22 && player.secondNation && player.nation !== player.secondNation) {
    categories.push(() => {
      const ancestorNation = player.secondNation!;
      return {
        id: `dyn_dual_citizenship`,
        title: `🗺️ Dual Nationality Dilemma`,
        description: `Given your heritage, the Football Federation of ${ancestorNation} has dispatched representatives. They guarantee you a starting spot on their roster for the upcoming continental tournament if you complete a FIFA loyalty switch. However, fans in your home nation of ${player.nation} will view you as the ultimate international traitor.`,
        imageType: "press",
        choices: [
          {
            text: `Switch registration to representative ${ancestorNation}`,
            effectText: `🌍 National Guarantee: +30 Reputation, +15 Morale, but -40 Fans Relation in hometown nation of ${player.nation}`,
            onChoose: (s) => ({
              ...s,
              newNation: ancestorNation,
              reputation: Math.min(100, s.reputation + 30),
              morale: Math.min(100, s.morale + 15),
              fansRel: Math.max(10, s.fansRel - 40),
              latestScenarioOutcome: `✈️ NATION EXODUS! You officially signed the switch documents. Fans in ${player.nation} burn your shirt in home venues, but your global marketability explodes in Europe with ${ancestorNation}!`,
              historyEvents: [
                ...s.historyEvents,
                `Completed a highly controversial FIFA international switch to represent ${ancestorNation} on the global stage.`,
              ],
            }),
          },
          {
            text: `Refuse switch and await the call-up for ${player.nation}`,
            effectText: `🛡️ Home Loyalty: +30 Fans Relation, +15 Teammates Chem, but risks wait times in deep rosters`,
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 30),
              teammatesRel: Math.min(100, s.teammatesRel + 15),
              latestScenarioOutcome: `🇧🇷 HOME HERO! You declared your heart belongs solely to ${player.nation}. Supporter forums are flooded with adoration, praising your pure patriotism.`,
              historyEvents: [
                ...s.historyEvents,
                `Stoutly rejected international approaches to wait for his childhood nation call-up.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 5: INJURY & CUSHIONED MEDS GAMBLE
  // ==========================================
  if (state.fitness < 70) {
    categories.push(() => {
      return {
        id: `dyn_injection_gamble`,
        title: "🩹 Champions Cup Semi-Final Injection Gamble",
        description: `You are fighting a moderate grade meniscus tear. The medical staff says playing normally is impossible. However, the club is in the crucial Semi-Finals of the Champions Cup. They offer high-dose anesthetic injection blocks. You will feel zero pain, but you face a critical probability of destroying your knee cartiledge completely.`,
        imageType: "medical",
        choices: [
          {
            text: `Take the injections and spearhead the attack`,
            effectText: `🏆 50% Glory Roll: +25 Manager Trust, +30 Fans Adoration, +25 Reputation | 50% Rupture Tragedy Roll: -45 Fitness, long rehabilitation downtime (severe stats drops)`,
            onChoose: (s) => {
              const roll = Math.random();
              if (roll < 0.5) {
                return {
                  ...s,
                  managerRel: Math.min(100, s.managerRel + 25),
                  reputation: Math.min(100, s.reputation + 25),
                  fansRel: Math.min(100, s.fansRel + 30),
                  latestScenarioOutcome: `🏆 IMMORTAL MOMENT! You entered the pitch completely numb and bagged an electric brace to win the tie! Supporters are crying your name. The gamble of a lifetime cleared!`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Braved a severe knee injury with maximum injections to win a historical Champions Cup Semi-final.`,
                  ],
                };
              } else {
                return {
                  ...s,
                  fitness: Math.max(10, s.fitness - 45),
                  morale: Math.max(10, s.morale - 20),
                  latestScenarioOutcome: `🚑 HEARTBREAK! Twenty minutes in, you stepped awkwardly and felt an intense rupture. You were carried out on a stretcher. Surgery is scheduled. You are sidelined for months.`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Suffered a devastating knee cartilage rupture after choosing to play through medical warnings.`,
                  ],
                };
              }
            },
          },
          {
            text: `Opt for the safe, lengthy surgical recovery`,
            effectText: `+20 Fitness stability, but -15 Manager Trust, -10 Morale (Missing the season apex campaigns)`,
            onChoose: (s) => ({
              ...s,
              fitness: Math.min(100, s.fitness + 20),
              managerRel: Math.max(15, s.managerRel - 15),
              morale: Math.max(15, s.morale - 10),
              latestScenarioOutcome: `🏥 SAFEKEEPING. You choose long-term preservation over short-term glory. Manager ${s.manager.name} is visibly disappointed but understands your long career perspective.`,
              historyEvents: [
                ...s.historyEvents,
                `Withdrew from critical cup finals to undergo vital orthopedic surgery.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 6: CLASH & PUBLIC MIND GAME RIVALRY
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_mindgames_clash`,
      title: `⚔️ Blood-Boiling Press Taunts`,
      description: `In a shocking press conference, your rival defensive counterpart, ${teammate}, claims your recent form is "completely overrated" and that you "disappear in big-game atmospheres." Standard journalists from ${media} are pushing you for an immediate retaliatory quote.`,
      imageType: "press",
      choices: [
        {
          text: `Clap back: "Tell him to count my medals first"`,
          effectText: `🔥 65% Mindgame Mastery: +15 Morale, +20 Fans Rel (Fans love the arrogance) | 35% Public Humiliation: -15 manager trust, -12 Morale if derby goes wrong`,
          onChoose: (s) => {
            const roll = Math.random();
            if (roll < 0.65) {
              return {
                ...s,
                morale: Math.min(100, s.morale + 15),
                fansRel: Math.min(100, s.fansRel + 20),
                latestScenarioOutcome: `🔥 REIGNING CHAMP! Your cold reply got over 5 million views on social media. Fans are making posters out of it, absolutely loving your high-aura attitude.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Fired back a legendary insult at rival defender ${teammate} that went viral on TikTok.`,
                ],
              };
            } else {
              return {
                ...s,
                managerRel: Math.max(10, s.managerRel - 15),
                morale: Math.max(10, s.morale - 12),
                latestScenarioOutcome: `⚠️ BACKLASH! Your comments created immense unnecessary pressure, which manager ${s.manager.name} deems a childish distraction ahead of the big match.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Engaged in an immature social media beef that drew negative comments from pundits.`,
                ],
              };
            }
          },
        },
        {
          text: `Stay silent and promise to reply on the grass`,
          effectText: `+15 Teammates Chemistry, +10 Manager Trust`,
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 15),
            managerRel: Math.min(100, s.managerRel + 10),
            latestScenarioOutcome: `⚽ CLASSROOM OF SILENCE! You chose not to bite. Your dressing room respects your professional silence and focus on the football.`,
            historyEvents: [
              ...s.historyEvents,
              `Maintained tactical maturity, refusing to engage in mindless media taunts from rivals.`,
            ],
          }),
        },
      ],
    };
  });

  // ==========================================
  // CATEGORY 7: TABLOID LEAK & UNDERWORLD BLACKMAIL
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_tabloid_blackmail`,
      title: "📸 Tabloid Midnight Blackmail",
      description: `An anonymous WhatsApp message arrives. A freelance photographer has snapped photos of you leaving a high-profile club at 4:30 AM on the night before a tactical match, smelling of champagne. They demand a "confential tip" on who is being dropped from the dressing room starting list, or they leak the photos to ${media}.`,
      imageType: "social",
      choices: [
        {
          text: `Pay him off / Leak the starting lineup config`,
          effectText: `🤫 60% Perfect Silence: Crisis averted, but lose -15 Teammates Chem (Leaked secrets) | 40% Secondary Extortion: -$200k blackmailed, -15 Morale`,
          onChoose: (s) => {
            const roll = Math.random();
            if (roll < 0.6) {
              return {
                ...s,
                teammatesRel: Math.max(10, s.teammatesRel - 15),
                latestScenarioOutcome: `🤫 SILENT SACRIFICE. The leaks didn't touch the public surface. However, tactical rumors of lineup changes circulated, causing minor dressing-room unease.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Compromised dressing room privacy to hush up a late-night curfew violation.`,
                ],
              };
            } else {
              return {
                ...s,
                money: Math.max(0, s.money - 200000),
                morale: Math.max(10, s.morale - 15),
                latestScenarioOutcome: `🚨 CORNERED! The blackmailer took the leak and still demands $200k or he releases worse videos! You had to empty funds to hire an expensive crisis Management PR firm.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Fell victim to a major public blackmail scandal after a late-night night out.`,
                ],
              };
            }
          },
        },
        {
          text: `Confess the curfew violation directly to ${state.manager.name}`,
          effectText: `-15 Manager Trust, -10 Fans Rel, but +20 Teammates Chem (Admired for owning the mistake)`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(10, s.managerRel - 15),
            fansRel: Math.max(10, s.fansRel - 10),
            teammatesRel: Math.min(100, s.teammatesRel + 20),
            latestScenarioOutcome: `🤝 COLD HONESTY! You sat down and confessed to ${s.manager.name}. He fined you two-weeks wages and set up physical sprints, but the locker room loves you for not compromising the team's tactics.`,
            historyEvents: [
              ...s.historyEvents,
              `Selflessly confessed a curfew breach to the manager, paying a hefty internal club fine.`,
            ],
          }),
        },
      ],
    };
  });

  // ==========================================
  // CATEGORY 8: MANAGER REBEL & SQUAD ACTION
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_manager_tactical_clash`,
      title: "📉 Tactical Outlaw Rebellion",
      description: `Following two disappointing losses, manager ${state.manager.name} decides to park the bus, moving you to a highly defensive, unrewarding tracking position that kills your scoring ratios. Teammates are secretly holding a team meeting behind the manager's back to force a return to an offensive lineup.`,
      imageType: "manager",
      choices: [
        {
          text: `Lead the player meeting and demand tactical changes`,
          effectText: `🔥 50% Manager Capitulates: +20 Morale, +20 Teammates Chem | 50% Mutiny Caught: -30 Manager Trust, benched for the next 3 weeks`,
          onChoose: (s) => {
            const roll = Math.random();
            if (roll < 0.5) {
              return {
                ...s,
                morale: Math.min(100, s.morale + 20),
                teammatesRel: Math.min(100, s.teammatesRel + 20),
                latestScenarioOutcome: `🔥 MUTINY EXCELLED! The manager recognized the unified player revolt, returned you to an offensive role, and you bagged a major win!`,
                historyEvents: [
                  ...s.historyEvents,
                  `Successfully championed a player tactical roundtable to enforce positive team structures.`,
                ],
              };
            } else {
              return {
                ...s,
                managerRel: Math.max(5, s.managerRel - 30),
                latestScenarioOutcome: `🚨 MUTINY CAUGHT! ${s.manager.name} discovered you organized the rebellion. You were immediately stripped of matchday duties and forced to train alone on pitch 4!`,
                historyEvents: [
                  ...s.historyEvents,
                  `Banned from first-team practices after orchestrating an illegal tactical dressing-room strike.`,
                ],
              };
            }
          },
        },
        {
          text: `Refuse to join the rebels; stay loyal to the coach`,
          effectText: `+20 Manager Trust, but -15 Teammates Chemistry (Called a teacher's pet)`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
            teammatesRel: Math.max(10, s.teammatesRel - 15),
            latestScenarioOutcome: `🛡️ COACH'S SOLDIER! You leaked the plot to the coach. He trusts you completely now, starting you as vice-captain, but several teammates refuse to pass you the ball in drills.`,
            historyEvents: [
              ...s.historyEvents,
              `Sided with manager ${s.manager.name} during a highly tense locker-room tactical insurrection.`,
            ],
          }),
        },
      ],
    };
  });

  // ==========================================
  // CATEGORY 9: CLASH OF THE CORPORATE TITANS
  // ==========================================
  if (state.reputation >= 35) {
    categories.push(() => {
      const dealPay = Math.round((state.currentWage || 5) * 1000 * 16 + (state.reputation || 20) * 1200);
      return {
        id: `dyn_sponsor_breach`,
        title: `👟 Sponsorship Custom Clash`,
        description: `Your custom kit manufacturer, ${sponsor}, demands that you participate in a massive global campaign next Monday. The problem is that ${state.club.name}'s main corporate partner is a direct rival brand, and they threaten to fine your club if you do the shoot. Your agent says this is a classic legal gray area.`,
        imageType: "press",
        choices: [
          {
            text: `Do the shoot and collect the endorsement bonus`,
            effectText: `💰 Collect +${formatMoneyRaw(dealPay)}, +15 Reputation | -20 Manager Trust (Club is furious over the legal dispute)`,
            onChoose: (s) => ({
              ...s,
              money: s.money + dealPay,
              reputation: Math.min(100, s.reputation + 15),
              managerRel: Math.max(10, s.managerRel - 20),
              latestScenarioOutcome: `💰 SECURED! You completed the shoot. Commercial billboards are active in capital cities. Your club received a warning over competing sponsors, but your bank account grew by €${dealPay.toLocaleString()}.`,
              historyEvents: [
                ...s.historyEvents,
                `Prioritized personal brand expansion with ${sponsor}, inducing a corporate partner clash.`,
              ],
            }),
          },
          {
            text: `Withdraw out of respect for the club's contracts`,
            effectText: `+15 Fans Relation, +15 Manager Trust, but -10 Morale (Dropped endorsement bonuses)`,
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 15),
              managerRel: Math.min(100, s.managerRel + 15),
              morale: Math.max(10, s.morale - 10),
              latestScenarioOutcome: `🛡️ CLUB BEFORE COIN! You backed out of the shoot. The club's Board of Directors writes you a personal thank-you letter. Your standing is immaculate.`,
              historyEvents: [
                ...s.historyEvents,
                `Refused a highly lucrative personal boot campaign to maintain integrity with club partners.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 10: TACTICAL FALSE 9 EVOLUTION
  // ==========================================
  if (position !== "GK") {
    categories.push(() => {
      return {
        id: `dyn_position_false9`,
        title: "📐 The Tactical False-Nine Conversion",
        description: `A tactical evolution is proposed at training. Manager ${state.manager.name} wants to drill you in a modern "False-Nine" playmaker role to unlock deep blocks—trading a bit of pure box-poaching focus for passing range, vision, and link-up combinations.`,
        imageType: "training",
        choices: [
          {
            text: `Embrace the sophisticated playmaker conversion`,
            effectText: `+2 Passing, +2 Vision, +10 Teammates Chem, +8 Manager Trust | -1 Finishing`,
            onChoose: (s) => ({
              ...s,
              teammatesRel: Math.min(100, s.teammatesRel + 10),
              managerRel: Math.min(100, s.managerRel + 8),
              playstyleEvolution: { adjustments: { passing: 2, vision: 2, finishing: -1 } },
              latestScenarioOutcome: `📐 SYSTEM SHIFT! You spent extra hours mastering half-space combinations in training, winning rave reviews from ${state.manager.name} ahead of the upcoming fixtures.`,
              historyEvents: [
                ...s.historyEvents,
                `Adapted training focus to evolve into a more creative False-Nine playmaker.`,
              ],
            }),
          },
          {
            text: `Refuse; prioritize pure orthodox finishing drills`,
            effectText: `+2 Finishing, +10 Morale | -8 Manager Trust`,
            onChoose: (s) => ({
              ...s,
              morale: Math.min(100, s.morale + 10),
              managerRel: Math.max(10, s.managerRel - 8),
              playstyleEvolution: { adjustments: { finishing: 2 } },
              latestScenarioOutcome: `☄️ TRADITION! You doubled down on clinical penalty-box finishing in training. Your shooting sharpness looks lethal, though the coach noted your tactical stubbornness.`,
              historyEvents: [
                ...s.historyEvents,
                `Stuck to an orthodox attacking role, prioritizing pure finishing output in training.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 11: HEROIC ARMBAND STEWARDSHIP
  // ==========================================
  if (state.reputation >= 60) {
    categories.push(() => {
      return {
        id: `dyn_captain_standoff`,
        title: "👑 Boardroom Armband Coup",
        description: `The senior club captain is struggling heavily with form and alcoholism rumors. The board of directors wants to strip the armband from him and bestow it upon you to revitalize the team's media image. However, taking it will completely split the older player faction, who view you as an opportunistic vulture.`,
        imageType: "dressing_room",
        choices: [
          {
            text: `Seize the captaincy and accept the leadership badge`,
            effectText: `⚡ Captaincy Bestowed: +25 Reputation, +15 leadership, but -20 Teammates Chemistry (Furious senior players)`,
            onChoose: (s) => ({
              ...s,
              reputation: Math.min(100, s.reputation + 25),
              teammatesRel: Math.max(15, s.teammatesRel - 20),
              latestScenarioOutcome: `👑 LEADER OF MEN. You walked out with the armband. Professional photoshoots highlight your authority. Locker-room tension is frosty, but you are the undisputed sovereign on the grass.`,
              historyEvents: [
                ...s.historyEvents,
                `Accepted the club captaincy armband amid intense boardroom faction negotiations.`,
              ],
            }),
          },
          {
            text: `Vigorously defend the senior captain to the board`,
            effectText: `+25 Teammates Chemistry (Absolute locker room loyalty hero), -10 Reputation (Press wanted change)`,
            onChoose: (s) => ({
              ...s,
              teammatesRel: Math.min(100, s.teammatesRel + 25),
              reputation: Math.max(15, s.reputation - 10),
              latestScenarioOutcome: `🤝 UNIFIED LOCKER! You stood up in the boardroom and demanded they respect the legend. Teammates are willing to die for you on the pitch (+25 Chemistry) and the senior captain embraces you in tears.`,
              historyEvents: [
                ...s.historyEvents,
                `Stoutly protected his struggling teammate from a boardroom coup, unifying the locker room.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 12: VETERAN & CAREER PLANNING
  // ==========================================
  if (state.age >= 31) {
    categories.push(() => {
      return {
        id: `dyn_coaching_badges`,
        title: "📋 Coaching Badges vs Matchday Rest",
        description: `As retirement draws closer, the federation invites you to an accelerated UEFA A-License coaching course. It requires heavy evening classes and video analysis throughout the season, which could compromise your weekly recovery and physical fitness routines.`,
        imageType: "manager",
        choices: [
          {
            text: `Enroll in license classes to secure your afterlife path`,
            effectText: `📋 65% Mental Mastery: Future manager skills unlocked, +20 Manager Trust | -15 Fitness (Exhausted evenings)`,
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 20),
              fitness: Math.max(10, s.fitness - 15),
              latestScenarioOutcome: `📝 BADGES GRANTED! You successfully passed your UEFA A-License modules! The media praises your deep intelligence, and manager ${s.manager.name} invites you to lead tactical drills.`,
              historyEvents: [
                ...s.historyEvents,
                `Enrolled in intensive UEFA coaching classes to prepare for a post-playing dugout career.`,
              ],
            }),
          },
          {
            text: `Refuse; defend your remaining physical peaks`,
            effectText: `+15 Fitness, +10 Morale (Focusing exclusively on playing performance)`,
            onChoose: (s) => ({
              ...s,
              fitness: Math.min(100, s.fitness + 15),
              morale: Math.min(100, s.morale + 10),
              latestScenarioOutcome: `🧘 RESERVED FOR BATTLE. You prioritized body preservation. Your stamina remains sharp, and you feel physically lighter on matchdays. Coaching can wait.`,
              historyEvents: [
                ...s.historyEvents,
                `Deferred coaching studies to focus 100% on keeping physical performance stable in his older career.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 13: THE ANCIENT TALES & EPIC MOMENTS
  // ==========================================
  if (state.age >= 30) {
    categories.push(() => {
      let targetClubs = CLUBS.filter((c) => c.tier && c.tier >= 4);
    if (targetClubs.length === 0) targetClubs = CLUBS;
    const hometownClub =
      targetClubs[Math.floor(Math.random() * targetClubs.length)];

    return {
      id: `dyn_hometown_romance`,
      title: "🪐 Boardroom Crossroads: The Hometown Return",
      description: `Your childhood hometown club, ${hometownClub.name} (${hometownClub.league}), has suffered financial struggles. Their local board president makes a passionate personal call, begging you to return to where you started your football career as a child. To do so, you must accept an 80% wage cut and leave the elite tier.`,
      imageType: "transfer",
      choices: [
        {
          text: `Approve the romantic return to ${hometownClub.name}`,
          effectText: `🪐 Career Immortality: +40 Fans Relation, +30 Reputation (Praised as the ultimate romantic), wage resets to a modest amount`,
          onChoose: (s) => {
            const safeWage = 5; // $5k/w basic wage
            const newS = { ...s };
            delete newS.pendingNegotiation;
            return {
              ...newS,
              club: hometownClub,
              fansRel: 100,
              reputation: Math.min(100, s.reputation + 30),
              money: s.money + safeWage * 1000 * 52,
              latestScenarioOutcome: `🪐 FOOTBALL ROMANTIC! You shocked the global industry by returning to ${hometownClub.name}. Supporters are crying tears of joy. Standard pundits label your choice a legendary standard of human purity!`,
              historyEvents: [
                ...s.historyEvents,
                `Refused rich elite tiers to complete an absolute romantic transfer return to his boyhood club ${hometownClub.name}.`,
              ],
            };
          },
        },
        {
          text: `Decline and stay inside the high-stakes elite tiers`,
          effectText: `+15 Morale, +$1,500k Loyal signing bonus, but -10 Fans Relation (Criticized for cold realism)`,
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 15),
            money: s.money + 1500000,
            fansRel: Math.max(10, s.fansRel - 10),
            latestScenarioOutcome: `💼 REALPOLITIK. Business is business. You politely declined the nostalgic hometown return, pocketing a solid loyalty bonus inside the elite competitive hierarchy.`,
            historyEvents: [
              ...s.historyEvents,
              `Prioritized competitive high-stakes tiers over a romantic nostalgic career path.`,
            ],
          }),
        },
      ],
    };
  });
  }

  // ==========================================
  // CATEGORY 14: THE SEN_MEDIA BLACKMAIL PLOT
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_yellow_media_blackmail`,
      title: "📰 Tabloid Scandal: The Blackmail Threat",
      description: `A senior investigative freelancer claiming alignment with major European tabloids has cornered you. They have obtained photos of you enjoying a high-energy luxury party and drinking champagne at 4:30 AM right before a massive matchday defeat. They demand a $250,000 hush settlement, or they will publish!`,
      imageType: "press",
      choices: [
        {
          text: `Pay the $250,000 quiet fee immediately`,
          effectText: `-$250,000 Cash, -5 Morale, but absolute protection of your professional public reputation`,
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 250000),
            morale: Math.max(15, s.morale - 5),
            latestScenarioOutcome: `💰 SHUSH MONEY. You quietly transferred the money via off-shore proxies. The photos are permanently deleted. You avoided a massive PR disaster, but feel a sickening financial and mental sting.`,
            historyEvents: [
              ...s.historyEvents,
              `Forced to navigate a stressful tabloid extortion plot behind closed doors.`,
            ],
          }),
        },
        {
          text: `Refuse; let them write the story. Face the music`,
          effectText: `-25 Manager Trust, -15 Reputation, but preserve your hard-earned bank account`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 25),
            reputation: Math.max(15, s.reputation - 15),
            latestScenarioOutcome: `💥 EXPOSÉ RELEASED! The story hit front pages on matchday. Manager ${s.manager.name} is furious about your late-night focus, dropping you to the bench. Fans are split on your extracurricular choices.`,
            historyEvents: [
              ...s.historyEvents,
              `Faced immense tabloid scrutiny after refusing to settle a scandalous lifestyle publication.`,
            ],
          }),
        },
        {
          text: `Pre-empt the leak! Post a funny, self-deprecating TikTok about the night`,
          effectText: `💬 +150,000 Fans relational organic growth, -10 Manager Trust (Annoyed at social media antics)`,
          onChoose: (s) => ({
            ...s,
            money: s.money + 120000, // Merch boom from viral clip
            fansRel: Math.min(100, s.fansRel + 15),
            managerRel: Math.max(0, s.managerRel - 10),
            latestScenarioOutcome: `📱 DANCE DEFEATED CLOWNS! You posted the video showing yourself having absolute fun, captioning it: 'Coach asked for hydration - I took it literally.' It went mega-viral with 40M views! The media blackmail lost all its impact.`,
            historyEvents: [
              ...s.historyEvents,
              `Successfully disarmed a tabloid blackmail campaign via viral social media transparency.`,
            ],
          }),
        },
      ],
    };
  });

  // ==========================================
  // CATEGORY 15: NFT & CRYP_COIN CONTROVERSY
  // ==========================================
  if ((state.ovr || 0) >= 80 && state.reputation >= 70) {
    categories.push(() => {
      return {
        id: `dyn_crypto_nft_sponsor`,
        title: "💎 Boardroom Deal: The Shady Global Sponsor",
        description: `A highly aggressive web3 startup ('Dex-Vault') offers you a staggering $1,250,000 cash endorsement to promote their highly volatile gaming NFT exchange to your primary fan channels. Analysts warn the currency is highly speculative and could rug-pull fans.`,
        imageType: "social",
        choices: [
          {
            text: `Accept the massive $1.25M sponsorship deal`,
            effectText: `+$1,250,000 cash in bank immediately, but -25 Fans relation & -15 Reputation (Backlash over crypto promotions)`,
            onChoose: (s) => ({
              ...s,
              money: s.money + 1250000,
              fansRel: Math.max(15, s.fansRel - 25),
              reputation: Math.max(15, s.reputation - 15),
              latestScenarioOutcome: `🤑 VAULT SECURED. You promoted the NFT. Your bank balance has surged massively. Fans are commenting with angry emojis on your feed, feeling betrayed by the speculative commercial.`,
              historyEvents: [
                ...s.historyEvents,
                `Endorsed a speculative crypto marketplace, generating immense wealth but drawing fan critique.`,
              ],
            }),
          },
          {
            text: `Decline crypto; pitch a Wholesome local charity foundation instead`,
            effectText: `-$120,000 launch costs, +25 Fans Relation, +15 Teammates Chemistry (They love your moral backbone)`,
            onChoose: (s) => ({
              ...s,
              money: Math.max(0, s.money - 120000),
              fansRel: Math.min(100, s.fansRel + 25),
              teammatesRel: Math.min(100, s.teammatesRel + 15),
              latestScenarioOutcome: `🕊️ PEOPLES CHAMPION! You rejected the shady crypto money and funded a neighborhood pitch project. The editorial headlines read: 'The True Gentleman of the Pitch.' Teammates applaud your integrity.`,
              historyEvents: [
                ...s.historyEvents,
                `Walked away from millions in cryptocurrency deals to fund grassroots neighborhood pitches.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 16: LOCKER ROOM MUTINY
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_dressing_room_mutiny`,
      title: "🥊 Mutiny: Sacking the Boss?",
      description: `The club vice-captain has cornered you in the private training ice-baths. He is distributing a secret players-only declaration letter demanding the board sack Manager ${state.manager?.name || "the coach"} immediately. They want you, the talisman, to lead the coup.`,
      imageType: "dressing_room",
      choices: [
        {
          text: `Sign dressing room petition; join the mutiny`,
          effectText: `-40 Manager Trust (The coach will hate you if he stays), +25 Teammates Chemistry (Locker room union hero)`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(10, s.managerRel - 40),
            teammatesRel: Math.min(100, s.teammatesRel + 25),
            latestScenarioOutcome: `🥊 JOINED MUTINY. You signed the declaration. The manager got wind of the revolt and looks at you in cold betrayal during training. Boardroom friction is boiling, but you have the dressing room standing block solid behind you.`,
            historyEvents: [
              ...s.historyEvents,
              `Sided with dressing room rebels in a dramatic locker-room player-coup petition against the manager.`,
            ],
          }),
        },
        {
          text: `Report the mutiny direct to the Manager`,
          effectText: `+45 Manager Trust (Untouchable coaches pet), -30 Teammates Chemistry (Brandished as a snake)`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 45),
            teammatesRel: Math.max(10, s.teammatesRel - 30),
            latestScenarioOutcome: `🐍 DOUBLE AGENT! You walked straight into the manager's office and detailed the plan. The coach sacked the rebel ringleaders. The team is shocked and looks at you with icy distrust, but the manager has sworn you absolute career safety.`,
            historyEvents: [
              ...s.historyEvents,
              `Exposed a secret locker room locker coup, cementing elite personal bonds with the manager.`,
            ],
          }),
        },
      ],
    };
  });

  // (Live 95th-minute goalkeeper penalty drama moved to KEY_MATCH phase for chronological accuracy)

  // ==========================================
  // CATEGORY 18: NIGHTCLUB INCIDENT
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_nightclub_incident`,
      title: "🪩 Nightclub Altercation",
      description: `You are out at a VIP nightclub after a big win. Someone spills a drink on you intentionally and starts insulting your club. A paparazzi is filming the entire thing waiting for your reaction.`,
      imageType: "dressing_room",
      choices: [
        {
          text: `Laugh it off and buy them a drink`,
          effectText: `+20 Fans Rel (Seen as classy), +10 Rep (Viral good guy video)`,
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 20),
            reputation: Math.min(100, s.reputation + 10),
            latestScenarioOutcome: `🍻 CLASS ACT. You bought the guy a drink and laughed off his insults. The video went viral and fans are loving your chilled-out personality.`,
            historyEvents: [
              ...s.historyEvents,
              `Defused a tense nightclub altercation with absolute class, earning viral praise.`,
            ],
          }),
        },
        {
          text: `Get in their face and cause a scene`,
          effectText: `🔥 50% Intimidator: +15 Morale, +20 Aggression aura | 50% PR Disaster: -20 Rep, -15 Manager Trust, Fined $50k`,
          onChoose: (s) => {
            if (Math.random() > 0.5) {
              return {
                ...s,
                morale: Math.min(100, s.morale + 15),
                latestScenarioOutcome: `🔥 DON'T MESS WITH THE BEST. You stood your ground and the instigator backed down. The media calls you a 'fierce competitor on and off the pitch.'`,
                historyEvents: [
                  ...s.historyEvents,
                  `Stood up to a heckler in a viral nightclub confrontation, proving your fiery character.`,
                ],
              };
            } else {
              return {
                ...s,
                reputation: Math.max(10, s.reputation - 20),
                managerRel: Math.max(10, s.managerRel - 15),
                money: Math.max(0, s.money - 50000),
                latestScenarioOutcome: `📉 PR DISASTER. You threw a punch and the video is everywhere. The club fined you $50k and the manager is furious about your lack of discipline.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Involved in a messy nightclub brawl that resulted in a heavy club fine and PR nightmare.`,
                ],
              };
            }
          },
        },
      ],
    };
  });

  // ==========================================
  // CATEGORY 19: FITNESS / INJURY DILEMMA
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_fitness_dilemma`,
      title: "🩹 The Fitness Dilemma",
      description: `You've been carrying a slight knock, and your fitness levels have dropped significantly (${Math.floor(state.fitness)}%). A massive cup final is just days away. The medical staff advise you to rest, but the manager is desperate for you to play.`,
      imageType: "training",
      choices: [
        {
          text: `Take painkillers and play through the pain`,
          effectText: `🔥 60% Heroic Performance: +20 Rep, +25 Fans Rel | 40% Aggravate Injury: -30 Fitness, Major Injury Penalty`,
          onChoose: (s) => {
            const success = Math.random() < 0.6;
            if (success) {
              return {
                ...s,
                reputation: Math.min(100, s.reputation + 20),
                fansRel: Math.min(100, s.fansRel + 25),
                managerRel: Math.min(100, s.managerRel + 15),
                latestScenarioOutcome: `🏆 HEROIC! You fought through the pain barrier and delivered a massive performance to help win the cup! The fans will never forget this sacrifice.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Played through a severe knock in a cup final, securing legendary status with the fans.`,
                ],
              };
            } else {
              return {
                ...s,
                fitness: Math.max(10, s.fitness - 30),
                injuryPenalty: (s.injuryPenalty || 0) + 2,
                latestScenarioOutcome: `🚑 DISASTER! Your body gave out in the first half. You had to be subbed off and now the injury is much worse. The medical staff are furious.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Ignored medical advice and aggravated an injury during a cup final, leading to a long layoff.`,
                ],
              };
            }
          },
        },
        {
          text: `Listen to the medical staff and sit out`,
          effectText: `+20 Fitness Recovery, -15 Manager Trust, -5 Morale (Missed final)`,
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 20),
            managerRel: Math.max(10, s.managerRel - 15),
            morale: Math.max(10, s.morale - 5),
            latestScenarioOutcome: `🩺 SENSIBLE. You sat out the final. The team struggled without you, and the manager is frustrated, but your body is healing properly for the long term.`,
            historyEvents: [
              ...s.historyEvents,
              `Missed a crucial cup final due to fitness concerns, prioritizing long-term health over immediate glory.`,
            ],
          }),
        },
      ],
    };
  });

  // ==========================================
  // CATEGORY 20: THE MASCOT INCIDENT (FUN/CRAZY)
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_mascot_fight`,
      title: "🦖 The Mascot Incident",
      description: `During a pre-season promotional event, the club's mascot (a 7-foot tall foam dinosaur) accidentally spills hot coffee on your favorite pair of limited-edition ${luxury} sneakers. A camera crew from ${media} is filming the whole thing live.`,
      imageType: "press",
      choices: [
        {
          text: `Laugh it off and hug the dinosaur`,
          effectText: `+20 Fans Rel, +5 Morale, but -10k Money (ruined shoes)`,
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 20),
            morale: Math.min(100, s.morale + 5),
            money: Math.max(0, s.money - 10000),
            latestScenarioOutcome: `😂 VIRAL MOMENT! The video of you hugging the clumsy dinosaur goes instantly viral! Fans love your humility.`,
            historyEvents: [
              ...s.historyEvents,
              `Went viral for a wholesome moment forgiving the club mascot on live television.`,
            ],
          })
        },
        {
          text: `Demand the mascot is fired immediately`,
          effectText: `🔥 50% Chance to look "Alpha" (+10 Manager Trust) | 50% Chance to look like a Villain (-25 Fans Rel, -15 Reputation)`,
          onChoose: (s) => {
            const roll = Math.random();
            if (roll < 0.5) {
              return {
                ...s,
                managerRel: Math.min(100, s.managerRel + 10),
                teammatesRel: Math.min(100, s.teammatesRel + 10),
                latestScenarioOutcome: `😎 ALPHA MENTALITY. You gave a ruthless Roy Keane-esque interview about "standards at this football club." The manager secretly loved it.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Asserted extreme professional standards after a bizarre altercation with a club mascot.`,
                ],
              }
            } else {
              return {
                ...s,
                fansRel: Math.max(0, s.fansRel - 25),
                reputation: Math.max(0, s.reputation - 15),
                latestScenarioOutcome: `🤬 PR DISASTER! Kids in the stadium are crying. You are now officially the most hated man on ${media}.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Lost massive public goodwill after angrily demanding the club mascot be fired over ruined shoes.`,
                ],
              }
            }
          }
        }
      ]
    }
  });

  // ==========================================
  // CATEGORY 21: TACTICAL DEMANDS
  // ==========================================
  if (state.manager.style !== "man_management") {
    categories.push(() => {
      let requirementText = "";
      let effectText = "";
      let successRoll = 0.5;

      switch (state.manager.style) {
        case "pressing":
          requirementText = "You need to press from the front. If you don't run until you drop, you don't play.";
          effectText = "Must increase Stamina/Work Rate. If successful: +20 Manager Trust. If failed: Benched (-30 Manager Trust).";
          successRoll = player.attributes.stamina > 75 ? 0.8 : 0.3;
          break;
        case "playmaking":
        case "possession":
          requirementText = "You need to drop deep, link play, and never lose the ball. I don't care about your goals if you ruin the structure.";
          effectText = "Must adapt to short passing. If successful: +20 Manager Trust. If failed: Benched (-30 Manager Trust).";
          successRoll = player.attributes.passing > 75 && player.attributes.vision > 75 ? 0.8 : 0.3;
          break;
        case "defensive":
        case "pragmatic":
          requirementText = "I need discipline. You track back on defense, or you sit next to me on the bench.";
          effectText = "Must adapt to defensive duties. If successful: +20 Manager Trust. If failed: Benched (-30 Manager Trust).";
          successRoll = player.attributes.defensiveAwareness > 60 ? 0.8 : 0.3;
          break;
        case "attacking":
          requirementText = "I want you taking risks in the final third. Don't play safe passes, go for the kill!";
          effectText = "Must play risky attacking football. If successful: +20 Manager Trust. If failed: Benched (-30 Manager Trust).";
          successRoll = player.attributes.vision > 70 || player.attributes.dribbling > 80 ? 0.8 : 0.3;
          break;
        case "mentality":
        case "clutch":
          requirementText = "I need warriors. We are going to war on that pitch. Give me aggression, give me passion!";
          effectText = "Must show aggression and leadership. If successful: +20 Manager Trust. If failed: Benched (-30 Manager Trust).";
          successRoll = player.attributes.aggression > 75 ? 0.8 : 0.3;
          break;
        default:
          requirementText = "I need you to fit my exact tactical blueprint. Adapt or leave.";
          effectText = "Must adapt tactically. If successful: +20 Manager Trust. If failed: Benched (-30 Manager Trust).";
          successRoll = 0.5;
          break;
      }

      return {
        id: `dyn_tactical_demand`,
        title: "📋 Managerial Tactical Ultimatum",
        description: `Manager ${state.manager.name} calls you into his office. He points to the tactical board. "Your archetype is fine for other coaches, but here we play ${state.manager.style} football. ${requirementText}"\n\nYour base stats give you a ${Math.round(successRoll * 100)}% chance of successfully adapting.`,
        imageType: "manager",
        choices: [
          {
            text: `Commit fully to the ${state.manager.style} system`,
            effectText: effectText,
            onChoose: (s) => {
              if (Math.random() < successRoll) {
                return {
                  ...s,
                  managerRel: Math.min(100, s.managerRel + 20),
                  morale: Math.min(100, s.morale + 10),
                  latestScenarioOutcome: `✅ ADAPTED! You successfully learned the ${state.manager.style} system. The manager praises your tactical intelligence in the press!`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Successfully evolved tactical game to fit ${state.manager.name}'s rigorous ${state.manager.style} philosophy.`,
                  ],
                };
              } else {
                return {
                  ...s,
                  managerRel: Math.max(0, s.managerRel - 30),
                  morale: Math.max(0, s.morale - 20),
                  latestScenarioOutcome: `❌ TACTICAL FAILURE! You looked lost on the pitch trying to execute the manager's instructions. You've been benched!`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Struggled to adapt to the manager's ${state.manager.style} system, resulting in a spell on the bench.`,
                  ],
                };
              }
            },
          },
          {
            text: `Refuse to change your natural game ("I play my way")`,
            effectText: `-40 Manager Trust, +15 Aura (Maverick status), High risk of being sold`,
            onChoose: (s) => ({
              ...s,
              managerRel: Math.max(0, s.managerRel - 40),
              aura: Math.min(100, (s.aura || 10) + 15),
              latestScenarioOutcome: `🔥 REBEL! You openly defied ${state.manager.name}'s tactics. The fans love your maverick swagger (+15 Aura), but the manager wants you gone!`,
              historyEvents: [
                ...s.historyEvents,
                `Openly rebelled against ${state.manager.name}'s tactical demands, embracing a maverick reputation.`,
              ],
            }),
          },
        ],
      };
    });
  }

  // ==========================================
  // CATEGORY 22: TOURNAMENT CLUTCH MOMENTS
  // (Live tournament knockout pitch moments moved to KEY_MATCH phase for chronological accuracy)

  // ==========================================
  // CATEGORY 23: DRESSING ROOM DYNAMICS
  // ==========================================
  categories.push(() => {
    const dynamics = [
      {
        title: "🥊 Dressing Room Bust-Up",
        desc: `Tempers have boiled over! After an intense training session, your manager ${state.manager.name} started tearing into a veteran teammate over tactical sloppiness. The teammate stands up and shouts back, flinging a water bottle. The dressing room falls dead silent, and both look to you for support.`,
        options: [
          {
            text: `Back the Manager. Tell the teammate to sit down and listen.`,
            effectText: `+30 Manager Trust, -30 Teammates Chem, +10 Aura`,
            onChoose: (s: JourneyState) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 30),
              teammatesRel: Math.max(0, s.teammatesRel - 30),
              aura: Math.min(100, (s.aura || 0) + 10),
              latestScenarioOutcome: `👔 TEACHER'S PET! You backed the manager. He was deeply grateful, cementing your starting spot, but the rest of the dressing room felt betrayed by your lack of solidarity.`,
              historyEvents: [...s.historyEvents, `Backed the manager over a veteran teammate during a fierce dressing room bust-up.`]
            })
          },
          {
            text: `Back your Teammate. Tell the manager he's out of line.`,
            effectText: `-30 Manager Trust, +30 Teammates Chem, +15 Aura`,
            onChoose: (s: JourneyState) => ({
              ...s,
              managerRel: Math.max(0, s.managerRel - 30),
              teammatesRel: Math.min(100, s.teammatesRel + 30),
              aura: Math.min(100, (s.aura || 0) + 15),
              latestScenarioOutcome: `🤝 BROTHERHOOD! You stood by your teammate. The squad loves you for it, uniting the players. However, the manager is furious and might drop you to the bench.`,
              historyEvents: [...s.historyEvents, `Defied the manager to protect a teammate in a dressing room bust-up.`]
            })
          },
          {
            text: `Stay completely out of it and look at the floor.`,
            effectText: `-10 Manager Trust, -10 Teammates Chem, -15 Aura`,
            onChoose: (s: JourneyState) => ({
              ...s,
              managerRel: Math.max(0, s.managerRel - 10),
              teammatesRel: Math.max(0, s.teammatesRel - 10),
              aura: Math.max(0, (s.aura || 0) - 15),
              latestScenarioOutcome: `👻 INVISIBLE. You avoided the conflict entirely. Both parties felt you lacked the spine to lead when it mattered most.`,
              historyEvents: [...s.historyEvents, `Avoided taking a side in a dressing room bust-up, losing respect from everyone.`]
            })
          }
        ]
      },

      {
        title: "🗣️ The Captain's Armband",
        desc: `The club captain has been dropped to the bench due to poor form. Manager ${state.manager.name} pulls you aside. "I want you to lead the team out today. But beware, the old guard in the dressing room might not like it."`,
        options: [
          {
            text: `Accept the armband with pride`,
            effectText: `+15 Aura, +10 Manager Trust | 40% chance of dressing room revolt (-25 Teammates Chem)`,
            onChoose: (s: JourneyState) => {
              const revolt = Math.random() < 0.4;
              if (revolt) {
                return {
                  ...s,
                  aura: Math.min(100, (s.aura || 0) + 15),
                  managerRel: Math.min(100, s.managerRel + 10),
                  teammatesRel: Math.max(0, s.teammatesRel - 25),
                  latestScenarioOutcome: `👑 CAPTAIN... BUT DIVIDED! You wore the armband, but several veteran players froze you out during the match. The dressing room is fractured.`,
                  historyEvents: [...s.historyEvents, `Accepted the captaincy amidst controversy, causing a rift with the veteran squad members.`]
                }
              } else {
                return {
                  ...s,
                  aura: Math.min(100, (s.aura || 0) + 15),
                  managerRel: Math.min(100, s.managerRel + 15),
                  teammatesRel: Math.min(100, s.teammatesRel + 10),
                  latestScenarioOutcome: `©️ LEADER! You accepted the armband and put in a commanding performance. Even the veterans respect your authority now.`,
                  historyEvents: [...s.historyEvents, `Stepped up as captain and successfully united the dressing room.`]
                }
              }
            }
          },
          {
            text: `Respectfully decline. Tell the manager to give it to a veteran.`,
            effectText: `+20 Teammates Chem, -10 Manager Trust, -5 Aura`,
            onChoose: (s: JourneyState) => ({
              ...s,
              teammatesRel: Math.min(100, s.teammatesRel + 20),
              managerRel: Math.max(0, s.managerRel - 10),
              aura: Math.max(0, (s.aura || 0) - 5),
              latestScenarioOutcome: `🤝 RESPECT! You declined the armband. The veterans appreciate your loyalty immensely, though the manager questions your leadership ambition.`,
              historyEvents: [...s.historyEvents, `Declined the captain's armband out of respect for the squad's veterans.`]
            })
          }
        ]
      },
      {
        title: "🗣️ Cliques and Factions",
        desc: `A rift has formed in the dressing room between the domestic players and the foreign imports. The atmosphere is toxic and results are slipping. As one of the star players, everyone is looking to see whose side you take.`,
        options: [
          {
            text: `Organize a players-only crisis meeting`,
            effectText: `Requires Leadership/Charisma. Success heals the squad; Failure worsens it.`,
            onChoose: (s: JourneyState) => {
              const success = Math.random() < 0.6; // Base 60%
              if (success) {
                return {
                  ...s,
                  teammatesRel: Math.min(100, s.teammatesRel + 30),
                  morale: Math.min(100, s.morale + 20),
                  latestScenarioOutcome: `🗣️ UNIFIER! You locked the dressing room door, aired out all grievances, and got everyone on the same page. The squad is united again!`,
                  historyEvents: [...s.historyEvents, `Successfully resolved a major dressing room rift via a players-only meeting.`]
                };
              } else {
                return {
                  ...s,
                  teammatesRel: Math.max(0, s.teammatesRel - 20),
                  morale: Math.max(0, s.morale - 15),
                  latestScenarioOutcome: `🔥 DISASTER! The meeting turned into a shouting match. Accusations flew, and the squad is more divided than ever.`,
                  historyEvents: [...s.historyEvents, `Attempted to fix a squad rift, but inadvertently made the dressing room more toxic.`]
                };
              }
            }
          },
          {
            text: `Stay out of it and focus strictly on your own game`,
            effectText: `+10 Manager Trust (Professionalism), -15 Teammates Chem`,
            onChoose: (s: JourneyState) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 10),
              teammatesRel: Math.max(0, s.teammatesRel - 15),
              latestScenarioOutcome: `🤐 NEUTRAL GROUND. You ignored the drama. The manager praised your focus, but the squad remains fractured and your teammates think you are aloof.`,
              historyEvents: [...s.historyEvents, `Remained neutral during a major dressing room civil war.`]
            })
          }
        ]
      },
      {
        title: "✨ The Flashy New Signing",
        desc: `The club just broke their transfer record to sign a new superstar forward in your position. He arrived in a helicopter, took your favorite parking spot, and acts like he owns the place.`,
        options: [
          {
            text: `Welcome him, mentor him, and form a deadly duo`,
            effectText: `+20 Teammates Chem, Chance to boost team performance, -10 Fan Relation (He steals your spotlight)`,
            onChoose: (s: JourneyState) => ({
              ...s,
              teammatesRel: Math.min(100, s.teammatesRel + 20),
              fansRel: Math.max(0, s.fansRel - 10),
              latestScenarioOutcome: `🤝 DYNAMIC DUO! You took the high road. You two are linking up perfectly on the pitch, even if he's getting more magazine covers than you.`,
              historyEvents: [...s.historyEvents, `Formed a lethal partnership with a flashy new club-record signing.`]
            })
          },
          {
            text: `Assert your dominance. Go hard on him in training.`,
            effectText: `+15 Aura, +10 Fan Rel | 50% chance to assert dominance, 50% chance of training ground bust-up`,
            onChoose: (s: JourneyState) => {
              if (Math.random() > 0.5) {
                return {
                  ...s,
                  aura: Math.min(100, (s.aura || 0) + 15),
                  fansRel: Math.min(100, s.fansRel + 10),
                  latestScenarioOutcome: `🐺 ALPHA! You absolutely destroyed him in a 1v1 drill. The message is sent: This is YOUR club. He now respects the hierarchy.`,
                  historyEvents: [...s.historyEvents, `Asserted alpha status over a record-breaking new signing in training.`]
                }
              } else {
                return {
                  ...s,
                  managerRel: Math.max(0, s.managerRel - 20),
                  teammatesRel: Math.max(0, s.teammatesRel - 15),
                  latestScenarioOutcome: `🥊 BUST-UP! You tackled him too hard, he reacted, and you both threw punches. Manager ${s.manager.name} is furious and fined you both.`,
                  historyEvents: [...s.historyEvents, `Involved in a violent training ground bust-up with a new superstar signing.`]
                }
              }
            }
          }
        ]
      }
    ];

    const dyn = sample(dynamics);

    return {
      id: `dyn_dressing_room_${dyn.title.toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
      title: dyn.title,
      description: dyn.desc,
      imageType: "dressing_room",
      choices: dyn.options
    };
  });

  // ==========================================
  
  // ==========================================
  // CATEGORY 24: THE WEIRD SUPERSTITION (FUN/CRAZY)
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_weird_superstition",
      title: "🧄 The Bizarre Superstition",
      description: `A well-known mystic approaches you with a bizarre ritual to guarantee a goal in the upcoming cup final. They insist you must wear your socks inside out and carry a clove of garlic in your left boot. The media has caught wind of this odd meeting.`,
      imageType: "social",
      choices: [
        {
          text: `Follow the mystic's ritual to the letter`,
          effectText: `+15 Morale, +5 Aura | -10 Manager Trust (He thinks you are losing it)`,
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 15),
            aura: Math.min(100, (s.aura || 0) + 5),
            managerRel: Math.max(0, s.managerRel - 10),
            latestScenarioOutcome: `🧄 MAGIC! You wore the garlic boot and actually scored a screamer! The fans now worship the garlic boot, though the manager rolled his eyes.`,
            historyEvents: [...s.historyEvents, `Adopted a bizarre garlic-boot superstition that surprisingly led to a cup final goal.`]
          })
        },
        {
          text: `Laugh it off and stick to normal preparation`,
          effectText: `+10 Manager Trust, +0 Morale`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            latestScenarioOutcome: `🧠 FOCUSED! You ignored the mystic. The manager appreciated your rational, professional approach to the big game.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 25: UNEXPECTED ESPORTS INVESTMENT
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_esports_investment",
      title: "🎮 The Esports Org",
      description: `Your friend convinces you to invest heavily in an up-and-coming Esports organization. It requires a massive upfront capital of $500k, but promises to make you popular with the Gen-Z demographic and potentially yield massive returns.`,
      imageType: "social",
      choices: [
        {
          text: `Invest $500k and become the face of the Org`,
          effectText: `-$500k Cash | 60% chance to gain +15 Aura & massive return, 40% chance the team flops.`,
          onChoose: (s) => {
            const success = Math.random() < 0.6;
            if (success) {
              return {
                ...s,
                money: s.money - 500000 + 1500000,
                aura: Math.min(100, (s.aura || 0) + 15),
                latestScenarioOutcome: `🏆 GG! Your Esports team won the World Championship! Your $500k investment tripled and Gen-Z fans are flooding your socials (+15 Aura, +$1M net).`,
                historyEvents: [...s.historyEvents, `Founded a highly successful Esports organization that won a World Championship.`]
              };
            } else {
              return {
                ...s,
                money: Math.max(0, s.money - 500000),
                aura: Math.max(0, (s.aura || 0) - 5),
                latestScenarioOutcome: `📉 REKT! The Esports team got relegated and disbanded. You lost your $500k investment and got memed on Twitter.`,
                historyEvents: [...s.historyEvents, `Lost half a million dollars on a failed Esports venture.`]
              };
            }
          }
        },
        {
          text: `Pass on the opportunity. Football is my only game.`,
          effectText: `+10 Focus (Manager Trust)`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            latestScenarioOutcome: `⚽ You kept your money and focus strictly on the pitch.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 26: THE REALITY TV SHOW OFFER
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_reality_tv",
      title: "📺 Reality TV Drama",
      description: `A major streaming network offers you a massive contract to star in a "Behind the Scenes" reality show documenting your season. The cameras will follow you everywhere, including the dressing room.`,
      imageType: "media",
      choices: [
        {
          text: `Sign the TV Deal! Camera crews everywhere!`,
          effectText: `+$2M Cash, +20 Aura | -25 Teammates Chem, -20 Manager Trust`,
          onChoose: (s) => ({
            ...s,
            money: s.money + 2000000,
            aura: Math.min(100, (s.aura || 0) + 20),
            teammatesRel: Math.max(0, s.teammatesRel - 25),
            managerRel: Math.max(0, s.managerRel - 20),
            latestScenarioOutcome: `🎬 HOLLYWOOD! The show is a global hit, earning you $2M and making you a mainstream celeb! However, your teammates HATE the constant cameras in the dressing room.`,
            historyEvents: [...s.historyEvents, `Starred in a controversial but highly lucrative reality TV series during the season.`]
          })
        },
        {
          text: `Reject it. The dressing room is sacred.`,
          effectText: `+20 Teammates Chem, +15 Manager Trust`,
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 20),
            managerRel: Math.min(100, s.managerRel + 15),
            latestScenarioOutcome: `🔒 SACRED GROUND. You rejected the cameras. The squad deeply respects your commitment to privacy and team unity.`,
            historyEvents: [...s.historyEvents, `Rejected a massive reality TV deal to protect the sanctity of the dressing room.`]
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 27: FASHION LINE LAUNCH
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_fashion_line_${Math.random().toString(36).substring(7)}`,
      title: "🧥 High Fashion Ambitions",
      description: `You have the opportunity to launch your own luxury streetwear brand. It requires significant free time and $800k in startup costs. If successful, you could become a global fashion icon.`,
      imageType: "social",
      choices: [
        {
          text: `Launch the brand and model at Fashion Week`,
          effectText: `-$800k | 50% Huge Success (+25 Aura, +$3M), 50% Fashion Disaster (-15 Fans Rel, lose money)`,
          onChoose: (s) => {
            if (Math.random() > 0.5) {
              return {
                ...s,
                money: s.money - 800000 + 3000000,
                aura: Math.min(100, (s.aura || 0) + 25),
                latestScenarioOutcome: `✨ VOGUE! Your streetwear brand took over Paris Fashion Week! You made $3M and are now a global style icon (+25 Aura).`,
                historyEvents: [...s.historyEvents, `Launched a globally successful luxury streetwear brand, becoming a fashion icon.`]
              }
            } else {
              return {
                ...s,
                money: Math.max(0, s.money - 800000),
                fansRel: Math.max(0, s.fansRel - 15),
                latestScenarioOutcome: `🗑️ FASHION FAUX PAS! Critics hated your designs, calling them "overpriced rags". You lost the $800k and got ridiculed by rival fans.`,
                historyEvents: [...s.historyEvents, `Lost $800k on a failed luxury fashion brand that was mocked by critics.`]
              }
            }
          }
        },
        {
          text: `Focus on football, stick to sponsored gear.`,
          effectText: `No effect.`,
          onChoose: (s) => ({
            ...s,
            latestScenarioOutcome: `👕 You politely declined the fashion venture.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 28: FAN OWNERSHIP BAILOUT
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_fan_bailout_${Math.random().toString(36).substring(7)}`,
      title: "🆘 Save Your Childhood Club",
      description: `News breaks that your childhood club in the lower divisions is facing imminent bankruptcy. They need a $1M injection to survive. The fans are begging you to save them.`,
      imageType: "media",
      choices: [
        {
          text: `Bail them out ($1M)`,
          effectText: `-$1M Cash | +30 Fans Rel, +20 Aura, Guaranteed Legendary Status`,
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 1000000),
            fansRel: Math.min(100, s.fansRel + 30),
            aura: Math.min(100, (s.aura || 0) + 20),
            latestScenarioOutcome: `🦸‍♂️ SAVIOR! You wired $1M to save the club. They named a stand after you. You are forever a legend in your hometown.`,
            historyEvents: [...s.historyEvents, `Personally financed a $1M bailout to save your childhood club from bankruptcy.`]
          })
        },
        {
          text: `It's a bad investment. Don't interfere.`,
          effectText: `-15 Fans Rel (Seen as out of touch / greedy)`,
          onChoose: (s) => ({
            ...s,
            fansRel: Math.max(0, s.fansRel - 15),
            latestScenarioOutcome: `📉 The childhood club went into administration. Fans back home called you a sellout who forgot their roots.`,
            historyEvents: [...s.historyEvents, `Refused to bail out your bankrupt childhood club, causing major backlash from local fans.`]
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 29: CRAZY CELEBRATION PLAN
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_celebration_fine`,
      title: "🕺 The Viral Celebration Plan",
      description: `Teammates are egging you on to debut an outrageous, slightly cheeky goal celebration for your next televised fixture. Filming a teaser in training would explode online, though league officials might fine you for taunting.`,
      imageType: "social",
      choices: [
        {
          text: `Tease the celebration on social media ahead of the clash`,
          effectText: `+20 Aura, +14 Fans Rel | -$75k League Warning Fine, -8 Manager Trust`,
          onChoose: (s) => ({
            ...s,
            aura: Math.min(100, (s.aura || 0) + 20),
            fansRel: Math.min(100, s.fansRel + 14),
            money: Math.max(0, s.money - 75000),
            managerRel: Math.max(0, s.managerRel - 8),
            latestScenarioOutcome: `🔥 VIRAL BUZZ! The training clip racked up millions of views overnight and fired up supporters, though the league hit you with a $75k conduct fine.`,
            historyEvents: [...s.historyEvents, `Sparked a viral media frenzy by teasing a bold goal celebration ahead of a televised clash.`]
          })
        },
        {
          text: `Scrap the stunt and keep your celebration understated`,
          effectText: `+8 Manager Trust, +4 Morale`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 8),
            morale: Math.min(100, s.morale + 4),
            latestScenarioOutcome: `👏 ALL BUSINESS. You waved off the viral stunt and focused on sharp finishing drills. The coaching staff loved your discipline.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });
  // (Live referee confrontation moved to KEY_MATCH phase for chronological accuracy)

  
  // ==========================================
  // CATEGORY 31: THE SECRET PARTY (FUN)
  // ==========================================
  categories.push(() => {
    return {
      id: `dyn_secret_party_${Math.random().toString(36).substring(7)}`,
      title: "🎉 The Underground VIP Party",
      description: `It's 2 AM on a Wednesday. The most exclusive underground party in the city is happening, and your teammate invites you. The manager strictly banned late-night outings this week, but A-list celebrities will be there.`,
      imageType: "social",
      choices: [
        {
          text: `Sneak out and hit the party!`,
          effectText: `50% Legendary Night (+20 Aura, +15 Teammates), 50% Busted by Paparazzi (-25 Manager Trust, -$50k Fine)`,
          onChoose: (s) => {
            if (Math.random() > 0.5) {
              return {
                ...s,
                aura: Math.min(100, (s.aura || 0) + 20),
                teammatesRel: Math.min(100, s.teammatesRel + 15),
                latestScenarioOutcome: `🍾 EPIC NIGHT! You partied with celebrities and snuck back into your bed completely undetected. You're a locker room legend!`,
                historyEvents: [...s.historyEvents, `Pulled off a legendary secret night out with A-list celebrities right under the manager's nose.`]
              }
            } else {
              return {
                ...s,
                managerRel: Math.max(0, s.managerRel - 25),
                money: Math.max(0, s.money - 50000),
                latestScenarioOutcome: `📸 BUSTED! Paparazzi caught you leaving the club at 4 AM. The manager fined you $50k and made you run extra laps.`,
                historyEvents: [...s.historyEvents, `Got caught by paparazzi sneaking out to a VIP party, causing a massive media scandal.`]
              }
            }
          }
        },
        {
          text: `Stay in bed. We have training tomorrow.`,
          effectText: `+10 Manager Trust, +5 Fitness`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            fitness: Math.min(100, s.fitness + 5),
            latestScenarioOutcome: `😴 SLEEP TIGHT. You got your full 8 hours. The teammate who went out got caught and fined.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 32: THE RIVAL'S MIND GAMES
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_rival_mind_games",
      title: "🐍 The Rival's Podcast Disrespect",
      description: `A star player from your biggest rival club went on a popular podcast and explicitly disrespected you, claiming you are "overrated" and "can't perform in big games." The media wants a response.`,
      imageType: "press",
      choices: [
        {
          text: `Trash talk back on Twitter!`,
          effectText: `+15 Aura, +10 Fans Rel | 50% You back it up in the derby, 50% You ghost and get memed (-20 Morale)`,
          onChoose: (s) => {
            if (Math.random() > 0.5) {
              return {
                ...s,
                aura: Math.min(100, (s.aura || 0) + 15),
                fansRel: Math.min(100, s.fansRel + 10),
                latestScenarioOutcome: `🔥 SAVAGE! You destroyed him on Twitter, and then scored a brace in the derby! You completely silenced the haters.`,
                historyEvents: [...s.historyEvents, `Engaged in a vicious media war with a rival star and completely humiliated them on the pitch.`]
              }
            } else {
              return {
                ...s,
                morale: Math.max(0, s.morale - 20),
                latestScenarioOutcome: `🤡 CLOWNED! You talked trash but ghosted in the derby. You are the laughing stock of social media right now.`,
                historyEvents: [...s.historyEvents, `Got embarrassed in the derby after talking massive amounts of trash online.`]
              }
            }
          }
        },
        {
          text: `Silence. Let the boots do the talking.`,
          effectText: `+10 Manager Trust, +10 Morale`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            morale: Math.min(100, s.morale + 10),
            latestScenarioOutcome: `🤐 STONE COLD. You refused to comment. When derby day came, your focused performance spoke volumes.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 33: THE DOCUMENTARY CREW
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_doc_crew",
      title: "🎥 All or Nothing Documentary",
      description: `The club has signed a deal with a streaming platform to film an "All or Nothing" documentary. The director approaches you in the dressing room wanting you to be the "villain" of the show to boost ratings.`,
      imageType: "media",
      choices: [
        {
          text: `Play the villain. Give them drama.`,
          effectText: `+$500k Cash, +25 Aura | -30 Fans Rel, -20 Manager Trust`,
          onChoose: (s) => ({
            ...s,
            money: s.money + 500000,
            aura: Math.min(100, (s.aura || 0) + 25),
            fansRel: Math.max(0, s.fansRel - 30),
            managerRel: Math.max(0, s.managerRel - 20),
            latestScenarioOutcome: `🦹‍♂️ PRIME ENTERTAINMENT. The documentary is a smash hit. People hate you, but your Aura and bank account are huge!`,
            historyEvents: [...s.historyEvents, `Embraced a highly controversial 'villain' persona for the club's streaming documentary.`]
          })
        },
        {
          text: `Refuse. I'm a professional, not an actor.`,
          effectText: `+15 Fans Rel, +15 Manager Trust`,
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 15),
            managerRel: Math.min(100, s.managerRel + 15),
            latestScenarioOutcome: `🛡️ INTEGRITY. The documentary portrayed you as the ultimate, boring professional. The manager loves you for it.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // (Live pitch invader scenario removed from off-pitch pool for chronological accuracy)
  
  // ==========================================
  // CATEGORY 35: CRYPTO SCAM OR MOON
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_crypto_moon",
      title: "🪙 The Dubious Crypto Token",
      description: `A shady sponsor offers you $2M upfront to relentlessly promote their new token "GoalCoin" on your social media. It could be a scam, or it could be a legitimate project.`,
      imageType: "media",
      choices: [
        {
          text: `Take the money and shill the coin.`,
          effectText: `+$2M Cash | 70% It's a scam (-40 Fans Rel, -20 Aura), 30% It's legit (+10 Aura)`,
          onChoose: (s) => {
            if (Math.random() < 0.7) {
              return {
                ...s,
                money: s.money + 2000000,
                fansRel: Math.max(0, s.fansRel - 40),
                aura: Math.max(0, (s.aura || 0) - 20),
                latestScenarioOutcome: `📉 RUG PULL! The coin was a complete scam. Thousands of your fans lost money. They are furious at you!`,
                historyEvents: [...s.historyEvents, `Severely damaged public reputation by promoting a fraudulent cryptocurrency to fans.`]
              }
            } else {
              return {
                ...s,
                money: s.money + 2000000,
                aura: Math.min(100, (s.aura || 0) + 10),
                latestScenarioOutcome: `🚀 TO THE MOON! GoalCoin was actually legit and spiked in value! Fans who bought in made money and love you.`,
                historyEvents: [...s.historyEvents, `Successfully promoted a highly profitable cryptocurrency, boosting wealth and tech credibility.`]
              }
            }
          }
        },
        {
          text: `Reject the shady deal.`,
          effectText: `No effect.`,
          onChoose: (s) => ({
            ...s,
            latestScenarioOutcome: `🚫 You avoided the crypto drama completely.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  
  // ==========================================
  // CATEGORY 36: THE BILLIONAIRE'S WHIM
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_billionaire",
      title: "🎩 The Eccentric Owner",
      description: `A mysterious tech billionaire just bought the club. He calls you into his office and asks for your direct input on who the next manager should be. He's willing to bypass the board entirely if you give him a name.`,
      imageType: "manager",
      choices: [
        {
          text: `Give him a name. Seize the power.`,
          effectText: `+25 Aura, +10 Manager Trust (with new manager) | -30 Teammates Chem (They think you run the club now)`,
          onChoose: (s) => ({
            ...s,
            aura: Math.min(100, (s.aura || 0) + 25),
            teammatesRel: Math.max(0, s.teammatesRel - 30),
            managerRel: Math.min(100, s.managerRel + 10),
            latestScenarioOutcome: `👑 PLAYER-DIRECTOR. You got the old manager sacked and brought in your favorite. The new manager loves you, but the dressing room is terrified of your power.`,
            historyEvents: [...s.historyEvents, `Acted as a shadow-director, convincing the new billionaire owner to sack the manager and hire your preferred candidate.`]
          })
        },
        {
          text: `Refuse to answer. I'm just a player.`,
          effectText: `+15 Teammates Chem, +10 Fans Rel`,
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 15),
            fansRel: Math.min(100, s.fansRel + 10),
            latestScenarioOutcome: `🛡️ MODESTY. You told the owner to let the sporting directors do their job. The squad respects your loyalty to the current structure.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 37: THE STATUE SCANDAL
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_statue",
      title: "🗿 The Controversial Statue",
      description: `The city wants to build a bronze statue of you outside the stadium. However, the eccentric artist they hired insists it must be a dramatic, avant-garde, completely nude depiction of you to "capture the raw essence of sport."`,
      imageType: "social",
      choices: [
        {
          text: `Approve the avant-garde statue!`,
          effectText: `+30 Aura, +10 Morale | -20 Manager Trust (Unnecessary distraction)`,
          onChoose: (s) => ({
            ...s,
            aura: Math.min(100, (s.aura || 0) + 30),
            morale: Math.min(100, s.morale + 10),
            managerRel: Math.max(0, s.managerRel - 20),
            latestScenarioOutcome: `🗽 MASTERPIECE! The statue was unveiled and went instantly viral globally! It's completely outrageous, but you are now a modern art icon.`,
            historyEvents: [...s.historyEvents, `Approved a highly controversial, avant-garde bronze statue of yourself outside the stadium.`]
          })
        },
        {
          text: `Demand a normal, family-friendly statue.`,
          effectText: `+15 Fans Rel`,
          onChoose: (s) => ({
            ...s,
            fansRel: Math.min(100, s.fansRel + 15),
            latestScenarioOutcome: `👏 TRADITIONAL. The statue is a normal pose of you kicking a ball. The fans love it, though the art world was disappointed.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 38: THE CROSSOVER BOUT
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_mma_crossover",
      title: "🥊 The MMA Charity Bout",
      description: `A famous loudmouth MMA fighter calls you out on social media, challenging you to a 3-round charity sparring match. It would raise millions for a children's hospital, but risks serious injury.`,
      imageType: "media",
      choices: [
        {
          text: `Accept the challenge! Step into the octagon!`,
          effectText: `+40 Fans Rel, +30 Aura | 50% You survive (+20 Morale), 50% You get knocked out (-30 Fitness, -20 Form)`,
          onChoose: (s) => {
            if (Math.random() > 0.5) {
              return {
                ...s,
                fansRel: Math.min(100, s.fansRel + 40),
                aura: Math.min(100, (s.aura || 0) + 30),
                morale: Math.min(100, s.morale + 20),
                latestScenarioOutcome: `🥊 SURVIVED! You went 3 rounds with the champ and didn't back down. You raised $5M for charity and the whole world respects you.`,
                historyEvents: [...s.historyEvents, `Competed in a viral charity MMA bout against a professional fighter, earning massive global respect.`]
              }
            } else {
              return {
                ...s,
                fansRel: Math.min(100, s.fansRel + 40),
                aura: Math.min(100, (s.aura || 0) + 30),
                fitness: Math.max(0, s.fitness - 30),
                latestScenarioOutcome: `🤕 KNOCKED OUT! You caught a head kick in round 1 and went to sleep. You raised the money, but your manager is furious and you miss the next 3 weeks recovering.`,
                historyEvents: [...s.historyEvents, `Got knocked out cold in a charity MMA bout, causing a major mid-season injury.`]
              }
            }
          }
        },
        {
          text: `Decline. I'm a footballer, not a fighter.`,
          effectText: `+10 Manager Trust, -10 Aura`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            aura: Math.max(0, (s.aura || 0) - 10),
            latestScenarioOutcome: `🛡️ You ignored the call-out. The fighter called you a coward, but your manager praised your professionalism.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 39: TACTICAL MASTERS & DEVELOPMENT
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_tactical_master",
      title: "📋 Tactical Shift & Managerial Expectation",
      description: `${state.manager.name} calls you into his office before a crucial stretch of fixtures. He wants to overhaul your tactical assignment—demanding heavy defensive pressing and positional discipline to lock down matches.`,
      imageType: "manager",
      choices: [
        {
          text: `Master the tactical pressing scheme and sacrifice personal stat chasing`,
          effectText: `+20 Manager Trust, +15 Teammates Chem, +25% Development Boost next season (+25% Dev Boost)`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
            teammatesRel: Math.min(100, s.teammatesRel + 15),
            developmentBoost: 1.25,
            latestScenarioOutcome: `🎓 TACTICAL MASTERMIND! You executed the manager's press flawlessly. ${state.manager.name} praises your tactical maturity in the press conference (+20 Manager Trust, +25% Dev Boost).`,
            historyEvents: [...s.historyEvents, `Adapted tactical pressing duties for ${state.club.name}, earning high praise from manager ${state.manager.name}.`]
          })
        },
        {
          text: `Demand attacking freedom and refuse tracking back`,
          effectText: `-20 Manager Trust, +15 Morale, +10 Aura, -15% Development Boost (-15% Dev Boost)`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.max(0, s.managerRel - 20),
            morale: Math.min(100, s.morale + 15),
            aura: Math.min(100, (s.aura || 0) + 10),
            developmentBoost: 0.85,
            latestScenarioOutcome: `⚡ REBEL TALENT! You prioritized goals over tactical tracking. While you scored, ${state.manager.name} was furious on the touchline (-20 Manager Trust).`,
            historyEvents: [...s.historyEvents, `Clashed with manager ${state.manager.name} over tactical duties, choosing complete attacking freedom.`]
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 40: OFF-SEASON HIGH-ALTITUDE RETREAT
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_offseason_camp",
      title: "⚡ Off-Season Physical Conditioning",
      description: `During the off-season break, you have a 3-week window before pre-season begins. How do you prepare your body for the upcoming campaign?`,
      imageType: "dressing_room",
      choices: [
        {
          text: `Enroll in a high-altitude Alpine conditioning retreat ($150k)`,
          effectText: `+$150k Cost, +15 Fitness, +30% Development Boost next season`,
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 150000),
            fitness: Math.min(100, s.fitness + 15),
            developmentBoost: 1.30,
            latestScenarioOutcome: `🏔️ PEAK PHYSICALITY! You completed brutal high-altitude conditioning in the Alps. Your lung capacity and stamina are at all-time highs (+15 Fitness, +30% Dev Boost)!`,
            historyEvents: [...s.historyEvents, `Underwent intensive high-altitude summer training to boost lung capacity and stamina.`]
          })
        },
        {
          text: `Fly out for a luxury party vacation with celebrity friends ($200k)`,
          effectText: `+$200k Cost, +25 Morale, +15 Aura, -15 Fitness, -10 Manager Trust, -15% Dev Boost`,
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 200000),
            morale: Math.min(100, s.morale + 25),
            aura: Math.min(100, (s.aura || 0) + 15),
            fitness: Math.max(10, s.fitness - 15),
            managerRel: Math.max(0, s.managerRel - 10),
            developmentBoost: 0.85,
            latestScenarioOutcome: `🍾 HIGH LIFE! Photos of your Ibiza yacht party went viral. You had an incredible time (+25 Morale), but arrived at pre-season slightly out of shape (-15 Fitness).`,
            historyEvents: [...s.historyEvents, `Enjoyed a viral summer party holiday, returning to pre-season behind on physical conditioning.`]
          })
        },
        {
          text: `Rest quietly at home with family and personal physio ($40k)`,
          effectText: `+$40k Cost, +20 Fitness, +10 Manager Trust, +10% Dev Boost`,
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 40000),
            fitness: Math.min(100, s.fitness + 20),
            managerRel: Math.min(100, s.managerRel + 10),
            developmentBoost: 1.10,
            latestScenarioOutcome: `🧘 REFRESHED! You rested fully with family and daily physio massages, returning in crisp physical shape (+20 Fitness).`,
            historyEvents: [...s.historyEvents, `Opted for quiet rest and recovery during summer break, returning in crisp shape.`]
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 41: PAINKILLER INJECTIONS BEFORE CUP FINAL
  // ==========================================
  if (state.fitness < 75) {
    categories.push(() => {
      return {
        id: "dyn_cup_injections",
        title: "💉 The Painkiller Injections Dilemma",
        description: `You've picked up a painful ankle knock 3 days before a crucial cup fixture. Club doctors offer painkiller injections to numb the pain so you can start, but warn it risks worsening fatigue and stunting long-term stamina.`,
        imageType: "medical",
        choices: [
          {
            text: `Take the injections and risk long-term fatigue to play!`,
            effectText: `⚡ 70% Heroic Performance: +25 Manager Trust, +20 Fans Rel | 30% Worsened Injury: -25 Fitness, -15% Dev Boost`,
            onChoose: (s) => {
              if (Math.random() < 0.7) {
                return {
                  ...s,
                  managerRel: Math.min(100, s.managerRel + 25),
                  fansRel: Math.min(100, s.fansRel + 20),
                  morale: Math.min(100, s.morale + 15),
                  latestScenarioOutcome: `🦁 HEROIC SACRIFICE! Numbed by injections, you put in a heroic man-of-the-match performance! ${state.manager.name} calls you the ultimate warrior (+25 Manager Trust).`,
                  historyEvents: [...s.historyEvents, `Played through excruciating pain with medical injections to inspire the team to victory.`]
                };
              } else {
                return {
                  ...s,
                  fitness: Math.max(10, s.fitness - 25),
                  developmentBoost: 0.85,
                  latestScenarioOutcome: `🩹 AGGRAVATED DAMAGE! You limped off after 30 minutes. The injection numbed the warning signs, aggravating your injury (-25 Fitness, -15% Dev Boost).`,
                  historyEvents: [...s.historyEvents, `Suffered severe injury aggravation after playing with painkiller injections.`]
                };
              }
            }
          },
          {
            text: `Sit out the match to protect long-term physical health and stamina`,
            effectText: `-15 Manager Trust, +20 Fitness, +15% Development Boost next season`,
            onChoose: (s) => ({
              ...s,
              managerRel: Math.max(0, s.managerRel - 15),
              fitness: Math.min(100, s.fitness + 20),
              developmentBoost: 1.15,
              latestScenarioOutcome: `🛡️ SMART PRESERVATION. You rested to fully recover. ${state.manager.name} was disappointed to miss you, but your body is healthy and ready for long-term growth (+20 Fitness, +15% Dev Boost).`,
              historyEvents: [...s.historyEvents, `Protected long-term physical health by opting out of playing through severe pain.`]
            })
          }
        ]
      };
    });
  }

  // ==========================================
  // CATEGORY 42: LOCKER ROOM CAPTAINCY COLLISION
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_locker_room_clash",
      title: "⚡ Locker Room Fallout After Defeat",
      description: `Following a humbling 3-0 defeat, the senior club captain harshly berates several young players in the dressing room. Tensions boil over. As an influential starter, you must take a stand.`,
      imageType: "dressing_room",
      choices: [
        {
          text: `Confront the senior captain and defend the young players`,
          effectText: `+25 Teammates Chem, +20 Morale, +15 Aura, +15% Development Boost, -15 Manager Trust (Likes order)`,
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 25),
            morale: Math.min(100, s.morale + 20),
            aura: Math.min(100, (s.aura || 0) + 15),
            developmentBoost: 1.15,
            managerRel: Math.max(0, s.managerRel - 15),
            latestScenarioOutcome: `✊ NEW LEADER! You stood up to the veteran captain. The squad's youngsters view you as their protector (+25 Teammates Chem, +15% Dev Boost).`,
            historyEvents: [...s.historyEvents, `Stood up against senior locker room figures to protect young teammates from public scolding.`]
          })
        },
        {
          text: `Back the captain and demand higher standards from everyone`,
          effectText: `+20 Manager Trust, +15 Morale, -15 Teammates Chem`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
            morale: Math.min(100, s.morale + 15),
            teammatesRel: Math.max(0, s.teammatesRel - 15),
            latestScenarioOutcome: `🔥 ELITE DISCIPLINE! You demanded ruthless professional standards. ${state.manager.name} loves your relentless mentality (+20 Manager Trust).`,
            historyEvents: [...s.historyEvents, `Supported the club captain's strict discipline after a heavy derby defeat.`]
          })
        },
        {
          text: `Stay out of the argument and lead purely on the pitch`,
          effectText: `+10 Manager Trust, +10 Teammates Chem`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 10),
            teammatesRel: Math.min(100, s.teammatesRel + 10),
            latestScenarioOutcome: `🤫 DIPLOMATIC. You kept quiet during the argument, letting emotions cool down before training next morning.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 43: ALL-ACCESS DOCUMENTARY CAMERAS
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_documentary_crew",
      title: "🎬 All-Access Streaming Documentary",
      description: `A major streaming platform is filming a 10-part documentary series on ${state.club.name}. Producers offer you $400,000 for exclusive camera access inside your home, recovery lounge, and private car rides.`,
      imageType: "media",
      choices: [
        {
          text: `Grant full access and cash in ($400,000 Payout)`,
          effectText: `+$400k Money, +25 Aura, +20 Fans Rel, -15 Manager Trust, -10% Development Boost`,
          onChoose: (s) => ({
            ...s,
            money: s.money + 400000,
            aura: Math.min(100, (s.aura || 0) + 25),
            fansRel: Math.min(100, s.fansRel + 20),
            managerRel: Math.max(0, s.managerRel - 15),
            developmentBoost: 0.90,
            latestScenarioOutcome: `🎥 GLOBAL MEDIA STAR! The documentary became a worldwide binge watch. You earned $400k and millions of new fans (+25 Aura), though ${state.manager.name} hated the circus (-15 Trust).`,
            historyEvents: [...s.historyEvents, `Starred in a hit global streaming documentary, expanding brand reach worldwide.`]
          })
        },
        {
          text: `Ban cameras from your personal space to focus strictly on football`,
          effectText: `+20 Manager Trust, +15 Fitness, +20% Development Boost next season`,
          onChoose: (s) => ({
            ...s,
            managerRel: Math.min(100, s.managerRel + 20),
            fitness: Math.min(100, s.fitness + 15),
            developmentBoost: 1.20,
            latestScenarioOutcome: `🛡️ PURE FOCUS! You locked out the film crews. ${state.manager.name} applauded your commitment to pitch focus (+20 Manager Trust, +20% Dev Boost).`,
            historyEvents: [...s.historyEvents, `Declined invasive documentary cameras to maintain total focus on football development.`]
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 44: MENTAL TOUGHNESS & SPORTS PSYCHOLOGY
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_mental_coach",
      title: "🧠 High-Performance Mindset Protocol",
      description: `Ahead of a tense title run, the club brings in a world-renowned sports performance psychologist specializing in high-stakes composure and clutch execution under pressure.`,
      imageType: "dressing_room",
      choices: [
        {
          text: `Embrace daily visualization and cognitive conditioning sessions`,
          effectText: `+15 Morale, +20% Development Boost next season, +10 Manager Trust`,
          onChoose: (s) => ({
            ...s,
            morale: Math.min(100, s.morale + 15),
            managerRel: Math.min(100, s.managerRel + 10),
            developmentBoost: 1.20,
            latestScenarioOutcome: `🧠 CLUTCH MINDSET! Cognitive visualization has sharpened your decision-making in high-pressure match situations (+15 Morale, +20% Dev Boost).`,
            historyEvents: [...s.historyEvents, `Adopted high-performance sports psychology drills to elevate mental composure.`]
          })
        },
        {
          text: `Skip the mental coaching and double down on physical gym work`,
          effectText: `+10 Fitness`,
          onChoose: (s) => ({
            ...s,
            fitness: Math.min(100, s.fitness + 10),
            latestScenarioOutcome: `🏋️ RAW POWER. You focused strictly on physical gym reps to build muscle durability (+10 Fitness).`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 45: BIOMECHANICAL FOOTWEAR & CARBON BOOTS
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_biomech_boots",
      title: "👟 Biomechanical Custom Footwear Lab",
      description: `A German sports engineering firm offers to custom-mold carbon-fiber boots specifically tailored to your foot stride, promising enhanced acceleration and lower joint stress for $80,000.`,
      imageType: "dressing_room",
      choices: [
        {
          text: `Invest $80,000 for custom biomechanical carbon boots`,
          effectText: `+$80k Cost, +15 Fitness, +15% Development Boost next season`,
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 80000),
            fitness: Math.min(100, s.fitness + 15),
            developmentBoost: 1.15,
            latestScenarioOutcome: `👟 FUTURE TECH! The carbon-fiber boots reduce joint impact and optimize acceleration (+15 Fitness, +15% Dev Boost).`,
            historyEvents: [...s.historyEvents, `Invested in custom biomechanical carbon-fiber boots for physical optimization.`]
          })
        },
        {
          text: `Stick to standard sponsor issued boots and receive a $30,000 bonus`,
          effectText: `+$30,000 Money, +10 Fans Rel`,
          onChoose: (s) => ({
            ...s,
            money: s.money + 30000,
            fansRel: Math.min(100, s.fansRel + 10),
            latestScenarioOutcome: `👞 CLASSIC STYLE. You stuck with official sponsor boots and collected a loyalty bonus (+$30k).`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // ==========================================
  // CATEGORY 46: PRIVATE NUTRITIONIST & PERSONAL CHEF
  // ==========================================
  categories.push(() => {
    return {
      id: "dyn_private_chef",
      title: "🥗 Private Sports Macro-Nutritionist",
      description: `To eliminate energy crashes and accelerate muscle recovery between matches, a famous sports dietitian offers to become your full-time private chef for $100,000/year.`,
      imageType: "medical",
      choices: [
        {
          text: `Hire the full-time private sports chef ($100,000/yr)`,
          effectText: `-$100k Cost, +20 Fitness, +15% Development Boost next season`,
          onChoose: (s) => ({
            ...s,
            money: Math.max(0, s.money - 100000),
            fitness: Math.min(100, s.fitness + 20),
            developmentBoost: 1.15,
            latestScenarioOutcome: `🥗 NUTRITIONAL EXCELLENCE! Custom post-match macro meals have eliminated muscle soreness and accelerated physical recovery (+20 Fitness, +15% Dev Boost).`,
            historyEvents: [...s.historyEvents, `Hired a full-time sports macro-nutrition chef to optimize matchday recovery.`]
          })
        },
        {
          text: `Rely on the club canteen and standard home cooking`,
          effectText: `Save $100k, +4 Teammates Chem (Eat with squad)`,
          onChoose: (s) => ({
            ...s,
            teammatesRel: Math.min(100, s.teammatesRel + 4),
            latestScenarioOutcome: `🍽️ SQUAD CAMARADERIE. You stuck with the club canteen, saving $100k and bonding with teammates over meals.`,
            historyEvents: s.historyEvents
          })
        }
      ]
    };
  });

  // Filter out already used scenarios
  const unusedCategories = categories.filter((factory) => {
    const sc = factory();
    return !(state.usedScenarios || []).includes(sc.id);
  });

  // If player has exhausted most scenarios, reset older scenarios so game never freezes
  let activeUsed = state.usedScenarios || [];
  if (unusedCategories.length < 3 && activeUsed.length > 8) {
    activeUsed = activeUsed.slice(Math.floor(activeUsed.length / 2));
  }

  const poolToUse = unusedCategories.length > 0 ? unusedCategories : categories;
  const chosenFactory = sample(poolToUse) || categories[0];
  const scenario = chosenFactory();

  // Attach usedScenario tracking wrapper
  scenario.choices = scenario.choices.map((choice) => ({
    ...choice,
    onChoose: (s: JourneyState) => {
      const newState = choice.onChoose(s);
      const currentUsed = newState.usedScenarios || activeUsed;
      if (!currentUsed.includes(scenario.id)) {
        newState.usedScenarios = [...currentUsed, scenario.id];
      }
      return newState;
    },
  }));

  return scenario;
};
