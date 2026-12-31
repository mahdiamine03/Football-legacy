import React, { useId } from "react";

export const FootballLegacyLogo: React.FC<{ className?: string }> = ({
  className = "w-56 h-auto",
}) => {
  const uid = useId().replace(/:/g, "");
  const accentGradId = `fl-accent-${uid}`;
  const shieldBgId = `fl-shield-${uid}`;

  return (
    <svg
      viewBox="0 0 300 84"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      role="img"
      aria-label="Football Legacy Crest"
    >
      <defs>
        <linearGradient id={accentGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--theme-accent, #d97706)" />
          <stop
            offset="100%"
            stopColor="var(--theme-accent-secondary, #b45309)"
          />
        </linearGradient>
        <linearGradient id={shieldBgId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--bg-secondary, #1e293b)" />
          <stop offset="100%" stopColor="var(--bg-tertiary, #0f172a)" />
        </linearGradient>
      </defs>

      {/* === HERALDIC CREST ASSEMBLY (Left) === */}
      <g transform="translate(6, 4)">
        {/* Three Championship Stars Above Shield */}
        <path
          d="M25 6.5L26.2 9.1L29 9.5L27 11.4L27.5 14.2L25 12.8L22.5 14.2L23 11.4L21 9.5L23.8 9.1L25 6.5Z"
          fill={`url(#${accentGradId})`}
        />
        <path
          d="M38 2.5L39.6 5.8L43.2 6.3L40.6 8.8L41.2 12.4L38 10.7L34.8 12.4L35.4 8.8L32.8 6.3L36.4 5.8L38 2.5Z"
          fill={`url(#${accentGradId})`}
        />
        <path
          d="M51 6.5L52.2 9.1L55 9.5L53 11.4L53.5 14.2L51 12.8L48.5 14.2L49 11.4L47 9.5L49.8 9.1L51 6.5Z"
          fill={`url(#${accentGradId})`}
        />

        {/* Left & Right Laurel Wreath Arcs */}
        <path
          d="M12 26C7 35 8 49 16 59C21 65 29 69 38 71"
          stroke={`url(#${accentGradId})`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="3 2"
          opacity="0.85"
        />
        <path
          d="M64 26C69 35 68 49 60 59C55 65 47 69 38 71"
          stroke={`url(#${accentGradId})`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="3 2"
          opacity="0.85"
        />

        {/* Laurel Leaf Details */}
        <path
          d="M10 33C6 31 5 27 8 24C11 27 12 30 10 33ZM9 43C5 41 4 37 7 34C10 37 11 40 9 43ZM13 53C9 52 8 48 10 45C13 47 14 50 13 53Z"
          fill={`url(#${accentGradId})`}
          opacity="0.85"
        />
        <path
          d="M66 33C70 31 71 27 68 24C65 27 64 30 66 33ZM67 43C71 41 72 37 69 34C66 37 65 40 67 43ZM63 53C67 52 68 48 66 45C63 47 62 50 63 53Z"
          fill={`url(#${accentGradId})`}
          opacity="0.85"
        />

        {/* Outer Heraldic Escutcheon Shield */}
        <path
          d="M16 16H60V37C60 51.5 49.5 61.8 38 66.5C26.5 61.8 16 51.5 16 37V16Z"
          fill={`url(#${shieldBgId})`}
          stroke={`url(#${accentGradId})`}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Inner Shield Hairline Rule */}
        <path
          d="M19.5 19.5H56.5V36.5C56.5 48.8 47.6 57.8 38 62.2C28.4 57.8 19.5 48.8 19.5 36.5V19.5Z"
          stroke="var(--border-color, #94a3b8)"
          strokeWidth="1"
          strokeOpacity="0.7"
        />

        {/* Heraldic Quartered Divisions & Diagonal Sash */}
        <path
          d="M38 19.5V62.2M19.5 38H56.5"
          stroke="var(--border-color, #94a3b8)"
          strokeWidth="1"
          strokeOpacity="0.45"
        />
        <path
          d="M20 20H38V38H20V20Z"
          fill="var(--theme-accent, #d97706)"
          fillOpacity="0.14"
        />
        <path
          d="M38 38H56V49C52 55 45 59 38 62V38Z"
          fill="var(--theme-accent, #d97706)"
          fillOpacity="0.14"
        />

        {/* Central Football Medallion */}
        <circle
          cx="38"
          cy="38.5"
          r="11.5"
          fill="var(--bg-primary, #0f172a)"
          stroke={`url(#${accentGradId})`}
          strokeWidth="2"
        />
        {/* Classic Pentagon Football Core */}
        <polygon
          points="38,32.5 43.2,36.3 41.2,42.4 34.8,42.4 32.8,36.3"
          fill={`url(#${accentGradId})`}
        />
        {/* Football Seam Spokes */}
        <path
          d="M38 27V32.5M43.2 36.3L48.5 34.5M41.2 42.4L44.8 47.5M34.8 42.4L31.2 47.5M32.8 36.3L27.5 34.5"
          stroke="var(--text-primary, #ffffff)"
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Lower Scroll Ribbon */}
        <path
          d="M22 67.5H54L51.5 73H24.5L22 67.5Z"
          fill="var(--bg-secondary, #1e293b)"
          stroke={`url(#${accentGradId})`}
          strokeWidth="1.2"
        />
        <text
          x="38"
          y="71.6"
          textAnchor="middle"
          fontFamily="var(--font-theme-mono, ui-monospace, monospace)"
          fontWeight="800"
          fontSize="5.2"
          fill="var(--text-primary, #ffffff)"
          letterSpacing="1.4"
        >
          EST. 1950
        </text>
      </g>

      {/* === EDITORIAL WORDMARK LOCKUP (Right) === */}
      <g transform="translate(88, 0)">
        {/* Top Heritage Kicker + Flanking Line */}
        <text
          x="0"
          y="18"
          fontFamily="var(--font-theme-mono, ui-monospace, monospace)"
          fontWeight="700"
          fontSize="7.5"
          fill="var(--text-muted, #64748b)"
          letterSpacing="2.6"
        >
          HISTORICAL ARCHIVE &amp; SIM
        </text>
        <line
          x1="145"
          y1="15.5"
          x2="202"
          y2="15.5"
          stroke="var(--border-color, #94a3b8)"
          strokeWidth="1"
        />

        {/* Primary Brand Title: FOOTBALL */}
        <text
          x="0"
          y="45"
          fontFamily="var(--font-theme-display, 'Oswald', ui-sans-serif, sans-serif)"
          fontWeight="900"
          fontSize="28"
          fill="var(--text-primary, #181512)"
          letterSpacing="2.5"
        >
          FOOTBALL
        </text>

        {/* Secondary Brand Title: LEGACY */}
        <text
          x="0"
          y="70"
          fontFamily="var(--font-theme-display, 'Oswald', ui-sans-serif, sans-serif)"
          fontWeight="900"
          fontSize="24"
          fill={`url(#${accentGradId})`}
          letterSpacing="5.5"
        >
          LEGACY
        </text>

        {/* Subtle Architectural Rule beside LEGACY */}
        <line
          x1="138"
          y1="62"
          x2="202"
          y2="62"
          stroke={`url(#${accentGradId})`}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle
          cx="202"
          cy="62"
          r="2.5"
          fill="var(--theme-accent, #d97706)"
        />
      </g>
    </svg>
  );
};

export const TemporalNexusEmblem: React.FC<{ className?: string }> = ({
  className = "w-12 h-12",
}) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `tn-grad-${uid}`;
  const bgId = `tn-bg-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      role="img"
      aria-label="Temporal Nexus Crest"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--theme-accent, #d97706)" />
          <stop
            offset="100%"
            stopColor="var(--theme-accent-secondary, #b45309)"
          />
        </linearGradient>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--bg-secondary, #1e293b)" />
          <stop offset="100%" stopColor="var(--bg-tertiary, #0f172a)" />
        </linearGradient>
      </defs>

      {/* Outer Chronometer Dial Ring */}
      <circle
        cx="32"
        cy="33"
        r="27"
        stroke="var(--border-color, #94a3b8)"
        strokeWidth="1.25"
        strokeDasharray="2 3"
      />

      {/* Crown Star at 12 O'Clock */}
      <path
        d="M32 2L33.6 5.3L37.2 5.8L34.6 8.3L35.2 11.9L32 10.2L28.8 11.9L29.4 8.3L26.8 5.8L30.4 5.3L32 2Z"
        fill={`url(#${gradId})`}
      />

      {/* Heraldic Shield Frame */}
      <path
        d="M13 13H51V33C51 46.5 41.8 55.4 32 59.5C22.2 55.4 13 46.5 13 33V13Z"
        fill={`url(#${bgId})`}
        stroke={`url(#${gradId})`}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Inner Shield Border */}
      <path
        d="M16.5 16.5H47.5V32.5C47.5 43.8 39.8 51.4 32 55C24.2 51.4 16.5 43.8 16.5 32.5V16.5Z"
        stroke="var(--border-color, #94a3b8)"
        strokeWidth="1"
        strokeOpacity="0.65"
      />

      {/* Temporal Hourglass + Compass Cross */}
      <path
        d="M23 22H41L32 33L41 44H23L32 33L23 22Z"
        fill="var(--theme-accent, #d97706)"
        fillOpacity="0.18"
        stroke={`url(#${gradId})`}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      {/* Clock Hands & Core Node */}
      <circle
        cx="32"
        cy="33"
        r="4"
        fill="var(--bg-primary, #0f172a)"
        stroke="var(--text-primary, #181512)"
        strokeWidth="1.75"
      />
      <circle cx="32" cy="33" r="1.6" fill={`url(#${gradId})`} />
    </svg>
  );
};

