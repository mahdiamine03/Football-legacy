import { JourneyScenario } from "./scenarios";
import { CustomPlayer, JourneyState, SeasonResult } from "../types";
import { getEraAdjustedClubs } from "../engine/SimulationEngine";

function sample<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateKeyMatch(
  player: CustomPlayer,
  state: JourneyState,
  latestSeason?: SeasonResult | null,
): JourneyScenario {
  const clubs = getEraAdjustedClubs(state.year);

  let possibleRivals = clubs.filter(
    (c) => c.league === state.club.league && c.name !== state.club.name,
  );
  if (possibleRivals.length === 0) {
    possibleRivals = clubs.filter(
      (c) => c.tier === state.club.tier && c.name !== state.club.name,
    );
  }
  if (possibleRivals.length === 0) {
    possibleRivals = clubs.filter((c) => c.name !== state.club.name);
  }

  const rival = sample(possibleRivals) || {
    name: "City Rivals FC",
    league: state.club.league,
    tier: state.club.tier,
  };

  // Ground the match stakes in the actual simulated season results when available
  const trophies = latestSeason?.trophies || [];
  const leaguePos = latestSeason?.leagueFinish || 0;
  const wonContinental = trophies.some((t) =>
    /champions league|european cup|libertadores|europa|continental/i.test(t),
  );
  const wonDomesticCup = trophies.some((t) =>
    /cup|copa|pokal|coupe|coppa|taça|trophy/i.test(t) && !/super/i.test(t),
  );

  let matchType = "Season-Defining Clash";
  if (wonContinental) {
    matchType = state.year < 1992 ? "European Cup Final" : "Continental Final";
  } else if (leaguePos === 1 || leaguePos === 2) {
    matchType = "Final-Day Title Decider";
  } else if (wonDomesticCup) {
    matchType = "Domestic Cup Final";
  } else if (leaguePos >= 16) {
    matchType = "Final-Day Survival Six-Pointer";
  } else if (state.club.tier <= 2) {
    matchType = sample([
      "Top-Four Decider",
      "Fierce Local Derby",
      "Knockout Semi-Final",
      "Continental Qualification Clash",
    ]);
  } else {
    matchType = sample([
      "Promotion Playoff Final",
      "Fierce Local Derby",
      "Domestic Cup Quarter-Final",
    ]);
  }

  const isGK = (player.position || "").toUpperCase() === "GK";
  const composure = player.attributes?.composure ?? 72;
  const finishing = player.attributes?.finishing ?? 72;
  const stamina = player.attributes?.stamina ?? 75;
  const clutchChance = Math.min(0.84, Math.max(0.45, 0.42 + composure * 0.0045));
  const finishChance = Math.min(0.82, Math.max(0.42, 0.38 + (finishing + composure) * 0.0024));

  const buildScenarioPool = (): JourneyScenario[] => {
    const pool: JourneyScenario[] = [
      // 1. Late Winner (88th minute)
      {
        id: `key_match_late_winner_${state.year}_${rival.name.replace(/\s+/g, "_")}`,
        title: `${matchType} vs ${rival.name} · 88th Minute`,
        description: `The stadium is shaking. You are locked at 1-1 against ${rival.name} in the 88th minute of the ${matchType}. A loose clearance drops onto your boot on the edge of the area while your striker makes a diagonal run across the penalty spot.`,
        imageType: "pitch",
        category: "Decisive Matchday Climax",
        urgency: "High Stakes",
        choices: [
          {
            text: "Take responsibility and unleash a first-time strike for glory",
            riskReward: "High Risk / High Reward",
            effectText: `${Math.round(finishChance * 100)}% Winner (+15 Morale, +16 Fans, +8 Rep) · Miss (-8 Morale, -8 Manager)`,
            agentCounsel: "Match-winners are remembered forever—just make sure your composure matches your ambition.",
            onChoose: (s) => {
              if (Math.random() < finishChance) {
                return {
                  ...s,
                  morale: Math.min(100, s.morale + 15),
                  fansRel: Math.min(100, s.fansRel + 16),
                  reputation: Math.min(100, s.reputation + 8),
                  aura: Math.min(100, (s.aura || 30) + 10),
                  latestScenarioOutcome: `THUNDERBOLT! You caught it clean on the half-volley and buried it into the top corner past the ${rival.name} keeper. The away end erupts as you seal the ${matchType}!`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Scored an unforgettable 88th-minute winner against ${rival.name} in the ${matchType}.`,
                  ],
                };
              }
              return {
                ...s,
                morale: Math.max(0, s.morale - 8),
                managerRel: Math.max(0, s.managerRel - 8),
                teammatesRel: Math.max(0, s.teammatesRel - 4),
                latestScenarioOutcome: `OFF THE CROSSBAR! Your ambitious strike grazed the woodwork and went behind while your teammate stood unmarked at the far post. The manager shakes his head on the touchline.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Struck the crossbar in the 88th minute of the ${matchType} against ${rival.name}.`,
                ],
              };
            },
          },
          {
            text: "Disguise a composed through-ball to your unmarked teammate",
            riskReward: "Selfless Leadership",
            effectText: "+12 Manager Trust, +14 Teammates Chem, +6 Morale",
            agentCounsel: "Coaches and teammates adore players who make the highest-percentage play under maximum stress.",
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 12),
              teammatesRel: Math.min(100, s.teammatesRel + 14),
              morale: Math.min(100, s.morale + 6),
              latestScenarioOutcome: `ICE-COLD VISION! You sold the defender with a shoulder drop and slid the pass across the six-yard box for a clinical finish. Pure team football.`,
              historyEvents: [
                ...s.historyEvents,
                `Delivered a clutch late assist in the ${matchType} against ${rival.name}.`,
              ],
            }),
          },
          {
            text: "Shield the ball, invite contact, and win a dangerous set-piece",
            riskReward: "Calculated Ambition",
            effectText: "+10 Fans Rel, +6 Aura, -10 Fitness (Heavy Challenge)",
            agentCounsel: "Smart dark arts in the final minutes—just be ready to absorb a heavy tackle.",
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 10),
              aura: Math.min(100, (s.aura || 30) + 6),
              fitness: Math.max(5, s.fitness - 10),
              latestScenarioOutcome: `STREET-SMART PLAY! You rolled the defender and drew a crunching foul right on the D, earning a yellow card for ${rival.name} and a lethal set-piece opportunity.`,
              historyEvents: [
                ...s.historyEvents,
                `Won a decisive late free-kick in the ${matchType} against ${rival.name}.`,
              ],
            }),
          },
        ],
      },

      // 2. 89th-Minute Penalty Hierarchy Drama (Moved cleanly from off-pitch scenarios)
      {
        id: `key_match_penalty_drama_${state.year}_${rival.name.replace(/\s+/g, "_")}`,
        title: `89th-Minute Penalty Drama · ${matchType}`,
        description: `The referee points to the spot in the 89th minute against ${rival.name} with the ${matchType} hanging by a thread. The club's designated penalty taker—who missed his last effort—hesitates near the ball as the entire stadium holds its breath.`,
        imageType: "pitch",
        category: "Decisive Matchday Climax",
        urgency: "High Stakes",
        choices: [
          {
            text: "Step forward, take the ball, and bury the pressure kick yourself",
            riskReward: "High Risk / High Reward",
            effectText: `${Math.round(clutchChance * 100)}% Composure Check (+18 Fans, +14 Aura, -6 Teammates) · Miss (-15 Fans, -12 Teammates)`,
            agentCounsel: `With ${composure} Composure, you have the nerve for this—if it hits the net, you own the headlines.`,
            onChoose: (s) => {
              if (Math.random() < clutchChance) {
                return {
                  ...s,
                  fansRel: Math.min(100, s.fansRel + 18),
                  aura: Math.min(100, (s.aura || 30) + 14),
                  reputation: Math.min(100, s.reputation + 8),
                  morale: Math.min(100, s.morale + 12),
                  teammatesRel: Math.max(0, s.teammatesRel - 6),
                  latestScenarioOutcome: `ICE IN THE VEINS! You sent the ${rival.name} goalkeeper the wrong way and slotted it into the side netting. Iconic big-game mentality.`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Stepped up and converted an 89th-minute penalty against ${rival.name} in the ${matchType}.`,
                  ],
                };
              }
              return {
                ...s,
                fansRel: Math.max(0, s.fansRel - 15),
                teammatesRel: Math.max(0, s.teammatesRel - 12),
                morale: Math.max(0, s.morale - 12),
                latestScenarioOutcome: `HEARTBREAK! You pulled rank to take the kick, but the goalkeeper read your eyes and tipped it onto the post. The dressing room is frosty afterward.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Missed a decisive 89th-minute penalty against ${rival.name} after overriding the designated taker.`,
                ],
              };
            },
          },
          {
            text: "Put an arm around the designated taker and back him in front of the crowd",
            riskReward: "Selfless Leadership",
            effectText: "+16 Teammates Chem, +10 Manager Trust, +6 Morale",
            agentCounsel: "True dressing-room leaders lift teammates when their knees are shaking.",
            onChoose: (s) => {
              const teammateScored = Math.random() < 0.65;
              return {
                ...s,
                teammatesRel: Math.min(100, s.teammatesRel + 16),
                managerRel: Math.min(100, s.managerRel + 10),
                morale: Math.min(100, s.morale + (teammateScored ? 8 : 2)),
                latestScenarioOutcome: teammateScored
                  ? `TRUE CAPTAIN'S GESTURE! Your public backing calmed his nerves—he smashed it down the middle and ran straight to celebrate with you.`
                  : `RESPECT EARNED. He struck the post despite your backing, yet the squad and manager praised your selfless maturity in the post-match huddle.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Backed a nervous teammate on an 89th-minute penalty during the ${matchType} against ${rival.name}.`,
                ],
              };
            },
          },
        ],
      },

      // 3. Armband Emergency (Captain sent off at 20' — Moved from off-pitch scenarios)
      {
        id: `key_match_armband_${state.year}_${rival.name.replace(/\s+/g, "_")}`,
        title: `Early Crisis · 10 Men vs ${rival.name}`,
        description: `Disaster strikes 20 minutes into the ${matchType} against ${rival.name}: your club captain receives a straight red card for a last-man challenge. As he trudges down the tunnel, ${state.manager.name} points directly to you to take the armband and reorganize the team.`,
        imageType: "pitch",
        category: "Decisive Matchday Climax",
        urgency: "High Stakes",
        choices: [
          {
            text: "Strap on the armband, drop deep to organize the press, and lead by voice",
            riskReward: "Selfless Leadership",
            effectText: "+18 Manager Trust, +15 Teammates Chem, +8 Rep, -12 Fitness",
            agentCounsel: "Heavy legs tomorrow, yes—but nights like this turn good players into club captains.",
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 18),
              teammatesRel: Math.min(100, s.teammatesRel + 15),
              reputation: Math.min(100, s.reputation + 8),
              fitness: Math.max(5, s.fitness - 12),
              latestScenarioOutcome: `BORN LEADER! You covered every blade of grass, marshaled the back line, and dragged your 10-man side through a ferocious battle against ${rival.name}.`,
              historyEvents: [
                ...s.historyEvents,
                `Took the captain's armband after a 20th-minute red card and led a heroic 10-man display against ${rival.name}.`,
              ],
            }),
          },
          {
            text: "Stay high up the pitch as the sole counter-attacking outlet",
            riskReward: "Calculated Ambition",
            effectText: "+12 Fans Rel, +10 Aura, -6 Teammates Chem",
            agentCounsel: "If you keep ${rival.name}'s defenders pinned back, you'll give your teammates breathing room—even if it looks bold.",
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 12),
              aura: Math.min(100, (s.aura || 30) + 10),
              teammatesRel: Math.max(0, s.teammatesRel - 6),
              morale: Math.min(100, s.morale + 6),
              latestScenarioOutcome: `COUNTER-ATTACK THREAT! Your electric pace kept ${rival.name} terrified of pushing both fullbacks forward, swinging momentum back your way.`,
              historyEvents: [
                ...s.historyEvents,
                `Spearheaded a fearless 10-man counter-attacking display against ${rival.name}.`,
              ],
            }),
          },
          {
            text: "Hand the armband to a veteran defender and focus purely on your tactical duties",
            riskReward: "Safe & Steady",
            effectText: "+10 Teammates Chem, +5 Fitness Saved, -5 Manager Trust",
            agentCounsel: "Respecting dressing-room seniority keeps harmony intact without burning your legs out.",
            onChoose: (s) => ({
              ...s,
              teammatesRel: Math.min(100, s.teammatesRel + 10),
              managerRel: Math.max(0, s.managerRel - 5),
              latestScenarioOutcome: `HUMBLE MATURITY. The senior center-back appreciated the gesture and organized a stubborn low block while you conserved energy for key transitions.`,
              historyEvents: [
                ...s.historyEvents,
                `Deferred the emergency armband to a veteran teammate during a 10-man clash against ${rival.name}.`,
              ],
            }),
          },
        ],
      },

      // 4. Fair Play Dilemma (89th-minute injured defender — Moved from off-pitch scenarios)
      {
        id: `key_match_fair_play_${state.year}_${rival.name.replace(/\s+/g, "_")}`,
        title: `Fair Play Dilemma vs ${rival.name}`,
        description: `Late in a deadlocked ${matchType} against ${rival.name}, you burst clear on a lightning counter-attack. Just as you stride past the last defender, he clutches his hamstring and collapses in agony. The referee waves play on—you have a clean run at goal.`,
        imageType: "pitch",
        category: "Decisive Matchday Climax",
        urgency: "Controversial",
        choices: [
          {
            text: "Kick the ball out of play so the injured defender gets immediate treatment",
            riskReward: "Selfless Leadership",
            effectText: "+20 Fans Rel, +12 Reputation, -10 Manager Trust",
            agentCounsel: "The manager will fume on the touchline, but worldwide sportsmanship applause lasts far longer.",
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 20),
              reputation: Math.min(100, s.reputation + 12),
              managerRel: Math.max(0, s.managerRel - 10),
              latestScenarioOutcome: `STANDING OVATION! Even the ${rival.name} supporters stood to applaud as you halted the attack. Your Fair Play gesture goes around the globe—though the manager muttered furiously on the bench.`,
              historyEvents: [
                ...s.historyEvents,
                `Won global acclaim for halting a late 1-on-1 breakaway to aid an injured ${rival.name} defender.`,
              ],
            }),
          },
          {
            text: "Play to the whistle, burst into the box, and bury the decisive finish",
            riskReward: "High Risk / High Reward",
            effectText: "+16 Manager Trust, +12 Morale, -16 Fans Rel (Controversial)",
            agentCounsel: "Ruthless winners play to the referee's whistle—expect fierce pundit debate tonight.",
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 16),
              morale: Math.min(100, s.morale + 12),
              fansRel: Math.max(0, s.fansRel - 16),
              aura: Math.min(100, (s.aura || 30) + 6),
              latestScenarioOutcome: `RUTHLESS EDGE! You played strictly to the whistle and slammed it past the keeper. ${rival.name} players surrounded you in fury, but your manager praised your cold-blooded killer instinct.`,
              historyEvents: [
                ...s.historyEvents,
                `Scored a controversial decisive goal after playing to the whistle against ${rival.name}.`,
              ],
            }),
          },
        ],
      },

      // 5. Derby Red Mist / Physical Provocation (Moved from off-pitch scenarios)
      {
        id: `key_match_derby_mist_${state.year}_${rival.name.replace(/\s+/g, "_")}`,
        title: `Derby Red Mist vs ${rival.name}`,
        description: `Tempers are boiling in the ${matchType} against ${rival.name}. Their enforcer has left late studs on your ankles three times already while the referee waves play on. He just clipped you again from behind and muttered an insult in your ear.`,
        imageType: "pitch",
        category: "Decisive Matchday Climax",
        urgency: "Controversial",
        choices: [
          {
            text: "Keep ice-cold composure, nutmeg him next touch, and answer with pure football",
            riskReward: "Calculated Ambition",
            effectText: "+12 Morale, +12 Manager Trust, +10 Reputation",
            agentCounsel: "Do not give him the red card he's fishing for—humiliate him on the scoreboard instead.",
            onChoose: (s) => ({
              ...s,
              morale: Math.min(100, s.morale + 12),
              managerRel: Math.min(100, s.managerRel + 12),
              reputation: Math.min(100, s.reputation + 10),
              aura: Math.min(100, (s.aura || 30) + 8),
              latestScenarioOutcome: `TOTAL MASTERY! Two minutes later you spun him inside out to spark a decisive attack, drawing a yellow card for him while leaving the stadium chanting your name.`,
              historyEvents: [
                ...s.historyEvents,
                `Kept ice-cold composure under brutal marking to outclass ${rival.name} in the ${matchType}.`,
              ],
            }),
          },
          {
            text: "Stand your ground and fire back with a thunderous 50-50 challenge",
            riskReward: "High Risk / High Reward",
            effectText: "+16 Fans Rel, +10 Teammates · 40% Booking Risk (-10 Manager, -8 Fitness)",
            agentCounsel: "The supporters love seeing fire in a derby, as long as you win the ball cleanly.",
            onChoose: (s) => {
              const booked = Math.random() < 0.4;
              if (booked) {
                return {
                  ...s,
                  fansRel: Math.min(100, s.fansRel + 14),
                  teammatesRel: Math.min(100, s.teammatesRel + 8),
                  managerRel: Math.max(0, s.managerRel - 10),
                  fitness: Math.max(5, s.fitness - 8),
                  latestScenarioOutcome: `SPARKS FLY! You crunched into the challenge—winning thunderous cheers from the terraces, though the referee flashed a yellow card and your manager signaled you to cool down.`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Picked up a fiery booking standing up to ${rival.name}'s physical intimidation in the ${matchType}.`,
                  ],
                };
              }
              return {
                ...s,
                fansRel: Math.min(100, s.fansRel + 18),
                teammatesRel: Math.min(100, s.teammatesRel + 12),
                aura: Math.min(100, (s.aura || 30) + 10),
                latestScenarioOutcome: `CLEAN CRUNCH! You timed the 50-50 to perfection, took all ball, and sent their enforcer tumbling cleanly. He stayed two yards off you for the rest of the match.`,
                historyEvents: [
                  ...s.historyEvents,
                  `Stamped authority on the ${matchType} with a thunderous clean tackle against ${rival.name}.`,
                ],
              };
            },
          },
        ],
      },

      // 6. Controversial Disallowed Goal
      {
        id: `key_match_referee_${state.year}_${rival.name.replace(/\s+/g, "_")}`,
        title: `Disallowed Goal Controversy · ${matchType}`,
        description: `You wheel away in celebration after finding the net against ${rival.name} in the ${matchType}, only for the assistant's flag and referee's whistle to chalk it off for a razor-thin offside. Your teammates sprint angrily toward the official.`,
        imageType: "pitch",
        category: "Decisive Matchday Climax",
        urgency: "High Stakes",
        choices: [
          {
            text: "Pull your teammates away from the referee and refocus immediately",
            riskReward: "Selfless Leadership",
            effectText: "+15 Manager Trust, +14 Teammates Chem, +6 Rep",
            agentCounsel: "Preventing a needless dissent red card is how experienced pros win tight finals.",
            onChoose: (s) => ({
              ...s,
              managerRel: Math.min(100, s.managerRel + 15),
              teammatesRel: Math.min(100, s.teammatesRel + 14),
              reputation: Math.min(100, s.reputation + 6),
              latestScenarioOutcome: `COMPOSED LEADERSHIP! You ushered teammates back into shape before anyone got booked, keeping all eleven men locked in for the closing minutes.`,
              historyEvents: [
                ...s.historyEvents,
                `Showed veteran composure pulling teammates away from the referee after a disallowed goal against ${rival.name}.`,
              ],
            }),
          },
          {
            text: "Channel the injustice into an explosive, relentless final-10-minute press",
            riskReward: "Calculated Ambition",
            effectText: "+14 Morale, +12 Fans Rel, -12 Fitness",
            agentCounsel: "Turn frustration into turbo-charged sprints—your stamina will be tested.",
            onChoose: (s) => ({
              ...s,
              morale: Math.min(100, s.morale + 14),
              fansRel: Math.min(100, s.fansRel + 12),
              fitness: Math.max(5, s.fitness - (stamina >= 80 ? 8 : 12)),
              latestScenarioOutcome: `RELENTLESS FIRE! Rather than arguing, you hunted down ${rival.name}'s backline with furious energy, lifting the entire stadium for the final surge.`,
              historyEvents: [
                ...s.historyEvents,
                `Turned a controversial disallowed goal into a ferocious late pressing surge against ${rival.name}.`,
              ],
            }),
          },
          {
            text: "Confront the referee directly on camera to make the stadium's fury felt",
            riskReward: "High Risk / High Reward",
            effectText: "+12 Fans Rel, +8 Aura · -12 Manager Trust (Dissent Risk)",
            agentCounsel: "Passionate scenes for the highlight reel, though the manager hates risking a suspension.",
            onChoose: (s) => ({
              ...s,
              fansRel: Math.min(100, s.fansRel + 12),
              aura: Math.min(100, (s.aura || 30) + 8),
              managerRel: Math.max(0, s.managerRel - 12),
              latestScenarioOutcome: `VIRAL OUTBURST! Your passionate protest ignited the terraces and dominated post-match punditry, though you collected a caution for dissent.`,
              historyEvents: [
                ...s.historyEvents,
                `Booked for passionate protest after a controversial disallowed goal against ${rival.name}.`,
              ],
            }),
          },
        ],
      },
    ];

    // Special Goalkeeper Climax Moment (Moved cleanly from dynamicScenarios)
    if (isGK) {
      pool.push(
        {
          id: `key_match_gk_penalty_${state.year}_${rival.name.replace(/\s+/g, "_")}`,
          title: `95th-Minute Penalty Showdown vs ${rival.name}`,
          description: `Stoppage time in the ${matchType}! ${rival.name} have just been awarded a decisive 95th-minute penalty. Their top scorer places the ball on the spot while 60,000 fans fall dead silent. Everything comes down to you.`,
          imageType: "pitch",
          category: "Goalkeeper Climax",
          urgency: "High Stakes",
          choices: [
            {
              text: "Play psychological mind games—step off your line and unsettle the taker",
              riskReward: "High Risk / High Reward",
              effectText: "70% Diving Save (+22 Fans, +16 Rep, +14 Morale) · 30% Caution & Goal (-12 Manager, -8 Fans)",
              agentCounsel: "Elite keepers win shootouts in the striker's head before the whistle even blows.",
              onChoose: (s) => {
                if (Math.random() < 0.7) {
                  return {
                    ...s,
                    fansRel: Math.min(100, s.fansRel + 22),
                    reputation: Math.min(100, s.reputation + 16),
                    morale: Math.min(100, s.morale + 14),
                    aura: Math.min(100, (s.aura || 30) + 15),
                    latestScenarioOutcome: `THE WALL! You got completely inside his head—he stuttered his run-up and you launched full-stretch to palm it away! Instant club folklore.`,
                    historyEvents: [
                      ...s.historyEvents,
                      `Saved a dramatic 95th-minute penalty against ${rival.name} in the ${matchType}.`,
                    ],
                  };
                }
                return {
                  ...s,
                  managerRel: Math.max(0, s.managerRel - 12),
                  fansRel: Math.max(0, s.fansRel - 8),
                  morale: Math.max(0, s.morale - 6),
                  latestScenarioOutcome: `BACKFIRED! The referee booked you for delaying the kick, breaking your rhythm before the striker fired into the roof of the net.`,
                  historyEvents: [
                    ...s.historyEvents,
                    `Booked for mind games before conceding a 95th-minute penalty against ${rival.name}.`,
                  ],
                };
              },
            },
            {
              text: "Stay razor-still on your line, read his hips, and trust your reflexes",
              riskReward: "Safe & Steady",
              effectText: "+14 Manager Trust, +12 Teammates Chem, +10 Morale",
              agentCounsel: "Textbook goalkeeping discipline—zero risk of a card, pure technical execution.",
              onChoose: (s) => ({
                ...s,
                managerRel: Math.min(100, s.managerRel + 14),
                teammatesRel: Math.min(100, s.teammatesRel + 12),
                morale: Math.min(100, s.morale + 10),
                latestScenarioOutcome: `ICE-COLD COMPOSURE! You held your ground until the final split-second, forcing him to snatch his shot wide of the upright!`,
                historyEvents: [
                  ...s.historyEvents,
                  `Forced a crucial stoppage-time penalty miss with calm authority against ${rival.name}.`,
                ],
              }),
            },
          ],
        },
        // Add a second copy so GKs experience their signature moment frequently
      );
    }

    return pool;
  };

  const pool = buildScenarioPool();
  const chosen = isGK && Math.random() < 0.45 ? pool[pool.length - 1] : sample(pool);
  return chosen;
}
