import { SeasonResult } from "../types";

const TRANSFER_ARRIVALS = [
  "Joined {club} for a new chapter.",
  "Completed a blockbuster transfer to {club}.",
  "Arrived at {club} with massive expectations.",
  "Began a fresh journey in the colors of {club}.",
  "Signed for {club}, sending shockwaves through the market.",
  "Touched down at {club} ready to make an immediate impact.",
  "Unveiled at {club} to a roaring fanbase.",
  "Switched allegiances, penning a deal with {club}.",
  "Brought his talents to {club} in a highly anticipated move.",
  "Opened a new paradigm in his career by joining {club}.",
];

const DEBUTS = [
  "Burst onto the scene brilliantly at {club}.",
  "A scintillating debut season for {club}.",
  "Shocked the football world with a stellar introductory campaign.",
  "Emerged from nowhere to become a crucial player.",
  "Made a massive statement in his rookie year.",
  "First full season heralded the arrival of a new star.",
  "Instantly repaid {club}'s faith with dazzling performances.",
  "Introduced himself to the elite echelon of players in year one.",
  "Started his {club} legacy with absolute fireworks.",
  "A majestic and completely fearless introduction to top-flight football.",
];

const MANAGER_CHANGES = [
  "New manager {manager} arrived, shaking up the hierarchy.",
  "A managerial shift saw {manager} take the helm.",
  "{manager} was appointed to lead the project.",
  "The club entered a new era under the guidance of {manager}.",
  "{manager} took charge, bringing a completely different philosophy.",
  "A mid-season dugout change brought {manager} to the club.",
  "Tactical reboot initiated with the arrival of {manager}.",
  "{manager} was brought in to steady the ship.",
  "The boardroom appointed {manager} to reinvent the squad.",
  "Underwent a transitional phase as {manager} took over the reins.",
];

const POSITION_CHANGES = [
  "Position changed to {position}.",
  "Tactical demands forced a permanent shift to {position}.",
  "Reinvented himself successfully playing as a {position}.",
  "Transitioned into a new role as a {position}.",
  "Moved across the pitch, operating primarily as a {position}.",
  "Discovered a new dimension to his game after moving to {position}.",
  "Sacrificed his natural role to play as a {position} for the team balance.",
  "Evolved into a highly effective {position}.",
  "Deployed as a {position} to exploit specific opposition weaknesses.",
  "Mastered the complexities of the {position} role.",
];

const INJURY_PERSISTENCE = [
  "Battled major injuries but remained remarkably productive when fit.",
  "Showed immense mental fortitude to perform despite recurring injuries.",
  "Refused to let significant time on the treatment table derail his output.",
  "Consistently bounced back from physical setbacks to deliver key moments.",
  "A testament to resilience, scoring crucial goals despite injury woes.",
  "Managed his fragile body to still produce elite numbers.",
  "Played through the pain barrier repeatedly to help the squad.",
  "Overcame serious knocks to salvage a respectable statistical campaign.",
  "His per-90 metrics remained absurd despite a heavily fractured season.",
  "Injuries threatened to ruin the year, but his class shone through when available.",
];

const INJURY_STRUGGLES = [
  "Struggled heavily with a long-term injury.",
  "A devastating injury derailed what looked like a promising campaign.",
  "Spent months on the sidelines recovering from a serious knock.",
  "An injury-plagued season severely limited his impact.",
  "Struggled with lingering knocks that disrupted his rhythm constantly.",
  "Required surgery mid-season, halting his momentum completely.",
  "A frustrating year filled with physical setbacks and rehabilitation.",
  "Fought bravely, but his body constantly gave out this year.",
  "Missed critical stretches of the season due to muscle issues.",
  "Relegated to a spectator or minor role due to chronic fitness struggles.",
];

const TACTICAL_STRUGGLES = [
  "Struggled initially to click with {manager}'s tactical setup.",
  "Found it difficult to execute the demanding instructions of {manager}.",
  "Tactical friction with {manager} led to spells of poor form.",
  "Looked visibly uncomfortable in {manager}'s rigid system.",
  "Took time to adapt to the new pressing triggers and positional play.",
  "Failed to see eye-to-eye with {manager}'s vision temporarily.",
  "A square peg in a round hole trying to interpret {manager}'s tactics.",
  "His creative freedom was stifled by {manager}'s pragmatic approach.",
  "Endured a tough transition period adapting to {manager}'s demands.",
  "Clashed stylistically with the manager's preferred mode of play.",
];

const TACTICAL_THRIVES = [
  "Thrived instantly as the centerpiece of {manager}'s system.",
  "Flourished exceptionally in {manager}'s tactical setup.",
  "{manager}'s system unlocked an entirely new level of performance.",
  "Became the ultimate instrument for {manager}'s footballing philosophy.",
  "Executed {manager}'s pressing triggers perfectly, becoming undroppable.",
  "The tactical genius of {manager} elevated his game to new heights.",
  "Forged a brilliant understanding with the manager's tactical vision.",
  "Operated as the flawless fulcrum of {manager}'s chaotic pressing trap.",
  "Given complete freedom by {manager}, resulting in devastating form.",
  "{manager} built the entire attacking structure around his unique capabilities.",
];

const WC_WIN_CAPTAIN = [
  "Captained {nation} to historical World Cup glory.",
  "Wore the armband with immense pride, lifting the World Cup for {nation}.",
  "Led {nation} by example, achieving immortality as World Cup winning captain.",
  "A true leader of men, commanding {nation} to the ultimate global prize.",
  "Cemented legendary status by guiding {nation} to the World Cup as skipper.",
  "An inspirational captain's performance throughout the World Cup winning campaign.",
  "Achieved the absolute pinnacle of the sport, lifting the World Cup for {nation}.",
  "Immortalized in {nation}'s history as the captain who brought it home.",
  "Carried the weight of a nation perfectly, hoisting the World Cup trophy.",
  "The ultimate captain. Lifted the World Cup and achieved god-like status locally.",
];

const WC_WIN = [
  "Helped lead {nation} to win the FIFA World Cup.",
  "A national hero after helping {nation} lift the World Cup.",
  "Instrumental in {nation}'s historic World Cup triumph.",
  "Fulfilled a lifelong dream, winning the World Cup.",
  "Delivered immortal glory to {nation} on the global stage.",
  "Etched into the folklore of {nation} after World Cup success.",
  "Crowned a World Champion in an emotional, unforgettable tournament.",
  "Brought pride and the World Cup back to {nation}.",
  "Unstoppable on the international stage, culminating in WC glory.",
  "Played a vital role in {nation} conquering the world.",
];

const UCL_CLUTCH = [
  "Scored clutch goals to secure the Champions League title.",
  "Etched his name in history with the decisive goal in the Champions League.",
  "Delivered on the biggest stage, dragging the team to UCL glory.",
  "A legendary clutch performance, culminating in a Champions League triumph.",
  "Sealed {club}'s European triumph with unforgettable knockout stage heroics.",
  "Ice in his veins, netting crucial goals throughout the Champions League run.",
  "Stepped up when it mattered most, winning the UCL almost single-handedly.",
  "The ultimate big-game player, deciding the fate of the Champions League.",
  "A magical solo effort in Europe secured eternal legendary status.",
  "Hero of the continent; the decisive factor in {club}'s UCL win.",
];

const UCL_WIN = [
  "Helped secure the UEFA Champions League trophy.",
  "A driving force behind a historic Champions League campaign.",
  "Conquered Europe in a memorable Champions League run.",
  "Lifted the famous biggest ear trophy in a magical European night.",
  "Achieved European immortality with {club}.",
  "Masterminded {club}'s path to Champions League glory.",
  "Unforgettable scenes as {club} became Kings of Europe.",
  "Dominated the continent, winning the coveted Champions League.",
  "Completed club football, hoisting the UCL trophy.",
  "Played a seamlessly brilliant role in an awe-inspiring European conquest.",
];

const LEAGUE_WIN = [
  "Won the domestic league title in commanding fashion.",
  "Secured the league championship after a grueling marathon season.",
  "A pivotal figure in bringing the league title back to {club}.",
  "Dominated domestically to hoist the league trophy.",
  "Celebrated a hard-fought league victory with the {club} faithful.",
  "The engine behind a relentless, title-winning domestic campaign.",
  "Clinched the league title with weeks to spare.",
  "Overcame fierce domestic rivals to reign supreme in the league.",
  "Added another league winner's medal to his growing collection.",
  "Consistently brilliant across 38 games to secure the league championship.",
];

const GOALSCORER_BOOT = [
  "Won the Golden Boot after a wildly prolific scoring season.",
  "Captured the Golden Boot, terrorizing defenses nationwide.",
  "A merciless goalscoring season rewarded with the Golden Boot.",
  "Finished as the undisputed top scorer, claiming the Golden Boot.",
  "His inexorable scoring form earned him the prestigious Golden Boot.",
  "Broke defensive lines at will, securing the top scorer award.",
  "A truly terrifying goalscorer, finishing the year with the Golden Boot.",
  "Punished every defensive mistake to run away with the Golden Boot.",
  "Golden touch in front of goal netted him the ultimate scorer's prize.",
  "Statistically the most lethal finisher around, winning the Golden Boot.",
];

const GOALSCORER_PROLIFIC = [
  "Recorded an incredibly prolific goalscoring campaign.",
  "Found the back of the net with frightening regularity for {club}.",
  "A lethal campaign in front of goal, scoring from all angles.",
  "Enjoyed a wildly prolific scoring streak throughout the calendar year.",
  "A nightmare for centerbacks globally, scoring relentlessly.",
  "Broke club scoring records with ruthless efficiency.",
  "Delivered a masterclass in finishing over the entire season.",
  "Carried the team's offensive output with an avalanche of goals.",
  "Displayed a scary level of composure inside the penalty box.",
  "A phenomenally productive season purely in terms of raw goals scored.",
];

const PLAYMAKER_AWARDS = [
  "Named Playmaker of the Year for unmatched creativity.",
  "Dictated the tempo and won Playmaker of the Year honors.",
  "A creative masterclass rewarded with the Playmaker of the Year award.",
  "Recognized officially as the premier creative orchestrator in the sport.",
  "His unrivaled vision earned him the Playmaker of the Year accolade.",
  "Topped the assist charts, taking home Playmaker of the Year.",
  "Officially globally recognized as the best creator on the planet.",
  "His line-breaking passes won him the prestigious Playmaker of the Year.",
  "Produced chances out of thin air to secure the Playmaker of the Year.",
  "The maestro of the midfield, officially crowned Playmaker of the Year.",
];

const PLAYMAKER_PROLIFIC = [
  "Established himself as the primary creative orchestrator.",
  "Dictated the tempo of every match with elite passing and vision.",
  "Orchestrated attacks beautifully, logging assists at an absurd rate.",
  "Pulled the strings, showcasing unparalleled playmaking ability.",
  "The creative heartbeat of the system, providing endless high-quality chances.",
  "Unlocked low blocks effortlessly with line-breaking passes.",
  "Vision matched only by execution; an incredible creative campaign.",
  "Elevated the whole front line with his magical distribution.",
  "A prolific provider, operating as the ultimate offensive hub.",
  "Ripped defenses apart consistently with defense-splitting through balls.",
];

const WORLD_XI = [
  "Named to the prestigious World XI.",
  "Selected in the Team of the Year for his undeniable brilliance.",
  "Earned a rightful spot in the World XI.",
  "Recognized among the global elite by securing a World XI inclusion.",
  "Voted into the FIFPro World XI by his peers.",
  "His dominance was immortalized with a spot in the World XI.",
  "A permanent fixture in the World XI team.",
  "Globally acknowledged as the best in his position via World XI selection.",
  "Secured a spot in the Team of the Season globally.",
  "Cemented his status among the current greats with a World XI nod.",
];

const BDO_WIN = [
  "Crowned the best in the world, winning the Ballon d'Or.",
  "Individual brilliance recognized with the prestigious Ballon d'Or award.",
  "Captured the Ballon d'Or after an unstoppable individual year.",
  "Named the absolute finest footballer on the planet.",
  "Voted the Ballon d'Or winner in a landslide victory.",
  "Achieved the peak of individual recognition: The Ballon d'Or.",
  "Solidified his GOAT claim by taking home the Ballon d'Or.",
  "Won the highest individual honor in football, the Ballon d'Or.",
  "A magical season rewarded with the grandest prize: the Ballon d'Or.",
  "Ascended to the throne of world football, winning the Ballon d'Or.",
];

const BDO_SECOND = [
  "Finished a heartbreaking 2nd in Ballon d'Or voting.",
  "Narrowly missed out on the Ballon d'Or, finishing runner-up.",
  "Ranked 2nd in the world, just shy of the ultimate prize.",
  "Recognized as the second-best player on the planet.",
  "Took home the silver ball in a fiercely contested Ballon d'Or race.",
  "Finished 2nd for the Ballon d'Or despite an earth-shattering campaign.",
  "Unlucky to only finish 2nd in the Ballon d'Or rankings.",
  "Secured 2nd place in the Ballon d'Or, cementing elite status.",
  "Agonizingly close to the Ballon d'Or, finishing in 2nd place.",
  "Recognized universally as world class, landing 2nd for the Ballon d'Or.",
];

const BDO_THIRD = [
  "Finished 3rd on the Ballon d'Or podium.",
  "Secured a podium finish, taking 3rd in the Ballon d'Or.",
  "Ranked as the 3rd best player globally in Ballon d'Or voting.",
  "A brilliant season rewarded with 3rd place for the Ballon d'Or.",
  "Climbed onto the Ballon d'Or podium in 3rd place.",
  "Voted the 3rd best player on the planet.",
  "Earned the bronze ball in a competitive Ballon d'Or year.",
  "Took 3rd place in the Ballon d'Or, officially among the elite.",
  "A stellar campaign rounded off with a 3rd place Ballon d'Or finish.",
  "Solidified his superstar status by finishing 3rd for the Ballon d'Or.",
];

const VETERAN_MASTERCLASS = [
  "Defied age with a vintage, masterclass season.",
  "Rolled back the years with surprisingly spry and dominant performances.",
  "Used massive experience to guide the team to success gracefully.",
  "Adapted his game brilliantly to account for fading physical tools.",
  "A wise head on the pitch, leading by example despite aging legs.",
  "Transformed into a deeper, more cerebral orchestrator with age.",
  "Relying purely on football IQ, outsmarted younger, faster opponents.",
  "A masterclass in longevity, continuously delivering at the highest level.",
  "Slower now, but the mind remains razor sharp in critical moments.",
  "Showed the kids how it's done with a phenomenally intelligent campaign.",
];

const SOLID_CAMPAIGN = [
  "A solid, consistent campaign maintaining high standards.",
  "A highly reliable string of performances globally.",
  "A sturdy shift, establishing himself as a highly effective piece.",
  "Quietly effective, maintaining a tremendous standard of play.",
  "A stable campaign, contributing significantly without stealing headlines.",
  "Put in consistent, high-level shifts week-in, week-out.",
  "The unsung hero of the squad, anchoring the team when needed most.",
  "Not his flashiest year, but a highly effective and steady one.",
  "Did the dirty work perfectly, maintaining excellent squad balance.",
  "A consummate professional, delivering a very strong overall year.",
];

const QUIET_CAMPAIGN = [
  "A quiet season mostly focused on squad rotation and fitness.",
  "A transitional year characterized by steady, unspectacular rotation minutes.",
  "Operated mostly on the periphery, putting in shifting appearances.",
  "A muted campaign as he struggled to find consistent dominant form.",
  "A somewhat forgettable year masked by team results.",
  "Managed minutes carefully in a season of quiet contribution.",
  "Flew under the radar, providing depth and sporadic quality.",
  "A low-key season, functioning as a reliable squad option.",
  "Failed to hit absolute top gear, settling for a quiet depth role.",
  "Used sparingly, contributing quietly when called upon.",
];

const sample = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
const replaceVars = (str: string, vars: Record<string, string>) => {
  let res = str;
  for (const key in vars) {
    res = res.replace(new RegExp(`{${key}}`, "g"), vars[key]);
  }
  return res;
};

export const generateStory = (params: {
  isDebut: boolean;
  transferred: boolean;
  club: string;
  manager: string;
  managerChanged: boolean;
  positionChangedTo?: string;
  nation: string;
  wonUcl: boolean;
  wonWc: boolean;
  wonLeague: boolean;
  individualAwards: string[];
  bdoRank: number;
  clutchBonus: number;
  leadershipBonus: number;
  injury: boolean;
  goals: number;
  assists: number;
  averageRating: number;
  age: number;
  managerSynergyScore: number;
  shirtNumber?: number;
  inheritedShirt?: boolean;
}): string[] => {
  const story: string[] = [];
  const vars = {
    club: params.club,
    manager: params.manager,
    nation: params.nation,
    position: "",
    shirt: params.shirtNumber ? params.shirtNumber.toString() : "",
  };

  // Shirt number specific stories
  if (params.transferred && params.shirtNumber) {
    if (params.shirtNumber === 10)
      story.push(
        `Handed the iconic number 10 shirt upon arrival, carrying the creative expectations of the {club} fanbase.`,
      );
    else if (params.shirtNumber === 9)
      story.push(
        `Took the number 9 shirt, immediately tasked with leading the line and delivering goals.`,
      );
    else if (params.shirtNumber === 7)
      story.push(
        `Given the famous number 7 jersey, stepping into the shoes of club legends.`,
      );
    else if (params.shirtNumber > 30)
      story.push(
        `Opted for the unconventional #{shirt} shirt in a surprising move during the unveiling.`,
      );
    else if (Math.random() < 0.2)
      story.push(
        `Presented with the #{shirt} shirt during an electric stadium unveiling.`,
      );
  } else if (params.inheritedShirt && params.shirtNumber) {
    if (params.shirtNumber === 10)
      story.push(
        `Inherited the sacred number 10 shirt, symbolizing a transition into the main creative force for {club}.`,
      );
    else if (params.shirtNumber === 9)
      story.push(
        `Taking over the number 9 shirt as the undisputed focal point of the attack.`,
      );
    else if (params.shirtNumber === 7)
      story.push(
        `Awarded the historic number 7 jersey following a legendary summer reshuffle.`,
      );
    else
      story.push(
        `Finally switched to the preferred #{shirt} shirt, signaling a cemented status within the dressing room.`,
      );
  }

  // 1. Context / Arrival / Manager
  if (params.transferred) {
    story.push(replaceVars(sample(TRANSFER_ARRIVALS), vars));
  } else if (params.isDebut) {
    story.push(replaceVars(sample(DEBUTS), vars));
  }

  if (params.managerChanged && !params.transferred) {
    story.push(replaceVars(sample(MANAGER_CHANGES), vars));
  }

  // 2. Position Change
  if (params.positionChangedTo) {
    const pmap: Record<string, string> = {
      CAM: "number 10 / false 9",
      CM: "central midfielder",
      CDM: "deep-lying playmaker",
      CB: "center back",
      ST: "striker",
      LW: "left winger",
      RW: "right winger",
      LB: "left back",
      RB: "right back",
      LWB: "left wing-back",
      RWB: "right wing-back",
      GK: "goalkeeper",
    };
    vars.position = pmap[params.positionChangedTo] || params.positionChangedTo;
    story.push(replaceVars(sample(POSITION_CHANGES), vars));
  }

  // 3. Form & Synergy
  if (params.injury) {
    if (params.goals > 15 || params.averageRating > 7.3) {
      story.push(replaceVars(sample(INJURY_PERSISTENCE), vars));
    } else {
      story.push(replaceVars(sample(INJURY_STRUGGLES), vars));
    }
  } else {
    if (params.managerSynergyScore < 35 && !params.transferred) {
      story.push(replaceVars(sample(TACTICAL_STRUGGLES), vars));
    } else if (params.managerSynergyScore > 85 && params.averageRating > 7.5) {
      story.push(replaceVars(sample(TACTICAL_THRIVES), vars));
    }
  }

  // 4. Output / Trophies
  if (params.wonWc) {
    if (params.leadershipBonus > 0.08)
      story.push(replaceVars(sample(WC_WIN_CAPTAIN), vars));
    else story.push(replaceVars(sample(WC_WIN), vars));
  }

  if (params.wonUcl) {
    if (params.clutchBonus > 0.08)
      story.push(replaceVars(sample(UCL_CLUTCH), vars));
    else story.push(replaceVars(sample(UCL_WIN), vars));
  }

  if (params.wonLeague && !params.wonUcl) {
    story.push(replaceVars(sample(LEAGUE_WIN), vars));
  }

  // 5. Individual Recognition
  if (params.goals > 30) {
    if (
      params.individualAwards.includes("Golden Boot") ||
      params.individualAwards.includes("European Golden Shoe")
    ) {
      story.push(replaceVars(sample(GOALSCORER_BOOT), vars));
    } else {
      story.push(replaceVars(sample(GOALSCORER_PROLIFIC), vars));
    }
  } else if (params.assists >= 15) {
    if (params.individualAwards.includes("Playmaker of the Year")) {
      story.push(replaceVars(sample(PLAYMAKER_AWARDS), vars));
    } else {
      story.push(replaceVars(sample(PLAYMAKER_PROLIFIC), vars));
    }
  }

  if (params.individualAwards.includes("World XI")) {
    story.push(replaceVars(sample(WORLD_XI), vars));
  }

  if (params.bdoRank === 1) {
    story.push(replaceVars(sample(BDO_WIN), vars));
  } else if (params.bdoRank === 2) {
    story.push(replaceVars(sample(BDO_SECOND), vars));
  } else if (params.bdoRank === 3) {
    story.push(replaceVars(sample(BDO_THIRD), vars));
  }

  // 6. Flavor / Veteran
  if (params.age >= 34 && params.averageRating >= 7.2 && !params.injury) {
    story.push(replaceVars(sample(VETERAN_MASTERCLASS), vars));
  }

  if (
    story.filter(
      (s) =>
        !s.includes("Joined") && !s.includes("manager") && !s.includes("Burst"),
    ).length === 0
  ) {
    if (params.averageRating > 7.0)
      story.push(replaceVars(sample(SOLID_CAMPAIGN), vars));
    else story.push(replaceVars(sample(QUIET_CAMPAIGN), vars));
  }

  return story;
};
