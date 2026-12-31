import React from "react";
import { getEyeGeometry } from "./avatarGeometry";

interface Props {
  eyes?: string;
  eye: { iris: string; inner: string; outer: string; spec: string };
  skin: { base: string; shadow: string; deepShadow: string; highlight: string; lip: string; blush: string };
  uid: string;
  effectiveWrinkles?: number;
}

export const AvatarEyes: React.FC<Props> = ({
  eyes = "normal",
  eye,
  skin,
  uid,
  effectiveWrinkles = 0,
}) => {
  const g = getEyeGeometry(eyes);
  const irisY = g.eyeY + g.irisOffsetY;
  const r = g.irisRadius;

  // Radial iris stroma fiber spokes (adds photorealistic iris depth)
  const renderIrisDetail = (cx: number, cy: number, side: "left" | "right") => {
    const angles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
    const outerR = r * 0.86;
    const innerR = g.pupilRadius * 1.15;
    return (
      <g>
        {/* Iris Base Gradient + Dark Limbal Ring */}
        <circle cx={cx} cy={cy} r={r} fill={`url(#iris-grad-${uid})`} />
        {/* Radial Iris Stroma Fibers */}
        <g stroke={eye.spec} strokeWidth="0.28" strokeOpacity="0.42" strokeLinecap="round">
          {angles.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = cx + Math.cos(rad) * innerR;
            const y1 = cy + Math.sin(rad) * innerR;
            const x2 = cx + Math.cos(rad) * outerR;
            const y2 = cy + Math.sin(rad) * outerR;
            return <line key={deg} x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} />;
          })}
        </g>
        {/* Lower Iris Warm Light Caustic (Key light refracting through cornea onto lower-right iris) */}
        <ellipse
          cx={cx + 0.55}
          cy={cy + r * 0.42}
          rx={r * 0.54}
          ry={r * 0.28}
          fill={eye.spec}
          fillOpacity="0.45"
        />
        {/* Crisp Natural Limbal Ring */}
        <circle
          cx={cx}
          cy={cy}
          r={r - 0.15}
          fill="none"
          stroke={eye.outer}
          strokeWidth="0.72"
          strokeOpacity="0.9"
        />
        {/* Collarette Ring around Pupil */}
        <circle
          cx={cx}
          cy={cy}
          r={g.pupilRadius * 1.28}
          fill="none"
          stroke={eye.inner}
          strokeWidth="0.4"
          strokeOpacity="0.55"
        />
        {/* Deep Optical Pupil */}
        <circle cx={cx} cy={cy} r={g.pupilRadius} fill="#090707" />
        {/* Upper Eyelid Cast Shadow falling directly across the sclera & top of iris */}
        <rect
          x={cx - 12}
          y={g.eyeY - 7.5}
          width="24"
          height={g.upperLidShadowDepth + 4.4}
          fill={`url(#upper-lid-cast-${uid})`}
        />
        {/* Primary Studio Softbox Catchlight (Top-Left Key Light, crisp slightly curved window reflection) */}
        <ellipse
          cx={cx - 1.15}
          cy={cy - 1.05}
          rx="1.05"
          ry="0.82"
          fill="#ffffff"
          fillOpacity="0.92"
          transform={`rotate(-18 ${cx - 1.15} ${cy - 1.05})`}
        />
        {/* Subtle Secondary Fill Bounce Catchlight */}
        <circle
          cx={side === "left" ? cx + 1.25 : cx + 1.1}
          cy={cy + 1.15}
          r="0.42"
          fill="#e2eeff"
          fillOpacity="0.58"
        />
      </g>
    );
  };

  return (
    <g id="photorealistic-eyes-group">
      <defs>
        <clipPath id={`left-eye-clip-${uid}`}>
          <path d={g.leftAperturePath} />
        </clipPath>
        <clipPath id={`right-eye-clip-${uid}`}>
          <path d={g.rightAperturePath} />
        </clipPath>
        <linearGradient id={`upper-lid-cast-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#120b09" stopOpacity="0.58" />
          <stop offset="68%" stopColor="#1b110d" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#1b110d" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`sclera-left-${uid}`} cx="50%" cy="52%" r="58%">
          <stop offset="0%" stopColor="#fbfaf8" />
          <stop offset="62%" stopColor="#f1eeea" />
          <stop offset="88%" stopColor="#dfd5ce" />
          <stop offset="100%" stopColor="#c9b4ab" />
        </radialGradient>
        <radialGradient id={`sclera-right-${uid}`} cx="48%" cy="52%" r="58%">
          <stop offset="0%" stopColor="#f8f6f3" />
          <stop offset="60%" stopColor="#ede9e4" />
          <stop offset="88%" stopColor="#d8cdc6" />
          <stop offset="100%" stopColor="#c0aba2" />
        </radialGradient>
      </defs>

      {/* SOFT ORBITAL SOCKET SHADING (Grounds eyeballs inside the skull) */}
      <ellipse
        cx={g.leftCenterX + 0.5}
        cy={g.eyeY - 0.8}
        rx="11.2"
        ry="6.6"
        fill={skin.deepShadow}
        fillOpacity="0.16"
      />
      <ellipse
        cx={g.rightCenterX - 0.5}
        cy={g.eyeY - 0.8}
        rx="11.2"
        ry="6.6"
        fill={skin.deepShadow}
        fillOpacity="0.21"
      />

      {/* LEFT EYE */}
      <g id="left-eye">
        {/* Upper Eyelid Fold & Soft Supraorbital Shadow */}
        <path
          d={g.leftCreasePath}
          stroke={skin.deepShadow}
          strokeWidth="1.4"
          strokeOpacity="0.38"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={g.leftCreasePath}
          stroke="#261610"
          strokeWidth="0.55"
          strokeOpacity="0.28"
          strokeLinecap="round"
          fill="none"
        />
        {/* Subtle Upper Lid Volume Highlight */}
        <path
          d={`M ${g.leftCenterX - 5.5} ${g.eyeY - 4.4} Q ${g.leftCenterX} ${g.eyeY - 5.5} ${g.leftCenterX + 4.8} ${g.eyeY - 4.1}`}
          stroke={skin.highlight}
          strokeWidth="1.2"
          strokeOpacity="0.3"
          strokeLinecap="round"
          fill="none"
        />

        {/* Eyeball Aperture (Clipped Sclera + Iris + Pupil + Lid Cast Shadow) */}
        <g clipPath={`url(#left-eye-clip-${uid})`}>
          <path d={g.leftAperturePath} fill={`url(#sclera-left-${uid})`} />
          {/* Pink Medial Caruncle / Tear Duct */}
          <ellipse
            cx={g.leftInnerCorner[0] - 0.55}
            cy={g.leftInnerCorner[1] - 0.15}
            rx="1.55"
            ry="1.05"
            fill="#cc7c72"
            fillOpacity="0.72"
          />
          <circle
            cx={g.leftInnerCorner[0] - 0.8}
            cy={g.leftInnerCorner[1] - 0.35}
            r="0.35"
            fill="#ffdcd6"
            fillOpacity="0.65"
          />
          {renderIrisDetail(g.leftCenterX + 0.15, irisY, "left")}
          {/* Soft Lower Waterline Wet Rim */}
          <path
            d={g.leftLowerLidPath}
            stroke="#d9a198"
            strokeWidth="0.95"
            strokeOpacity="0.45"
            fill="none"
          />
        </g>

        {/* Natural Tapered Upper Lash Line (Fuller at outer-middle, soft at inner corner) */}
        <path
          d={g.leftUpperLidPath}
          stroke="#19110d"
          strokeWidth="1.45"
          strokeLinecap="round"
          fill="none"
          strokeOpacity="0.88"
        />
        {/* Fine Outer Lash Taper */}
        <path
          d={`M ${g.leftOuterCorner[0] - 0.3} ${g.leftOuterCorner[1] + 0.1} Q ${g.leftCenterX - 3.5} ${g.eyeY - 4.6} ${g.leftCenterX + 2.8} ${g.eyeY - 3.6}`}
          stroke="#120c09"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          strokeOpacity="0.72"
        />
        {/* Subtle Lower Lash Rim */}
        <path
          d={g.leftLowerLidPath}
          stroke={skin.deepShadow}
          strokeWidth="0.75"
          strokeLinecap="round"
          fill="none"
          strokeOpacity="0.52"
        />
        {/* Lower Lid Cushion / Aegyo-sal & Tear Trough */}
        <path
          d={g.leftUnderEyePath}
          stroke={skin.shadow}
          strokeWidth={effectiveWrinkles >= 45 ? "1.35" : "0.95"}
          strokeOpacity={effectiveWrinkles >= 45 ? "0.42" : "0.26"}
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* RIGHT EYE */}
      <g id="right-eye">
        {/* Upper Eyelid Fold */}
        <path
          d={g.rightCreasePath}
          stroke={skin.deepShadow}
          strokeWidth="1.4"
          strokeOpacity="0.42"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={g.rightCreasePath}
          stroke="#261610"
          strokeWidth="0.55"
          strokeOpacity="0.3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M ${g.rightCenterX - 4.8} ${g.eyeY - 4.1} Q ${g.rightCenterX} ${g.eyeY - 5.5} ${g.rightCenterX + 5.5} ${g.eyeY - 4.4}`}
          stroke={skin.highlight}
          strokeWidth="1.05"
          strokeOpacity="0.22"
          strokeLinecap="round"
          fill="none"
        />

        {/* Eyeball Aperture (Clipped) */}
        <g clipPath={`url(#right-eye-clip-${uid})`}>
          <path d={g.rightAperturePath} fill={`url(#sclera-right-${uid})`} />
          {/* Pink Medial Caruncle / Tear Duct */}
          <ellipse
            cx={g.rightInnerCorner[0] + 0.55}
            cy={g.rightInnerCorner[1] - 0.15}
            rx="1.55"
            ry="1.05"
            fill="#cc7c72"
            fillOpacity="0.72"
          />
          <circle
            cx={g.rightInnerCorner[0] + 0.8}
            cy={g.rightInnerCorner[1] - 0.35}
            r="0.35"
            fill="#ffdcd6"
            fillOpacity="0.55"
          />
          {renderIrisDetail(g.rightCenterX - 0.15, irisY, "right")}
          <path
            d={g.rightLowerLidPath}
            stroke="#d9a198"
            strokeWidth="0.95"
            strokeOpacity="0.45"
            fill="none"
          />
        </g>

        {/* Natural Tapered Upper Lash Line */}
        <path
          d={g.rightUpperLidPath}
          stroke="#19110d"
          strokeWidth="1.45"
          strokeLinecap="round"
          fill="none"
          strokeOpacity="0.88"
        />
        <path
          d={`M ${g.rightCenterX - 2.8} ${g.eyeY - 3.6} Q ${g.rightCenterX + 3.5} ${g.eyeY - 4.6} ${g.rightOuterCorner[0] + 0.3} ${g.rightOuterCorner[1] + 0.1}`}
          stroke="#120c09"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          strokeOpacity="0.72"
        />
        {/* Subtle Lower Lash Rim */}
        <path
          d={g.rightLowerLidPath}
          stroke={skin.deepShadow}
          strokeWidth="0.75"
          strokeLinecap="round"
          fill="none"
          strokeOpacity="0.52"
        />
        {/* Lower Lid Cushion & Tear Trough */}
        <path
          d={g.rightUnderEyePath}
          stroke={skin.shadow}
          strokeWidth={effectiveWrinkles >= 45 ? "1.35" : "0.95"}
          strokeOpacity={effectiveWrinkles >= 45 ? "0.45" : "0.28"}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </g>
  );
};
