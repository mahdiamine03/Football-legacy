import React from "react";
import { CustomPlayer } from "../types";
import { RealPlayerImage } from "./RealPlayerImage";
import { NATION_CODES, getNationFlagUrl } from "../utils/logos";
import { PlayerAvatar } from "./PlayerAvatar";
import { RealVsWhatIfComparison } from "./RealVsWhatIfComparison";

interface Props {
  player: CustomPlayer;
}

export interface IntlStats {
  u21Years: string;
  u21Apps: number;
  u21Goals: number;
  seniorYears: string;
  seniorApps: number;
  seniorGoals: number;
}

export function computeIntlStats(player: CustomPlayer): IntlStats {
  const name = player.name || "Player";
  const actualSeasons =
    player.careerSeasons?.filter((s) => s.club !== "Past Career Summary") || [];
  const startYear =
    player.startYear || (actualSeasons[0] ? actualSeasons[0].year : 2024);
  const startAge =
    player.startAge || (actualSeasons[0] ? actualSeasons[0].age : 17);
  const nation = player.nation || "Unknown";

  // Seeded random helper to ensure consistency
  const makeRandom = (seedSuffix: string) => {
    let h = 0;
    const s = name + seedSuffix;
    for (let i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return () => {
      let t = (h += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const pos = (player.position || "ST").toUpperCase();
  const isGK = pos === "GK";
  const r1 = makeRandom("u21");

  // U21 stats
  const u21Apps = isGK ? Math.floor(6 + r1() * 6) : Math.floor(8 + r1() * 8);
  let u21Goals = 0;
  if (!isGK) {
    if (pos === "ST" || pos === "CF")
      u21Goals = Math.max(1, Math.round(u21Apps * (0.35 + r1() * 0.2)));
    else if (pos === "LW" || pos === "RW" || pos === "AM")
      u21Goals = Math.max(1, Math.round(u21Apps * (0.2 + r1() * 0.15)));
    else u21Goals = Math.round(u21Apps * (0.05 + r1() * 0.1));
  }
  const u21Years = `${startYear}–${startYear + 2}`;

  // Senior National Team stats calculated over careerSeasons
  let seniorApps = 0;
  let seniorGoals = 0;
  const seasons = player.careerSeasons || [];

  if (seasons.length > 0) {
    seasons.forEach((s) => {
      if (s.club === "Past Career Summary") return;
      const sr = makeRandom(s.year.toString());

      // Players debut around age 18-19. Only active seasons count
      if (s.age >= 18 && s.matches >= 15) {
        let seasonCaps = Math.floor(6 + sr() * 5); // base Caps of 6-10
        if (s.trophies.includes("World Cup")) {
          seasonCaps += 5; // extra WC matches
        } else if (s.year % 4 === 2) {
          seasonCaps += 3;
        }
        if (s.averageRating >= 7.3) {
          seasonCaps += 2;
        }
        seasonCaps = Math.min(15, seasonCaps);

        let seasonGoals = 0;
        if (!isGK) {
          const ratioMultiplier = s.goals / Math.max(1, s.matches);
          if (pos === "ST" || pos === "CF") {
            seasonGoals = Math.round(
              seasonCaps * (0.4 + sr() * 0.25 + ratioMultiplier * 0.2),
            );
          } else if (pos === "LW" || pos === "RW" || pos === "AM") {
            seasonGoals = Math.round(
              seasonCaps * (0.22 + sr() * 0.18 + ratioMultiplier * 0.15),
            );
          } else if (pos === "CM" || pos === "LM" || pos === "RM") {
            seasonGoals = Math.round(
              seasonCaps * (0.08 + sr() * 0.1 + ratioMultiplier * 0.1),
            );
          } else {
            seasonGoals = Math.round(seasonCaps * (0.02 + sr() * 0.05));
          }
        }

        seniorApps += seasonCaps;
        seniorGoals += seasonGoals;
      }
    });
  } else {
    // If no seasons completed (e.g. static timeline fallback)
    const baseR = makeRandom("legacy_fallback");
    seniorApps = Math.floor(40 + baseR() * 60);
    if (!isGK) {
      if (pos === "ST" || pos === "CF")
        seniorGoals = Math.round(seniorApps * (0.45 + baseR() * 0.15));
      else if (pos === "LW" || pos === "RW" || pos === "AM")
        seniorGoals = Math.round(seniorApps * (0.28 + baseR() * 0.12));
      else seniorGoals = Math.round(seniorApps * (0.08 + baseR() * 0.08));
    }
  }

  const firstSeniorYear = startYear + 1;
  const lastSeasonYear =
    seasons.length > 0 ? seasons[seasons.length - 1].year : startYear + 15;
  const seniorYears = `${firstSeniorYear}–${lastSeasonYear}`;

  return {
    u21Years,
    u21Apps,
    u21Goals,
    seniorYears,
    seniorApps,
    seniorGoals,
  };
}

export const WikipediaTab: React.FC<Props> = ({ player }) => {
  const { name, nation, position, careerStats, careerSeasons } = player;

  const actualSeasons =
    careerSeasons?.filter((s) => s.club !== "Past Career Summary") || [];
  const totalSeasons = actualSeasons.length || 0;
  const simStartYear = actualSeasons[0]?.year || 2024;
  const simStartAge = actualSeasons[0]?.age || 18;
  const startYear = player.startYear || simStartYear;
  const startAge = player.startAge || simStartAge;
  const birthYear = startYear - startAge;
  const endYear = actualSeasons[totalSeasons - 1]?.year || 2024;

  const mostGoalsSeason = [...actualSeasons].sort(
    (a, b) => b.goals - a.goals,
  )[0];
  const debutClub = player.startClub || actualSeasons[0]?.club || "unknown";

  // Aggregate clubs played for
  const clubs = [
    ...new Set(
      (careerSeasons || [])
        .filter((s) => s.club && s.club !== "Past Career Summary")
        .map((s) => s.club as string),
    ),
  ];
  if (player.startClub && !clubs.includes(player.startClub))
    clubs.unshift(player.startClub);
  const clubsList = new Intl.ListFormat("en", {
    style: "long",
    type: "conjunction",
  }).format(clubs as string[]);

  const isLegend = !!player.whatIfBaselineStats;

  // Grouped Honours logic replacing primitive counts
  const groupedClubHonours: Record<
    string,
    { [competition: string]: string[] }
  > = {};
  const groupedIntlHonours: { [competition: string]: string[] } = {};
  const groupedIndivHonours: { [award: string]: string[] } = {};

  actualSeasons.forEach((season) => {
    const yearStr = `${season.year - 1}–${season.year.toString().slice(2)}`;
    const yr = season.year.toString();

    season.trophies?.forEach((tr: string) => {
      if (
        [
          "World Cup",
          "Euros",
          "Copa América",
          "AFCON",
          "Asian Cup",
          "Gold Cup",
        ].includes(tr)
      ) {
        if (!groupedIntlHonours[tr]) groupedIntlHonours[tr] = [];
        groupedIntlHonours[tr].push(yr);
      } else {
        let printTr = tr;
        if (tr === "League Title") printTr = season.league || "League";
        if (tr === "Domestic Cup") {
          if (season.league === "Premier League") printTr = "FA Cup";
          else if (season.league === "La Liga") printTr = "Copa del Rey";
          else if (season.league === "Serie A") printTr = "Coppa Italia";
          else if (season.league === "Bundesliga") printTr = "DFB-Pokal";
          else if (season.league === "Ligue 1") printTr = "Coupe de France";
        }

        const clubName = (season.club as string) || "Unknown Club";
        if (!groupedClubHonours[clubName]) {
          groupedClubHonours[clubName] = {};
        }
        if (!groupedClubHonours[clubName][printTr]) {
          groupedClubHonours[clubName][printTr] = [];
        }
        groupedClubHonours[clubName][printTr].push(yearStr);
      }
    });

    season.individualAwards?.forEach((aw: string) => {
      let printAw = aw;
      if (aw === "Golden Boot")
        printAw = `${season.league || "League"} Golden Boot`;
      if (!groupedIndivHonours[printAw]) groupedIndivHonours[printAw] = [];
      groupedIndivHonours[printAw].push(yearStr);
    });
  });

  return (
    <div className="bg-[#ffffff] text-[#202122] font-sans h-full overflow-y-auto w-full max-w-4xl mx-auto rounded border border-[#a2a9b1] p-6 lg:p-10 shadow-lg">
      <div className="border-b border-[#a2a9b1] mb-4 pb-2">
        <h1 className="text-3xl font-serif text-[#000000]">{name}</h1>
      </div>

      <div className="flex pl-1 mb-6 text-sm text-[#0645ad]">
        From Wikipedia, the free encyclopedia
      </div>

      {/* Real Life Wikipedia vs What-If Comparison Banner */}
      <div className="mb-8">
        <RealVsWhatIfComparison player={player} scenarioName={player.whatIfTitle || player.chemistryBonuses?.[0]} />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 order-2 lg:order-1 leading-[1.6]">
          <p className="mb-4">
            <b>{name}</b> (born in {birthYear}) is a{" "}
            {nation ? "footballer" : ""} who played as a {position} primarily
            between {isLegend ? "their early career" : startYear} and {endYear}.
            Considered one of the sport's{" "}
            {player.goatScore > 5000 ? "greatest" : "notable"} players,
            {name} amassed {careerStats?.totalMatches} appearances, scoring{" "}
            {careerStats?.totalGoals} goals and providing{" "}
            {careerStats?.totalAssists} assists{" "}
            {isLegend
              ? "across their original and simulated timelines"
              : `over a career that spanned ${totalSeasons} seasons`}
            .
          </p>

          {careerStats?.ballonDors > 0 && (
            <p className="mb-4">
              A highly decorated individual, {name} won the Ballon d'Or{" "}
              {careerStats.ballonDors} time(s).
              {careerStats.worldCups > 0 &&
                ` Internationally, the player achieved highest honors by lifting the World Cup ${careerStats.worldCups} time(s).`}
            </p>
          )}

          <h2 className="text-xl font-serif text-[#000000] border-b border-[#a2a9b1] mb-2 pb-1 mt-6">
            Club Career
          </h2>
          <p className="mb-4">
            {name}{" "}
            {isLegend
              ? "was already a star at"
              : "began their professional career at"}{" "}
            {debutClub}. Over the course of their career, they represented{" "}
            {clubs.length} clubs, including {clubsList}.
            {mostGoalsSeason &&
              ` Their most prolific simulated campaign came in ${mostGoalsSeason.year} with ${mostGoalsSeason.club}, where they scored ${mostGoalsSeason.goals} goals across all competitions.`}
          </p>

          <h2 className="text-xl font-serif text-[#000000] border-b border-[#a2a9b1] mb-2 pb-1 mt-6">
            Style of Play
          </h2>
          <p className="mb-4">
            Described as a '{player.archetype}', {name} was known for their{" "}
            {(player.hiddenAttributes?.dynamicPotential ?? 0) >= 82
              ? `exceptional dynamic potential (${Math.round(player.hiddenAttributes?.dynamicPotential || 85)} POT) which earned them progressive starting roles early in their career. `
              : ""}
            {player.hiddenAttributes?.leadership > 80
              ? "leadership on and off the pitch. "
              : ""}
            {player.hiddenAttributes?.longevity > 80
              ? "They maintained world-class fitness and longevity. "
              : ""}
            Their tactical awareness and raw output made them a coveted asset in
            world football.
            {player.secretCareerType && player.secretCareerType !== "none" && (
              <span>
                {" "}
                However, their career path also drew attention due to their
                distinct trajectory, often categorized by observers as{" "}
                <b>"{player.storyline?.title}"</b>.{" "}
                {player.storyline?.description}
              </span>
            )}
          </p>

          <h2 className="text-xl font-serif text-[#000000] border-b border-[#a2a9b1] mb-2 pb-1 mt-6">
            Career Statistics
          </h2>
          <table className="w-full text-sm border-collapse border border-[#a2a9b1] mb-6 text-center">
            <thead>
              <tr className="bg-[#f2f2f2]">
                <th className="border border-[#a2a9b1] p-1 font-bold">Role</th>
                <th className="border border-[#a2a9b1] p-1 font-bold">
                  Appearances
                </th>
                <th className="border border-[#a2a9b1] p-1 font-bold">Goals</th>
                <th className="border border-[#a2a9b1] p-1 font-bold">
                  Assists
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-[#a2a9b1] p-1 font-bold text-left bg-[#f8f9fa]">
                  {position} ({player.archetype})
                </td>
                <td className="border border-[#a2a9b1] p-1">
                  {careerStats?.totalMatches}
                </td>
                <td className="border border-[#a2a9b1] p-1">
                  {careerStats?.totalGoals}
                </td>
                <td className="border border-[#a2a9b1] p-1">
                  {careerStats?.totalAssists}
                </td>
              </tr>
            </tbody>
          </table>

          
          {player.careerStats && (player.careerStats.nationalMatches > 0 || player.careerStats.totalMatches > 0) && (
            <>
              <h2 className="text-xl font-serif text-[#000000] border-b border-[#a2a9b1] mb-2 pb-1 mt-6">
                International Career
              </h2>
              <p className="mb-4">
                {name} represented {player.nation} at the international level. 
                {player.careerStats.worldCups > 0 ? ` They won the FIFA World Cup ${player.careerStats.worldCups} time(s).` : ""}
                {player.careerStats.continentalCups > 0 ? ` They also secured ${player.careerStats.continentalCups} Continental Cup(s).` : ""}
                Overall, {name.split(' ')[0]} earned {player.careerStats.nationalMatches || 0} caps and scored {player.careerStats.nationalGoals || 0} goals for their country.
              </p>
              
              <table className="w-full text-sm border-collapse border border-[#a2a9b1] mb-6 text-center">
                <thead>
                  <tr className="bg-[#f2f2f2]">
                    <th className="border border-[#a2a9b1] p-1 font-bold text-left">National Team</th>
                    <th className="border border-[#a2a9b1] p-1 font-bold">Caps</th>
                    <th className="border border-[#a2a9b1] p-1 font-bold">Goals</th>
                    <th className="border border-[#a2a9b1] p-1 font-bold">Assists</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-[#a2a9b1] p-1 text-left bg-[#f8f9fa]">{player.nation}</td>
                    <td className="border border-[#a2a9b1] p-1">{player.careerStats.nationalMatches || 0}</td>
                    <td className="border border-[#a2a9b1] p-1">{player.careerStats.nationalGoals || 0}</td>
                    <td className="border border-[#a2a9b1] p-1">{player.careerStats.nationalAssists || 0}</td>
                  </tr>
                </tbody>
              </table>
            </>
          )}

          <h2 className="text-xl font-serif text-[#000000] border-b border-[#a2a9b1] mb-2 pb-1 mt-6">
            Honours
          </h2>
          <div className="text-sm pb-4">
            {Object.keys(groupedClubHonours).length > 0 && (
              <div className="mb-4">
                {Object.entries(groupedClubHonours).map(([clubName, comps]) => (
                  <div key={clubName} className="mb-3">
                    <h3 className="font-bold border-b border-[#eaecf0] mb-1.5">
                      {clubName}
                    </h3>
                    <ul className="list-disc pl-5 space-y-0.5">
                      {Object.entries(comps).map(([compName, years]) => (
                        <li key={compName}>
                          <b>{compName}:</b> {years.join(", ")}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {Object.keys(groupedIntlHonours).length > 0 && (
              <div className="mb-4">
                <h3 className="font-bold border-b border-[#eaecf0] mb-1.5">
                  {player.nation || "International"}
                </h3>
                <ul className="list-disc pl-5 space-y-0.5">
                  {Object.entries(groupedIntlHonours).map(
                    ([compName, years]) => (
                      <li key={compName}>
                        <b>{compName}:</b> {years.join(", ")}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            )}

            {Object.keys(groupedIndivHonours).length > 0 && (
              <div className="mb-2">
                <h3 className="font-bold border-b border-[#eaecf0] mb-1.5">
                  Individual
                </h3>
                <ul className="list-disc pl-5 space-y-0.5">
                  {Object.entries(groupedIndivHonours).map(
                    ([awName, years]) => (
                      <li key={awName}>
                        <b>{awName}:</b> {years.join(", ")}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            )}

            {Object.keys(groupedClubHonours).length === 0 &&
              Object.keys(groupedIntlHonours).length === 0 &&
              Object.keys(groupedIndivHonours).length === 0 && (
                <p className="italic text-gray-500">
                  No major honours recorded.
                </p>
              )}
            {player.postRetirement && (
              <div className="mt-6">
                <h2 className="text-xl font-serif text-[#000000] border-b border-[#a2a9b1] mb-2 pb-1">
                  Post-Retirement & Legacy
                </h2>
                <p className="mb-4">
                  Following their departure from professional football, {name}{" "}
                  transitioned into <b>{player.postRetirement.pathName}</b>.{" "}
                  {player.postRetirement.narrativeText}
                </p>
                {player.postRetirement.finalNetWorth !== undefined && (
                  <p className="mb-4">
                    They also built a sprawling business empire, amassing an estimated post-career net worth of <b>€{player.postRetirement.finalNetWorth.toLocaleString()}</b> through various high-profile investments and ventures.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Wikipedia Infobox */}
        <div className="w-full lg:w-[315px] order-1 lg:order-2 shrink-0 border border-[#a2a9b1] bg-[#f8f9fa] p-1.5 text-xs text-center pb-0 self-start">
          <div className="bg-[#b0c4de] text-black font-bold p-1 border border-[#a2a9b1] mb-1 text-sm">
            {name}
          </div>
          <div className="p-2 border border-[#a2a9b1] bg-white mb-2 mx-auto flex items-center justify-center relative overflow-hidden">
            {player.avatar ? (
              <div className="w-40 h-40 flex items-center justify-center bg-slate-100 p-1 rounded-sm filter contrast-125 saturate-50">
                <PlayerAvatar
                  playerName={name}
                  avatarOpts={player.avatar}
                  size={150}
                  nationName={player.nation}
                />
              </div>
            ) : (
              <RealPlayerImage
                name={name}
                fallbackBg="transparent"
                position={player.position}
                className="w-40 h-40 object-cover filter contrast-125 saturate-50"
              />
            )}
          </div>

          <table className="w-full text-left border-collapse">
            <tbody>
              <tr>
                <th
                  colSpan={2}
                  className="bg-[#b0c4de] text-center border-y border-[#a2a9b1] py-1"
                >
                  Personal information
                </th>
              </tr>
              <tr>
                <th className="font-bold whitespace-nowrap p-1 align-top w-2/5">
                  Full name
                </th>
                <td className="p-1">{name}</td>
              </tr>
              {nation && (
                <tr>
                  <th className="font-bold whitespace-nowrap p-1 align-top">
                    Nationality
                  </th>
                  <td className="p-1 flex items-center gap-1.5">
                    <img
                      src={getNationFlagUrl(nation)}
                      className="w-4 h-auto border border-black/20"
                      alt={nation}
                    />
                    {nation}
                  </td>
                </tr>
              )}
              {player.height && (
                <tr>
                  <th className="font-bold whitespace-nowrap p-1 align-top">
                    Height
                  </th>
                  <td className="p-1">
                    {player.height} cm (
                    {(player.height / 30.48).toFixed(1).replace(".", " ft ")}{" "}
                    in)
                  </td>
                </tr>
              )}
              {player.preferredFoot && (
                <tr>
                  <th className="font-bold whitespace-nowrap p-1 align-top">
                    Preferred foot
                  </th>
                  <td className="p-1">{player.preferredFoot}</td>
                </tr>
              )}
              <tr>
                <th className="font-bold whitespace-nowrap p-1 align-top">
                  Position(s)
                </th>
                <td className="p-1">
                  {position} ({player.archetype})
                </td>
              </tr>

              <tr>
                <th
                  colSpan={2}
                  className="bg-[#b0c4de] text-center border-y border-[#a2a9b1] py-1"
                >
                  Senior career*
                </th>
              </tr>
              <tr>
                <th className="font-bold whitespace-nowrap p-1 align-bottom text-[#54595d]">
                  Years
                </th>
                <td className="font-bold p-1 align-bottom text-[#54595d]">
                  <div className="flex justify-between">
                    <span>
                      <b>Team</b>
                    </span>
                    <span className="text-right">
                      <b>Apps (Gls)</b>
                    </span>
                  </div>
                </td>
              </tr>

              {/* Combine consecutive spells at same club into single lines */}
              {(() => {
                const spells = [];
                if (isLegend && player.whatIfBaselineStats) {
                  spells.push({
                    isBaseline: true,
                    club: "Original Timeline",
                    start: "pre",
                    end: startYear,
                    apps: player.whatIfBaselineStats.totalMatches || "?",
                    goals: player.whatIfBaselineStats.totalGoals || "?",
                  });
                }
                if (careerSeasons) {
                  let currentSpell = null;
                  for (const s of careerSeasons) {
                    if (s.club === "Past Career Summary") continue;
                    if (!currentSpell) {
                      currentSpell = {
                        club: s.club,
                        start: s.year,
                        end: s.year,
                        apps: s.matches || 0,
                        goals: s.goals || 0,
                      };
                    } else if (currentSpell.club === s.club) {
                      currentSpell.end = s.year;
                      currentSpell.apps += s.matches || 0;
                      currentSpell.goals += s.goals || 0;
                    } else {
                      spells.push(currentSpell);
                      currentSpell = {
                        club: s.club,
                        start: s.year,
                        end: s.year,
                        apps: s.matches || 0,
                        goals: s.goals || 0,
                      };
                    }
                  }
                  if (currentSpell) spells.push(currentSpell);
                }

                return spells.map((sp, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="p-1">
                      {sp.start}
                      {sp.end && sp.end > sp.start ? `–${sp.end}` : ""}
                    </td>
                    <td className="p-1">
                      <div className="flex justify-between">
                        <span
                          className={
                            sp.isBaseline
                              ? "text-[#54595d] italic"
                              : "text-[#0645ad]"
                          }
                        >
                          {sp.club}
                        </span>
                        <span className="text-right whitespace-nowrap">
                          {sp.apps} ({sp.goals})
                        </span>
                      </div>
                    </td>
                  </tr>
                ));
              })()}

              <tr>
                <td
                  colSpan={2}
                  className="p-1 text-[10px] text-gray-500 border-t border-[#a2a9b1]"
                >
                  * Senior club appearances and goals counted for the simulated
                  timeline overall.
                </td>
              </tr>

              {(() => {
                const intl = computeIntlStats(player);
                return (
                  <>
                    <tr>
                      <th
                        colSpan={2}
                        className="bg-[#b0c4de] text-center border-y border-[#a2a9b1] py-1"
                      >
                        National team
                      </th>
                    </tr>
                    <tr>
                      <th className="font-bold whitespace-nowrap p-1 align-bottom text-[#54595d]">
                        Years
                      </th>
                      <td className="font-bold p-1 align-bottom text-[#54595d]">
                        <div className="flex justify-between">
                          <span>
                            <b>Team</b>
                          </span>
                          <span className="text-right">
                            <b>Apps (Gls)</b>
                          </span>
                        </div>
                      </td>
                    </tr>
                    <tr className="align-top">
                      <td className="p-1">{intl.u21Years}</td>
                      <td className="p-1">
                        <div className="flex justify-between">
                          <span className="text-[#0645ad]">
                            {player.nation} U21
                          </span>
                          <span className="text-right whitespace-nowrap">
                            {intl.u21Apps} ({intl.u21Goals})
                          </span>
                        </div>
                      </td>
                    </tr>
                    <tr className="align-top">
                      <td className="p-1">{intl.seniorYears}</td>
                      <td className="p-1">
                        <div className="flex justify-between">
                          <span className="text-[#0645ad]">
                            {player.nation}
                          </span>
                          <span className="text-right whitespace-nowrap">
                            {intl.seniorApps} ({intl.seniorGoals})
                          </span>
                        </div>
                      </td>
                    </tr>
                  </>
                );
              })()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
