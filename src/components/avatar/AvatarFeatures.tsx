import React from "react";
import { getNoseGeometry } from "./avatarGeometry";

interface Props {
  noseShape?: string;
  eyebrows?: string;
  browThickness?: string;
  mouth?: string;
  lipFullness?: string;
  complexion?: string;
  effectiveWrinkles: number;
  skin: { base: string; shadow: string; deepShadow: string; highlight: string; lip: string; blush: string };
  hair: { base: string; highlight: string; shadow: string; sheen: string };
  uid: string;
}

export const AvatarFeatures: React.FC<Props> = ({
  noseShape = "straight",
  eyebrows = "normal",
  browThickness = "natural",
  mouth = "smile",
  lipFullness = "balanced",
  complexion = "clear",
  effectiveWrinkles,
  skin,
  hair,
  uid,
}) => {
  const nose = getNoseGeometry(noseShape);
  const normBrow = (eyebrows || "normal").toLowerCase().trim();
  const normBrowThick = (browThickness || "natural").toLowerCase().trim();
  const browThicknessScale =
    normBrowThick === "light" ? 0.78 :
    normBrowThick === "bold" ? 1.2 :
    normBrowThick === "heavy" ? 1.38 :
    1.0;
  const normMouth = (mouth || "smile").toLowerCase().trim();
  const normLipFull = (lipFullness || "balanced").toLowerCase().trim();
  const lipScale = normLipFull === "thin" ? 0.8 : normLipFull === "full" ? 1.24 : 1.0;
  const normComp = (complexion || "clear").toLowerCase().trim();

  // Eyebrow polygon silhouette (tapered organic mass, thicker medial/body, sharp natural tail)
  const getBrowShapes = () => {
    if (normBrow === "straight" || normBrow === "furrowed") {
      const drop = normBrow === "furrowed" ? 1.5 : 0;
      return {
        left: `M 69.5 76.2 Q 79.5 ${74.4 + drop * 0.2} 91.5 ${76.2 + drop} C 92.2 ${77.6 + drop}, 91.2 ${79.2 + drop}, 89.2 ${79.1 + drop} Q 79.5 77.6 70.2 77.9 Z`,
        right: `M 130.5 76.2 Q 120.5 ${74.4 + drop * 0.2} 108.5 ${76.2 + drop} C 107.8 ${77.6 + drop}, 108.8 ${79.2 + drop}, 110.8 ${79.1 + drop} Q 120.5 77.6 129.8 77.9 Z`,
        thickness: 1.0,
      };
    }
    if (normBrow === "angled") {
      return {
        left: "M 68.8 78.6 L 77.5 72.2 L 91.8 77.2 C 92.2 78.4, 91.2 79.6, 89.4 79.4 L 78.0 75.2 L 70.0 79.6 Z",
        right: "M 131.2 78.6 L 122.5 72.2 L 108.2 77.2 C 107.8 78.4, 108.8 79.6, 110.6 79.4 L 122.0 75.2 L 130.0 79.6 Z",
        thickness: 1.0,
      };
    }
    if (normBrow === "arched") {
      return {
        left: "M 69 78.2 C 74.5 72.4, 82 72.2, 91.5 76.8 C 92.2 78.0, 91.4 79.4, 89.4 79.2 C 82 75.5, 75.5 75.5, 70 79.2 Z",
        right: "M 131 78.2 C 125.5 72.4, 118 72.2, 108.5 76.8 C 107.8 78.0, 108.6 79.4, 110.6 79.2 C 118 75.5, 124.5 75.5, 130 79.2 Z",
        thickness: 0.95,
      };
    }
    if (normBrow === "bushy") {
      return {
        left: "M 67.8 77.0 C 74.2 71.8, 84.5 71.8, 93.0 75.5 C 93.8 78.5, 92.4 81.2, 89.8 80.8 C 82.4 78.0, 74.8 77.8, 68.8 79.4 Z",
        right: "M 132.2 77.0 C 125.8 71.8, 115.5 71.8, 107.0 75.5 C 106.2 78.5, 107.6 81.2, 110.2 80.8 C 117.6 78.0, 125.2 77.8, 131.2 79.4 Z",
        thickness: 1.4,
      };
    }
    if (normBrow === "thick") {
      return {
        left: "M 68.5 77.2 C 74.5 72.8, 84 72.8, 92.2 76.0 C 93.0 78.2, 91.8 80.5, 89.5 80.2 C 82.5 77.6, 75.2 77.4, 69.5 79.0 Z",
        right: "M 131.5 77.2 C 125.5 72.8, 116 72.8, 107.8 76.0 C 107.0 78.2, 108.2 80.5, 110.5 80.2 C 117.5 77.6, 124.8 77.4, 130.5 79.0 Z",
        thickness: 1.22,
      };
    }
    if (normBrow === "thin") {
      return {
        left: "M 70 77.4 C 75.5 74.0, 83.5 74.0, 91.2 77.0 C 91.6 77.9, 91.0 78.8, 89.6 78.6 C 83 76.2, 76 76.2, 70.8 78.4 Z",
        right: "M 130 77.4 C 124.5 74.0, 116.5 74.0, 108.8 77.0 C 108.4 77.9, 109.0 78.8, 110.4 78.6 C 117 76.2, 124 76.2, 129.2 78.4 Z",
        thickness: 0.78,
      };
    }
    // Natural athletic male brow (default, slit & double-slit)
    return {
      left: "M 69 77.4 C 74.8 73.4, 83.8 73.5, 91.8 76.5 C 92.4 78.0, 91.5 79.6, 89.6 79.4 C 82.8 76.8, 75.5 76.8, 70.0 78.8 Z",
      right: "M 131 77.4 C 125.2 73.4, 116.2 73.5, 108.2 76.5 C 107.6 78.0, 108.5 79.6, 110.4 79.4 C 117.2 76.8, 124.5 76.8, 130.0 78.8 Z",
      thickness: 1.0,
    };
  };

  const rawBrow = getBrowShapes();
  const brow = {
    ...rawBrow,
    thickness: Number((rawBrow.thickness * browThicknessScale).toFixed(2)),
  };

  const leftBrowStrokes = [
    "M 90.6 78.8 L 89.8 76.2",
    "M 88.8 78.8 L 87.6 75.6",
    "M 86.7 78.2 L 85.0 75.2",
    "M 84.4 77.8 L 82.2 74.8",
    "M 81.8 77.4 L 79.2 74.8",
    "M 79.2 77.2 L 76.4 75.1",
    "M 76.6 77.4 L 73.6 75.8",
    "M 74.0 77.8 L 71.2 76.8",
  ];
  const rightBrowStrokes = [
    "M 109.4 78.8 L 110.2 76.2",
    "M 111.2 78.8 L 112.4 75.6",
    "M 113.3 78.2 L 115.0 75.2",
    "M 115.6 77.8 L 117.8 74.8",
    "M 118.2 77.4 L 120.8 74.8",
    "M 120.8 77.2 L 123.6 75.1",
    "M 123.4 77.4 L 126.4 75.8",
    "M 126.0 77.8 L 128.8 76.8",
  ];

  const renderLips = () => {
    // Battle Cry / Celebration Roar
    if (normMouth === "battle-cry" || normMouth === "shouting") {
      return (
        <g id="lips-battle-cry">
          <path d="M 84.5 107.8 Q 83.2 110.5 85.0 113.2" stroke={skin.deepShadow} strokeWidth="1.05" strokeOpacity="0.38" fill="none" strokeLinecap="round" />
          <path d="M 115.5 107.8 Q 116.8 110.5 115.0 113.2" stroke={skin.deepShadow} strokeWidth="1.05" strokeOpacity="0.38" fill="none" strokeLinecap="round" />
          {/* Dark Open Cavity */}
          <path
            d="M 86.5 108.4 Q 100 107.2 113.5 108.4 C 112.5 116.8, 107.0 119.2, 100 119.2 C 93.0 119.2, 87.5 116.8, 86.5 108.4 Z"
            fill="#281111"
          />
          {/* Upper Teeth Row */}
          <path d="M 88.2 108.6 Q 100 107.8 111.8 108.6 L 110.8 111.5 Q 100 111.8 89.2 111.5 Z" fill={`url(#teeth-grad-${uid})`} />
          {/* Lower Teeth Row */}
          <path d="M 90.0 116.2 Q 100 117.4 110.0 116.2 L 109.0 114.6 Q 100 115.2 91.0 114.6 Z" fill={`url(#teeth-grad-${uid})`} opacity="0.88" />
          {/* Upper Lip */}
          <path
            d="M 85.8 108.4 C 91.2 105.8, 95.8 104.8, 98.2 105.6 C 99.4 106.0, 100.6 106.0, 101.8 105.6 C 104.2 104.8, 108.8 105.8, 114.2 108.4 C 109.5 109.2, 104.2 109.2, 100 109.0 C 95.8 109.2, 90.5 109.2, 85.8 108.4 Z"
            fill={`url(#upper-lip-grad-${uid})`}
          />
          {/* Lower Lip */}
          <path
            d="M 87.6 115.4 C 92.2 118.4, 96.2 119.2, 100 119.2 C 103.8 119.2, 107.8 118.4, 112.4 115.4 C 110.0 120.2, 105.4 121.6, 100 121.6 C 94.6 121.6, 90.0 120.2, 87.6 115.4 Z"
            fill={`url(#lower-lip-grad-${uid})`}
          />
          <ellipse cx="99.0" cy="119.6" rx="3.4" ry="0.75" fill={skin.highlight} fillOpacity="0.34" />
        </g>
      );
    }

    // Determined Grit (Subtle clenched competitive teeth flash)
    if (normMouth === "determined-grit") {
      return (
        <g id="lips-determined-grit">
          <path d="M 87.2 109.6 Q 100 109.2 112.8 109.6 L 111.5 113.0 Q 100 113.4 88.5 113.0 Z" fill={`url(#teeth-grad-${uid})`} />
          <path d="M 96 109.8 L 96 112.8 M 100 109.8 L 100 113.0 M 104 109.8 L 104 112.8" stroke="#a8a096" strokeWidth="0.45" strokeOpacity="0.55" />
          <path
            d="M 86.6 109.6 C 91.8 107.2, 95.8 106.4, 98.2 107.1 C 99.4 107.5, 100.6 107.5, 101.8 107.1 C 104.2 106.4, 108.2 107.2, 113.4 109.6 C 109 110.2, 104.2 110.2, 100 110.1 C 95.8 110.2, 91 110.2, 86.6 109.6 Z"
            fill={`url(#upper-lip-grad-${uid})`}
          />
          <path
            d="M 87.8 112.6 Q 100 113.2 112.2 112.6 C 109.4 116.2, 105.0 117.0, 100 117.0 C 95.0 117.0, 90.6 116.2, 87.8 112.6 Z"
            fill={`url(#lower-lip-grad-${uid})`}
          />
          <ellipse cx="98.8" cy="114.8" rx="3.4" ry="0.8" fill={skin.highlight} fillOpacity="0.34" />
          <path d="M 93.4 119.0 Q 100 120.6 106.6 119.0" stroke={skin.deepShadow} strokeWidth="1.45" strokeOpacity="0.38" fill="none" strokeLinecap="round" />
        </g>
      );
    }

    // Grin: natural open smile with shaded teeth row & upper lip occlusion
    if (normMouth === "grin" || normMouth === "happy") {
      return (
        <g id="lips-grin">
          <path d="M 85.2 108.4 Q 84.0 109.8 85.4 111.2" stroke={skin.deepShadow} strokeWidth="0.9" strokeOpacity="0.32" fill="none" strokeLinecap="round" />
          <path d="M 114.8 108.4 Q 116.0 109.8 114.6 111.2" stroke={skin.deepShadow} strokeWidth="0.9" strokeOpacity="0.32" fill="none" strokeLinecap="round" />
          <path
            d="M 87.2 108.5 Q 100 109.6 112.8 108.5 C 110.5 114.8, 105.5 116.2, 100 116.2 C 94.5 116.2, 89.5 114.8, 87.2 108.5 Z"
            fill={`url(#teeth-grad-${uid})`}
          />
          <path d="M 87.4 108.6 Q 100 110.2 112.6 108.6 Q 100 111.4 87.4 108.6 Z" fill="#2b1713" fillOpacity="0.45" />
          <path d="M 96.2 109.6 L 96.2 113.5 M 100 109.8 L 100 114.0 M 103.8 109.6 L 103.8 113.5" stroke="#b8b0a8" strokeWidth="0.45" strokeOpacity="0.45" />
          <path
            d="M 86.4 108.4 C 91.5 106.5, 95.8 105.6, 98.2 106.2 C 99.4 106.5, 100.6 106.5, 101.8 106.2 C 104.2 105.6, 108.5 106.5, 113.6 108.4 C 109.5 109.6, 104 110.1, 100 110.0 C 96 110.1, 90.5 109.6, 86.4 108.4 Z"
            fill={`url(#upper-lip-grad-${uid})`}
          />
          <path
            d="M 88.2 110.2 C 92.5 115.0, 96.2 116.2, 100 116.2 C 103.8 116.2, 107.5 115.0, 111.8 110.2 C 109.2 116.8, 104.8 118.4, 100 118.4 C 95.2 118.4, 90.8 116.8, 88.2 110.2 Z"
            fill={`url(#lower-lip-grad-${uid})`}
          />
          <ellipse cx="98.8" cy="116.5" rx="3.8" ry="0.85" fill={skin.highlight} fillOpacity="0.38" />
          <circle cx="86.6" cy="108.5" r="0.85" fill="#2b1410" fillOpacity="0.58" />
          <circle cx="113.4" cy="108.5" r="0.85" fill="#2b1410" fillOpacity="0.58" />
          <path d="M 93.2 120.2 Q 100 121.8 106.8 120.2" stroke={skin.deepShadow} strokeWidth="1.45" strokeOpacity="0.36" fill="none" strokeLinecap="round" />
        </g>
      );
    }

    // Smirk (asymmetric confident half-smile)
    if (normMouth === "smirk" || normMouth === "confident") {
      return (
        <g id="lips-smirk">
          <path
            d="M 88.5 110.4 C 92.8 108.2, 96.4 107.4, 98.4 108.0 C 99.4 108.3, 100.6 108.2, 101.8 107.8 C 104.8 107.0, 109.5 107.4, 113.2 108.4 C 109.5 110.2, 104.2 110.8, 100 110.8 C 95.5 110.8, 91.5 110.9, 88.5 110.4 Z"
            fill={`url(#upper-lip-grad-${uid})`}
          />
          <path
            d="M 89.2 110.5 C 93.5 111.1, 97 111.0, 100 110.8 C 104.5 110.6, 109.2 109.8, 112.4 108.7 C 109.2 113.8, 104.8 115.2, 100 115.2 C 95.2 115.2, 91.4 113.6, 89.2 110.5 Z"
            fill={`url(#lower-lip-grad-${uid})`}
          />
          <path
            d="M 88.2 110.4 C 93 111.0, 97.5 110.9, 101.2 110.6 C 105.5 110.3, 109.8 109.4, 113.4 108.2"
            stroke="#2a1410"
            strokeWidth="0.9"
            strokeOpacity="0.68"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="88.3" cy="110.4" r="0.7" fill="#2a1410" fillOpacity="0.45" />
          <circle cx="113.2" cy="108.3" r="0.85" fill="#2a1410" fillOpacity="0.58" />
          <ellipse cx="98.6" cy="113.2" rx="3.4" ry="0.95" fill={skin.highlight} fillOpacity="0.34" />
          <path d="M 93.6 117.2 Q 100 118.8 106.4 117.0" stroke={skin.deepShadow} strokeWidth="1.4" strokeOpacity="0.35" fill="none" strokeLinecap="round" />
        </g>
      );
    }

    // Neutral, Focused, or Stoic
    if (normMouth === "neutral" || normMouth === "focused" || normMouth === "serious" || normMouth === "intense" || normMouth === "stoic") {
      const isFocused = normMouth === "focused" || normMouth === "serious" || normMouth === "intense";
      const isStoic = normMouth === "stoic";
      const lipTight = isFocused ? 0.65 : isStoic ? 0.95 : 0;
      const cornerDrop = isStoic ? 0.9 : 0;
      return (
        <g id="lips-neutral">
          <path
            d={`M 88.2 ${110.0 + lipTight * 0.3 + cornerDrop} C 92.6 107.7, 96.4 107.0, 98.4 107.7 C 99.4 108.0, 100.6 108.0, 101.6 107.7 C 103.6 107.0, 107.4 107.7, 111.8 ${110.0 + lipTight * 0.3 + cornerDrop} C 108 110.6, 104 110.9, 100 110.8 C 96 110.9, 92 110.6, 88.2 ${110.0 + lipTight * 0.3 + cornerDrop} Z`}
            fill={`url(#upper-lip-grad-${uid})`}
          />
          <path
            d={`M 89.2 ${110.2 + lipTight * 0.2 + cornerDrop} C 93.4 110.8, 97 110.9, 100 110.8 C 103 110.9, 106.6 110.8, 110.8 ${110.2 + lipTight * 0.2 + cornerDrop} C 108.4 ${114.8 - lipTight}, 104.6 ${115.6 - lipTight}, 100 ${115.6 - lipTight} C 95.4 ${115.6 - lipTight}, 91.6 ${114.8 - lipTight}, 89.2 ${110.2 + lipTight * 0.2 + cornerDrop} Z`}
            fill={`url(#lower-lip-grad-${uid})`}
          />
          <path
            d={`M 88.0 ${110.0 + lipTight * 0.3 + cornerDrop} Q 94 ${110.6 + lipTight * 0.2} 100 ${110.9 - lipTight * 0.1} Q 106 ${110.6 + lipTight * 0.2} 112.0 ${110.0 + lipTight * 0.3 + cornerDrop}`}
            stroke="#2a1410"
            strokeWidth={isFocused || isStoic ? "1.0" : "0.85"}
            strokeOpacity="0.65"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="88.1" cy={110.0 + lipTight * 0.3 + cornerDrop} r="0.72" fill="#2a1410" fillOpacity="0.48" />
          <circle cx="111.9" cy={110.0 + lipTight * 0.3 + cornerDrop} r="0.72" fill="#2a1410" fillOpacity="0.48" />
          <ellipse cx="98.6" cy={113.1 - lipTight * 0.5} rx="3.4" ry="0.9" fill={skin.highlight} fillOpacity="0.32" />
          <path d="M 93.5 117.6 Q 100 119.2 106.5 117.6" stroke={skin.deepShadow} strokeWidth="1.45" strokeOpacity="0.36" fill="none" strokeLinecap="round" />
        </g>
      );
    }

    // Default: Natural Composed Broadcast Smile
    return (
      <g id="lips-smile">
        <path d="M 86.2 108.8 Q 85.4 109.9 86.6 110.9" stroke={skin.deepShadow} strokeWidth="0.75" strokeOpacity="0.28" fill="none" strokeLinecap="round" />
        <path d="M 113.8 108.8 Q 114.6 109.9 113.4 110.9" stroke={skin.deepShadow} strokeWidth="0.75" strokeOpacity="0.28" fill="none" strokeLinecap="round" />
        <path
          d="M 87.2 109.2 C 92.0 107.2, 96.0 106.5, 98.2 107.2 C 99.4 107.6, 100.6 107.6, 101.8 107.2 C 104.0 106.5, 108.0 107.2, 112.8 109.2 C 108.6 110.6, 104.0 111.3, 100 111.2 C 96.0 111.3, 91.4 110.6, 87.2 109.2 Z"
          fill={`url(#upper-lip-grad-${uid})`}
        />
        <path
          d="M 88.4 109.6 C 92.8 111.0, 96.6 111.4, 100 111.3 C 103.4 111.4, 107.2 111.0, 111.6 109.6 C 109.0 115.0, 104.8 116.2, 100 116.2 C 95.2 116.2, 91.0 115.0, 88.4 109.6 Z"
          fill={`url(#lower-lip-grad-${uid})`}
        />
        <path
          d="M 87.0 109.2 C 91.8 110.9, 96.2 111.4, 100 111.4 C 103.8 111.4, 108.2 110.9, 113.0 109.2"
          stroke="#2c1510"
          strokeWidth="0.88"
          strokeOpacity="0.66"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="87.2" cy="109.2" r="0.75" fill="#2c1510" fillOpacity="0.5" />
        <circle cx="112.8" cy="109.2" r="0.75" fill="#2c1510" fillOpacity="0.5" />
        <ellipse cx="98.5" cy="113.5" rx="3.7" ry="0.95" fill={skin.highlight} fillOpacity="0.36" />
        <ellipse cx="97.8" cy="113.3" rx="1.6" ry="0.45" fill="#ffffff" fillOpacity="0.18" />
        <path d="M 93.2 118.2 Q 100 119.8 106.8 118.2" stroke={skin.deepShadow} strokeWidth="1.45" strokeOpacity="0.38" fill="none" strokeLinecap="round" />
      </g>
    );
  };

  return (
    <g id="avatar-facial-features-group">
      <defs>
        <linearGradient id={`upper-lip-grad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={skin.lip} stopOpacity="0.92" />
          <stop offset="65%" stopColor={skin.deepShadow} stopOpacity="0.82" />
          <stop offset="100%" stopColor="#2c1410" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`lower-lip-grad-${uid}`} x1="35%" y1="0%" x2="65%" y2="100%">
          <stop offset="0%" stopColor={skin.lip} stopOpacity="0.88" />
          <stop offset="55%" stopColor={skin.lip} stopOpacity="0.75" />
          <stop offset="100%" stopColor={skin.shadow} stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={`teeth-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#bdb6ae" />
          <stop offset="22%" stopColor="#f2efe9" />
          <stop offset="50%" stopColor="#fbf9f5" />
          <stop offset="78%" stopColor="#eae5de" />
          <stop offset="100%" stopColor="#b0a89f" />
        </linearGradient>
      </defs>

      {/* 1. REALISTIC SKIN COMPLEXION DETAILS */}
      {normComp !== "clear" && (
        <g id="complexion-details-layer" clipPath={`url(#head-mesh-clip-${uid})`}>
          {normComp === "freckles" && (
            <g fill={skin.deepShadow} fillOpacity="0.34">
              <circle cx="77.5" cy="95.5" r="0.55" />
              <circle cx="80.2" cy="96.8" r="0.48" />
              <circle cx="83.0" cy="95.0" r="0.52" />
              <circle cx="85.8" cy="96.5" r="0.45" />
              <circle cx="79.0" cy="98.4" r="0.42" />
              <circle cx="82.6" cy="98.0" r="0.5" />
              <circle cx="96.5" cy="93.2" r="0.45" />
              <circle cx="99.4" cy="92.5" r="0.48" />
              <circle cx="102.4" cy="93.4" r="0.45" />
              <circle cx="100.8" cy="94.8" r="0.4" />
              <circle cx="114.2" cy="96.3" r="0.45" />
              <circle cx="117.0" cy="95.2" r="0.52" />
              <circle cx="119.8" cy="96.8" r="0.48" />
              <circle cx="122.4" cy="95.4" r="0.55" />
              <circle cx="118.2" cy="98.2" r="0.45" />
              <circle cx="121.0" cy="98.5" r="0.42" />
            </g>
          )}
          {normComp === "moles" && (
            <g fill="#2b1710" fillOpacity="0.62">
              <circle cx="82.5" cy="102.2" r="0.82" />
              <circle cx="121.8" cy="93.5" r="0.65" />
              <circle cx="109.2" cy="117.4" r="0.55" />
            </g>
          )}
          {normComp === "dimples" && (
            <g stroke={skin.deepShadow} strokeWidth="1.05" strokeOpacity="0.34" fill="none" strokeLinecap="round">
              <path d="M 81.8 106.5 Q 80.4 109.5 82.0 112.4" />
              <path d="M 118.2 106.5 Q 119.6 109.5 118.0 112.4" />
            </g>
          )}
          {normComp === "scar-brow" && (
            <g id="brow-battle-scar">
              <path d="M 121.2 71.2 L 118.6 80.5" stroke={skin.highlight} strokeWidth="1.6" strokeOpacity="0.65" strokeLinecap="round" />
              <path d="M 121.0 71.4 L 118.4 80.3" stroke="#9e5a54" strokeWidth="0.7" strokeOpacity="0.5" strokeLinecap="round" />
            </g>
          )}
          {normComp === "scar-cheek" && (
            <g id="cheek-battle-scar">
              <path d="M 73.5 96.5 Q 78.5 100.2 84.5 102.4" stroke={skin.highlight} strokeWidth="1.5" strokeOpacity="0.62" strokeLinecap="round" fill="none" />
              <path d="M 73.8 96.8 Q 78.7 100.4 84.4 102.5" stroke="#9e5a54" strokeWidth="0.65" strokeOpacity="0.5" strokeLinecap="round" fill="none" />
            </g>
          )}
          {normComp === "nose-scar" && (
            <g id="nose-bridge-scar">
              <path d="M 95.8 87.2 L 104.2 89.2" stroke={skin.highlight} strokeWidth="1.45" strokeOpacity="0.64" strokeLinecap="round" />
              <path d="M 96.0 87.4 L 104.0 89.3" stroke="#9e5a54" strokeWidth="0.62" strokeOpacity="0.52" strokeLinecap="round" />
            </g>
          )}
          {normComp === "under-eye-intensity" && (
            <g stroke={skin.deepShadow} strokeWidth="1.5" strokeOpacity="0.3" fill="none" strokeLinecap="round">
              <path d="M 73.5 90.2 Q 81.2 93.2 89.0 90.0" />
              <path d="M 111.0 90.0 Q 118.8 93.2 126.5 90.2" />
            </g>
          )}
          {normComp === "sun-kissed" && (
            <g>
              <ellipse cx="78" cy="95.5" rx="11.5" ry="5.5" fill={skin.blush} fillOpacity="0.22" />
              <ellipse cx="122" cy="95.5" rx="11.5" ry="5.5" fill={skin.blush} fillOpacity="0.22" />
              <ellipse cx="100" cy="94.5" rx="8" ry="3.4" fill={skin.blush} fillOpacity="0.2" />
              <g fill={skin.deepShadow} fillOpacity="0.25">
                <circle cx="82" cy="96" r="0.45" />
                <circle cx="97" cy="94" r="0.42" />
                <circle cx="103" cy="94.4" r="0.42" />
                <circle cx="118" cy="96" r="0.45" />
              </g>
            </g>
          )}
          {normComp === "rosy" && (
            <g>
              <ellipse cx="77" cy="96.5" rx="10.5" ry="6.2" fill={skin.blush} fillOpacity="0.28" />
              <ellipse cx="123" cy="96.5" rx="10.5" ry="6.2" fill={skin.blush} fillOpacity="0.28" />
              <ellipse cx="100" cy="96.8" rx="4.5" ry="2.6" fill={skin.blush} fillOpacity="0.16" />
            </g>
          )}
          {normComp === "cheekbone-tan" && (
            <g>
              <path d="M 70 92 Q 100 98 130 92" stroke={skin.deepShadow} strokeWidth="6.5" strokeOpacity="0.18" fill="none" strokeLinecap="round" />
              <ellipse cx="77" cy="93.5" rx="9" ry="4.4" fill={skin.highlight} fillOpacity="0.26" />
              <ellipse cx="123" cy="93.5" rx="9" ry="4.4" fill={skin.highlight} fillOpacity="0.2" />
            </g>
          )}
          {normComp === "temple-scar" && (
            <g id="temple-duel-scar">
              <path d="M 69.5 72.5 Q 72.5 76.2 71.0 81.2" stroke={skin.highlight} strokeWidth="1.5" strokeOpacity="0.62" strokeLinecap="round" fill="none" />
              <path d="M 69.8 72.8 Q 72.7 76.3 71.2 81.0" stroke="#9e5a54" strokeWidth="0.65" strokeOpacity="0.52" strokeLinecap="round" fill="none" />
            </g>
          )}
        </g>
      )}

      {/* 2. REALISTIC AGING LINES & CHARACTER CREASES */}
      {effectiveWrinkles > 0 && (
        <g id="aging-wrinkles-layer" stroke={skin.deepShadow} strokeLinecap="round" fill="none" opacity={Math.min(1, effectiveWrinkles / 100)}>
          {effectiveWrinkles >= 22 && (
            <>
              <path d="M 81 56 Q 100 54.4 119 56" strokeWidth="0.65" opacity="0.34" />
              <path d="M 81 56.6 Q 100 55.0 119 56.6" stroke={skin.highlight} strokeWidth="0.5" opacity="0.22" />
              {effectiveWrinkles >= 40 && (
                <path d="M 85 51.5 Q 100 50.2 115 51.5" strokeWidth="0.55" opacity="0.28" />
              )}
            </>
          )}
          {effectiveWrinkles >= 42 && (
            <>
              <path d="M 97.6 74.5 Q 97.2 77.2 97.6 79.4" strokeWidth="0.7" opacity="0.38" />
              <path d="M 102.4 74.5 Q 102.8 77.2 102.4 79.4" strokeWidth="0.7" opacity="0.38" />
            </>
          )}
          {effectiveWrinkles >= 20 && (
            <>
              <path d="M 70.8 84.8 Q 67.2 83.6 64.5 82.4 M 70.5 86.2 Q 66.8 86.8 64.0 87.2 M 71.0 87.8 Q 67.8 89.6 65.5 91.2" strokeWidth="0.6" opacity="0.4" />
              <path d="M 129.2 84.8 Q 132.8 83.6 135.5 82.4 M 129.5 86.2 Q 133.2 86.8 136.0 87.2 M 129.0 87.8 Q 132.2 89.6 134.5 91.2" strokeWidth="0.6" opacity="0.4" />
            </>
          )}
          {effectiveWrinkles >= 22 && (
            <>
              <path d="M 90.5 98.5 C 86.8 103.5, 85.2 108.5, 85.8 114.2" strokeWidth={effectiveWrinkles > 60 ? "1.2" : "0.8"} opacity="0.36" />
              <path d="M 109.5 98.5 C 113.2 103.5, 114.8 108.5, 114.2 114.2" strokeWidth={effectiveWrinkles > 60 ? "1.2" : "0.8"} opacity="0.4" />
            </>
          )}
          {effectiveWrinkles >= 65 && (
            <>
              <path d="M 86.2 112.5 Q 87.0 119.5 89.2 123.5" strokeWidth="0.75" opacity="0.3" />
              <path d="M 113.8 112.5 Q 113.0 119.5 110.8 123.5" strokeWidth="0.75" opacity="0.32" />
            </>
          )}
        </g>
      )}

      {/* 3. PLANAR 3D SCULPTED NOSE & PHILTRUM */}
      <g id="nose-group">
        <path d="M 98.4 101.2 Q 100 105.6 101.6 101.2" fill={skin.deepShadow} fillOpacity="0.16" />
        <path d="M 97.6 101.2 L 97.2 106.4 M 102.4 101.2 L 102.8 106.4" stroke={skin.highlight} strokeWidth="0.85" strokeOpacity="0.35" strokeLinecap="round" fill="none" />
        <path d={nose.leftWallShadowPath} fill={skin.shadow} fillOpacity="0.22" />
        <path d={nose.rightWallShadowPath} fill={skin.deepShadow} fillOpacity="0.36" />
        <path d={nose.dorsalHighlightPath} stroke={skin.highlight} strokeWidth="2.1" strokeOpacity="0.52" strokeLinecap="round" fill="none" />
        <path d={nose.dorsalHighlightPath} stroke="#ffffff" strokeWidth="0.7" strokeOpacity="0.18" strokeLinecap="round" fill="none" />
        <path d={nose.subTipShadowPath} fill={skin.deepShadow} fillOpacity="0.46" />
        <ellipse cx={nose.tipCx - 0.5} cy={nose.tipCy - 0.3} rx={nose.tipRx} ry={nose.tipRy} fill={skin.base} fillOpacity="0.65" />
        <ellipse cx={nose.tipCx - 0.8} cy={nose.tipCy - 0.7} rx={nose.tipRx * 0.62} ry={nose.tipRy * 0.54} fill={skin.highlight} fillOpacity="0.5" />
        <ellipse cx={nose.tipCx - 0.9} cy={nose.tipCy - 0.9} rx={nose.tipRx * 0.25} ry={nose.tipRy * 0.22} fill="#ffffff" fillOpacity="0.22" />
        <path d={nose.leftAlar} fill="none" stroke={skin.deepShadow} strokeWidth="1.25" strokeOpacity="0.44" strokeLinecap="round" />
        <path d={nose.rightAlar} fill="none" stroke={skin.deepShadow} strokeWidth="1.35" strokeOpacity="0.52" strokeLinecap="round" />
        <path d={nose.leftAlar} fill="none" stroke={skin.highlight} strokeWidth="0.6" strokeOpacity="0.34" strokeLinecap="round" transform="translate(0.3, -0.5)" />
        <ellipse
          cx={nose.leftNostril.cx}
          cy={nose.leftNostril.cy}
          rx={nose.leftNostril.rx}
          ry={nose.leftNostril.ry}
          fill="#26120c"
          fillOpacity="0.72"
          transform={`rotate(${nose.leftNostril.rot} ${nose.leftNostril.cx} ${nose.leftNostril.cy})`}
        />
        <ellipse
          cx={nose.rightNostril.cx}
          cy={nose.rightNostril.cy}
          rx={nose.rightNostril.rx}
          ry={nose.rightNostril.ry}
          fill="#26120c"
          fillOpacity="0.78"
          transform={`rotate(${nose.rightNostril.rot} ${nose.rightNostril.cx} ${nose.rightNostril.cy})`}
        />
        <path d={nose.columellaPath} stroke={skin.shadow} strokeWidth="1.1" strokeOpacity="0.55" fill="none" strokeLinecap="round" />
      </g>

      {/* 4. ORGANIC MULTI-STROKE EYEBROWS */}
      <g id="eyebrows-group">
        <path d="M 69 78.6 Q 80 75.0 91.5 78.4" stroke={skin.deepShadow} strokeWidth="3.2" strokeOpacity="0.2" strokeLinecap="round" fill="none" />
        <path d="M 131 78.6 Q 120 75.0 108.5 78.4" stroke={skin.deepShadow} strokeWidth="3.2" strokeOpacity="0.24" strokeLinecap="round" fill="none" />

        <path d={brow.left} fill={hair.base} fillOpacity={Math.min(0.98, 0.86 * (0.85 + 0.15 * browThicknessScale))} />
        <path d={brow.left} fill={hair.shadow} fillOpacity={Math.min(0.45, 0.28 * browThicknessScale)} transform={`translate(0, ${(0.45 * browThicknessScale).toFixed(2)})`} />
        <g stroke={hair.shadow} strokeWidth={0.78 * brow.thickness} strokeLinecap="round" strokeOpacity="0.78">
          {leftBrowStrokes.map((d, idx) => (
            <path key={idx} d={d} />
          ))}
        </g>
        <path d="M 73.5 75.8 Q 81.5 74.2 88.5 76.5" stroke={hair.sheen} strokeWidth="0.65" strokeOpacity="0.38" fill="none" strokeLinecap="round" />

        <path d={brow.right} fill={hair.base} fillOpacity={Math.min(0.98, 0.88 * (0.85 + 0.15 * browThicknessScale))} />
        <path d={brow.right} fill={hair.shadow} fillOpacity={Math.min(0.45, 0.32 * browThicknessScale)} transform={`translate(0, ${(0.45 * browThicknessScale).toFixed(2)})`} />
        <g stroke={hair.shadow} strokeWidth={0.78 * brow.thickness} strokeLinecap="round" strokeOpacity="0.8">
          {rightBrowStrokes.map((d, idx) => (
            <path key={idx} d={d} />
          ))}
        </g>
        <path d="M 111.5 76.5 Q 118.5 74.2 126.5 75.8" stroke={hair.sheen} strokeWidth="0.6" strokeOpacity="0.3" fill="none" strokeLinecap="round" />

        {(normBrow === "slit" || normBrow === "double-slit") && (
          <g id="eyebrow-slit-cut">
            <line x1="123.8" y1="73.5" x2="122.4" y2="79.8" stroke={skin.base} strokeWidth="2.0" strokeLinecap="round" />
            <line x1="123.5" y1="73.8" x2="122.2" y2="79.5" stroke={skin.highlight} strokeWidth="0.72" strokeOpacity="0.55" strokeLinecap="round" />
            {normBrow === "double-slit" && (
              <>
                <line x1="119.6" y1="73.2" x2="118.3" y2="79.4" stroke={skin.base} strokeWidth="1.75" strokeLinecap="round" />
                <line x1="119.4" y1="73.5" x2="118.1" y2="79.1" stroke={skin.highlight} strokeWidth="0.6" strokeOpacity="0.5" strokeLinecap="round" />
              </>
            )}
          </g>
        )}
      </g>

      {/* 5. SCULPTED 3D MOUTH & LIPS */}
      <g
        transform={
          lipScale !== 1
            ? `translate(100, 110.5) scale(${(1 + (lipScale - 1) * 0.14).toFixed(3)}, ${lipScale.toFixed(3)}) translate(-100, -110.5)`
            : undefined
        }
      >
        {renderLips()}
      </g>
    </g>
  );
};
