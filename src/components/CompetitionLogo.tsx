import React, { useState, useMemo } from "react";
import { getCompetitionLogoUrls } from "../utils/competitionLogos";

interface Props extends React.ImgHTMLAttributes<HTMLImageElement> {
  competitionName: string;
  src?: string;
  year?: number;
}

const BROKEN_COMP_LOGO_URLS = new Set<string>();

const CompetitionLogoBase: React.FC<Props> = ({
  competitionName,
  className,
  src: propSrc,
  year,
  ...props
}) => {
  const safeName = (competitionName || "League").trim();
  const validPropSrc =
    typeof propSrc === "string" &&
    propSrc.trim() !== "" &&
    !BROKEN_COMP_LOGO_URLS.has(propSrc.trim())
      ? propSrc.trim()
      : null;

  const { primaryUrl, fallbackSvgUrl } = useMemo(
    () => getCompetitionLogoUrls(safeName, year),
    [safeName, year],
  );

  const targetUrl = useMemo(() => {
    const u = validPropSrc || primaryUrl;
    if (!u || u.startsWith("data:") || BROKEN_COMP_LOGO_URLS.has(u)) {
      return fallbackSvgUrl;
    }
    return u;
  }, [validPropSrc, primaryUrl, fallbackSvgUrl]);

  const cacheKey = `${safeName}__${year || "modern"}__${targetUrl}`;
  const [failed, setFailed] = useState<boolean>(false);
  const [prevKey, setPrevKey] = useState<string>(cacheKey);

  if (prevKey !== cacheKey) {
    setPrevKey(cacheKey);
    setFailed(false);
  }

  const activeSrc = failed ? fallbackSvgUrl : targetUrl;
  const { src: _dummySrc, ...restProps } = props as Record<string, unknown>;

  return (
    <img
      src={activeSrc || fallbackSvgUrl}
      referrerPolicy="no-referrer"
      className={`object-contain ${className || ""}`}
      onError={() => {
        if (activeSrc && !activeSrc.startsWith("data:")) {
          BROKEN_COMP_LOGO_URLS.add(activeSrc);
        }
        setFailed(true);
      }}
      alt={safeName}
      loading="lazy"
      decoding="async"
      {...restProps}
    />
  );
};

export const CompetitionLogo = React.memo(CompetitionLogoBase);
