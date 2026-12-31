import React from "react";
import { getBeardGeometry } from "./avatarGeometry";

interface Props {
  facialHair: string;
  faceShape?: string;
  ageStage?: string;
  jawDefinition?: string;
  cheekStructure?: string;
  hair: { base: string; highlight: string; shadow: string; sheen: string };
  effectiveGray: number;
  uid: string;
}

export const AvatarFacialHair: React.FC<Props> = ({
  facialHair,
  faceShape = "oval",
  ageStage = "young-adult",
  jawDefinition = "natural",
  cheekStructure = "balanced",
  hair,
  effectiveGray,
  uid,
}) => {
  if (!facialHair || facialHair === "none") return null;

  const geom = getBeardGeometry(facialHair, faceShape, ageStage, jawDefinition, cheekStructure);
  const chinY = geom.landmarks.chinApex[1];
  const cheekL = geom.landmarks.leftCheek[0];
  const cheekR = geom.landmarks.rightCheek[0];
  const jawL = geom.landmarks.leftJawAngle[0];
  const jawR = geom.landmarks.rightJawAngle[0];
  const jawY = geom.landmarks.leftJawAngle[1];

  const grayOpacity = effectiveGray > 45 ? 0.65 : effectiveGray > 18 ? 0.36 : 0;

  // Natural sculpted mustache paths that clear the Cupid's bow cleanly
  const mustachePath =
    "M 83.8 107.6 C 88.6 103.8, 94.5 102.8, 99.4 103.8 L 100 104.6 L 100.6 103.8 C 105.5 102.8, 111.4 103.8, 116.2 107.6 C 111.4 106.4, 105.5 105.7, 100 106.0 C 94.5 105.7, 88.6 106.4, 83.8 107.6 Z";
  const fullMustachePath =
    "M 81.4 108.3 C 87.5 103.0, 94.2 101.9, 99.4 103.3 L 100 104.3 L 100.6 103.3 C 105.8 101.9, 112.5 103.0, 118.6 108.3 C 112.6 106.6, 106.2 105.9, 100 106.4 C 93.8 105.9, 87.4 106.6, 81.4 108.3 Z";
  const pencilMustachePath =
    "M 85.2 106.9 C 90.0 104.6, 95.0 104.0, 99.3 104.8 L 100 105.2 L 100.7 104.8 C 105.0 104.0, 110.0 104.6, 114.8 106.9 C 110.2 106.0, 105.2 105.6, 100 105.8 C 94.8 105.6, 89.8 106.0, 85.2 106.9 Z";

  const renderMustacheStrands = (opacity = 0.55) => (
    <g stroke={hair.shadow} strokeWidth="0.65" strokeLinecap="round" opacity={opacity}>
      <path d="M 97.5 103.8 L 96.4 106.0 M 94.5 104.0 L 93.0 106.2 M 91.5 104.5 L 89.6 106.6 M 88.5 105.2 L 86.5 107.2" />
      <path d="M 102.5 103.8 L 103.6 106.0 M 105.5 104.0 L 107.0 106.2 M 108.5 104.5 L 110.4 106.6 M 111.5 105.2 L 113.5 107.2" />
    </g>
  );

  // Directional jaw & chin beard hair strokes anchored strictly to the active face shape
  const renderBeardStrands = (extendY = 0, opacity = 0.55) => (
    <g stroke={hair.shadow} strokeWidth="0.82" strokeLinecap="round" opacity={opacity}>
      <path
        d={`M ${cheekL + 4} 95 L ${cheekL + 5.5} 105 M ${jawL + 3} ${jawY - 8} L ${jawL + 6} ${jawY + 2} M ${jawL + 9} ${jawY} L ${jawL + 13} ${chinY - 4 + extendY * 0.6}`}
      />
      <path
        d={`M ${cheekR - 4} 95 L ${cheekR - 5.5} 105 M ${jawR - 3} ${jawY - 8} L ${jawR - 6} ${jawY + 2} M ${jawR - 9} ${jawY} L ${jawR - 13} ${chinY - 4 + extendY * 0.6}`}
      />
      <path
        d={`M 93 121 L 92 ${chinY - 1 + extendY} M 96.5 122 L 96.5 ${chinY + 1 + extendY} M 100 122 L 100 ${chinY + 2 + extendY} M 103.5 122 L 103.5 ${chinY + 1 + extendY} M 107 121 L 108 ${chinY - 1 + extendY}`}
      />
    </g>
  );

  const headClip = `url(#head-mesh-clip-${uid})`;

  return (
    <g id="facial-hair-dynamic-group">
      <defs>
        {/* Micro-follicle stipple pattern for photorealistic stubble & cheek fades */}
        <pattern id={`stubble-grain-${uid}`} width="3.5" height="3.5" patternUnits="userSpaceOnUse">
          <circle cx="0.8" cy="0.9" r="0.42" fill={hair.shadow} fillOpacity="0.65" />
          <circle cx="2.5" cy="1.8" r="0.38" fill={hair.base} fillOpacity="0.58" />
          <circle cx="1.6" cy="2.9" r="0.35" fill={hair.shadow} fillOpacity="0.5" />
          <circle cx="3.1" cy="0.6" r="0.3" fill={hair.base} fillOpacity="0.42" />
        </pattern>

        {/* Vertical fade gradient so upper cheek beard fades organically into skin */}
        <linearGradient id={`beard-density-grad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={hair.base} stopOpacity="0.32" />
          <stop offset="28%" stopColor={hair.base} stopOpacity="0.86" />
          <stop offset="72%" stopColor={hair.base} stopOpacity="0.98" />
          <stop offset="100%" stopColor={hair.shadow} stopOpacity="1" />
        </linearGradient>

        {/* Stubble skin-blended gradient */}
        <linearGradient id={`stubble-wash-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={hair.shadow} stopOpacity="0.1" />
          <stop offset="38%" stopColor={hair.shadow} stopOpacity="0.28" />
          <stop offset="100%" stopColor={hair.shadow} stopOpacity="0.44" />
        </linearGradient>

        {/* Chin strap vertical fade so temple/ear anchor tapers seamlessly */}
        <linearGradient id={`chinstrap-fade-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={hair.base} stopOpacity="0" />
          <stop offset="18%" stopColor={hair.base} stopOpacity="0.82" />
          <stop offset="52%" stopColor={hair.base} stopOpacity="0.98" />
          <stop offset="100%" stopColor={hair.shadow} stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* 1. LIGHT STUBBLE / 5 O'CLOCK SHADOW (Strictly clipped inside active face silhouette) */}
      {(facialHair === "stubble" || facialHair === "light-stubble") && (
        <g id="light-stubble-layer" clipPath={headClip}>
          <path d={geom.stubblePath} fill={`url(#stubble-wash-${uid})`} />
          <path d={geom.stubblePath} fill={`url(#stubble-grain-${uid})`} opacity="0.76" />
          <path d={mustachePath} fill={`url(#stubble-grain-${uid})`} opacity="0.75" />
          <path d={mustachePath} fill={hair.shadow} fillOpacity="0.22" />
          <path d="M 96 116 Q 100 115.5 104 116 L 101.5 121.5 Q 100 122 98.5 121.5 Z" fill={`url(#stubble-grain-${uid})`} opacity="0.68" />
        </g>
      )}

      {/* 2. DESIGNER STUBBLE (Sharp Groomed Cheek Line + Dense Stipple, strictly face-clipped) */}
      {facialHair === "designer-stubble" && (
        <g id="designer-stubble-layer" clipPath={headClip}>
          <path d={geom.stubblePath} fill={`url(#beard-density-grad-${uid})`} opacity="0.54" />
          <path d={geom.stubblePath} fill={`url(#stubble-grain-${uid})`} opacity="0.94" />
          <path d={mustachePath} fill={hair.base} fillOpacity="0.66" />
          <path d={mustachePath} fill={`url(#stubble-grain-${uid})`} opacity="0.9" />
          {renderMustacheStrands(0.45)}
          <path d="M 95.5 116.2 Q 100 115.5 104.5 116.2 L 102 122 Q 100 122.8 98 122 Z" fill={hair.base} fillOpacity="0.6" />
          {renderBeardStrands(0, 0.35)}
        </g>
      )}

      {/* 3. BEARDSTACHE (Heavy Sculpted Mustache + Flush 5 O'Clock Stubble) */}
      {facialHair === "beardstache" && (
        <g id="beardstache-layer">
          <g clipPath={headClip}>
            <path d={geom.stubblePath} fill={`url(#stubble-wash-${uid})`} />
            <path d={geom.stubblePath} fill={`url(#stubble-grain-${uid})`} opacity="0.82" />
            <path d="M 96 116 Q 100 115.5 104 116 L 101.6 121.8 Q 100 122.4 98.4 121.8 Z" fill={hair.base} fillOpacity="0.45" />
          </g>
          <path d={fullMustachePath} fill={hair.shadow} opacity="0.32" transform="translate(0, 0.7)" />
          <path d={fullMustachePath} fill={hair.base} />
          {renderMustacheStrands(0.68)}
          <path d="M 88 104.8 Q 94 103.5 98.5 104.3" stroke={hair.highlight} strokeWidth="0.9" strokeOpacity="0.42" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* 4. SHORT BOXED FADE BEARD (Tight barber-faded contour hugging every face shape) */}
      {facialHair === "short-boxed" && (
        <g id="short-boxed-fit">
          <g clipPath={headClip}>
            <path d={geom.shortBoxedPath} fill={`url(#beard-density-grad-${uid})`} opacity="0.92" />
            <path d={geom.shortBoxedPath} fill={`url(#stubble-grain-${uid})`} opacity="0.58" />
          </g>
          <path d={mustachePath} fill={hair.base} />
          {renderMustacheStrands(0.58)}
          <path d="M 95.5 116.4 Q 100 115.8 104.5 116.4 L 102.2 122.2 Q 100 123 97.8 122.2 Z" fill={hair.base} />
          {renderBeardStrands(0, 0.5)}
          {grayOpacity > 0 && (
            <path d={`M ${jawL + 7} ${jawY - 2} Q 94 ${chinY - 4} 100 ${chinY - 2} Q 106 ${chinY - 4} ${jawR - 7} ${jawY - 2}`} stroke="#dce4ee" strokeWidth="0.85" strokeDasharray="1.8 4.2" strokeLinecap="round" fill="none" opacity={grayOpacity} />
          )}
        </g>
      )}

      {/* 5. TRIMMED / GROOMED BOXED BEARD */}
      {(facialHair === "beard" || facialHair === "trimmed-beard" || facialHair === "french-beard") && (
        <g id="trimmed-beard-fit">
          <path d={geom.trimmedPath} fill={hair.shadow} opacity="0.42" transform="translate(0, 1.1)" />
          <path d={geom.trimmedPath} fill={`url(#beard-density-grad-${uid})`} />
          <path d={geom.trimmedPath} fill={`url(#stubble-grain-${uid})`} opacity="0.44" />
          <path d={mustachePath} fill={hair.base} />
          {renderMustacheStrands(0.62)}
          <path d="M 95 116.5 Q 100 115.8 105 116.5 L 102.5 122.5 Q 100 123.5 97.5 122.5 Z" fill={hair.base} />
          {renderBeardStrands(1, 0.58)}
          <path d={`M ${cheekL + 4.5} 98 Q ${jawL + 5} ${jawY + 1} 96 ${chinY - 2}`} stroke={hair.highlight} strokeWidth="1.2" strokeOpacity="0.32" strokeLinecap="round" fill="none" />
          {grayOpacity > 0 && (
            <path d={`M ${jawL + 6} ${jawY - 2} Q 94 ${chinY - 4} 100 ${chinY - 2} Q 106 ${chinY - 4} ${jawR - 6} ${jawY - 2}`} stroke="#dce4ee" strokeWidth="0.9" strokeDasharray="1.8 4.5" strokeLinecap="round" fill="none" opacity={grayOpacity} />
          )}
        </g>
      )}

      {/* 6. FULL DENSE BEARD */}
      {facialHair === "full-beard" && (
        <g id="full-beard-fit">
          <path d={geom.fullBeardPath} fill={hair.shadow} opacity="0.58" transform="translate(0, 1.6)" />
          <path d={geom.fullBeardPath} fill={`url(#beard-density-grad-${uid})`} />
          <path d={geom.fullBeardPath} fill={`url(#stubble-grain-${uid})`} opacity="0.38" />
          <path d={fullMustachePath} fill={hair.base} />
          {renderMustacheStrands(0.68)}
          <path d="M 94 116.4 Q 100 115.5 106 116.4 L 103 124 Q 100 125 97 124 Z" fill={hair.base} />
          {renderBeardStrands(3.5, 0.66)}
          <path d={`M ${cheekL + 3.5} 96 Q ${jawL + 3} ${jawY + 3} 95 ${chinY + 1}`} stroke={hair.highlight} strokeWidth="1.35" strokeOpacity="0.36" strokeLinecap="round" fill="none" />
          {grayOpacity > 0 && (
            <g stroke="#e2e8f0" strokeWidth="0.95" strokeDasharray="2 5" strokeLinecap="round" fill="none" opacity={grayOpacity}>
              <path d={`M ${jawL + 4} ${jawY - 3} Q 93 ${chinY - 1} 100 ${chinY + 1} Q 107 ${chinY - 1} ${jawR - 4} ${jawY - 3}`} />
              <path d={`M 90 124 L 89 ${chinY + 1} M 100 124 L 100 ${chinY + 3} M 110 124 L 111 ${chinY + 1}`} />
            </g>
          )}
        </g>
      )}

      {/* 7. GARIBALDI BEARD (Wide Rounded Heritage Full Beard) */}
      {facialHair === "garibaldi" && (
        <g id="garibaldi-beard-fit">
          <path d={geom.fullBeardPath} fill={hair.shadow} opacity="0.6" transform="translate(0, 2)" />
          <path d={geom.fullBeardPath} fill={`url(#beard-density-grad-${uid})`} />
          <path d={fullMustachePath} fill={hair.base} />
          {renderMustacheStrands(0.65)}
          <path d="M 94 116.4 Q 100 115.5 106 116.4 L 103.2 124.2 Q 100 125.4 96.8 124.2 Z" fill={hair.base} />
          {renderBeardStrands(8, 0.7)}
          <path d={`M ${cheekL + 2.5} 95 Q ${jawL + 1} ${jawY + 6} 94 ${chinY + 6}`} stroke={hair.highlight} strokeWidth="1.4" strokeOpacity="0.35" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* 8. VERDI BEARD (Sculpted Full Beard + Styled Curled Mustache) */}
      {facialHair === "verdi" && (
        <g id="verdi-beard-fit">
          <path d={geom.fullBeardPath} fill={hair.shadow} opacity="0.54" transform="translate(0, 1.5)" />
          <path d={geom.fullBeardPath} fill={`url(#beard-density-grad-${uid})`} />
          <path
            d="M 76 104.8 C 80 109.2, 89.5 106.8, 100 104.2 C 110.5 106.8, 120 109.2, 124 104.8 C 122 110.2, 113.5 109.6, 100 106.8 C 86.5 109.6, 78 110.2, 76 104.8 Z"
            fill={hair.base}
          />
          {renderMustacheStrands(0.64)}
          <path d="M 94.5 116.4 Q 100 115.6 105.5 116.4 L 102.6 123.5 Q 100 124.5 97.4 123.5 Z" fill={hair.base} />
          {renderBeardStrands(5.5, 0.65)}
          <path d={`M ${cheekL + 3.5} 96 Q ${jawL + 3} ${jawY + 4} 95 ${chinY + 3}`} stroke={hair.highlight} strokeWidth="1.3" strokeOpacity="0.36" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* 9. HEAVY / VIKING BEARD */}
      {facialHair === "heavy-beard" && (
        <g id="heavy-viking-beard-fit">
          <path d={geom.fullBeardPath} fill={hair.shadow} opacity="0.65" transform="translate(0, 2.2)" />
          <path d={geom.fullBeardPath} fill={`url(#beard-density-grad-${uid})`} />
          <path d={fullMustachePath} fill={hair.base} />
          {renderMustacheStrands(0.7)}
          <path
            d={`M ${jawL - 0.5} ${jawY - 2} C ${jawL + 3} ${chinY + 7}, 90 ${chinY + 13.5}, 100 ${chinY + 14.5} C 110 ${chinY + 13.5}, ${jawR - 3} ${chinY + 7}, ${jawR + 0.5} ${jawY - 2} C 110 ${jawY + 3}, 90 ${jawY + 3}, ${jawL - 0.5} ${jawY - 2} Z`}
            fill={hair.base}
          />
          <path d="M 94 116.4 Q 100 115.5 106 116.4 L 103 124 Q 100 125 97 124 Z" fill={hair.base} />
          {renderBeardStrands(10.5, 0.72)}
          <path d={`M ${cheekL + 3} 95 Q ${jawL + 2} ${jawY + 8} 95 ${chinY + 8}`} stroke={hair.highlight} strokeWidth="1.45" strokeOpacity="0.38" strokeLinecap="round" fill="none" />
          {grayOpacity > 0 && (
            <path d={`M ${jawL + 8} ${jawY} Q 92 ${chinY + 6} 100 ${chinY + 10} Q 108 ${chinY + 6} ${jawR - 8} ${jawY}`} stroke="#f1f5f9" strokeWidth="1.05" strokeDasharray="2.2 5.5" strokeLinecap="round" fill="none" opacity={grayOpacity} />
          )}
        </g>
      )}

      {/* 10. SCULPTED GOATEE */}
      {facialHair === "goatee" && (
        <g id="goatee-fit">
          <path d={geom.goateePath} fillRule="evenodd" fill={hair.shadow} opacity="0.44" transform="translate(0, 1)" />
          <path d={geom.goateePath} fillRule="evenodd" fill={`url(#beard-density-grad-${uid})`} />
          <path d={mustachePath} fill={hair.base} />
          {renderMustacheStrands(0.58)}
          <path d="M 96.5 116.8 Q 100 116.2 103.5 116.8 L 101.6 122.2 Q 100 123 98.4 122.2 Z" fill={hair.base} />
          <path d={`M 93.5 123 L 93.5 ${chinY - 1} M 100 123 L 100 ${chinY + 1} M 106.5 123 L 106.5 ${chinY - 1}`} stroke={hair.shadow} strokeWidth="0.85" strokeOpacity="0.58" strokeLinecap="round" />
        </g>
      )}

      {/* 11. EXTENDED GOATEE / HOLLYWOODIAN */}
      {facialHair === "extended-goatee" && (
        <g id="extended-goatee-fit">
          <g clipPath={headClip}>
            <path d={geom.extendedGoateePath} fill={`url(#beard-density-grad-${uid})`} />
            <path d={geom.extendedGoateePath} fill={`url(#stubble-grain-${uid})`} opacity="0.48" />
          </g>
          <path d={mustachePath} fill={hair.base} />
          {renderMustacheStrands(0.6)}
          <path d="M 95 116.4 Q 100 115.7 105 116.4 L 102.5 122.8 Q 100 123.6 97.5 122.8 Z" fill={hair.base} />
          <path d={`M 91 124 L 91 ${chinY - 2} M 100 124 L 100 ${chinY + 0.5} M 109 124 L 109 ${chinY - 2}`} stroke={hair.shadow} strokeWidth="0.85" strokeOpacity="0.55" strokeLinecap="round" />
        </g>
      )}

      {/* 12. VAN DYKE (Detached Pointed Chin Beard + Sculpted Mustache) */}
      {facialHair === "van-dyke" && (
        <g id="van-dyke-fit">
          <path d={mustachePath} fill={hair.base} />
          {renderMustacheStrands(0.6)}
          <path d={geom.vanDykePath} fill={hair.shadow} opacity="0.4" transform="translate(0, 0.9)" />
          <path d={geom.vanDykePath} fill={`url(#beard-density-grad-${uid})`} />
          <path d="M 97.6 115.8 L 102.4 115.8 L 101 124.5 L 99 124.5 Z" fill={hair.base} />
          <path d={`M 97 124 L 98.2 ${chinY + 1} M 100 123 L 100 ${chinY + 2.5} M 103 124 L 101.8 ${chinY + 1}`} stroke={hair.shadow} strokeWidth="0.78" strokeOpacity="0.6" strokeLinecap="round" />
        </g>
      )}

      {/* 13. ANCHOR BEARD / BALBO */}
      {facialHair === "anchor-beard" && (
        <g id="anchor-fit">
          <path d={mustachePath} fill={hair.base} />
          {renderMustacheStrands(0.55)}
          <path d={geom.anchorPath} fill={hair.shadow} opacity="0.4" transform="translate(0, 0.8)" />
          <path d={geom.anchorPath} fill={hair.base} />
          <path d="M 97.5 115.5 L 102.5 115.5 L 101 124 L 99 124 Z" fill={hair.base} />
          <path d={`M 94 ${chinY - 3} Q 100 ${chinY - 1.5} 106 ${chinY - 3}`} stroke={hair.highlight} strokeWidth="0.9" strokeOpacity="0.42" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* 14. CIRCLE BEARD */}
      {facialHair === "circle-beard" && (
        <g id="circle-beard-fit">
          <path d={geom.circleBeardPath} fillRule="evenodd" fill={hair.shadow} opacity="0.44" transform="translate(0, 1)" />
          <path d={geom.circleBeardPath} fillRule="evenodd" fill={`url(#beard-density-grad-${uid})`} />
          <path d={mustachePath} fill={hair.base} />
          {renderMustacheStrands(0.6)}
          <path d="M 96 116.8 Q 100 116.2 104 116.8 L 101.8 122.5 Q 100 123.3 98.2 122.5 Z" fill={hair.base} />
        </g>
      )}

      {/* 15. RAZOR CHIN STRAP — Clipped strictly to head-mesh-clip & tracing the EXACT jawline of EVERY face shape! */}
      {facialHair === "chin-strap" && (
        <g id="chin-strap-fit" clipPath={headClip}>
          {/* Soft skin-edge fade inside the jaw contour */}
          <path
            d={geom.chinStrapPath}
            stroke={hair.shadow}
            strokeWidth="8.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity="0.34"
          />
          {/* Crisp razor-lined chin strap hugging the exact jawline perimeter */}
          <path
            d={geom.chinStrapPath}
            stroke={`url(#chinstrap-fade-${uid})`}
            strokeWidth="6.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Follicle micro-texture along the strap */}
          <path
            d={geom.chinStrapPath}
            stroke={hair.highlight}
            strokeWidth="1.2"
            strokeDasharray="2 4.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.34"
          />
        </g>
      )}

      {/* 16. MUTTON CHOPS (Strictly face-clipped so they never detach from cheeks) */}
      {facialHair === "mutton-chops" && (
        <g id="mutton-chops-fit" clipPath={headClip}>
          <path d={geom.muttonChopsLeft} fill={`url(#beard-density-grad-${uid})`} />
          <path d={geom.muttonChopsRight} fill={`url(#beard-density-grad-${uid})`} />
          <path d={geom.muttonChopsLeft} fill={`url(#stubble-grain-${uid})`} opacity="0.46" />
          <path d={geom.muttonChopsRight} fill={`url(#stubble-grain-${uid})`} opacity="0.46" />
        </g>
      )}

      {/* 17. CLEAN TAPERED SIDEBURNS (Strictly face-clipped) */}
      {facialHair === "sideburns" && (
        <g id="tapered-sideburns-fit" clipPath={headClip}>
          <path d={geom.sideburnsLeft} fill={`url(#beard-density-grad-${uid})`} opacity="0.88" />
          <path d={geom.sideburnsRight} fill={`url(#beard-density-grad-${uid})`} opacity="0.88" />
          <path d={geom.sideburnsLeft} fill={`url(#stubble-grain-${uid})`} opacity="0.52" />
          <path d={geom.sideburnsRight} fill={`url(#stubble-grain-${uid})`} opacity="0.52" />
        </g>
      )}

      {/* 18. CLASSIC MUSTACHE / CHEVRON */}
      {facialHair === "mustache" && (
        <g id="mustache-fit">
          <path d={mustachePath} fill={hair.shadow} opacity="0.35" transform="translate(0, 0.7)" />
          <path d={mustachePath} fill={hair.base} />
          {renderMustacheStrands(0.65)}
          <path d="M 88 104.8 Q 94 103.5 98.5 104.4" stroke={hair.highlight} strokeWidth="0.85" strokeOpacity="0.4" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* 19. PENCIL MUSTACHE */}
      {facialHair === "pencil-mustache" && (
        <g id="pencil-mustache-fit">
          <path d={pencilMustachePath} fill={hair.shadow} opacity="0.3" transform="translate(0, 0.5)" />
          <path d={pencilMustachePath} fill={hair.base} />
          <path d="M 88 105.6 Q 94 104.6 98.8 105.2" stroke={hair.highlight} strokeWidth="0.55" strokeOpacity="0.35" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* 20. HANDLEBAR / IMPERIAL MUSTACHE */}
      {(facialHair === "handlebar" || facialHair === "imperial") && (
        <g id="handlebar-fit">
          <path
            d="M 75 104.5 C 79 109.5, 89 106.8, 100 104.2 C 111 106.8, 121 109.5, 125 104.5 C 123 110.2, 114 109.8, 100 106.8 C 86 109.8, 77 110.2, 75 104.5 Z"
            fill={hair.base}
          />
          {renderMustacheStrands(0.58)}
          <path d="M 76 105.5 Q 80 108.5 87 107.2 M 124 105.5 Q 120 108.5 113 107.2" stroke={hair.highlight} strokeWidth="0.9" strokeOpacity="0.42" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* 21. HORSESHOE MUSTACHE */}
      {facialHair === "horseshoe" && (
        <g id="horseshoe-fit">
          <path d="M 82 107.8 Q 100 102.5 118 107.8 L 119 124.5 L 114.2 124.5 L 114 108.4 Q 100 105.2 86 108.4 L 85.8 124.5 L 81 124.5 Z" fill={hair.base} />
          {renderMustacheStrands(0.55)}
        </g>
      )}

      {/* 22. SOUL PATCH */}
      {facialHair === "soul-patch" && (
        <g id="soul-patch-fit">
          <path d="M 96 116.5 Q 100 115.8 104 116.5 L 101.6 122.4 Q 100 123.2 98.4 122.4 Z" fill={hair.base} />
          <path d="M 98 117.2 L 99 121.2 M 100 117 L 100 121.8 M 102 117.2 L 101 121.2" stroke={hair.shadow} strokeWidth="0.65" strokeOpacity="0.6" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};
