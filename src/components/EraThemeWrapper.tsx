import React, { useMemo } from "react";
import { CustomPlayer } from "../types";

interface Props {
  player: CustomPlayer;
  currentYear: number;
  children: React.ReactNode;
}

export const EraThemeWrapper: React.FC<Props> = ({
  player,
  currentYear,
  children,
}) => {
  const settings = player.eraSettings;
  const themeEnabled = settings ? settings.themeEnabled : true;
  const vfx = settings?.visualEffects;
  const blackAndWhite = vfx ? vfx.blackAndWhite : true;
  const filmGrain = vfx ? vfx.filmGrain : true;
  const tvStatic = vfx ? vfx.tvStatic : true;
  const retroAnimations = vfx ? vfx.retroAnimations : true;
  const vintageColors = vfx ? vfx.vintageColors : true;
  const crtEffect = vfx ? vfx.crtEffect : true;

  const classes = useMemo(() => {
    if (!themeEnabled) return "";

    const appliedClasses: string[] = [];

    if (currentYear < 1970) {
      if (blackAndWhite) appliedClasses.push("effect-black-and-white");
      if (filmGrain) appliedClasses.push("effect-film-grain");
      if (tvStatic) appliedClasses.push("effect-tv-static effect-tv-glitch effect-tv-roll");
      if (retroAnimations) appliedClasses.push("era-font-newspaper");
    } else if (currentYear < 1990) {
      if (vintageColors) appliedClasses.push("effect-vintage-colors");
      if (filmGrain) appliedClasses.push("effect-film-grain effect-vhs-tracking");
    } else if (currentYear < 2005) {
      if (crtEffect) appliedClasses.push("effect-crt");
      if (retroAnimations) appliedClasses.push("era-font-retro");
    }

    return appliedClasses.join(" ");
  }, [
    currentYear,
    themeEnabled,
    blackAndWhite,
    filmGrain,
    tvStatic,
    retroAnimations,
    vintageColors,
    crtEffect,
  ]);

  return (
    <div className={`min-h-[100dvh] ${classes}`}>
      {children}
    </div>
  );
};
