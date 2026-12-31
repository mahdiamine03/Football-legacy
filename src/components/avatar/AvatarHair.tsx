import React from "react";
import { getFaceFitGeometry } from "./avatarGeometry";

interface Props {
  hairStyle: string;
  hair: { base: string; highlight: string; shadow: string; sheen: string };
  hairHighlight?: string;
  skin: { base: string; shadow: string; highlight: string };
  uid: string;
  layer: "back" | "front";
  faceShape?: string;
  ageStage?: string;
  effectiveGray?: number;
}

const HIGHLIGHT_TONES: Record<string, { main: string; bright: string }> = {
  "frosted-blonde": { main: "#e7c96d", bright: "#fbf0be" },
  "platinum-tips": { main: "#d5e0ec", bright: "#ffffff" },
  "caramel": { main: "#b87a42", bright: "#e2ab72" },
  "copper": { main: "#c2522d", bright: "#eb8960" },
  "silver": { main: "#9aa6b5", bright: "#e2e8f0" },
  "cyan": { main: "#22d3ee", bright: "#a5f3fc" },
};

export const AvatarHair: React.FC<Props> = ({
  hairStyle,
  hair,
  hairHighlight = "none",
  skin,
  uid,
  layer,
  faceShape = "oval",
  ageStage = "young-adult",
  effectiveGray = 0,
}) => {
  const fit = getFaceFitGeometry(faceShape, ageStage);
  const headClip = `url(#head-mesh-clip-${uid})`;

  if (!hairStyle || hairStyle === "none" || hairStyle === "bald") {
    if (layer === "front") {
      return (
        <g id="bald-scalp-sheen" clipPath={headClip}>
          <ellipse
            cx="96"
            cy={fit.crownTopY + 5}
            rx={fit.templeHalfWidth * 0.42}
            ry={6 * fit.hairScaleY}
            fill={skin.highlight}
            fillOpacity="0.34"
          />
          <ellipse
            cx="93"
            cy={fit.crownTopY + 3.5}
            rx={fit.templeHalfWidth * 0.16}
            ry={2.2 * fit.hairScaleY}
            fill="#ffffff"
            fillOpacity="0.18"
          />
        </g>
      );
    }
    return null;
  }

  const frontTransform = `translate(100, ${fit.templeY}) scale(${fit.hairScaleX}, ${fit.hairScaleY}) translate(-100, -68)`;
  const backTransform = `translate(100, ${fit.templeY}) scale(${fit.backHairScaleX}, ${fit.hairScaleY}) translate(-100, -68)`;
  const grayAlpha = effectiveGray >= 45 ? 0.56 : effectiveGray >= 18 ? 0.34 : 0;
  const tipTint = hairHighlight && hairHighlight !== "none" ? HIGHLIGHT_TONES[hairHighlight] : null;

  // True physically accurate soft forehead cast shadow derived directly from the active hair silhouette
  const renderCastShadow = (silhouettePath: string, opacity = 0.88) => (
    <g clipPath={headClip} opacity={opacity}>
      <g transform={frontTransform} filter={`url(#hair-soft-shadow-${uid})`}>
        <path d={silhouettePath} fill="#140905" />
      </g>
    </g>
  );

  // Subtle multi-layered crown specular sheen (top-left studio key light)
  const renderCrownSheen = (d: string, opacity = 0.34) => (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={hair.sheen} strokeWidth="2.6" strokeOpacity={opacity * 0.42} />
      <path d={d} stroke={hair.sheen} strokeWidth="1.15" strokeOpacity={opacity * 0.82} />
    </g>
  );

  // Subtle natural right-edge rim highlight so dark hair separates crisply from dark studio backdrops
  const renderEdgeRim = (d: string, opacity = 0.28) => (
    <path d={d} stroke={hair.highlight} strokeWidth="0.95" strokeOpacity={opacity} strokeLinecap="round" fill="none" />
  );

  // Optional dyed / frosted highlight tips on upper locks
  const renderHighlightTips = (paths: string[]) => {
    if (!tipTint) return null;
    return (
      <g fill="none" strokeLinecap="round">
        {paths.map((d, i) => (
          <g key={i}>
            <path d={d} stroke={tipTint.main} strokeWidth="2.8" strokeOpacity="0.68" />
            <path d={d} stroke={tipTint.bright} strokeWidth="1.1" strokeOpacity="0.78" />
          </g>
        ))}
      </g>
    );
  };

  // Optional natural gray/silver aging streaks on crown & temples
  const renderAgingGrayCrown = (paths: string[]) => {
    if (grayAlpha <= 0) return null;
    return (
      <g stroke="#dce4ee" strokeWidth="0.9" strokeLinecap="round" fill="none" opacity={grayAlpha * 0.85}>
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    );
  };

  // Seamless head-clipped barber skin-fade & temple taper (uses horizontal x vertical dual-masking — zero blotches or seams!)
  const renderFaceClippedSkinFade = (
    fadeHeight: "low" | "mid" | "high" | "burst" = "mid",
    intensity = 0.86
  ) => {
    const tL = fit.templeLeftX;
    const tR = fit.templeRightX;
    const tY = fit.templeY;
    // Start well INSIDE the main crown contour so zero gap can ever appear between crown and temple fade
    const topY =
      fadeHeight === "high" ? tY - 12 :
      fadeHeight === "mid" ? tY - 8 :
      fadeHeight === "burst" ? tY - 7 :
      tY - 4;
    const botY =
      fadeHeight === "high" ? tY + 9 :
      fadeHeight === "burst" ? tY + 17 :
      tY + 14;
    const widthIn = fadeHeight === "burst" ? 8.5 : fadeHeight === "high" ? 6.2 : 7.4;

    return (
      <g clipPath={headClip} opacity={intensity}>
        {/* Left temple seamless barber fade */}
        <path
          d={`M ${tL - 5} ${topY} L ${tL + widthIn} ${topY + 1} C ${tL + widthIn - 1} ${tY + 4}, ${tL + 4.5} ${botY - 3}, ${tL + 2.5} ${botY + 2} L ${tL - 5} ${botY + 2} Z`}
          fill={`url(#hair-fade-grad-${uid})`}
          mask={`url(#fade-mask-left-${uid})`}
        />
        {/* Right temple seamless barber fade */}
        <path
          d={`M ${tR + 5} ${topY} L ${tR - widthIn} ${topY + 1} C ${tR - widthIn + 1} ${tY + 4}, ${tR - 4.5} ${botY - 3}, ${tR - 2.5} ${botY + 2} L ${tR + 5} ${botY + 2} Z`}
          fill={`url(#hair-fade-grad-${uid})`}
          mask={`url(#fade-mask-right-${uid})`}
        />
        {/* Crisp natural temple peak & fine sideburn taper hairlines (no coarse dotted smudges) */}
        <g stroke={hair.shadow} strokeWidth="0.6" strokeLinecap="round" opacity="0.28" fill="none">
          <path d={`M ${tL + 0.8} ${tY - 3} Q ${tL + 1.4} ${tY + 3} ${tL + 1.0} ${botY - 5}`} />
          <path d={`M ${tL + 2.2} ${tY - 4} Q ${tL + 2.6} ${tY + 1} ${tL + 2.1} ${botY - 7}`} />
          <path d={`M ${tR - 0.8} ${tY - 3} Q ${tR - 1.4} ${tY + 3} ${tR - 1.0} ${botY - 5}`} />
          <path d={`M ${tR - 2.2} ${tY - 4} Q ${tR - 2.6} ${tY + 1} ${tR - 2.1} ${botY - 7}`} />
        </g>
        {grayAlpha > 0 && (
          <g stroke="#dce4ee" strokeWidth="0.85" strokeLinecap="round" opacity={grayAlpha}>
            <path d={`M ${tL + 1.2} ${tY - 2} L ${tL + 1.8} ${tY + 7} M ${tL + 2.8} ${tY - 3} L ${tL + 3.0} ${tY + 4}`} />
            <path d={`M ${tR - 1.2} ${tY - 2} L ${tR - 1.8} ${tY + 7} M ${tR - 2.8} ${tY - 3} L ${tR - 3.0} ${tY + 4}`} />
          </g>
        )}
      </g>
    );
  };

  if (layer === "back") {
    return (
      <g id="back-hair-group" transform={backTransform}>
        {hairStyle === "long-locks" && (
          <g>
            <path d="M 59 68 C 50 96, 48 132, 54 162 C 61 164, 67 146, 70 118 L 72 86 Z" fill={hair.shadow} />
            <path d="M 141 68 C 150 96, 152 132, 146 162 C 139 164, 133 146, 130 118 L 128 86 Z" fill={hair.shadow} />
            <path
              d="M 59 76 C 53 106, 53 132, 57 155 M 64 80 C 60 108, 61 130, 64 148 M 141 76 C 147 106, 147 132, 143 155 M 136 80 C 140 108, 139 130, 136 148"
              stroke={hair.base}
              strokeWidth="2.1"
              strokeLinecap="round"
              fill="none"
              opacity="0.72"
            />
            <path d="M 57 84 C 52 110, 52 132, 56 150" stroke={hair.highlight} strokeWidth="1.05" strokeLinecap="round" fill="none" opacity="0.38" />
          </g>
        )}
        {hairStyle === "half-up-bun" && (
          <g>
            <path d="M 59 74 C 52 100, 52 126, 58 148 C 64 150, 69 136, 71 114 L 72 86 Z" fill={hair.shadow} />
            <path d="M 141 74 C 148 100, 148 126, 142 148 C 136 150, 131 136, 129 114 L 128 86 Z" fill={hair.shadow} />
            <path d="M 60 84 C 56 106, 56 126, 60 142 M 140 84 C 144 106, 144 126, 140 142" stroke={hair.base} strokeWidth="2.1" strokeLinecap="round" fill="none" opacity="0.72" />
          </g>
        )}
        {hairStyle === "dreadlocks" && (
          <g>
            {[
              { d: "M 57 68 C 50 96, 48 126, 51 154", w: 5.6, c: hair.shadow },
              { d: "M 63 68 C 58 98, 57 128, 60 156", w: 5.2, c: hair.base },
              { d: "M 69 72 C 66 98, 66 126, 69 148", w: 4.8, c: hair.shadow },
              { d: "M 143 68 C 150 96, 152 126, 149 154", w: 5.6, c: hair.shadow },
              { d: "M 137 68 C 142 98, 143 128, 140 156", w: 5.2, c: hair.base },
              { d: "M 131 72 C 134 98, 134 126, 131 148", w: 4.8, c: hair.shadow },
            ].map((loc, i) => (
              <g key={i}>
                <path d={loc.d} stroke={loc.c} strokeWidth={loc.w} strokeLinecap="round" fill="none" />
                <path d={loc.d} stroke={hair.highlight} strokeWidth="1.1" strokeDasharray="2.2 4.6" strokeLinecap="round" fill="none" opacity="0.34" />
              </g>
            ))}
          </g>
        )}
        {hairStyle === "braids" && (
          <g>
            {[
              "M 58 68 C 52 96, 51 124, 54 150",
              "M 64 72 C 60 98, 60 122, 62 144",
              "M 142 68 C 148 96, 149 124, 146 150",
              "M 136 72 C 140 98, 140 122, 138 144",
            ].map((d, i) => (
              <g key={i}>
                <path d={d} stroke={hair.shadow} strokeWidth="4.8" strokeLinecap="round" fill="none" />
                <path d={d} stroke={hair.highlight} strokeWidth="1.9" strokeDasharray="2 3" strokeLinecap="round" fill="none" opacity="0.4" />
              </g>
            ))}
          </g>
        )}
        {hairStyle === "cornrows" && (
          <g>
            {[
              "M 59 74 C 55 96, 54 116, 57 134",
              "M 64 78 C 61 98, 61 116, 63 130",
              "M 141 74 C 145 96, 146 116, 143 134",
              "M 136 78 C 139 98, 139 116, 137 130",
            ].map((d, i) => (
              <g key={i}>
                <path d={d} stroke={hair.shadow} strokeWidth="4.2" strokeLinecap="round" fill="none" />
                <path d={d} stroke={hair.highlight} strokeWidth="1.7" strokeDasharray="1.8 2.8" strokeLinecap="round" fill="none" opacity="0.36" />
              </g>
            ))}
            <path d="M 63 102 Q 100 116 137 102 L 134 130 Q 100 136 66 130 Z" fill={hair.shadow} opacity="0.88" />
          </g>
        )}
        {(hairStyle === "mullet" || hairStyle === "low-taper-mullet") && (
          <g>
            <path
              d={
                hairStyle === "low-taper-mullet"
                  ? "M 60 88 C 54 112, 55 132, 63 146 Q 100 153 137 146 C 145 132, 146 112, 140 88 Z"
                  : "M 57 82 C 49 110, 49 138, 58 158 Q 100 165 142 158 C 151 138, 151 110, 143 82 Z"
              }
              fill={hair.shadow}
            />
            <path
              d="M 61 92 C 56 116, 58 134, 63 148 M 139 92 C 144 116, 142 134, 137 148"
              stroke={hair.base}
              strokeWidth="2.1"
              fill="none"
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>
        )}
        {hairStyle === "wolf-cut" && (
          <g>
            <path d="M 56 72 C 48 98, 49 124, 56 144 C 61 138, 64 144, 70 148 Q 100 154 130 148 C 136 144, 139 138, 144 144 C 151 124, 152 98, 144 72 Z" fill={hair.shadow} />
            <path d="M 58 84 C 51 106, 53 124, 59 138 M 142 84 C 149 106, 147 124, 141 138" stroke={hair.base} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.74" />
          </g>
        )}
        {(hairStyle === "surfer-shag" || hairStyle === "curtains-90s") && (
          <g>
            <path
              d={
                hairStyle === "curtains-90s"
                  ? "M 58 70 C 52 94, 54 116, 61 130 Q 100 135 139 130 C 146 116, 148 94, 142 70 Z"
                  : "M 55 70 C 47 98, 49 128, 58 148 Q 100 155 142 148 C 151 128, 153 98, 145 70 Z"
              }
              fill={hair.shadow}
            />
            <path d="M 58 82 C 53 104, 55 120, 60 134 M 142 82 C 147 104, 145 120, 140 134" stroke={hair.base} strokeWidth="2.1" strokeLinecap="round" fill="none" opacity="0.72" />
          </g>
        )}
        {hairStyle === "wavy-medium" && (
          <g>
            <path d="M 58 68 C 52 92, 54 112, 62 124 L 138 124 C 146 112, 148 92, 142 68 Z" fill={hair.shadow} />
            <path d="M 60 80 Q 55 100 62 118 M 140 80 Q 145 100 138 118" stroke={hair.base} strokeWidth="2.1" fill="none" strokeLinecap="round" opacity="0.65" />
          </g>
        )}
        {(hairStyle === "afro" || hairStyle === "retro-perm") && (
          <path
            d={
              hairStyle === "retro-perm"
                ? "M 50 82 C 42 58, 47 28, 68 19 C 82 12, 118 12, 132 19 C 153 28, 158 58, 150 82 C 147 100, 141 110, 131 114 L 69 114 C 59 110, 53 100, 50 82 Z"
                : "M 53 74 C 46 54, 51 30, 69 21 C 82 14, 118 14, 131 21 C 149 30, 154 54, 147 74 C 143 88, 137 95, 130 97 L 70 97 C 63 95, 57 88, 53 74 Z"
            }
            fill={hair.shadow}
          />
        )}
        {hairStyle === "afro-fade" && (
          <path d="M 60 64 C 58 30, 74 17, 100 17 C 126 17, 142 30, 140 64 Z" fill={hair.shadow} />
        )}
      </g>
    );
  }

  // Decide skin-fade style for the active haircut (rendered head-clipped BEFORE front crown volume)
  const fadeMode: "none" | "low" | "mid" | "high" | "burst" =
    hairStyle === "burst-fade" || hairStyle === "low-taper-mullet" ? "burst" :
    hairStyle === "french-crop-fade" || hairStyle === "edgar-fade" || hairStyle === "high-top-dreads" || hairStyle === "shaved-sides" || hairStyle === "undercut" ? "high" :
    hairStyle === "short-crop" || hairStyle === "textured-crop" || hairStyle === "curly-fade" || hairStyle === "afro-fade" || hairStyle === "pompadour" || hairStyle === "swept-quiff" || hairStyle === "classic-part" || hairStyle === "side-swept" || hairStyle === "slicked-back" || hairStyle === "spiky" || hairStyle === "buzzcut" || hairStyle === "buzz-lineup" || hairStyle === "topknot" || hairStyle === "mohawk" || hairStyle === "mullet" || hairStyle === "two-strand-twists" ? "mid" :
    "none";

  // Helper: natural feathered forehead hairline hair-strands so edges feel organic, never sticker-flat
  const renderBabyHairs = (coords: Array<[number, number, number, number]>, opacity = 0.72) => (
    <g stroke={hair.base} strokeWidth="0.95" strokeLinecap="round" opacity={opacity}>
      {coords.map(([x1, y1, x2, y2], idx) => (
        <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} />
      ))}
    </g>
  );

  // Shared canonical natural silhouette curves (cranial wrap aligned to skull apex y=42.5, temples x=64..136, y=68)
  const SHORT_CROP_SIL =
    "M 64.2 68.5 C 63.5 55, 65 44.5, 72.5 39.2 C 76.5 36.2, 82 35.8, 86 35.2 C 91 33.4, 96.5 33.8, 101 34.4 C 107 33.6, 113 34.8, 118 36.4 C 125 38.2, 134 44.5, 136.5 55.5 L 135.8 68.5 C 133 61.5, 130.8 57.5, 127.5 56 C 121 53.5, 112 52.8, 100 53.2 C 88 52.8, 79 53.5, 72.5 56 C 69.2 57.5, 67 61.5, 64.2 68.5 Z";

  const TEXTURED_CROP_SIL =
    "M 64.2 68.5 C 63.2 53, 65.5 42.5, 73 37.5 C 77.5 34.8, 83 34.5, 88 33.2 C 93 31.6, 98.5 32.8, 103 33.5 C 108.5 32.2, 114.5 33.8, 119.5 35.8 C 127 38, 134.5 44.5, 136.8 55 L 135.8 68.5 C 132.5 61.5, 129.5 58, 125.5 57.2 C 121.5 59.5, 117 56.5, 112.5 58.6 C 107.5 60.5, 103 57, 98.5 59.2 C 93.5 60.8, 89 56.8, 84.5 58.6 C 79.5 60.2, 76 56.8, 72 57.6 C 68.5 58.4, 66.2 62.5, 64.2 68.5 Z";

  const EDGAR_SIL =
    "M 64.2 67 C 63.5 52, 66 42, 74 37.5 C 82 34, 91 33.5, 100 33.5 C 109 33.5, 118 34, 126 37.5 C 134 42, 136.5 52, 135.8 67 C 133.5 60.5, 131.5 57.2, 129 56.8 C 118 55.6, 82 55.6, 71 56.8 C 68.5 57.2, 66.5 60.5, 64.2 67 Z";

  const BURST_FADE_SIL =
    "M 65.8 62.5 C 63.5 49, 65.5 38.5, 73.5 33.5 C 79 29.8, 86 29.2, 92 28.5 C 97 26.8, 103.5 27.6, 108.5 28.8 C 115.5 29.2, 122 31.8, 127 35.8 C 134.5 41.2, 136.5 50.5, 134.2 62.5 C 130 56.5, 124.5 54, 118 54.8 C 112 53, 106 53.5, 100 54.4 C 94 53.5, 88 53, 82 54.8 C 75.5 54, 70 56.5, 65.8 62.5 Z";

  const BUZZ_SIL =
    hairStyle === "buzz-lineup"
      ? "M 64.5 68.5 C 63.8 53, 66.5 43.5, 74.5 40.5 C 83 38.4, 91 38.4, 100 38.4 C 109 38.4, 117 38.4, 125.5 40.5 C 133.5 43.5, 136.2 53, 135.5 68.5 C 133 61.5, 131 56.2, 129.2 53.8 L 70.8 53.8 C 69 56.2, 67 61.5, 64.5 68.5 Z"
      : "M 64.5 68.5 C 63.8 53, 66.5 43.5, 74.5 40.5 C 83 38.4, 91 38.4, 100 38.4 C 109 38.4, 117 38.4, 125.5 40.5 C 133.5 43.5, 136.2 53, 135.5 68.5 C 132.8 61.5, 130.5 57, 126.5 55.2 C 120 53.2, 110 52.4, 100 52.8 C 90 52.4, 80 53.2, 73.5 55.2 C 69.5 57, 67.2 61.5, 64.5 68.5 Z";

  const CURLY_FADE_SIL =
    "M 64.8 65.5 C 60.5 55, 62 42, 68.5 36.5 C 71 29.5, 78 26.5, 85 27.2 C 90.5 22.8, 99.5 22.5, 106 26.5 C 113.5 23.5, 123 26.5, 126.5 33.5 C 134 36.5, 138.5 46, 135.8 57 C 136.5 61.5, 135.8 64.5, 134.8 65.5 C 131 59.5, 127.5 56, 122 55.5 C 116 53.5, 108 54, 101 55.2 C 94 53.8, 85 53.5, 78 55.5 C 72.5 56, 69 59.5, 64.8 65.5 Z";

  const POMPADOUR_SIL =
    hairStyle === "swept-quiff"
      ? "M 64.2 68 C 63 48, 65.5 33, 74 26.5 C 83 21.5, 95 21, 106 23.2 C 118 24.5, 128 30, 133.5 41 C 136.5 48.5, 136.8 58, 135.8 68 C 132.8 60, 129.5 55.5, 125 53.8 C 118 51.2, 109 50.8, 100 51.8 C 90 50.8, 81 51.5, 74.5 54.2 C 70 56, 66.8 60.2, 64.2 68 Z"
      : "M 64.2 68 C 62.5 47, 65 31.5, 75 24.5 C 84 19.5, 96 18.8, 106 20 C 118 21.5, 129 28, 134 40 C 136.8 48, 136.8 58, 135.8 68 C 132.8 59.5, 129.5 55, 124.5 53.5 C 117 50.8, 109 50.2, 100 51.2 C 91 50.2, 83 50.8, 75.5 53.5 C 70.5 55, 67.2 59.5, 64.2 68 Z";

  const UNDERCUT_SIL =
    "M 66.8 63 C 64.5 45, 67 32.5, 76.5 27.5 C 85 24, 96 24, 105 25 C 116 26.2, 126.5 31, 131.5 41.5 C 134 48, 134.5 55.5, 133.2 63 C 128.5 56, 123 52.8, 115 51.8 C 107 50.8, 100 51.6, 93 51 C 84 51.2, 76 53.5, 66.8 63 Z";

  const SLICKED_BACK_SIL =
    "M 64.2 68.5 C 64 51, 66.5 41, 74 36.5 C 82 33, 91 32.5, 100 32.5 C 109 32.5, 118 33, 126 36.5 C 133.5 41, 136 51, 135.8 68.5 C 132.5 60.5, 129.5 55.8, 125 53.8 C 118 51.2, 109 51, 100 52 C 91 51, 82 51.2, 75 53.8 C 70.5 55.8, 67.5 60.5, 64.2 68.5 Z";

  const MESSY_FRINGE_SIL =
    "M 62.5 70 C 60.5 50, 64.5 39, 73 34.5 C 78.5 31.8, 86 32.2, 92 31 C 98 29.8, 105 30.8, 111 32.5 C 118 32.8, 126 35.5, 131.5 41.5 C 136.5 47.5, 138.5 57.5, 137.5 70 C 134 62.5, 130.5 59.5, 126.5 62 C 122 57.5, 117.5 58.2, 113 62.8 C 108 56.8, 103 57.2, 98.5 63.2 C 93.5 57, 88 57.5, 83.5 62.6 C 79 57.8, 74.5 58.5, 70.5 62 C 67 59.5, 64.5 62.5, 62.5 70 Z";

  const SIDE_SWEPT_SIL =
    "M 63.8 69 C 62.5 50, 65.5 39.5, 74 35.5 C 82 32.2, 92 32, 102 32.5 C 113 33, 123 36.2, 130 42.5 C 135 47.8, 137.5 57, 136.2 69 C 132.5 60.5, 128 56.5, 122 55.2 C 114 53, 104 52.8, 95 54.5 C 86 53.5, 78 55, 72 58.5 C 68.5 60.5, 66 64, 63.8 69 Z";

  const CLASSIC_PART_SIL =
    "M 64 69 C 63 50, 66 40, 74.5 36 C 83 32.8, 92 32.5, 101 32.8 C 111 33, 121 35.5, 128.5 41 C 134 45.5, 137 55, 136 69 C 132.5 60.5, 128.5 56, 123 54.5 C 115 52.2, 106 52.2, 97 53.5 C 89 52.8, 80 54.2, 74 57 C 69.5 59, 66.5 63, 64 69 Z";

  const WAVY_MEDIUM_SIL =
    "M 61.5 72 C 59 50, 63.5 38, 73 33.8 C 80 30.8, 89 31.2, 97 32 C 106 30.5, 117 31.5, 125 35.5 C 134 40, 140 50, 138.5 72 C 134 61.5, 129 56.5, 122 55.8 C 114 54.8, 106 56.2, 99 57.2 C 92 56, 84 55, 77 56.2 C 70 57.2, 65 62, 61.5 72 Z";

  const CURTAINS_SIL =
    "M 61 73 C 58.5 50, 63.5 38, 73.5 34 C 82 31, 92 31.5, 100 32.5 C 108 31.5, 118 31, 126.5 34 C 136.5 38, 141.5 50, 139 73 C 133.5 61, 125.5 55.5, 116 53.2 C 109 51.5, 103.5 49, 100 47.5 C 96.5 49, 91 51.5, 84 53.2 C 74.5 55.5, 66.5 61, 61 73 Z";

  const WOLF_CUT_SIL =
    "M 60.5 73 C 58 49, 63 37, 73.5 33 C 81 30.2, 90 31.2, 98 31.8 C 105 30.2, 114 30.5, 122 33 C 133 36.5, 141.5 48, 139.5 73 C 134 61.5, 127 57, 119 56 C 111 54.8, 104 51, 100 49 C 96 51, 89 54.8, 81 56 C 73 57, 66 61.5, 60.5 73 Z";

  const LONG_LOCKS_SIL =
    "M 61 73 C 59 50, 64 38, 74 34.2 C 83 31.5, 92 31.5, 100 32.5 C 108 31.5, 117 31.5, 126 34.2 C 136 38, 141 50, 139 73 C 133.5 59.5, 125 53.5, 115 51.5 C 107 50, 103 48, 100 47 C 97 48, 93 50, 85 51.5 C 75 53.5, 66.5 59.5, 61 73 Z";

  const BOWL_CUT_SIL =
    "M 61.5 68 C 59.5 47, 64 37, 74.5 33.5 C 83 31, 92 30.8, 100 30.8 C 108 30.8, 117 31, 125.5 33.5 C 136 37, 140.5 47, 138.5 68 Q 100 57.5 61.5 68 Z";

  const MULLET_SIL =
    "M 64 68.5 C 62.5 50, 65.5 39, 74 35 C 81.5 31.8, 91 31.8, 100 32.2 C 109 31.8, 118.5 31.8, 126 35 C 134.5 39, 137.5 50, 136 68.5 C 132 60, 127 56.5, 120 56 C 113 55.2, 106 56.5, 100 57.5 C 94 56.5, 87 55.2, 80 56 C 73 56.5, 68 60, 64 68.5 Z";

  const SHAVED_SIDES_SIL =
    "M 72 58.5 C 70 40, 77 29, 89 26 C 95 24.5, 105 24.5, 111 26 C 123 29, 130 40, 128 58.5 C 121 52.8, 111 51.2, 100 51.8 C 89 51.2, 79 52.8, 72 58.5 Z";

  const SPIKY_SIL =
    "M 64.5 67.5 C 64 53, 64.5 44, 68.5 38.5 C 70.5 41.5, 73 41.5, 75.5 40 C 77.5 32, 80.5 27.5, 83.5 25.5 C 85.5 31.5, 88 35, 91 36.2 C 94 27.5, 97 22, 100 20.5 C 103 22, 106 27.5, 109 36.2 C 112 35, 114.5 31.5, 116.5 25.5 C 119.5 27.5, 122.5 32, 124.5 40 C 127 41.5, 129.5 41.5, 131.5 38.5 C 135.5 44, 136 53, 135.5 67.5 C 132 59.5, 127 55, 120 54.2 C 113 53, 107 53.5, 100 54.2 C 93 53.5, 87 53, 80 54.2 C 73 55, 68 59.5, 64.5 67.5 Z";

  const AFRO_FADE_SIL =
    "M 64.8 65.5 C 58.5 47, 61.5 30, 73.5 24 C 82 19.5, 93 18.5, 100 18.5 C 107 18.5, 118 19.5, 126.5 24 C 138.5 30, 141.5 47, 135.2 65.5 C 131 58.5, 126 55, 119 54 C 112 52.8, 106 53.2, 100 53.5 C 94 53.2, 88 52.8, 81 54 C 74 55, 69 58.5, 64.8 65.5 Z";

  const AFRO_SIL =
    hairStyle === "retro-perm"
      ? "M 53 74 C 46 54, 49 32, 65 23 C 77 15, 92 14, 100 14.5 C 108 14, 123 15, 135 23 C 151 32, 154 54, 147 74 C 142 66, 138 64, 135.5 66 C 131 57, 123 53, 112 52.5 C 106 52, 103 53, 100 53 C 97 53, 94 52, 88 52.5 C 77 53, 69 57, 64.5 66 C 62 64, 58 66, 53 74 Z"
      : "M 56 71 C 48 54, 51 34, 67 25 C 79 17.5, 92 16.5, 100 17 C 108 16.5, 121 17.5, 133 25 C 149 34, 152 54, 144 71 C 140 65, 137 64.5, 135 66.5 C 130 57, 122 53, 111 52.5 C 105 52, 103 53, 100 53 C 97 53, 95 52, 89 52.5 C 78 53, 70 57, 65 66.5 C 63 64.5, 60 65, 56 71 Z";

  const TOPKNOT_SIL =
    hairStyle === "half-up-bun"
      ? "M 63 70 C 62 49, 66 39, 75 35.5 C 84 33, 92 32.5, 100 32.5 C 108 32.5, 116 33, 125 35.5 C 134 39, 138 49, 137 70 C 132.5 60.5, 127 55, 118 52.5 C 111 50.8, 105 50.8, 100 51.2 C 95 50.8, 89 50.8, 82 52.5 C 73 55, 67.5 60.5, 63 70 Z"
      : "M 67.5 65 C 66 48, 70 39, 78 36 C 85 33.5, 93 33, 100 33 C 107 33, 115 33.5, 122 36 C 130 39, 134 48, 132.5 65 C 128 57.5, 123 53.5, 115 51.8 C 109 50.6, 104 50.6, 100 51 C 96 50.6, 91 50.6, 85 51.8 C 77 53.5, 72 57.5, 67.5 65 Z";

  // Front Hair Layer dynamically anchored & face-fitted to ALL 10 face shapes
  return (
    <g id="hair-front-wrapper">
      <defs>
        {/* Horizontal soft barber fade masks so temple fades never leave a sharp inner line on skin */}
        <linearGradient id={`fade-horiz-l-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="48%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="78%" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`fade-horiz-r-${uid}`} x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="48%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="78%" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <mask id={`fade-mask-left-${uid}`} maskUnits="userSpaceOnUse">
          <rect
            x={fit.templeLeftX - 6}
            y={fit.templeY - 16}
            width="16"
            height="38"
            fill={`url(#fade-horiz-l-${uid})`}
          />
        </mask>
        <mask id={`fade-mask-right-${uid}`} maskUnits="userSpaceOnUse">
          <rect
            x={fit.templeRightX - 10}
            y={fit.templeY - 16}
            width="16"
            height="38"
            fill={`url(#fade-horiz-r-${uid})`}
          />
        </mask>
      </defs>

      {/* Head-clipped realistic skin fade & barber temple taper (positioned cleanly underneath crown volume) */}
      {fadeMode !== "none" &&
        renderFaceClippedSkinFade(
          fadeMode,
          hairStyle === "mohawk" || hairStyle === "shaved-sides" ? 0.52 : 0.88
        )}

      {/* 1. SHORT CROP / TAPER FADE */}
      {hairStyle === "short-crop" && (
        <g id="short-crop-fade">
          {renderCastShadow(SHORT_CROP_SIL, 0.86)}
          <g transform={frontTransform}>
            <path d={SHORT_CROP_SIL} fill={hair.shadow} />
            <path d={SHORT_CROP_SIL} fill={`url(#hair-shine-${uid})`} fillOpacity="0.96" />
            {/* Overlapping Multi-Plane Sculpted Hair Locks */}
            <path d="M 73 53 C 74 44, 80 37, 89 36 C 85 41, 82 47, 79 54 Z" fill={hair.base} opacity="0.72" />
            <path d="M 86 52 C 88 42, 95 36, 104 36 C 100 41, 97 47, 96 53 Z" fill={hair.highlight} opacity="0.28" />
            <path d="M 103 52 C 105 42, 111 37, 120 39 C 115 43, 112 48, 111 53 Z" fill={hair.base} opacity="0.7" />
            <path d="M 67 60 C 68 50, 72 43, 79 40 C 75 46, 73 51, 71 57 Z" fill={hair.shadow} opacity="0.45" />
            {/* Directional Growth-Flow Strands */}
            <g stroke={hair.shadow} strokeWidth="0.95" strokeLinecap="round" fill="none" opacity="0.52">
              <path d="M 76 51 C 79 43, 85 38, 92 37" />
              <path d="M 88 50 C 92 42, 98 37, 106 37" />
              <path d="M 101 50 C 106 42, 113 39, 121 42" />
              <path d="M 115 51 C 120 45, 126 44, 131 49" />
            </g>
            {/* Feathered Hairline Baby-Hairs softening root edge */}
            {renderBabyHairs([
              [75, 55, 77, 51],
              [82, 54, 84, 50],
              [90, 53.5, 92, 49.5],
              [99, 53.5, 100, 49.5],
              [108, 53.5, 107, 49.5],
              [117, 54, 115, 50],
              [125, 55, 123, 51.5],
            ])}
            {renderCrownSheen("M 75 41 Q 96 34 118 40", 0.36)}
            {renderEdgeRim("M 118 37 C 127 39, 134 45, 136 55")}
            {renderAgingGrayCrown(["M 78 46 Q 94 40 112 43", "M 69 57 Q 72 50 77 45", "M 129 57 Q 127 50 122 45"])}
            {renderHighlightTips(["M 79 43 Q 92 37 104 39", "M 107 40 Q 116 40 124 45"])}
          </g>
        </g>
      )}

      {/* 2. BUZZ CUT & RAZOR LINE-UP BUZZ */}
      {(hairStyle === "buzzcut" || hairStyle === "buzz-lineup") && (
        <g id="buzzcut-style">
          {renderCastShadow(BUZZ_SIL, 0.55)}
          <g transform={frontTransform}>
            <path d={BUZZ_SIL} fill={hair.base} fillOpacity="0.94" />
            <path d={BUZZ_SIL} fill={`url(#hair-shine-${uid})`} fillOpacity="0.58" />
            {/* Natural Skull Shading & Micro Buzz Texture */}
            <path
              d="M 74 52 C 76 44, 86 40, 100 40 C 114 40, 124 44, 126 52"
              stroke={hair.highlight}
              strokeWidth="0.9"
              strokeOpacity="0.22"
              fill="none"
            />
            <path
              d={hairStyle === "buzz-lineup" ? "M 70.8 53.8 L 129.2 53.8" : "M 73 55.2 Q 100 51.8 127 55.2"}
              stroke={hair.shadow}
              strokeWidth="0.95"
              strokeOpacity="0.46"
              fill="none"
            />
            {hairStyle === "buzz-lineup" && (
              <path d="M 67 62 L 70.8 53.8 M 133 62 L 129.2 53.8" stroke={hair.shadow} strokeWidth="0.9" strokeOpacity="0.5" fill="none" />
            )}
            <ellipse cx="92" cy="45" rx="16" ry="3.8" fill={hair.sheen} fillOpacity="0.2" />
            {renderEdgeRim("M 116 39 C 126 41, 133 46, 135 56", 0.24)}
            {renderAgingGrayCrown(["M 76 48 Q 98 42 122 48", "M 69 59 Q 72 52 77 48"])}
            {renderHighlightTips(["M 82 44 Q 99 40 118 45"])}
          </g>
        </g>
      )}

      {/* 3. CURLY HIGH-TOP FADE */}
      {hairStyle === "curly-fade" && (
        <g id="curly-fade-style">
          {renderCastShadow(CURLY_FADE_SIL, 0.9)}
          <g transform={frontTransform}>
            <path d={CURLY_FADE_SIL} fill={hair.shadow} />
            <path d={CURLY_FADE_SIL} fill={`url(#hair-shine-${uid})`} fillOpacity="0.72" />
            {/* Layered Organic Coiled Curl Clusters */}
            <g fill={hair.base}>
              <circle cx="75" cy="43" r="6.5" />
              <circle cx="88" cy="35" r="7.5" />
              <circle cx="102" cy="34" r="7.5" />
              <circle cx="116" cy="37" r="7.2" />
              <circle cx="126" cy="45" r="6.2" />
              <circle cx="82" cy="48" r="6.0" />
              <circle cx="96" cy="46" r="6.5" />
              <circle cx="110" cy="47" r="6.2" />
            </g>
            {/* Curl Shadow Loops & Highlight Coils */}
            <g stroke={hair.shadow} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.68">
              <path d="M 71 45 C 74 39, 80 39, 82 45" />
              <path d="M 83 37 C 87 31, 94 31, 97 38" />
              <path d="M 99 35 C 104 29, 111 30, 114 37" />
              <path d="M 115 40 C 120 35, 126 36, 128 43" />
              <path d="M 79 50 C 84 45, 91 45, 94 50" />
              <path d="M 103 49 C 108 44, 115 45, 119 50" />
            </g>
            <g stroke={hair.highlight} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.54">
              <path d="M 71 39 C 74 34, 80 33, 83 36" />
              <path d="M 86 30 C 91 25, 97 25, 101 29" />
              <path d="M 104 30 C 109 26, 115 27, 119 32" />
              <path d="M 76 47 C 80 43, 86 43, 89 46" />
              <path d="M 94 44 C 98 40, 104 40, 108 44" />
            </g>
            {renderCrownSheen("M 80 29 C 87 24, 96 24, 103 27", 0.36)}
            {renderEdgeRim("M 122 31 C 131 35, 136 44, 135 56", 0.28)}
            {renderAgingGrayCrown(["M 84 36 C 90 32, 98 32, 104 36", "M 110 38 C 116 35, 122 37, 125 42"])}
            {renderHighlightTips(["M 76 33 C 81 28, 89 27, 94 30", "M 104 30 C 111 27, 118 29, 123 35", "M 86 42 C 92 37, 102 37, 108 42"])}
          </g>
        </g>
      )}

      {/* 4. TEXTURED CROP & FRENCH CROP FADE */}
      {(hairStyle === "textured-crop" || hairStyle === "french-crop-fade") && (
        <g id="textured-crop-style">
          {renderCastShadow(TEXTURED_CROP_SIL, 0.92)}
          <g transform={frontTransform}>
            <path d={TEXTURED_CROP_SIL} fill={hair.shadow} />
            <path d={TEXTURED_CROP_SIL} fill={`url(#hair-shine-${uid})`} />
            {/* Organic Swept Forward Layered Fringe Tufts */}
            <g fill={hair.base}>
              <path d="M 73 45 C 71 51, 72 56, 75.5 58 C 77 54, 78 49, 79 44 Z" />
              <path d="M 83 42 C 81 49, 82 55, 86 58.5 C 88 53, 89 48, 89 41 Z" />
              <path d="M 95 41 C 94 49, 96 55, 100 59 C 102 53, 102 47, 101 41 Z" />
              <path d="M 107 42 C 108 49, 110 55, 114 58 C 115 53, 114 47, 112 42 Z" />
              <path d="M 118 45 C 120 51, 123 55, 126 57 C 126 52, 124 48, 122 44 Z" />
            </g>
            {/* Layered Crown Lock Highlights & Shadows */}
            <g stroke={hair.shadow} strokeWidth="1.05" strokeLinecap="round" fill="none" opacity="0.54">
              <path d="M 75 37 C 74 44, 74 50, 75.5 57" />
              <path d="M 87 34 C 86 42, 86 49, 87.5 57" />
              <path d="M 99 33 C 99 42, 99.5 50, 100.5 58" />
              <path d="M 111 35 C 113 43, 114 50, 115 57" />
              <path d="M 122 39 C 124 46, 125 51, 126 56" />
            </g>
            <g stroke={hair.highlight} strokeWidth="1.05" strokeLinecap="round" fill="none" opacity="0.42">
              <path d="M 80 36 C 79 43, 80 49, 81.5 54" />
              <path d="M 93 34 C 93 41, 93.5 48, 95 54" />
              <path d="M 105 34 C 106 41, 108 48, 109.5 54" />
              <path d="M 117 37 C 118 44, 120 49, 121.5 54" />
            </g>
            {renderCrownSheen("M 75 39 Q 96 32 120 38", 0.36)}
            {renderEdgeRim("M 118 35 C 128 38, 134 45, 136 55")}
            {renderAgingGrayCrown(["M 82 40 L 84 54", "M 104 39 L 106 53", "M 119 42 L 121 53"])}
            {renderHighlightTips(["M 77 50 Q 84 57 92 54", "M 98 51 Q 106 57 115 53", "M 83 39 Q 99 34 116 39"])}
          </g>
        </g>
      )}

      {/* 5. EDGAR / SHARP LINE-UP CROP FADE */}
      {hairStyle === "edgar-fade" && (
        <g id="edgar-fade-style">
          {renderCastShadow(EDGAR_SIL, 0.94)}
          <g transform={frontTransform}>
            <path d={EDGAR_SIL} fill={hair.shadow} />
            <path d={EDGAR_SIL} fill={`url(#hair-shine-${uid})`} />
            <g stroke={hair.shadow} strokeWidth="0.95" strokeOpacity="0.48" strokeLinecap="round" fill="none">
              <path d="M 76 37 L 74 56 M 88 34 L 87 55.5 M 100 33.5 L 100 55.5 M 112 34 L 113 55.5 M 124 37 L 126 56" />
            </g>
            <g stroke={hair.highlight} strokeWidth="0.9" strokeOpacity="0.34" strokeLinecap="round" fill="none">
              <path d="M 82 35 L 81 54 M 94 34 L 94 54 M 106 34 L 106 54 M 118 35 L 119 54" />
            </g>
            {renderCrownSheen("M 74 42 Q 100 35 126 42", 0.38)}
            {renderEdgeRim("M 119 35 C 129 39, 134 45, 135.5 55")}
            {renderHighlightTips(["M 74 53 Q 100 52 126 53"])}
          </g>
        </g>
      )}

      {/* 6. BURST FADE (Sculpted Wavy Crown + Curved C-Burst Side Taper) */}
      {hairStyle === "burst-fade" && (
        <g id="burst-fade-style">
          {renderCastShadow(BURST_FADE_SIL, 0.88)}
          <g transform={frontTransform}>
            <path d={BURST_FADE_SIL} fill={hair.shadow} />
            <path d={BURST_FADE_SIL} fill={`url(#hair-shine-${uid})`} />
            {/* Dynamic Swept Textured Crown Locks */}
            <path d="M 73 48 C 77 37, 87 32, 97 33 C 91 38, 86 43, 83 51 Z" fill={hair.base} opacity="0.72" />
            <path d="M 92 49 C 97 37, 108 32, 118 35 C 111 39, 106 45, 102 52 Z" fill={hair.highlight} opacity="0.28" />
            <g stroke={hair.shadow} strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.56">
              <path d="M 74 42 C 80 34, 91 31, 101 35" />
              <path d="M 83 48 C 91 39, 104 37, 114 42" />
              <path d="M 101 33 C 111 31, 120 35, 126 44" />
              <path d="M 73 52 C 83 46, 95 47, 105 51" />
              <path d="M 108 50 C 116 46, 123 48, 129 53" />
            </g>
            {renderCrownSheen("M 77 36 C 88 29, 107 29, 120 36", 0.4)}
            {renderEdgeRim("M 118 31 C 127 34, 133 41, 135 51")}
            {renderAgingGrayCrown(["M 82 39 C 92 34, 106 34, 116 39"])}
            {renderHighlightTips(["M 79 34 Q 94 28 112 34", "M 86 44 Q 102 40 118 46"])}
          </g>
        </g>
      )}

      {/* 7. POMPADOUR & SWEPT QUIFF */}
      {(hairStyle === "pompadour" || hairStyle === "swept-quiff") && (
        <g id="pompadour-style">
          {renderCastShadow(POMPADOUR_SIL, 0.88)}
          <g transform={frontTransform}>
            <path d={POMPADOUR_SIL} fill={hair.shadow} />
            <path d={POMPADOUR_SIL} fill={`url(#hair-shine-${uid})`} />
            {/* Sculpted Elevated Quiff Wave */}
            <path
              d="M 70 50 C 74 32, 89 24, 106 25 C 120 26, 129 34, 131 49 C 120 42, 84 42, 70 50 Z"
              fill={hair.base}
              fillOpacity="0.52"
            />
            <g stroke={hair.shadow} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.55">
              <path d="M 72 44 C 84 30, 108 28, 127 40" />
              <path d="M 74 50 C 88 38, 110 36, 129 47" />
              {hairStyle === "swept-quiff" && <path d="M 78 35 C 92 25, 113 26, 126 35" />}
            </g>
            {renderCrownSheen("M 74 36 C 86 24, 107 22, 123 31", 0.44)}
            <path d="M 78 41 C 90 31, 108 30, 122 37" stroke={hair.highlight} strokeWidth="1.2" strokeOpacity="0.44" strokeLinecap="round" fill="none" />
            {renderEdgeRim("M 116 22 C 127 26, 134 35, 136 49")}
            {renderAgingGrayCrown(["M 77 44 C 89 35, 108 33, 122 40", "M 69 59 Q 72 51 77 45"])}
            {renderHighlightTips(["M 78 31 C 92 23, 110 24, 123 32"])}
          </g>
        </g>
      )}

      {/* 8. UNDERCUT */}
      {hairStyle === "undercut" && (
        <g id="undercut-style">
          {renderCastShadow(UNDERCUT_SIL, 0.88)}
          <g transform={frontTransform}>
            <path d={UNDERCUT_SIL} fill={hair.shadow} />
            <path d={UNDERCUT_SIL} fill={`url(#hair-shine-${uid})`} />
            <path d="M 73 48 C 79 34, 96 27, 116 31 C 107 35, 96 40, 88 50 Z" fill={hair.base} opacity="0.6" />
            <g stroke={hair.shadow} strokeWidth="1.05" strokeOpacity="0.52" strokeLinecap="round" fill="none">
              <path d="M 74 42 C 88 32, 108 31, 125 40" />
              <path d="M 76 48 C 90 39, 109 38, 124 46" />
            </g>
            {renderCrownSheen("M 76 35 Q 96 27 118 33", 0.4)}
            {renderEdgeRim("M 115 27 C 125 31, 131 39, 133 50")}
            {renderHighlightTips(["M 78 32 Q 98 25 119 32"])}
          </g>
        </g>
      )}

      {/* 9. SLICKED BACK */}
      {hairStyle === "slicked-back" && (
        <g id="slicked-back-style">
          {renderCastShadow(SLICKED_BACK_SIL, 0.84)}
          <g transform={frontTransform}>
            <path d={SLICKED_BACK_SIL} fill={hair.shadow} />
            <path d={SLICKED_BACK_SIL} fill={`url(#hair-shine-${uid})`} />
            <g stroke={hair.shadow} strokeWidth="1.0" strokeOpacity="0.56" strokeLinecap="round" fill="none">
              <path d="M 76 52 C 76 42, 80 36, 86 34" />
              <path d="M 88 50 C 88 41, 91 35, 95 33" />
              <path d="M 100 50 C 100 41, 100 35, 100 33" />
              <path d="M 112 50 C 112 41, 109 35, 105 33" />
              <path d="M 124 52 C 124 42, 120 36, 114 34" />
            </g>
            {renderBabyHairs([
              [76, 54, 78, 50],
              [87, 52.5, 89, 48.5],
              [100, 52.5, 100, 48.5],
              [113, 52.5, 111, 48.5],
              [124, 54, 122, 50],
            ], 0.55)}
            {renderCrownSheen("M 73 43 Q 99 35 127 43", 0.44)}
            <path d="M 78 39 Q 99 32 122 39" stroke="#ffffff" strokeWidth="0.85" strokeOpacity="0.22" strokeLinecap="round" fill="none" />
            {renderEdgeRim("M 118 34 C 128 37, 134 44, 135.5 55")}
            {renderAgingGrayCrown(["M 77 50 Q 82 39 90 35", "M 123 50 Q 118 39 110 35"])}
            {renderHighlightTips(["M 78 42 Q 100 35 122 42"])}
          </g>
        </g>
      )}

      {/* 10. MESSY FORWARD FRINGE */}
      {hairStyle === "messy-fringe" && (
        <g id="messy-fringe-style">
          {renderCastShadow(MESSY_FRINGE_SIL, 0.94)}
          <g transform={frontTransform}>
            <path d={MESSY_FRINGE_SIL} fill={hair.shadow} />
            <path d={MESSY_FRINGE_SIL} fill={`url(#hair-shine-${uid})`} />
            {/* Layered Tousled Fringe Locks */}
            <g fill={hair.base} opacity="0.78">
              <path d="M 74 42 C 71 49, 71 56, 73 61 C 76 57, 78 51, 79 44 Z" />
              <path d="M 86 38 C 84 47, 84 56, 86 61 C 89 56, 91 49, 92 40 Z" />
              <path d="M 99 37 C 98 47, 99 56, 101 62 C 104 56, 105 48, 105 39 Z" />
              <path d="M 112 39 C 113 48, 114 56, 115 61 C 117 56, 118 48, 117 41 Z" />
            </g>
            <g stroke={hair.shadow} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.56">
              <path d="M 75 40 C 73 48, 73 55, 75 60" />
              <path d="M 88 36 C 88 45, 89 54, 91 61" />
              <path d="M 102 35 C 104 45, 105 53, 105 61" />
              <path d="M 116 37 C 118 46, 120 53, 120 60" />
            </g>
            <g stroke={hair.highlight} strokeWidth="1.0" strokeLinecap="round" fill="none" opacity="0.42">
              <path d="M 81 38 C 80 46, 81 52, 83 58" />
              <path d="M 95 36 C 95 45, 96 52, 98 58" />
              <path d="M 110 37 C 111 45, 113 52, 114 58" />
            </g>
            {renderCrownSheen("M 74 41 Q 95 33 120 39", 0.34)}
            {renderEdgeRim("M 119 34 C 130 38, 136 46, 137.5 58")}
            {renderHighlightTips(["M 77 54 Q 85 60 93 56", "M 102 55 Q 112 60 122 55"])}
          </g>
        </g>
      )}

      {/* 11. AFRO & RETRO 70s/80s PERM */}
      {(hairStyle === "afro" || hairStyle === "retro-perm") && (
        <g id="afro-front">
          {renderCastShadow(AFRO_SIL, 0.92)}
          <g transform={frontTransform}>
            <path d={AFRO_SIL} fill={hair.base} />
            <path d={AFRO_SIL} fill={`url(#hair-shine-${uid})`} fillOpacity="0.46" />
            <g stroke={hair.shadow} strokeWidth="1.45" strokeLinecap="round" fill="none" opacity="0.58">
              <path d="M 60 48 Q 66 42 72 48 M 74 37 Q 82 31 90 37 M 95 31 Q 103 25 111 31 M 115 37 Q 123 31 129 38 M 126 48 Q 134 42 139 49" />
              <path d="M 67 56 Q 75 50 83 54 M 92 45 Q 100 39 108 45 M 116 54 Q 124 50 132 56" />
            </g>
            <g stroke={hair.highlight} strokeWidth="1.25" strokeLinecap="round" fill="none" opacity="0.44">
              <path d="M 66 34 Q 73 28 81 32 M 86 26 Q 96 21 106 25 M 109 28 Q 118 24 124 30 M 60 44 Q 65 38 71 41" />
            </g>
            {renderEdgeRim("M 128 24 C 144 32, 150 48, 146 66", 0.25)}
            {renderHighlightTips(["M 71 28 Q 85 20 102 24", "M 108 25 Q 122 24 132 35"])}
          </g>
        </g>
      )}

      {/* 12. AFRO FADE */}
      {hairStyle === "afro-fade" && (
        <g id="afro-fade-style">
          {renderCastShadow(AFRO_FADE_SIL, 0.9)}
          <g transform={frontTransform}>
            <path d={AFRO_FADE_SIL} fill={hair.base} />
            <path d={AFRO_FADE_SIL} fill={`url(#hair-shine-${uid})`} fillOpacity="0.46" />
            <g stroke={hair.shadow} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.58">
              <path d="M 73 39 Q 79 33 86 39 M 92 32 Q 100 26 108 32 M 113 39 Q 120 33 126 39 M 79 48 Q 87 43 95 48 M 104 48 Q 112 43 120 48" />
            </g>
            <g stroke={hair.highlight} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.46">
              <path d="M 74 30 Q 81 24 89 28 M 94 24 Q 102 20 110 24 M 114 29 Q 121 25 126 30" />
            </g>
            {renderEdgeRim("M 122 23 C 134 29, 139 42, 136 58", 0.26)}
            {renderHighlightTips(["M 77 28 Q 98 19 122 28"])}
          </g>
        </g>
      )}

      {/* 13. DREADLOCKS, HIGH-TOP DREADS & TWO-STRAND TWISTS */}
      {(hairStyle === "dreadlocks" || hairStyle === "high-top-dreads" || hairStyle === "two-strand-twists") && (
        <g id="dreadlocks-front">
          {renderCastShadow(
            hairStyle === "high-top-dreads"
              ? "M 66.5 64 C 65 40, 77 29, 100 29 C 123 29, 135 40, 133.5 64 C 127 55, 73 55, 66.5 64 Z"
              : "M 64.2 68.5 C 63 44, 75 34, 100 34 C 125 34, 137 44, 135.8 68.5 C 129 55, 71 55, 64.2 68.5 Z",
            0.85
          )}
          <g transform={frontTransform}>
            <path
              d={
                hairStyle === "high-top-dreads"
                  ? "M 66.5 64 C 65 40, 77 32, 100 32 C 123 32, 135 40, 133.5 64 C 127 55, 73 55, 66.5 64 Z"
                  : "M 64.2 68.5 C 63 44, 76 35, 100 35 C 124 35, 137 44, 135.8 68.5 C 129 55, 71 55, 64.2 68.5 Z"
              }
              fill={hair.shadow}
            />
            {(hairStyle === "two-strand-twists"
              ? [
                  { d: "M 69 50 C 66 57, 66 63, 69 68", w: 4.1, c: hair.base },
                  { d: "M 77 42 C 74 50, 74 57, 77 62", w: 4.2, c: hair.base },
                  { d: "M 86 37 C 84 45, 84 52, 86 58", w: 4.3, c: hair.base },
                  { d: "M 95 35 C 94 43, 95 50, 96 57", w: 4.3, c: hair.base },
                  { d: "M 105 35 C 106 43, 105 50, 104 57", w: 4.3, c: hair.base },
                  { d: "M 114 37 C 116 45, 116 52, 114 58", w: 4.3, c: hair.base },
                  { d: "M 123 42 C 126 50, 126 57, 123 62", w: 4.2, c: hair.base },
                  { d: "M 131 50 C 134 57, 134 63, 131 68", w: 4.1, c: hair.base },
                ]
              : hairStyle === "high-top-dreads"
                ? [
                    { d: "M 73 48 C 68 41, 68 33, 72 27", w: 4.6, c: hair.base },
                    { d: "M 83 43 C 79 34, 80 26, 85 21", w: 4.8, c: hair.base },
                    { d: "M 94 41 C 92 31, 94 23, 98 19", w: 5.0, c: hair.base },
                    { d: "M 106 41 C 108 31, 106 23, 102 19", w: 5.0, c: hair.base },
                    { d: "M 117 43 C 121 34, 120 26, 115 21", w: 4.8, c: hair.base },
                    { d: "M 127 48 C 132 41, 132 33, 128 27", w: 4.6, c: hair.base },
                    { d: "M 82 51 C 78 56, 77 60, 79 64", w: 4.3, c: hair.base },
                    { d: "M 118 51 C 122 56, 123 60, 121 64", w: 4.3, c: hair.base },
                  ]
                : [
                    { d: "M 67 54 C 61 63, 58 78, 57 98", w: 5.0, c: hair.shadow },
                    { d: "M 75 45 C 69 54, 67 65, 67 78", w: 5.2, c: hair.base },
                    { d: "M 86 38 C 80 47, 77 56, 76 67", w: 5.1, c: hair.base },
                    { d: "M 98 35 C 95 44, 94 52, 95 62", w: 5.2, c: hair.base },
                    { d: "M 111 37 C 115 46, 118 55, 119 66", w: 5.1, c: hair.base },
                    { d: "M 123 44 C 129 53, 132 64, 132 77", w: 5.2, c: hair.base },
                    { d: "M 133 54 C 139 63, 142 78, 143 98", w: 5.0, c: hair.shadow },
                  ]
            ).map((loc, idx) => (
              <g key={idx}>
                <path d={loc.d} stroke={hair.shadow} strokeWidth={loc.w + 1.0} strokeLinecap="round" fill="none" />
                <path d={loc.d} stroke={loc.c} strokeWidth={loc.w} strokeLinecap="round" fill="none" />
                <path d={loc.d} stroke={tipTint ? tipTint.main : hair.highlight} strokeWidth="1.25" strokeDasharray="1.8 3.6" strokeLinecap="round" fill="none" opacity={tipTint ? "0.75" : "0.46"} />
              </g>
            ))}
          </g>
        </g>
      )}

      {/* 14. BRAIDS / CORNROWS */}
      {(hairStyle === "braids" || hairStyle === "cornrows") && (
        <g id="braids-style">
          {renderCastShadow("M 64.5 68 C 64 43, 78 37, 100 37 C 122 37, 136 43, 135.5 68 C 129 56, 120 53, 100 53 C 80 53, 71 56, 64.5 68 Z", 0.55)}
          <g transform={frontTransform}>
            <path d="M 64.5 68 C 64 43, 78 37, 100 37 C 122 37, 136 43, 135.5 68 C 129 56, 120 53, 100 53 C 80 53, 71 56, 64.5 68 Z" fill={skin.shadow} fillOpacity="0.42" />
            {[
              "M 67 65 C 67 51, 74 42, 86 38",
              "M 75 61 C 76 48, 82 40, 92 37",
              "M 84 57 C 85 46, 90 39, 96 37",
              "M 94 55 C 95 45, 97 39, 100 37",
              "M 106 55 C 105 45, 103 39, 100 37",
              "M 116 57 C 115 46, 110 39, 104 37",
              "M 125 61 C 124 48, 118 40, 108 37",
              "M 133 65 C 133 51, 126 42, 114 38",
            ].map((d, i) => (
              <g key={i}>
                <path d={d} stroke={hair.shadow} strokeWidth={hairStyle === "cornrows" ? "3.8" : "4.3"} strokeLinecap="round" fill="none" />
                <path d={d} stroke={hair.base} strokeWidth={hairStyle === "cornrows" ? "2.5" : "2.9"} strokeLinecap="round" fill="none" />
                <path d={d} stroke={tipTint ? tipTint.main : hair.highlight} strokeWidth="1.2" strokeDasharray="1.6 2.4" strokeLinecap="round" fill="none" opacity={tipTint ? "0.7" : "0.5"} />
              </g>
            ))}
          </g>
        </g>
      )}

      {/* 15. TOPKNOT & HALF-UP MAN BUN */}
      {(hairStyle === "topknot" || hairStyle === "half-up-bun") && (
        <g id="topknot-style">
          {renderCastShadow(TOPKNOT_SIL, 0.84)}
          <g transform={frontTransform}>
            <path d={TOPKNOT_SIL} fill={hair.shadow} />
            <path d={TOPKNOT_SIL} fill={`url(#hair-shine-${uid})`} />
            <g stroke={hair.shadow} strokeWidth="0.95" strokeOpacity="0.54" fill="none" strokeLinecap="round">
              <path d="M 78 52 Q 88 42 97 34 M 90 50 Q 95 41 99 34 M 110 50 Q 105 41 101 34 M 122 52 Q 112 42 103 34" />
            </g>
            <ellipse cx="100" cy="33" rx="6.2" ry="2.1" fill="#18181b" />
            <path d="M 90.5 29.5 C 89.5 21, 94.5 18.5, 100 18.5 C 105.5 18.5, 110.5 21, 109.5 29.5 C 107.5 32, 92.5 32, 90.5 29.5 Z" fill={hair.shadow} />
            <path d="M 92 28.5 C 91.5 22.5, 95 20, 100 20 C 105 20, 108.5 22.5, 108 28.5 C 106 31, 94 31, 92 28.5 Z" fill={`url(#hair-shine-${uid})`} />
            <path d="M 94 24 Q 100 21 106 25" stroke={hair.sheen} strokeWidth="1.1" strokeOpacity="0.48" fill="none" strokeLinecap="round" />
            {renderEdgeRim("M 118 35 C 128 39, 134 47, 136 58")}
            {renderHighlightTips(["M 94 24 Q 100 21 106 25"])}
          </g>
        </g>
      )}

      {/* 16. WAVY MEDIUM */}
      {hairStyle === "wavy-medium" && (
        <g id="wavy-medium-style">
          {renderCastShadow(WAVY_MEDIUM_SIL, 0.9)}
          <g transform={frontTransform}>
            <path d={WAVY_MEDIUM_SIL} fill={hair.shadow} />
            <path d={WAVY_MEDIUM_SIL} fill={`url(#hair-shine-${uid})`} />
            <path d="M 70 55 C 76 43, 86 38, 97 41 C 89 45, 81 50, 75 59 Z" fill={hair.base} opacity="0.65" />
            <path d="M 103 41 C 114 38, 124 43, 130 55 C 123 50, 115 45, 106 42 Z" fill={hair.base} opacity="0.65" />
            <g stroke={hair.shadow} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.56">
              <path d="M 67 54 C 76 44, 86 48, 96 52" />
              <path d="M 73 43 C 84 35, 96 38, 108 45" />
              <path d="M 102 52 C 112 45, 123 47, 133 55" />
              <path d="M 96 36 C 108 32, 120 37, 130 47" />
            </g>
            {renderCrownSheen("M 72 42 C 84 34, 96 37, 108 41", 0.38)}
            <path d="M 108 42 C 116 38, 124 40, 130 46" stroke={hair.highlight} strokeWidth="1.2" strokeOpacity="0.42" strokeLinecap="round" fill="none" />
            {renderEdgeRim("M 122 34 C 133 39, 139 48, 138.5 62")}
            {renderAgingGrayCrown(["M 76 48 Q 88 41 100 45", "M 104 45 Q 116 41 126 48"])}
            {renderHighlightTips(["M 74 49 C 84 43, 94 46, 104 49", "M 106 46 C 116 42, 124 45, 130 52"])}
          </g>
        </g>
      )}

      {/* 17. SIDE-SWEPT */}
      {hairStyle === "side-swept" && (
        <g id="side-swept-style">
          {renderCastShadow(SIDE_SWEPT_SIL, 0.88)}
          <g transform={frontTransform}>
            <path d={SIDE_SWEPT_SIL} fill={hair.shadow} />
            <path d={SIDE_SWEPT_SIL} fill={`url(#hair-shine-${uid})`} />
            <path d="M 76 38 C 75 45, 75 51, 77 55" stroke={skin.shadow} strokeWidth="1.1" strokeOpacity="0.62" strokeLinecap="round" fill="none" />
            <path d="M 78 40 C 94 35, 115 39, 131 54 M 78 47 C 96 41, 115 45, 132 59" stroke={hair.shadow} strokeWidth="1.1" strokeOpacity="0.5" strokeLinecap="round" fill="none" />
            {renderCrownSheen("M 80 38 C 96 33, 114 36, 128 46", 0.4)}
            {renderEdgeRim("M 120 36 C 130 40, 136 48, 136 60")}
            {renderAgingGrayCrown(["M 82 43 C 96 38, 114 41, 126 49"])}
            {renderHighlightTips(["M 84 41 C 100 37, 116 42, 129 53"])}
          </g>
        </g>
      )}

      {/* 18. CLASSIC PART */}
      {hairStyle === "classic-part" && (
        <g id="classic-part-style">
          {renderCastShadow(CLASSIC_PART_SIL, 0.86)}
          <g transform={frontTransform}>
            <path d={CLASSIC_PART_SIL} fill={hair.shadow} />
            <path d={CLASSIC_PART_SIL} fill={`url(#hair-shine-${uid})`} />
            {/* Clean Scalp Part Line */}
            <path d="M 79 37 L 81 53.5" stroke={skin.base} strokeWidth="1.2" strokeOpacity="0.78" strokeLinecap="round" />
            <path d="M 83 39 C 98 35, 116 39, 131 53 M 83 46 C 98 41, 116 45, 132 58 M 77 41 C 71 45, 67 51, 65 60" stroke={hair.shadow} strokeWidth="1.05" strokeOpacity="0.48" strokeLinecap="round" fill="none" />
            {renderCrownSheen("M 84 37 C 98 33, 114 36, 126 44", 0.4)}
            {renderEdgeRim("M 120 37 C 130 41, 135 48, 136 60")}
            {renderAgingGrayCrown(["M 84 42 C 98 37, 114 40, 126 48", "M 69 57 Q 71 49 76 44"])}
            {renderHighlightTips(["M 86 40 C 100 36, 115 40, 127 49"])}
          </g>
        </g>
      )}

      {/* 19. MOHAWK / FAUX-HAWK */}
      {hairStyle === "mohawk" && (
        <g id="mohawk-style">
          {renderCastShadow("M 88.5 55 C 87.5 39, 91 22, 100 17 C 109 22, 112.5 39, 111.5 55 C 106 51, 94 51, 88.5 55 Z", 0.84)}
          <g transform={frontTransform}>
            <path d="M 88.5 55 C 87.5 39, 91 22, 100 17 C 109 22, 112.5 39, 111.5 55 C 106 51, 94 51, 88.5 55 Z" fill={hair.shadow} />
            <path d="M 90.2 53 C 89.2 40, 93 24.5, 100 20 C 107 24.5, 110.8 40, 109.8 53 C 105 49.5, 95 49.5, 90.2 53 Z" fill={`url(#hair-shine-${uid})`} />
            <path d="M 95 25 L 94 50 M 100 21 L 100 50 M 105 25 L 106 50" stroke={hair.shadow} strokeWidth="1.05" strokeOpacity="0.54" strokeLinecap="round" />
            <path d="M 98 22 L 98 46" stroke={hair.sheen} strokeWidth="1.45" strokeOpacity="0.44" strokeLinecap="round" />
            {renderHighlightTips(["M 96 24 L 100 19 L 104 24"])}
          </g>
        </g>
      )}

      {/* 20. SPIKY */}
      {hairStyle === "spiky" && (
        <g id="spiky-style">
          {renderCastShadow(SPIKY_SIL, 0.88)}
          <g transform={frontTransform}>
            <path d={SPIKY_SIL} fill={hair.shadow} />
            <path d={SPIKY_SIL} fill={`url(#hair-shine-${uid})`} />
            <g stroke={hair.sheen} strokeWidth="1.15" strokeOpacity="0.45" strokeLinecap="round" fill="none">
              <path d="M 84 29 C 85 36, 87 42, 89 48" />
              <path d="M 100 24 C 99.5 32, 99.5 40, 99.5 48" />
              <path d="M 116 29 C 115 36, 113 42, 111 48" />
            </g>
            {renderHighlightTips(["M 84 26 L 86 35", "M 100 22 L 100 32", "M 116 26 L 114 35"])}
          </g>
        </g>
      )}

      {/* 21. SHAVED SIDES */}
      {hairStyle === "shaved-sides" && (
        <g id="shaved-sides-style">
          {renderCastShadow(SHAVED_SIDES_SIL, 0.84)}
          <g transform={frontTransform}>
            <path d={SHAVED_SIDES_SIL} fill={hair.shadow} />
            <path d={SHAVED_SIDES_SIL} fill={`url(#hair-shine-${uid})`} />
            <g stroke={hair.shadow} strokeWidth="1.05" strokeOpacity="0.5" strokeLinecap="round" fill="none">
              <path d="M 80 41 Q 98 33 119 40 M 82 47 Q 100 39 118 46" />
            </g>
            {renderCrownSheen("M 80 35 Q 98 28 118 34", 0.4)}
            {renderEdgeRim("M 112 27 C 122 30, 128 38, 128 50")}
            {renderHighlightTips(["M 82 34 Q 100 27 118 34"])}
          </g>
        </g>
      )}

      {/* 22. BOWL CUT */}
      {hairStyle === "bowl-cut" && (
        <g id="bowl-cut-style">
          {renderCastShadow(BOWL_CUT_SIL, 0.94)}
          <g transform={frontTransform}>
            <path d={BOWL_CUT_SIL} fill={hair.shadow} />
            <path d={BOWL_CUT_SIL} fill={`url(#hair-shine-${uid})`} />
            <g stroke={hair.shadow} strokeWidth="1.0" strokeOpacity="0.48" strokeLinecap="round" fill="none">
              <path d="M 74 37 L 71 61 M 86 33 L 85 59 M 100 32 L 100 58 M 114 33 L 115 59 M 126 37 L 129 61" />
            </g>
            {renderCrownSheen("M 69 44 Q 98 36 129 44", 0.4)}
            {renderEdgeRim("M 122 34 C 134 38, 139 46, 138.5 59")}
            {renderHighlightTips(["M 70 54 Q 100 49 130 54"])}
          </g>
        </g>
      )}

      {/* 23. MULLET & LOW TAPER MULLET */}
      {(hairStyle === "mullet" || hairStyle === "low-taper-mullet") && (
        <g id="mullet-front">
          {renderCastShadow(MULLET_SIL, 0.9)}
          <g transform={frontTransform}>
            <path d={MULLET_SIL} fill={hair.shadow} />
            <path d={MULLET_SIL} fill={`url(#hair-shine-${uid})`} />
            <g stroke={hair.shadow} strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.54">
              <path d="M 73 53 C 80 47, 89 48, 96 53" />
              <path d="M 103 52 C 112 47, 120 48, 128 54" />
              <path d="M 80 44 C 92 37, 108 37, 120 44" />
            </g>
            {renderCrownSheen("M 74 41 Q 98 34 122 41", 0.36)}
            {renderEdgeRim("M 122 35 C 132 39, 136 47, 136 59")}
            {renderHighlightTips(["M 78 39 Q 100 33 122 39"])}
          </g>
        </g>
      )}

      {/* 24. WOLF CUT */}
      {hairStyle === "wolf-cut" && (
        <g id="wolf-cut-front">
          {renderCastShadow(WOLF_CUT_SIL, 0.9)}
          <g transform={frontTransform}>
            <path d={WOLF_CUT_SIL} fill={hair.shadow} />
            <path d={WOLF_CUT_SIL} fill={`url(#hair-shine-${uid})`} />
            {/* Feathered Shaggy Curtain Layers */}
            <path d="M 100 36 C 91 48, 78 57, 64 69 C 75 62, 86 58, 97 52 Z" fill={hair.base} />
            <path d="M 100 36 C 109 48, 122 57, 136 69 C 125 62, 114 58, 103 52 Z" fill={hair.base} />
            <g stroke={hair.shadow} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.54">
              <path d="M 88 39 C 80 48, 73 56, 67 66 M 112 39 C 120 48, 127 56, 133 66" />
              <path d="M 94 46 C 88 54, 84 59, 81 64 M 106 46 C 112 54, 116 59, 119 64" />
            </g>
            {renderCrownSheen("M 75 40 Q 98 32 124 40", 0.36)}
            {renderEdgeRim("M 124 34 C 134 39, 140 48, 139.5 64")}
            {renderHighlightTips(["M 92 45 C 83 52, 75 58, 68 66", "M 108 45 C 117 52, 125 58, 132 66"])}
          </g>
        </g>
      )}

      {/* 25. SURFER SHAG & 90s CLASSIC CURTAINS */}
      {(hairStyle === "surfer-shag" || hairStyle === "curtains-90s") && (
        <g id="surfer-shag-front">
          {renderCastShadow(CURTAINS_SIL, 0.9)}
          <g transform={frontTransform}>
            <path d={CURTAINS_SIL} fill={hair.shadow} />
            <path d={CURTAINS_SIL} fill={`url(#hair-shine-${uid})`} />
            <path d="M 100 36 C 91 48, 77 56, 62 69 C 72 62, 86 56, 98 49 Z" fill={hair.base} />
            <path d="M 100 36 C 109 48, 123 56, 138 69 C 128 62, 114 56, 102 49 Z" fill={hair.base} />
            <path d="M 100 32 L 100 48" stroke={skin.shadow} strokeWidth="1.05" strokeOpacity="0.6" strokeLinecap="round" />
            <path d="M 95 43 C 84 50, 74 57, 66 65 M 105 43 C 116 50, 126 57, 134 65" stroke={hair.sheen} strokeWidth="1.3" strokeOpacity="0.44" strokeLinecap="round" fill="none" />
            {renderEdgeRim("M 125 35 C 136 39, 140 48, 139 63")}
            {renderAgingGrayCrown(["M 96 40 C 86 47, 77 54, 70 61", "M 104 40 C 114 47, 123 54, 130 61"])}
            {renderHighlightTips(["M 92 44 C 82 51, 73 58, 66 65", "M 108 44 C 118 51, 127 58, 134 65"])}
          </g>
        </g>
      )}

      {/* 26. LONG LOCKS */}
      {hairStyle === "long-locks" && (
        <g id="long-locks-front">
          {renderCastShadow(LONG_LOCKS_SIL, 0.88)}
          <g transform={frontTransform}>
            <path d={LONG_LOCKS_SIL} fill={hair.shadow} />
            <path d={LONG_LOCKS_SIL} fill={`url(#hair-shine-${uid})`} />
            <path d="M 100 32 L 100 47" stroke={skin.shadow} strokeWidth="1.05" strokeOpacity="0.58" strokeLinecap="round" />
            <path d="M 97 39 C 82 46, 71 55, 64 68 M 103 39 C 118 46, 129 55, 136 68" stroke={hair.sheen} strokeWidth="1.35" strokeOpacity="0.42" strokeLinecap="round" fill="none" />
            {renderEdgeRim("M 125 35 C 136 39, 140 48, 139 64")}
            {renderAgingGrayCrown(["M 96 38 C 83 45, 73 54, 67 64", "M 104 38 C 117 45, 127 54, 133 64"])}
            {renderHighlightTips(["M 94 41 C 81 48, 71 57, 65 67", "M 106 41 C 119 48, 129 57, 135 67"])}
          </g>
        </g>
      )}
    </g>
  );
};
