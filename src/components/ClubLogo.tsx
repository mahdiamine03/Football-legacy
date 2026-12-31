import React, { useState, useEffect, useMemo } from "react";
import {
  getClubLogoCandidateUrls,
  getFallbackClubCrestSvg,
  getTheSportsDbLogo,
} from "../utils/logos";

interface Props extends React.ImgHTMLAttributes<HTMLImageElement> {
  clubName?: string;
  year?: number;
  src?: string;
}

const LOGO_CACHE_KEY = "CLUB_LOGO_VERIFIED_v9";
const VERIFIED_CLUB_LOGO_CACHE = new Map<string, string>();
const BROKEN_CLUB_LOGO_URLS = new Set<string>();
const WARMED_URLS = new Set<string>();

// Hydrate previously verified working crest URLs across reloads
try {
  const cached = sessionStorage.getItem(LOGO_CACHE_KEY);
  if (cached) {
    const parsed = JSON.parse(cached);
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "string" && v && !v.startsWith("data:")) {
        VERIFIED_CLUB_LOGO_CACHE.set(k, v);
      }
    }
  }
} catch {
  // ignore restricted storage
}

let saveTimeoutId: ReturnType<typeof setTimeout> | null = null;
const scheduleSaveLogoCache = () => {
  if (saveTimeoutId) return;
  saveTimeoutId = setTimeout(() => {
    saveTimeoutId = null;
    try {
      const obj: Record<string, string> = {};
      let count = 0;
      VERIFIED_CLUB_LOGO_CACHE.forEach((v, k) => {
        if (count < 800) {
          obj[k] = v;
          count++;
        }
      });
      sessionStorage.setItem(LOGO_CACHE_KEY, JSON.stringify(obj));
    } catch {
      // ignore quota errors
    }
  }, 1500);
};

/**
 * Gently warms the browser HTTP image cache for upcoming tables/fixtures
 * using native browser image loading (no artificial timeouts or URL poisoning).
 */
export function preloadClubLogos(clubNames: string[], year?: number): void {
  if (typeof window === "undefined") return;
  const unique = Array.from(new Set(clubNames.filter(Boolean))).slice(0, 16);
  if (unique.length === 0) return;

  const run = () => {
    for (const name of unique) {
      const safeName = name.trim();
      if (!safeName) continue;
      const candidates = getClubLogoCandidateUrls(safeName, year);
      const primary = candidates.find((u) => !BROKEN_CLUB_LOGO_URLS.has(u));
      if (!primary || WARMED_URLS.has(primary)) continue;
      WARMED_URLS.add(primary);
      const img = new Image();
      img.referrerPolicy = "no-referrer";
      img.decoding = "async";
      img.src = primary;
    }
  };

  if (typeof (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback === "function") {
    (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(run, { timeout: 600 });
  } else {
    window.setTimeout(run, 120);
  }
}

const ClubLogoBase: React.FC<Props> = ({
  clubName = "",
  year,
  className,
  src: propSrc,
  ...props
}) => {
  const safeClubName = (typeof clubName === "string" ? clubName.trim() : "") || "FC";
  const validPropSrc =
    typeof propSrc === "string" && propSrc.trim() !== "" ? propSrc.trim() : null;
  const cacheKey = year
    ? `${safeClubName}__${year}${validPropSrc ? `|${validPropSrc}` : ""}`
    : `${safeClubName}${validPropSrc ? `|${validPropSrc}` : ""}`;

  const svgFallbackUrl = useMemo(
    () => getFallbackClubCrestSvg(safeClubName, year),
    [safeClubName, year],
  );

  // Ordered candidate URLs: verified cached winner first -> explicit prop -> local /crests/ -> ESPN -> FotMob
  const candidates = useMemo(() => {
    const base = getClubLogoCandidateUrls(safeClubName, year);
    const list: string[] = [];
    const seen = new Set<string>();
    const add = (u?: string | null) => {
      if (!u || u.startsWith("data:") || seen.has(u) || BROKEN_CLUB_LOGO_URLS.has(u)) return;
      seen.add(u);
      list.push(u);
    };

    const cached = VERIFIED_CLUB_LOGO_CACHE.get(cacheKey);
    if (cached) add(cached);
    if (validPropSrc) add(validPropSrc);
    for (const u of base) add(u);
    return list;
  }, [cacheKey, safeClubName, year, validPropSrc]);

  const [candidateIdx, setCandidateIdx] = useState<number>(0);
  const [tsdbUrl, setTsdbUrl] = useState<string | null>(null);
  const [tsdbFailed, setTsdbFailed] = useState<boolean>(false);
  const [prevKey, setPrevKey] = useState<string>(cacheKey);

  if (prevKey !== cacheKey) {
    setPrevKey(cacheKey);
    setCandidateIdx(0);
    setTsdbUrl(null);
    setTsdbFailed(false);
  }

  const exhaustedStatic = candidateIdx >= candidates.length;

  // Only query TheSportsDB live if we have zero working static candidates (e.g. niche lower-league clubs)
  useEffect(() => {
    if (!exhaustedStatic || tsdbUrl || tsdbFailed) return;
    if (!safeClubName || safeClubName === "FC") return;

    let mounted = true;
    void getTheSportsDbLogo(safeClubName, false).then((url) => {
      if (!mounted) return;
      if (url && !BROKEN_CLUB_LOGO_URLS.has(url)) {
        setTsdbUrl(url);
      } else {
        setTsdbFailed(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, [exhaustedStatic, tsdbUrl, tsdbFailed, safeClubName]);

  const activeUrl = !exhaustedStatic
    ? candidates[candidateIdx]
    : tsdbUrl && !tsdbFailed && !BROKEN_CLUB_LOGO_URLS.has(tsdbUrl)
      ? tsdbUrl
      : svgFallbackUrl;

  const { src: _dummySrc, ...restProps } = props as Record<string, unknown>;

  return (
    <img
      src={activeUrl || svgFallbackUrl}
      referrerPolicy="no-referrer"
      className={`object-contain ${className || ""}`}
      onLoad={() => {
        if (activeUrl && !activeUrl.startsWith("data:")) {
          if (VERIFIED_CLUB_LOGO_CACHE.get(cacheKey) !== activeUrl) {
            VERIFIED_CLUB_LOGO_CACHE.set(cacheKey, activeUrl);
            scheduleSaveLogoCache();
          }
        }
      }}
      onError={() => {
        if (activeUrl && !activeUrl.startsWith("data:")) {
          // Only mark a URL broken on a genuine HTTP/network image error, NEVER on an artificial timeout
          BROKEN_CLUB_LOGO_URLS.add(activeUrl);
          if (VERIFIED_CLUB_LOGO_CACHE.get(cacheKey) === activeUrl) {
            VERIFIED_CLUB_LOGO_CACHE.delete(cacheKey);
          }
        }
        if (!exhaustedStatic) {
          setCandidateIdx((prev) => prev + 1);
        } else if (tsdbUrl && !tsdbFailed) {
          setTsdbFailed(true);
        }
      }}
      alt={safeClubName}
      loading="lazy"
      decoding="async"
      {...restProps}
    />
  );
};

export const ClubLogo = React.memo(ClubLogoBase);
export default ClubLogo;
