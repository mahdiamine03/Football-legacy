import React, { useId } from "react";

interface IconProps {
  className?: string;
}

/** 1. Tactical Pitch Clipboard (How to Play & Guide) */
export const PlaybookIcon: React.FC<IconProps> = ({ className = "w-7 h-7" }) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-board`} x1="6" y1="6" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`${uid}-pitch`} x1="10" y1="12" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
        <linearGradient id={`${uid}-clip`} x1="17" y1="4" x2="31" y2="11" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <rect x="7" y="7" width="34" height="38" rx="5" fill={`url(#${uid}-board)`} stroke="#475569" strokeWidth="1.2" />
      <rect x="10.5" y="12.5" width="27" height="29" rx="2.5" fill={`url(#${uid}-pitch)`} />
      {/* Pitch lines */}
      <line x1="10.5" y1="27" x2="37.5" y2="27" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
      <circle cx="24" cy="27" r="4.2" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
      <rect x="17.5" y="12.5" width="13" height="5" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
      {/* Tactical play arrow & markers */}
      <circle cx="17" cy="34" r="2.2" fill="#facc15" />
      <circle cx="31" cy="33" r="2.2" fill="#facc15" />
      <path d="M18.5 32.5 Q24 25 28.5 21" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2.5 2" />
      <path d="M26 20.5 L29.5 20.3 L28.7 23.8" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20.5 18 L23 20.5 M23 18 L20.5 20.5" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" />
      {/* Metal Clipboard Clamp */}
      <rect x="17" y="4" width="14" height="6.5" rx="2.5" fill={`url(#${uid}-clip)`} stroke="#64748b" strokeWidth="1" />
      <circle cx="24" cy="7.2" r="1.3" fill="#475569" />
    </svg>
  );
};

/** 2. Hardcover Gold-Embossed Almanac Tome (Systems Almanac) */
export const AlmanacBookIcon: React.FC<IconProps> = ({ className = "w-7 h-7" }) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-cover`} x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="55%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="16" y1="12" x2="34" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      {/* Pages block */}
      <rect x="11" y="7" width="30" height="34" rx="3" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
      {/* Hardcover jacket */}
      <path d="M9 9.5C9 7.5 10.6 6 12.6 6H37C38.7 6 40 7.3 40 9V37C40 38.7 38.7 40 37 40H12.6C10.6 40 9 38.5 9 36.5V9.5Z" fill={`url(#${uid}-cover)`} stroke="#78350f" strokeWidth="1" />
      {/* Spine ridge */}
      <path d="M14.5 6.5V39.5" stroke="#451a03" strokeWidth="1.6" />
      <path d="M16 6.5V39.5" stroke="#f59e0b" strokeOpacity="0.35" strokeWidth="0.9" />
      {/* Bottom page edge */}
      <path d="M12.5 39.5H38.5V42H12.5C10.8 42 9.5 40.9 9.5 39.5H12.5Z" fill="#fde68a" stroke="#b45309" strokeWidth="0.9" />
      {/* Ribbon bookmark */}
      <path d="M31 39.5V45.5L33.5 43.6L36 45.5V39.5Z" fill="#dc2626" />
      {/* Gold embossed crest */}
      <circle cx="27.2" cy="21" r="7.2" stroke={`url(#${uid}-gold)`} strokeWidth="1.6" fill="rgba(254,240,138,0.08)" />
      <polygon points="27.2,15.8 28.8,19.4 32.6,19.8 29.7,22.3 30.5,26.1 27.2,24.1 23.9,26.1 24.7,22.3 21.8,19.8 25.6,19.4" fill={`url(#${uid}-gold)`} />
      <line x1="20.5" y1="32.5" x2="34" y2="32.5" stroke={`url(#${uid}-gold)`} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

/** 3. Golden Laurel Records Trophy Plaque (World Records Book) */
export const RecordsLedgerIcon: React.FC<IconProps> = ({ className = "w-7 h-7" }) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-gold`} x1="12" y1="6" x2="36" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="48%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
        <linearGradient id={`${uid}-base`} x1="14" y1="34" x2="34" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      {/* Handles */}
      <path d="M15 11H10.5C9.7 11 9 11.7 9 12.5V15.5C9 19.6 12 22.8 16 23.4" stroke={`url(#${uid}-gold)`} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M33 11H37.5C38.3 11 39 11.7 39 12.5V15.5C39 19.6 36 22.8 32 23.4" stroke={`url(#${uid}-gold)`} strokeWidth="2.6" strokeLinecap="round" />
      {/* Cup body */}
      <path d="M15 8H33V19C33 24.5 29 28.5 24 28.5C19 28.5 15 24.5 15 19V8Z" fill={`url(#${uid}-gold)`} stroke="#854d0e" strokeWidth="1" />
      {/* Highlight */}
      <path d="M18.5 11V18.5C18.5 21.8 20.4 24.4 22.5 25.5" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.8" strokeLinecap="round" />
      {/* Stem & Pedestal */}
      <rect x="21.5" y="28.2" width="5" height="6.8" fill={`url(#${uid}-gold)`} />
      <path d="M15 35.5C15 34.4 15.9 33.5 17 33.5H31C32.1 33.5 33 34.4 33 35.5V41.5H15V35.5Z" fill={`url(#${uid}-base)`} stroke="#b45309" strokeWidth="1" />
      <rect x="19" y="36.5" width="10" height="2.6" rx="0.8" fill={`url(#${uid}-gold)`} />
      {/* Star emblem on cup */}
      <polygon points="24,12.5 25.3,15.4 28.4,15.7 26,17.8 26.7,20.8 24,19.2 21.3,20.8 22,17.8 19.6,15.7 22.7,15.4" fill="#fffbeb" opacity="0.92" />
    </svg>
  );
};

/** 4. Heraldic Football Club Crest Shield (1950–Today Club DB) */
export const ClubCrestArchiveIcon: React.FC<IconProps> = ({ className = "w-7 h-7" }) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-shield`} x1="10" y1="6" x2="38" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="55%" stopColor="#047857" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
        <linearGradient id={`${uid}-trim`} x1="8" y1="6" x2="40" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>
      {/* Heraldic Shield */}
      <path
        d="M24 5.5L39 10.5V23.5C39 33.2 32.5 39.8 24 43C15.5 39.8 9 33.2 9 23.5V10.5L24 5.5Z"
        fill={`url(#${uid}-shield)`}
        stroke={`url(#${uid}-trim)`}
        strokeWidth="2.2"
      />
      {/* Diagonal sash */}
      <path d="M10.5 18L31.5 37.2" stroke="rgba(255,255,255,0.16)" strokeWidth="5.5" />
      {/* Classic Football inside crest */}
      <circle cx="24" cy="23" r="8.2" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.2" />
      <polygon points="24,18.2 27.6,20.8 26.2,25 21.8,25 20.4,20.8" fill="#1e293b" />
      <line x1="24" y1="18.2" x2="24" y2="14.8" stroke="#1e293b" strokeWidth="1" />
      <line x1="27.6" y1="20.8" x2="31.5" y2="19.5" stroke="#1e293b" strokeWidth="1" />
      <line x1="26.2" y1="25" x2="29" y2="29" stroke="#1e293b" strokeWidth="1" />
      <line x1="21.8" y1="25" x2="19" y2="29" stroke="#1e293b" strokeWidth="1" />
      <line x1="20.4" y1="20.8" x2="16.5" y2="19.5" stroke="#1e293b" strokeWidth="1" />
      {/* Crown dots at top */}
      <circle cx="19" cy="11.2" r="1.2" fill="#fde047" />
      <circle cx="24" cy="10" r="1.5" fill="#fde047" />
      <circle cx="29" cy="11.2" r="1.2" fill="#fde047" />
    </svg>
  );
};

/** 5. Referee Brass Whistle & Match Card (Frivolities & Quirks) */
export const FootballQuirksIcon: React.FC<IconProps> = ({ className = "w-7 h-7" }) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-metal`} x1="8" y1="16" x2="40" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0c4a6e" />
        </linearGradient>
        <linearGradient id={`${uid}-card`} x1="26" y1="5" x2="40" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
      </defs>
      {/* Referee Yellow Card tucked behind */}
      <rect x="27" y="6" width="13" height="17" rx="2" transform="rotate(10 27 6)" fill={`url(#${uid}-card)`} stroke="#a16207" strokeWidth="1.1" />
      {/* Whistle body */}
      <path
        d="M9 22.5C9 21.1 10.1 20 11.5 20H25.5C31.8 20 37 24.7 37 30.8C37 36.8 32.1 41.5 26 41.5C20.4 41.5 16 37.3 15.6 31.8H11.5C10.1 31.8 9 30.7 9 29.3V22.5Z"
        fill={`url(#${uid}-metal)`}
        stroke="#0369a1"
        strokeWidth="1.2"
      />
      {/* Air notch */}
      <path d="M18 20V24.5H23V20" fill="#082f49" />
      {/* Pea chamber ring */}
      <circle cx="26.2" cy="31" r="5.5" fill="#e0f2fe" fillOpacity="0.22" stroke="#bae6fd" strokeWidth="1.5" />
      <circle cx="26.2" cy="31" r="2.2" fill="#f0f9ff" />
      {/* Lanyard ring */}
      <circle cx="38.5" cy="30.5" r="3.2" stroke="#94a3b8" strokeWidth="2" />
      {/* Specular shine */}
      <path d="M12.5 23.5H16" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
};

/** 6. Match Telemetry & Pitch Analytics Screen (Season Sim Tester) */
export const MatchSimPitchIcon: React.FC<IconProps> = ({ className = "w-7 h-7" }) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-screen`} x1="6" y1="8" x2="42" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
        <linearGradient id={`${uid}-line`} x1="10" y1="30" x2="38" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      {/* Monitor frame */}
      <rect x="6" y="8" width="36" height="27" rx="4.5" fill={`url(#${uid}-screen)`} stroke="#818cf8" strokeWidth="1.4" />
      {/* Monitor stand */}
      <path d="M20 35V40M28 35V40M15 40.5H33" stroke="#64748b" strokeWidth="2.4" strokeLinecap="round" />
      {/* Subtle grid */}
      <line x1="10" y1="28.5" x2="38" y2="28.5" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
      <line x1="10" y1="21.5" x2="38" y2="21.5" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
      <line x1="10" y1="14.5" x2="38" y2="14.5" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
      {/* Rising OVR curve */}
      <path
        d="M11 29.5L17.5 23.5L23.5 25.2L30.5 16L37 13.8"
        stroke={`url(#${uid}-line)`}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Data points */}
      <circle cx="17.5" cy="23.5" r="2.2" fill="#e879f9" stroke="#1e1b4b" strokeWidth="0.9" />
      <circle cx="30.5" cy="16" r="2.4" fill="#38bdf8" stroke="#1e1b4b" strokeWidth="0.9" />
      <circle cx="37" cy="13.8" r="2.6" fill="#fde047" stroke="#1e1b4b" strokeWidth="0.9" />
    </svg>
  );
};
