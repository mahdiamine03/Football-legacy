import React from "react";
import { getFaceFitGeometry } from "./avatarGeometry";

interface Props {
  tattoo?: string;
  bodyShape?: string;
  faceShape?: string;
  ageStage?: string;
  uid: string;
}

export const AvatarTattoos: React.FC<Props> = ({
  tattoo,
  bodyShape = "athletic",
  faceShape = "oval",
  ageStage = "young-adult",
  uid,
}) => {
  if (!tattoo || tattoo === "none") return null;

  const fit = getFaceFitGeometry(faceShape, ageStage, "normal", bodyShape);
  const neckLeftX = fit.neckLeftX;
  const neckRightX = fit.neckRightX;
  const earOffsetX = fit.leftEarX - 65;

  // Authentic healed skin-ink blue-charcoal tone blended naturally into skin
  const ink = "#192634";
  const inkSoft = "#233446";
  const neckClip = `url(#neck-clip-${uid})`;
  const headClip = `url(#head-mesh-clip-${uid})`;

  return (
    <g
      id={`dynamic-tattoo-layer-${uid}`}
      stroke={ink}
      strokeOpacity="0.68"
      fill="none"
      style={{ mixBlendMode: "multiply" }}
    >
      {/* 1. NECK ROSE TATTOO */}
      {tattoo === "neck-rose" && (
        <g id="tat-neck-rose" clipPath={neckClip}>
          <g transform={`translate(${neckLeftX - 4}, 122) scale(0.56)`}>
            <circle cx="12" cy="14" r="9.5" fill={inkSoft} fillOpacity="0.16" />
            <path d="M 6 12 C 4 6, 18 4, 18 12 C 18 18, 6 18, 6 12 Z" fill={inkSoft} fillOpacity="0.32" stroke={ink} strokeWidth="1.5" />
            <path d="M 9 10 C 9 7, 15 7, 15 10 C 15 13, 9 13, 9 10 Z" fill={ink} fillOpacity="0.45" stroke={ink} strokeWidth="1.15" />
            <path d="M 12 11 A 1.5 1.5 0 0 0 12 8 A 1.5 1.5 0 0 0 12 11" fill={ink} stroke={ink} strokeWidth="0.9" />
            <path d="M 3 14 Q 7 20 12 21 Q 18 20 21 14" stroke={ink} strokeWidth="1.4" />
            <path d="M 4 9 Q 1 14 5 18" stroke={ink} strokeWidth="1.3" />
            <path d="M 20 9 Q 23 14 19 18" stroke={ink} strokeWidth="1.3" />
            <path d="M 12 21 Q 14 28 10 34" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
            <path d="M 13 25 L 16 23 M 11 29 L 8 28" stroke={ink} strokeWidth="1.3" />
            <path d="M 14 26 Q 20 26 19 30 Q 15 31 13 27" fill={inkSoft} fillOpacity="0.42" stroke={ink} strokeWidth="1.1" />
          </g>
        </g>
      )}

      {/* 2. ANGEL WINGS NECK */}
      {tattoo === "neck-wings" && (
        <g id="tat-neck-wings" clipPath={neckClip} transform="translate(0, 6)">
          <g>
            <path d={`M ${neckLeftX + 6} 121 Q ${neckLeftX - 3} 115 ${neckLeftX - 8} 122 Q ${neckLeftX} 128 ${neckLeftX + 8} 126 Z`} fill={inkSoft} fillOpacity="0.34" stroke={ink} strokeWidth="1.25" />
            <path d={`M ${neckLeftX - 5} 121 Q ${neckLeftX + 1} 123 ${neckLeftX + 7} 123 M ${neckLeftX - 3} 124 Q ${neckLeftX + 2} 125.5 ${neckLeftX + 7} 125`} stroke={ink} strokeWidth="0.95" />
          </g>
          <g>
            <path d={`M ${neckRightX - 6} 121 Q ${neckRightX + 3} 115 ${neckRightX + 8} 122 Q ${neckRightX} 128 ${neckRightX - 8} 126 Z`} fill={inkSoft} fillOpacity="0.34" stroke={ink} strokeWidth="1.25" />
            <path d={`M ${neckRightX + 5} 121 Q ${neckRightX - 1} 123 ${neckRightX - 7} 123 M ${neckRightX + 3} 124 Q ${neckRightX - 2} 125.5 ${neckRightX - 7} 125`} stroke={ink} strokeWidth="0.95" />
          </g>
        </g>
      )}

      {/* 3. TRIBAL / GEOMETRIC NECK ART */}
      {(tattoo === "tribal-neck" || tattoo === "geometric-neck") && (
        <g id="tat-tribal-neck" clipPath={neckClip} opacity="0.88">
          <path d={`M ${neckLeftX - 2} 121 L ${neckLeftX + 6} 127 L ${neckLeftX - 1} 133 L ${neckLeftX + 7} 139 L ${neckLeftX} 144`} stroke={ink} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${neckLeftX - 5} 125 L ${neckLeftX + 2} 130 L ${neckLeftX - 4} 135 L ${neckLeftX + 3} 140`} stroke={ink} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${neckRightX + 2} 121 L ${neckRightX - 6} 127 L ${neckRightX + 1} 133 L ${neckRightX - 7} 139 L ${neckRightX} 144`} stroke={ink} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${neckRightX + 5} 125 L ${neckRightX - 2} 130 L ${neckRightX + 4} 135 L ${neckRightX - 3} 140`} stroke={ink} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* 4. SCRIPT MOTTO NECK */}
      {tattoo === "script-neck" && (
        <g id="tat-script-neck" clipPath={neckClip} transform="translate(0, 1)">
          <path d={`M ${neckLeftX + 1} 138 Q 100 142 ${neckRightX - 1} 138`} stroke={ink} strokeWidth="1.05" strokeDasharray="3.5 1.8 1.5 1" opacity="0.72" />
          <text
            x="100"
            y="138"
            fill={ink}
            fillOpacity="0.76"
            stroke="none"
            fontSize="4.6"
            fontStyle="italic"
            fontWeight="800"
            fontFamily="Georgia, serif"
            textAnchor="middle"
            letterSpacing="0.85"
          >
            B L E S S E D
          </text>
        </g>
      )}

      {/* 5. ROMAN NUMERALS NECK */}
      {tattoo === "roman-neck" && (
        <g id="tat-roman-neck" clipPath={neckClip}>
          <text
            x={neckRightX - 6}
            y="134"
            fill={ink}
            fillOpacity="0.78"
            stroke="none"
            fontSize="4.5"
            fontWeight="900"
            fontFamily="Georgia, serif"
            textAnchor="middle"
            letterSpacing="0.5"
            transform={`rotate(-12 ${neckRightX - 6} 134)`}
          >
            MCMXCVII
          </text>
        </g>
      )}

      {/* 6. CROWN SIDE-NECK */}
      {tattoo === "crown-neck" && (
        <g id="tat-crown-neck" clipPath={neckClip} transform={`translate(${neckLeftX + 4}, 133) scale(0.54)`}>
          <path d="M -9 4 L -11 -6 L -4 -1 L 0 -8 L 4 -1 L 11 -6 L 9 4 Z" fill={inkSoft} fillOpacity="0.4" stroke={ink} strokeWidth="1.4" strokeLinejoin="round" />
          <line x1="-9" y1="6.5" x2="9" y2="6.5" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}

      {/* 7. LION CREST SIDE-NECK */}
      {tattoo === "lion-neck" && (
        <g id="tat-lion-neck" clipPath={neckClip} transform={`translate(${neckRightX - 6}, 132) scale(0.56)`}>
          <path d="M 0 -10 L 6 -7 L 9 -1 L 7 6 L 0 10 L -7 6 L -9 -1 L -6 -7 Z" fill={inkSoft} fillOpacity="0.28" stroke={ink} strokeWidth="1.35" />
          <path d="M -4 -3 L -1 -1 M 4 -3 L 1 -1 M 0 1 L 0 5 M -3 5 Q 0 7 3 5" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

      {/* 8. THROAT MANDALA */}
      {tattoo === "throat-mandala" && (
        <g id="tat-throat-mandala" clipPath={neckClip} transform="translate(100, 134) scale(0.56)">
          <circle cx="0" cy="0" r="9.5" stroke={ink} strokeWidth="1.35" fill={inkSoft} fillOpacity="0.2" />
          <circle cx="0" cy="0" r="4.5" stroke={ink} strokeWidth="0.95" />
          <path d="M 0 -9.5 L 2.8 -2.8 L 9.5 0 L 2.8 2.8 L 0 9.5 L -2.8 2.8 L -9.5 0 L -2.8 -2.8 Z" fill={ink} fillOpacity="0.5" stroke={ink} strokeWidth="0.9" />
          <circle cx="0" cy="-11.5" r="1.2" fill={ink} />
          <circle cx="0" cy="11.5" r="1.2" fill={ink} />
          <circle cx="-11.5" cy="0" r="1.2" fill={ink} />
          <circle cx="11.5" cy="0" r="1.2" fill={ink} />
        </g>
      )}

      {/* 9. SWALLOW COLLARBONE PAIR */}
      {tattoo === "swallow-collar" && (
        <g id="tat-swallow-collar" clipPath={neckClip}>
          <path d={`M ${neckLeftX + 1} 135 Q ${neckLeftX + 5} 131 ${neckLeftX + 9} 134 Q ${neckLeftX + 5} 135 ${neckLeftX + 7} 139 Q ${neckLeftX + 4} 136 ${neckLeftX + 1} 135 Z`} fill={inkSoft} fillOpacity="0.45" stroke={ink} strokeWidth="0.9" />
          <path d={`M ${neckRightX - 1} 135 Q ${neckRightX - 5} 131 ${neckRightX - 9} 134 Q ${neckRightX - 5} 135 ${neckRightX - 7} 139 Q ${neckRightX - 4} 136 ${neckRightX - 1} 135 Z`} fill={inkSoft} fillOpacity="0.45" stroke={ink} strokeWidth="0.9" />
        </g>
      )}

      {/* 10. BEHIND EAR / TEMPLE STARS & CROSS */}
      {tattoo === "behind-ear" && (
        <g id="tat-behind-ear" transform={`translate(${earOffsetX + 2}, 1)`}>
          <polygon points="56,77 56.8,78.6 58.4,78.6 57.1,79.5 57.6,81.1 56,80.2 54.4,81.1 54.9,79.5 53.6,78.6 55.2,78.6" fill={ink} fillOpacity="0.72" stroke="none" />
          <line x1="56" y1="89" x2="56" y2="95.5" stroke={ink} strokeWidth="1.2" />
          <line x1="53.5" y1="91.5" x2="58.5" y2="91.5" stroke={ink} strokeWidth="1.2" />
        </g>
      )}

      {/* 11. LIGHTNING BOLT BEHIND EAR */}
      {tattoo === "lightning-ear" && (
        <g id="tat-lightning-ear" transform={`translate(${earOffsetX + 2}, 1)`}>
          <path d="M 57 86 L 54 91 L 56.8 91 L 54.8 96" stroke={ink} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* 12. SUBTLE CHEEK STAR (Face-clipped & anchored to cheekbone) */}
      {tattoo === "cheek-star" && (
        <g id="tat-cheek-star" clipPath={headClip}>
          <polygon
            points="124,96 124.7,97.5 126.3,97.5 125.0,98.4 125.5,99.9 124,99.0 122.5,99.9 123.0,98.4 121.7,97.5 123.3,97.5"
            fill={ink}
            fillOpacity="0.65"
            stroke="none"
          />
        </g>
      )}

      {/* 13. FULL SLEEVE TATTOOS */}
      {tattoo === "full-sleeve" && (
        <g id="tat-full-sleeve" clipPath={neckClip} opacity="0.76">
          <path d={`M ${neckLeftX - 2} 130 Q ${neckLeftX + 3} 136 ${neckLeftX} 144 M ${neckLeftX + 2} 128 Q ${neckLeftX + 7} 135 ${neckLeftX + 5} 143`} stroke={ink} strokeWidth="1.5" strokeDasharray="3 2" strokeLinecap="round" />
          <path d={`M ${neckRightX + 2} 130 Q ${neckRightX - 3} 136 ${neckRightX} 144 M ${neckRightX - 2} 128 Q ${neckRightX - 7} 135 ${neckRightX - 5} 143`} stroke={ink} strokeWidth="1.5" strokeDasharray="3 2" strokeLinecap="round" />
          <path d={`M ${neckLeftX - 4} 137 Q ${neckLeftX + 3} 139 ${neckLeftX + 9} 136 M ${neckRightX + 4} 137 Q ${neckRightX - 3} 139 ${neckRightX - 9} 136`} stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

      {/* 14. CHEST EAGLE / CREST */}
      {tattoo === "chest-eagle" && (
        <g id="tat-chest-eagle" clipPath={neckClip} transform="translate(100, 141) scale(0.55)">
          <path d="M 0 -7 L 7 -1.5 L 16 -10 L 11 4 L 0 9 L -11 4 L -16 -10 L -7 -1.5 Z" fill={inkSoft} fillOpacity="0.4" stroke={ink} strokeWidth="1.3" />
          <circle cx="0" cy="-3.5" r="2.4" fill={ink} fillOpacity="0.7" />
        </g>
      )}
    </g>
  );
};
