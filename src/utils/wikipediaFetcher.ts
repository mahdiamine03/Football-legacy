import { REAL_LIFE_WIKIPEDIA_DB, getRealLifeStatsForPlayer, RealLifePlayerStats } from "../data/realLifeWikipediaDatabase";

export interface WikipediaApiData {
  title: string;
  extract: string;
  thumbnailUrl?: string;
  pageUrl: string;
  stats: RealLifePlayerStats;
}

const WIKIPEDIA_TITLE_OVERRIDES: Record<string, string> = {
  "luis suárez": "Luis Suárez (Uruguayan footballer)",
  "luis suarez": "Luis Suárez (Uruguayan footballer)",
  "luis suárez miramontes": "Luis Suárez (footballer, born 1935)",
  "luis suarez miramontes": "Luis Suárez (footballer, born 1935)",
  "ronaldo": "Ronaldo (Brazilian footballer)",
};

/**
 * Fetches real-time Wikipedia snippet & image for a player name, combined with verified career stats.
 */
export async function fetchPlayerWikipediaData(
  playerName: string,
  posFallback: string = "ST",
  ovrFallback: number = 85
): Promise<WikipediaApiData> {
  const verifiedStats = getRealLifeStatsForPlayer(playerName, posFallback, ovrFallback);
  const cleanName = playerName.trim();
  const overrideTitle = WIKIPEDIA_TITLE_OVERRIDES[cleanName.toLowerCase()];

  try {
    if (overrideTitle) {
      const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(overrideTitle)}`;
      const summaryRes = await fetch(summaryUrl);
      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        return {
          title: summaryData.title || overrideTitle,
          extract: summaryData.extract || verifiedStats.wikipediaSummary || `${playerName} is a professional footballer.`,
          thumbnailUrl: summaryData.thumbnail?.source,
          pageUrl: summaryData.content_urls?.desktop?.page || verifiedStats.wikipediaUrl || `https://en.wikipedia.org/wiki/${encodeURIComponent(overrideTitle)}`,
          stats: verifiedStats,
        };
      }
    }

    // Search Wikipedia REST endpoint
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      cleanName + " footballer"
    )}&format=json&origin=*`;
    
    const res = await fetch(searchUrl);
    const data = await res.json();
    
    if (data?.query?.search && data.query.search.length > 0) {
      const topPage = data.query.search[0];
      const pageTitle = topPage.title;

      // Get page summary & thumbnail
      const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`;
      const summaryRes = await fetch(summaryUrl);
      
      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        return {
          title: summaryData.title || pageTitle,
          extract: summaryData.extract || verifiedStats.wikipediaSummary || `${playerName} is a professional footballer.`,
          thumbnailUrl: summaryData.thumbnail?.source,
          pageUrl: summaryData.content_urls?.desktop?.page || verifiedStats.wikipediaUrl || `https://en.wikipedia.org/wiki/${encodeURIComponent(cleanName)}`,
          stats: verifiedStats,
        };
      }
    }
  } catch (err) {
    console.warn("Wikipedia API lookup failed, falling back to database stats:", err);
  }

  // Fallback if network or title search fails
  return {
    title: playerName,
    extract: verifiedStats.wikipediaSummary || `${playerName} is a professional footballer.`,
    pageUrl: verifiedStats.wikipediaUrl || `https://en.wikipedia.org/wiki/${encodeURIComponent(cleanName)}`,
    stats: verifiedStats,
  };
}
