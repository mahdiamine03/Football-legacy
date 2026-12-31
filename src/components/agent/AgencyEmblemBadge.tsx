import React from "react";
import { Crown, Star, Compass, Scale, Zap, Globe } from "lucide-react";
import type { AgencyBranding } from "../../types/agentCareer";

interface Props {
  branding?: AgencyBranding;
  agencyName?: string;
  size?: number;
  className?: string;
}

export const AgencyEmblemBadge: React.FC<Props> = ({
  branding,
  agencyName = "Agency",
  size = 44,
  className = "",
}) => {
  const shape = branding?.emblemShape || "SHIELD";
  const icon = branding?.emblemIcon || "CROWN";
  const primary = branding?.primaryColor || "#1d4ed8";
  const accent = branding?.accentColor || "#f59e0b";

  const iconSize = Math.max(14, Math.round(size * 0.44));
  const IconComp =
    icon === "STAR"
      ? Star
      : icon === "COMPASS"
        ? Compass
        : icon === "SCALE"
          ? Scale
          : icon === "BOLT"
            ? Zap
            : icon === "GLOBE"
              ? Globe
              : Crown;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
      title={agencyName}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        className="absolute inset-0"
        aria-hidden="true"
      >
        {shape === "SHIELD" && (
          <path
            d="M32 4 L56 12 V31 C56 46 45 55 32 60 C19 55 8 46 8 31 V12 Z"
            fill={primary}
            stroke={accent}
            strokeWidth="3"
          />
        )}
        {shape === "CREST" && (
          <path
            d="M12 8 H52 V34 C52 48 42 56 32 60 C22 56 12 48 12 34 Z"
            fill={primary}
            stroke={accent}
            strokeWidth="3"
          />
        )}
        {shape === "HEXAGON" && (
          <polygon
            points="32,4 56,18 56,46 32,60 8,46 8,18"
            fill={primary}
            stroke={accent}
            strokeWidth="3"
          />
        )}
        {shape === "DIAMOND" && (
          <polygon
            points="32,4 58,32 32,60 6,32"
            fill={primary}
            stroke={accent}
            strokeWidth="3"
          />
        )}
        {shape === "CIRCLE" && (
          <circle
            cx="32"
            cy="32"
            r="27"
            fill={primary}
            stroke={accent}
            strokeWidth="3"
          />
        )}
      </svg>
      <IconComp
        style={{ width: iconSize, height: iconSize, color: accent }}
        className="relative z-10"
        strokeWidth={2.2}
      />
    </div>
  );
};
