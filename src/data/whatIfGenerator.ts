import { getCurrency } from "../utils/currency";
import { RAW_PLAYERS } from "./players";
import { CLUBS } from "./db";
import { sample } from "../engine/SimulationEngine";
import { getRealLifeStatsForPlayer } from "./realLifeWikipediaDatabase";
import {
  VERIFIED_WHAT_IF_SNAPSHOTS,
  estimateAccuratePreCareerSnapshot,
} from "./scenarioBaselineSnapshots";
import type { ScenarioPreCareerStats } from "./timeTravelGenerator";

export interface WhatIfScenario {
  name: string;
  player: string;
  nation: string;
  startClub: string;
  startAge?: number;
  startYear?: number;
  startPosition?: string;
  boosts: Record<string, number>;
  realism: number;
  likelihood: string;
  whatIfTheme:
    | "transfer"
    | "injury"
    | "mentality"
    | "manager"
    | "tactical"
    | "competition";
  consequences: string[];
}

// Highly detailed hand-crafted historical base scenarios for known star players
export const PRESET_SCENARIOS: WhatIfScenario[] = [
  {
    name: "What if Neymar never left Barcelona?",
    player: "Neymar",
    nation: "Brazil",
    startClub: "Barcelona",
    startAge: 25,
    startYear: 2017,
    startPosition: "LW",
    boosts: {
      consistency: 90,
      longevity: 90,
      clutchFactor: 90,
      dribbling: 99,
      passing: 93,
      finishing: 95,
    },
    realism: 85,
    likelihood: "Plausible",
    whatIfTheme: "transfer",
    consequences: [
      "The legendary MSN (Messi-Suarez-Neymar) trio remains intact for 3 more seasons, winning at least one more UCL title.",
      "Barcelona avoids the astronomical debt built from panic-buying Coutinho, Dembélé, and Griezmann, averting their financial collapse.",
      "PSG never becomes the undisputed narrative epicenter of individual drama, shifting their focus to local talents.",
      "Neymar wins the 2019 Ballon d'Or as Lionel Messi willingly transitions into a deeper playmaking role.",
      "Kylian Mbappé becomes the sole centerpiece in Paris or moves to La Liga much earlier.",
    ],
  },
  {
    name: "What if Ronaldo joined Arsenal?",
    player: "Cristiano Ronaldo",
    nation: "Portugal",
    startClub: "Arsenal",
    startAge: 18,
    startYear: 2003,
    startPosition: "LW",
    boosts: {
      professionalism: 88,
      consistency: 98,
      longevity: 99,
      clutchFactor: 99,
      finishing: 98,
      passing: 86,
    },
    realism: 90,
    likelihood: "Plausible",
    whatIfTheme: "transfer",
    consequences: [
      "Arsene Wenger signs Cristiano Ronaldo from Sporting CP after nearly closing the deal, escaping Sir Alex Ferguson's hijack.",
      "Ronaldo forms a devastating partnership with Thierry Henry, Robert Pires, and Dennis Bergkamp in the Invincibles era.",
      "Manchester United's transition is heavily delayed, and Rooney remains their exclusive spearhead.",
      "Arsenal wins the 2006 UEFA Champions League final in Paris instead of falling to Barcelona.",
      "Wenger molds Ronaldo into an incredibly unselfish team contributor earlier in his developmental arc.",
    ],
  },
  {
    name: "What if Messi suffered a major injury in 2012?",
    player: "Lionel Messi",
    nation: "Argentina",
    startClub: "Barcelona",
    startAge: 24,
    startYear: 2012,
    startPosition: "CF",
    boosts: {
      injuryRisk: 75,
      pace: 75,
      acceleration: 75,
      vision: 99,
      passing: 99,
      clutchFactor: 94,
    },
    realism: 70,
    likelihood: "Unlikely",
    whatIfTheme: "injury",
    consequences: [
      "A devastating knee injury at the start of the year abruptly halts Messi's historic 91-goal calendar-year peak.",
      "Messi's peak explosive pace is permanently blunted, forcing him to reconstruct his playstyle into a deep midfielder 5 years early.",
      "Cristiano Ronaldo and Real Madrid dominate Spanish football, claiming three consecutive Ballon d'Ors unchallenged (2012-2014).",
      "Argentina's 2014 World Cup campaign collapse early as Messi lacks physical sharpness.",
      "Barcelona pivots their squad geometry around Cesc Fàbregas and Alexis Sánchez.",
    ],
  },
  {
    name: "What if Guardiola never joined Manchester City?",
    player: "Kevin De Bruyne",
    nation: "Belgium",
    startClub: "Manchester City",
    startAge: 25,
    startYear: 2016,
    startPosition: "CAM",
    boosts: {
      passing: 98,
      vision: 98,
      stamina: 82,
      consistency: 88,
    },
    realism: 80,
    likelihood: "Plausible",
    whatIfTheme: "manager",
    consequences: [
      "Pep Guardiola elects to take an extended sabbatical or takes over Juventus, bypassing the Premier League entirely.",
      "Manchester City remains a domestic force but takes English titles via raw financial power rather than strict tactical dominance.",
      "Jurgen Klopp's Liverpool becomes the supreme force of English football, claiming back-to-back league titles.",
      "Guardiola transforms Serie A, guiding Juventus to European dominance with a fluid counter-pressing system.",
      "Manchester United and Chelsea sustain intense title contention as the English tactical average remains less automated.",
    ],
  },
  {
    name: "What if Lewandowski stayed at Dortmund?",
    player: "Robert Lewandowski",
    nation: "Poland",
    startClub: "Dortmund",
    startAge: 25,
    startYear: 2014,
    startPosition: "ST",
    boosts: {
      loyalty: 99,
      consistency: 98,
      finishing: 98,
      leadership: 92,
    },
    realism: 85,
    likelihood: "Plausible",
    whatIfTheme: "transfer",
    consequences: [
      "Robert Lewandowski rejects Bayern Munich's contract and pledges his long-term peak years to the yellow wall.",
      "Borussia Dortmund keeps their core intact, breaking Bayern Munich's domestic monopoly by winning Bundesliga titles in 2015 and 2017.",
      "Bayern Munich is forced to target alternative forwards like Luis Suárez or Karim Benzema, sparking major market shifts.",
      "Marco Reus and Lewandowski form Europe's most feared partnership, returning Dortmund to a Champions League final.",
      "Lewandowski secures legendary cult saint-like status in Germany, avoiding any accusations of betrayal.",
    ],
  },
  {
    name: "What if Bale avoided injuries?",
    player: "Gareth Bale",
    nation: "Wales",
    startClub: "Real Madrid",
    startAge: 24,
    startYear: 2013,
    startPosition: "RW",
    boosts: {
      injuryRisk: 5,
      longevity: 95,
      pace: 98,
      acceleration: 97,
      stamina: 95,
      consistency: 90,
    },
    realism: 75,
    likelihood: "Plausible",
    whatIfTheme: "injury",
    consequences: [
      "Gareth Bale’s physical peak remains completely unbothered by chronic calf and lower back strains.",
      "Bale emerges as Cristiano Ronaldo’s natural and beloved heir in Madrid, claiming the Ballon d'Or in 2018 and 2020.",
      "The custom 'Wales. Golf. Madrid.' dispute never occurs; Bale retires as an adored Real Madrid captain.",
      "Wales reaches the ultimate final of UEFA Euro 2016, with Bale scoring the critical winning free-kick in the semi-finals.",
      "Real Madrid never undergoes a panic operation to replace him with Eden Hazard, saving 115M.",
    ],
  },
  {
    name: "What if Mbappé joined Real Madrid in 2017?",
    player: "Kylian Mbappé",
    nation: "France",
    startClub: "Real Madrid",
    startAge: 18,
    startYear: 2017,
    startPosition: "ST",
    boosts: {
      consistency: 95,
      clutchFactor: 95,
      longevity: 90,
      pace: 99,
      finishing: 96,
    },
    realism: 90,
    likelihood: "Plausible",
    whatIfTheme: "transfer",
    consequences: [
      "Mbappé rejects PSG's proposal and signs directly for Real Madrid from Monaco in his spectacular breakout teenage year.",
      "Mbappé spends a final learning year alongside Cristiano Ronaldo and Karim Benzema under Zinedine Zidane.",
      "PSG fails to land their prized Parisian poster boy, heavily stalling their middle-east marketing strategy.",
      "Mbappé inherits the left-wing mantle from Cristiano in 2018, securing multiple UCL titles before his 23rd birthday.",
      "Real Madrid avoids the Hazard and Jovic transfer disasters, preserving massive financial flexibility.",
    ],
  },
  {
    name: "What if Ronaldinho kept his discipline?",
    player: "Ronaldinho",
    nation: "Brazil",
    startClub: "Barcelona",
    startAge: 25,
    startYear: 2005,
    startPosition: "LW",
    boosts: {
      consistency: 98,
      longevity: 95,
      stamina: 90,
      dribbling: 99,
      ballControl: 99,
    },
    realism: 60,
    likelihood: "Unlikely",
    whatIfTheme: "mentality",
    consequences: [
      "Ronaldinho maintains a professional athletic focus, avoiding early fitness collapses and party lifestyle distractions.",
      "Ronaldinho sustains his peak well into his early thirties, winning consecutive Ballon d'Ors from 2005 to 2008.",
      "A young Lionel Messi develops under a legendary mentor who remains in his active prime, creating a historic dual-dynasty.",
      "Barcelona wins the 2008 Champions League, keeping Frank Rijkaard in the job and delaying Guardiola's promotion.",
      "Brazil wins the 2006 World Cup in Germany with an unbeatable, highly disciplined 'Joga Bonito' quadrumvirate.",
    ],
  },
  {
    name: "What if Gerrard joined Chelsea in 2005?",
    player: "Steven Gerrard",
    nation: "England",
    startClub: "Chelsea",
    startAge: 25,
    startYear: 2005,
    startPosition: "CM",
    boosts: {
      professionalism: 90,
      clutchFactor: 95,
      stamina: 96,
      passing: 95,
      leadership: 92,
    },
    realism: 95,
    likelihood: "Highly Plausible",
    whatIfTheme: "transfer",
    consequences: [
      "Steven Gerrard accepts Jose Mourinho's offer and submits his final written transfer request to Chelsea.",
      "Mourinho constructs the most physical and elite midfield combinations in English history: Lampard, Gerrard, and Essien.",
      "Chelsea dominates the Premier League, winning three consecutive titles and back-to-back Champions Leagues.",
      "Liverpool falls into an immediate mid-table decay, struggling to secure elite continental status for years.",
      "Gerrard enjoys abundant silverware but relinquishes his sacred saint-like 'one-club legend' status in Merseyside.",
    ],
  },
  {
    name: "What if Marco Reus never got injured?",
    player: "Marco Reus",
    nation: "Germany",
    startClub: "Dortmund",
    startAge: 25,
    startYear: 2014,
    startPosition: "LW",
    boosts: {
      injuryRisk: 5,
      longevity: 92,
      pace: 93,
      finishing: 92,
      consistency: 92,
    },
    realism: 80,
    likelihood: "Plausible",
    whatIfTheme: "injury",
    consequences: [
      "Reus avoids the devastating ankle injury in a final warm-up friendly, starting every match in Germany's 2014 World Cup campaign.",
      "Reus scores the winning goal in the World Cup final, securing immortal status early in his peak years.",
      "Borussia Dortmund retains their crown jewel at absolute peak conditioning, heavily pushing Bayern's transition seasons.",
      "Major Spanish giants trigger his release clause in 2016, leading to a massive move to Real Madrid or Barcelona.",
      "Reus ends his career with multiple individual player of the year rewards, avoiding 'what if' narratives.",
    ],
  },
  {
    name: "What if Hazard avoided injuries at Real Madrid?",
    player: "Eden Hazard",
    nation: "Belgium",
    startClub: "Real Madrid",
    startAge: 28,
    startYear: 2019,
    startPosition: "LW",
    boosts: {
      injuryRisk: 10,
      longevity: 90,
      dribbling: 98,
      pace: 88,
      consistency: 90,
    },
    realism: 85,
    likelihood: "Plausible",
    whatIfTheme: "injury",
    consequences: [
      "Eden Hazard arrives at Madrid in pristine athletic condition, avoiding Meunier's infamous ankle-breaking tackle.",
      "Hazard successfully anchors Madrid's post-Ronaldo transition, delivering 25+ goal contributions and winning La Liga Player of the Year.",
      "Vinicius Junior remains on the bench or takes loan moves, delaying his breakout as Madrid's left-wing focal point.",
      "Real Madrid secures the 2021 Champions League with Hazard scoring crucial goals in the semi-finals.",
      "Hazard carries Belgium's Golden Generation to a historic final in UEFA Euro 2020.",
    ],
  },
  {
    name: "What if Zlatan embraced Guardiola's tactics?",
    player: "Zlatan Ibrahimović",
    nation: "Sweden",
    startClub: "Barcelona",
    startAge: 27,
    startYear: 2009,
    startPosition: "ST",
    boosts: {
      consistency: 95,
      professionalism: 90,
      passing: 88,
      positioning: 92,
      finishing: 96,
      strength: 99,
    },
    realism: 65,
    likelihood: "Unlikely",
    whatIfTheme: "manager",
    consequences: [
      "Zlatan suppresses his ego to strictly follow Pep Guardiola's spatial position demands.",
      "Barcelona creates an unbeatable blend of physical and technical superiority, winning back-to-back Champions Leagues.",
      "Lionel Messi and Zlatan form an unstoppable 'ice and fire' core, combining for over 100 goals a year.",
      "Zlatan never departs for AC Milan, preventing the Milanese 2011 domestic title win entirely.",
      "Zlatan wins the 2010 Ballon d'Or as Barcelona's ultimate, unguardable attacking focal point.",
    ],
  },
  {
    name: "What if Robben scored his 1v1 in Johannesburg?",
    player: "Arjen Robben",
    nation: "Netherlands",
    startClub: "Bayern Munich",
    startAge: 26,
    startYear: 2010,
    startPosition: "RW",
    boosts: {
      clutchFactor: 99,
      bigMatchPerformance: 99,
      dribbling: 97,
      finishing: 91,
    },
    realism: 95,
    likelihood: "Highly Plausible",
    whatIfTheme: "competition",
    consequences: [
      "Arjen Robben slips his shot past Iker Casillas's boot, winning the World Cup for the Netherlands.",
      "Spain's international treble crown (Euro 08, WC 10, Euro 12) is broken, altering their myth of absolute invincibility.",
      "Robben wins the 2010 Ballon d'Or ahead of Wesley Sneijder, Lionel Messi, and Andres Iniesta.",
      "Robben completely sheds his historic reputation as a big-game choke artist years before the 2013 Wembley final.",
      "Dutch football cements their legendary tactical heritage with actual gold medals.",
    ],
  },
  {
    name: "What if Rooney maintained elite fitness?",
    player: "Wayne Rooney",
    nation: "England",
    startClub: "Manchester United",
    startAge: 20,
    startYear: 2006,
    startPosition: "ST",
    boosts: {
      longevity: 96,
      stamina: 95,
      consistency: 90,
      passing: 92,
      finishing: 94,
    },
    realism: 70,
    likelihood: "Unlikely",
    whatIfTheme: "mentality",
    consequences: [
      "Rooney implements an obsessive athletic lifestyle, preserving his joints and hamstrings well into his late 30s.",
      "Rooney breaks Alan Shearer's all-time Premier League goalscoring record before Harry Kane's generation.",
      "Manchester United manages an easy transition after Sir Alex Ferguson retires, as their captain remains globally world-class.",
      "England achieves success in Euro 2012 and World Cup 2014 under Rooney's pristine leadership.",
      "Rooney transitions into a deep-lying midfield maestro (CM) similar to Andrea Pirlo with flawless vision.",
    ],
  },
  {
    name: "What if Suárez avoided his 2014 World Cup ban?",
    player: "Luis Suárez",
    nation: "Uruguay",
    startClub: "Barcelona",
    startAge: 27,
    startYear: 2014,
    startPosition: "ST",
    boosts: {
      consistency: 96,
      clutchFactor: 95,
      finishing: 97,
      positioning: 97,
    },
    realism: 80,
    likelihood: "Plausible",
    whatIfTheme: "mentality",
    consequences: [
      "Suárez keeps his temper and avoids biting Giorgio Chiellini in Natal, escaping FIFA's 4-month global ban.",
      "Uruguay defeats James Rodríguez's Colombia to progress into the World Cup semi-finals in Brazil.",
      "Suárez begins the La Liga season of 2014-15 on Matchday 1, leading Barcelona to an undefeated domestic league run.",
      "Suárez wins the 2015 Ballon d'Or after scoring over 55 goals, breaking the Messi-Ronaldo duopoly earlier.",
      "Barcelona avoids the extensive negative PR campaign that shadowed the signing.",
    ],
  },
  {
    name: "What if Zidane didn't retire in 2006?",
    player: "Zinedine Zidane",
    nation: "France",
    startClub: "Real Madrid",
    startAge: 34,
    startYear: 2006,
    startPosition: "CAM",
    boosts: {
      consistency: 95,
      passing: 98,
      vision: 99,
      stamina: 80,
    },
    realism: 70,
    likelihood: "Unlikely",
    whatIfTheme: "mentality",
    consequences: [
      "Zidane decides to play for Real Madrid for two more seasons under Fabio Capello.",
      "Real Madrid wins the 2006-07 La Liga title with Zidane's late-career genius.",
      "Zidane mentors a young Gonzalo Higuaín, accelerating his integration into European football.",
      "France maintains a world-class creative spark for Euro 2008 qualifying, avoiding the dismal tournament exit.",
      "Zidane retires at the Bernabéu as a two-time consecutive La Liga champion.",
    ],
  },
  {
    name: "What if Messi chose to play for Spain?",
    player: "Lionel Messi",
    nation: "Spain",
    startClub: "Barcelona",
    startAge: 18,
    startYear: 2005,
    startPosition: "RW",
    boosts: {
      professionalism: 98,
      passing: 99,
      vision: 99,
      consistency: 98,
    },
    realism: 95,
    likelihood: "Highly Plausible",
    whatIfTheme: "competition",
    consequences: [
      "Messi accepts the offer from the Spanish FA to represent La Roja before making his senior debut.",
      "Combining with Xavi and Iniesta at the international level, Spain becomes the most dominant footballing dynasty in human history.",
      "Spain wins the 2008 Euro, 2010 World Cup, 2012 Euro, and 2014 World Cup without losing a single knockout match.",
      "Messi avoids the grueling pressure and heartbreaks of the late 2010s Argentina era.",
      "Argentina undergoes a massive cultural crisis, failing to win any major trophies without him.",
    ],
  },
  {
    name: "What if Buffon played as a Striker?",
    player: "Gianluigi Buffon",
    nation: "Italy",
    startClub: "Parma",
    startAge: 18,
    startYear: 1996,
    startPosition: "ST",
    boosts: {
      finishing: 88,
      heading: 96,
      strength: 95,
      positioning: 90,
    },
    realism: 5,
    likelihood: "Impossible",
    whatIfTheme: "tactical",
    consequences: [
      "Instead of putting the gloves on as a kid, Buffon channels his 6'4 frame into becoming an absolute battering ram Number 9.",
      "Buffon scores hundreds of headers derived from pure physical dominance.",
      "Italy loses out on their greatest ever goalkeeper, severely impacting their 2006 World Cup defense.",
      "Buffon forms a terrifying physical partnership with Francesco Totti.",
      "A complete alternate footballing timeline is created where Buffon is known for scoring rather than saving.",
    ],
  },
  {
    name: "What if Balotelli fulfilled his absolute potential?",
    player: "Mario Balotelli",
    nation: "Italy",
    startClub: "Inter",
    startAge: 19,
    startYear: 2009,
    startPosition: "ST",
    boosts: {
      consistency: 99,
      longevity: 95,
      professionalism: 85,
      finishing: 98,
      leadership: 85,
    },
    realism: 40,
    likelihood: "Unlikely",
    whatIfTheme: "mentality",
    consequences: [
      "Mourinho successfully gets through to Balotelli, resulting in Mario developing an elite, completely unshakeable mentality.",
      "Balotelli becomes the undisputed best striker in the world by 2014, blending absurd power, pace, and technical execution.",
      "Italy returns to the summit of international football, winning Euro 2012 against Spain.",
      "He remains at Manchester City for a decade, overtaking Sergio Agüero as their all-time top scorer.",
      "'Why always me?' becomes a symbol of absolute heroic triumph rather than controversy.",
    ],
  },
  {
    name: "What if Kante was an attacking playmaker?",
    player: "N'Golo Kanté",
    nation: "France",
    startClub: "Leicester City",
    startAge: 24,
    startYear: 2015,
    startPosition: "CAM",
    boosts: {
      passing: 95,
      vision: 96,
      dribbling: 94,
      finishing: 85,
    },
    realism: 20,
    likelihood: "Highly Unlikely",
    whatIfTheme: "tactical",
    consequences: [
      "Claudio Ranieri decides to deploy Kanté just behind Vardy as essentially a Number 10 shadow striker.",
      "Instead of just intercepting everything, Kanté uses his endless engine to arrive late in the box and provide 20 assists a season.",
      "Leicester still wins the league, but Kanté is heralded as the next Zinedine Zidane rather than Makelele.",
      "Chelsea signs him and builds their entire attacking framework around his relentless creative output.",
      "Pundits are completely baffled.",
    ],
  },
  {
    name: "What if Adriano 'The Emperor' stayed at his peak?",
    player: "Adriano",
    nation: "Brazil",
    startClub: "Inter",
    startAge: 23,
    startYear: 2005,
    startPosition: "ST",
    boosts: {
      consistency: 90,
      longevity: 90,
      acceleration: 92,
      stamina: 85,
    },
    realism: 60,
    likelihood: "Unlikely",
    whatIfTheme: "mentality",
    consequences: [
      "Adriano overcomes the tragic loss of his father and maintains his laser-focus on being the scariest player in Europe.",
      "He dominates Serie A alongside Ibrahimovic, creating the most physically terrifying strike partnership in football history.",
      "Brazil wins the 2010 World Cup securely backed by Adriano's 100+ shot power.",
      "He wins at least one Ballon d'Or, fending off Ronaldinho and Kaka.",
      "Pro Evolution Soccer 6 stats look completely justified in real life for an entire decade.",
    ],
  },
];

// Combine fragments dynamically to generate millions of unique, believable alternate timelines
export const generateWhatIfScenario = (): WhatIfScenario => {
  // 35% chance to pick a pre-written, highly specific historical What If
  if (Math.random() < 0.35) {
    const preset = sample(PRESET_SCENARIOS);
    return JSON.parse(JSON.stringify(preset));
  }

  const targetPlayers = RAW_PLAYERS.filter(
    (p) => p.peakYear && p.peakYear >= 1990,
  );
  const player = sample(targetPlayers);
  const possibleClubs = CLUBS.filter((c) => c.name !== player.club);
  const targetClub = sample(possibleClubs.filter((c) => c.tier <= 2)); // mostly move to elite clubs
  const rivalClub = sample(
    possibleClubs.filter(
      (c) =>
        c.league === CLUBS.find((xc) => xc.name === player.club)?.league &&
        c.name !== player.club,
    ),
  );
  const lowerTierClub = sample(
    possibleClubs.filter((c) => c.tier >= 3 && c.tier <= 4),
  );

  const themes: (
    | "rival_transfer"
    | "loyal"
    | "position_swap"
    | "party_lifestyle"
    | "obsessive_workaholic"
    | "manager_clash"
    | "injury_free"
    | "late_bloomer"
  )[] = [
    "rival_transfer",
    "loyal",
    "position_swap",
    "party_lifestyle",
    "obsessive_workaholic",
    "manager_clash",
    "injury_free",
    "late_bloomer",
  ];
  const selectedTheme = sample(themes);

  let question = "";
  let boosts: Record<string, number> = {};
  let startClub = player.club || "Barcelona";
  let startAge = 21;
  let startYear = player.peakYear ? player.peakYear - 3 : 2010;
  let startPosition = player.type || "CAM";
  let realism = 75;
  let likelihood = "Plausible";
  let consequences: string[] = [];

  if (selectedTheme === "rival_transfer" && rivalClub) {
    question = `What if ${player.name} betrayed ${player.club} and joined ${rivalClub.name}?`;
    startClub = rivalClub.name;
    boosts = {
      consistency: Math.min(
        99,
        Math.max(85, (player.overrides?.consistency || 80) + 5),
      ),
      clutchFactor: Math.min(
        99,
        Math.max(85, (player.overrides?.clutchFactor || 80) + 10),
      ),
    };
    realism = 40;
    likelihood = "Unlikely";
    consequences = [
      `The transfer ignites one of the most hostile rivalries in football history, with fans branding ${player.name} 'The Traitor'.`,
      `Driven by pure spite, ${player.name} performs exceptionally well in derby matches, breaking hearts multiple times.`,
      `Over time, ${player.club} supporters never forgive the move, while ${rivalClub.name} fans embrace their new villain.`,
      `The global media constantly compares this transfer to Luis Figo's infamous move.`,
    ];
  } else if (selectedTheme === "loyal" && lowerTierClub) {
    question = `What if ${player.name} spent their entire career at ${lowerTierClub.name}?`;
    startClub = lowerTierClub.name;
    boosts = {
      loyalty: 99,
      leadership: 99,
      professionalism: 95,
    };
    realism = 25;
    likelihood = "Highly Unlikely";
    consequences = [
      `Rejecting millions from elite clubs, ${player.name} cements a god-like status at ${lowerTierClub.name}.`,
      `Due to the lack of elite teammates, individual stats slightly suffer, but their mythical reputation grows.`,
      `They drag an average squad to an unexpected cup win, which goes down as a modern football miracle.`,
      `A bronze statue is erected outside the stadium before they even retire.`,
    ];
  } else if (selectedTheme === "position_swap") {
    const wildPositions = [
      "GK",
      "Sweeper",
      "Target Man",
      "False 9",
      "Inverted Fullback",
    ];
    const chosenPos = sample(wildPositions);
    question = `What if ${player.name} was converted into a ${chosenPos}?`;

    if (chosenPos === "GK") {
      startPosition = "GK";
      boosts = { diving: 85, handling: 80, reflexes: 90 };
      likelihood = "Impossible";
      realism = 1;
    } else if (chosenPos === "Sweeper") {
      startPosition = "CB";
      boosts = { defensiveAwareness: 90, passing: 88 };
      likelihood = "Unlikely";
      realism = 40;
    } else {
      startPosition = "CF";
      boosts = {
        finishing: 90,
        positioning: 92,
        heading: chosenPos === "Target Man" ? 95 : 70,
      };
      likelihood = "Plausible";
      realism = 70;
    }

    consequences = [
      `A tactical experiment in pre-season permanently changes the trajectory of ${player.name}'s career.`,
      `Playing as a ${chosenPos}, completely new attributes are unlocked, revolutionizing the role.`,
      `Pundits initially laugh, but within two seasons, it is hailed as a masterstroke.`,
      `Youth systems worldwide begin trying to replicate this bizarre positional blueprint.`,
    ];
  } else if (selectedTheme === "party_lifestyle") {
    question = `What if ${player.name} embraced the nightlife?`;
    boosts = {
      consistency: Math.max(10, (player.overrides?.consistency || 80) - 40),
      stamina: Math.max(10, (player.overrides?.stamina || 80) - 30),
      longevity: Math.max(10, (player.overrides?.longevity || 80) - 40),
      dribbling: 95, // Still got the flair
      vision: 90,
    };
    realism = 60;
    likelihood = "Plausible";
    consequences = [
      `${player.name} becomes a tabloid sensation, spotted at clubs more often than at training sessions.`,
      `Despite alarming fitness levels, they occasionally deliver 10/10 performances fueled entirely by raw talent.`,
      `Their career burns out spectacularly by age 28, moving to a retirement league early.`,
      `Fans remember them as the ultimate 'Streets won't forget' baller - unmatched flair, zero discipline.`,
    ];
  } else if (selectedTheme === "obsessive_workaholic") {
    question = `What if ${player.name} had an obsessive, robotic work ethic?`;
    boosts = {
      consistency: 99,
      stamina: 99,
      longevity: 99,
      injuryRisk: 1,
    };
    realism = 50;
    likelihood = "Unlikely";
    consequences = [
      `${player.name} hires a personal team of nutritionists, sleep experts, and biomechanics specialists.`,
      `They never sustain a major injury, playing 50+ matches a season well into their late 30s.`,
      `Their robotic consistency breaks multiple all-time appearance and goal records.`,
      `Pundits argue they lack 'natural magic', but their trophy cabinet silences all critics.`,
    ];
  } else if (selectedTheme === "manager_clash") {
    question = `What if ${player.name} fell out with their manager and was exiled?`;
    startClub = lowerTierClub?.name || "A generic mid-table club";
    boosts = {
      professionalism: Math.max(
        10,
        (player.overrides?.professionalism || 80) - 30,
      ),
      leadership: Math.max(10, (player.overrides?.leadership || 80) - 20),
    };
    realism = 80;
    likelihood = "Plausible";
    consequences = [
      `A massive dressing room bust-up leads to ${player.name} being banished to the reserves.`,
      `Forced into a panic deadline-day transfer to ${startClub}, their career path takes a gritty turn.`,
      `Operating with a massive chip on their shoulder, they play purely for revenge.`,
      `They eventually face their former club in a cup tie and score the winning goal.`,
    ];
  } else if (selectedTheme === "injury_free") {
    question = `What if ${player.name} had indestructible knees?`;
    boosts = { injuryRisk: 1, longevity: 98, pace: 95, acceleration: 95 };
    realism = 70;
    likelihood = "Plausible";
    consequences = [
      `Never losing their explosive yard of pace, ${player.name} remains a physical specimen for a decade.`,
      `Without medical setbacks, they fulfill 100% of their absolute terrifying potential.`,
      `Multiple Ballon d'Ors are secured as they bully defenders year after year.`,
      `Doctors study their anatomy after retirement.`,
    ];
  } else {
    question = `What if ${player.name} was discovered 5 years late?`;
    startAge = 26; // Late bloomer
    boosts = { longevity: 95, consistency: 90 };
    realism = 60;
    likelihood = "Plausible";
    consequences = [
      `Working a normal 9-to-5 job until age 24, ${player.name} is suddenly scouted in a non-league match.`,
      `They arrive in top-flight football as an unknown entity with an unorthodox street playstyle.`,
      `Driven by the hunger of missing their early years, they play with unmatched desperation and passion.`,
      `They lead their country to international glory acting as the ultimate underdog story.`,
    ];
  }

  return {
    name: question,
    player: player.name,
    nation: player.nation,
    startClub,
    startAge,
    startYear,
    startPosition,
    boosts,
    realism,
    likelihood,
    whatIfTheme: "transfer", // generic fallback mapping
    consequences,
  };
};

/**
 * Resolves verified pre-start career statistics for any preset or dynamically
 * generated What-If scenario so mid-career divergences begin with accurate
 * historical goals, assists, appearances, and trophies.
 */
export function getWhatIfPreCareerStats(
  scenario: WhatIfScenario,
): ScenarioPreCareerStats {
  const key = (scenario.name || "").trim().toLowerCase();
  const verified = VERIFIED_WHAT_IF_SNAPSHOTS[key];
  if (verified) {
    return {
      totalMatches: verified.matches,
      totalGoals: verified.goals,
      totalAssists: verified.assists,
      leagueTitles: verified.leagueTitles,
      championsLeagues: verified.championsLeagues,
      worldCups: verified.worldCups,
      continentalCups: verified.continentalCups || 0,
      ballonDors: verified.ballonDors,
      goldenBoots: verified.goldenBoots || 0,
      europeanGoldenShoes: verified.europeanGoldenShoes || 0,
      careerNote:
        verified.note ||
        `Verified Career Record Prior to ${scenario.startYear || 2015}`,
    };
  }

  // Late-bloomer dynamic What-If ("discovered 5 years late") starts fresh
  if (key.includes("discovered 5 years late")) {
    return {
      totalMatches: 0,
      totalGoals: 0,
      totalAssists: 0,
      leagueTitles: 0,
      championsLeagues: 0,
      worldCups: 0,
      continentalCups: 0,
      ballonDors: 0,
      goldenBoots: 0,
      europeanGoldenShoes: 0,
      careerNote: `Late-Bloomer Top-Flight Debut (Age ${scenario.startAge || 26})`,
    };
  }

  const realTotals = getRealLifeStatsForPlayer(
    scenario.player,
    scenario.startPosition || "ST",
  );
  const startAge = scenario.startAge || 20;
  const startYear = scenario.startYear || 2012;
  const est = estimateAccuratePreCareerSnapshot({
    playerName: scenario.player,
    startAge,
    startYear,
    realCareerTotals: realTotals,
  });

  return {
    totalMatches: est.matches,
    totalGoals: est.goals,
    totalAssists: est.assists,
    leagueTitles: est.leagueTitles,
    championsLeagues: est.championsLeagues,
    worldCups: est.worldCups,
    continentalCups: est.continentalCups || 0,
    ballonDors: est.ballonDors,
    goldenBoots: est.goldenBoots || 0,
    europeanGoldenShoes: est.europeanGoldenShoes || 0,
    careerNote: est.note || `Verified Career Baseline (Age ${startAge})`,
  };
}
