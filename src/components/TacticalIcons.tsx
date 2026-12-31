import React from "react";

export interface TacticalIconProps {
  className?: string;
}

/** Modular tactical command grid with accent node (Toolkit) */
export const ToolkitCrestIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="3"
      y="3"
      width="8"
      height="8"
      rx="2"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.75"
    />
    <rect
      x="13"
      y="3"
      width="8"
      height="5"
      rx="1.75"
      fill="var(--theme-accent, #2563eb)"
      fillOpacity="0.24"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.75"
    />
    <rect
      x="13"
      y="10.5"
      width="8"
      height="10.5"
      rx="2"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.75"
    />
    <rect
      x="3"
      y="13.5"
      width="8"
      height="7.5"
      rx="2"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.75"
    />
  </svg>
);

/** Layered studio swatch fan (Themes) */
export const ThemePaletteIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M5 17.5V6.5a2 2 0 0 1 2-2h3.5a2 2 0 0 1 2 2v11a2.5 2.5 0 0 1-5 0"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M12.5 8.5 16.8 6a1.8 1.8 0 0 1 2.46.66l1.74 3a1.8 1.8 0 0 1-.66 2.46L10.8 17.6"
      fill="var(--theme-accent, #2563eb)"
      fillOpacity="0.22"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.2 19.8H19a1.8 1.8 0 0 0 1.8-1.8v-2.2a1.8 1.8 0 0 0-1.8-1.8h-4.5"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="8.75" cy="17.25" r="1.4" fill="var(--theme-accent, #2563eb)" />
  </svg>
);

/** Open architectural playbook with diamond pitch grid (Systems) */
export const SystemsCodexIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M3 5.5a1.5 1.5 0 0 1 1.5-1.5H10a2 2 0 0 1 2 2v14a1.5 1.5 0 0 0-1.5-1.5h-6A1.5 1.5 0 0 1 3 17V5.5Z"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M21 5.5A1.5 1.5 0 0 0 19.5 4H14a2 2 0 0 0-2 2v14a1.5 1.5 0 0 1 1.5-1.5h6A1.5 1.5 0 0 0 21 17V5.5Z"
      fill="var(--theme-accent, #2563eb)"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M6.2 8.5h3.2M6.2 11.75h3.2M14.6 9h3.2M14.6 12.25h2.2"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M17.5 18.2v3.3l-1.4-.95-1.4.95v-3.3"
      fill="var(--theme-accent, #2563eb)"
      fillOpacity="0.9"
    />
  </svg>
);

/** Precision pitch field-guide compass (Guide) */
export const GuideCompassIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2.75 19.25 7v10L12 21.25 4.75 17V7L12 2.75Z"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M15.7 8.3 13.4 13.4 8.3 15.7l2.3-5.1 5.1-2.3Z"
      fill="var(--theme-accent, #2563eb)"
      fillOpacity="0.28"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
  </svg>
);

/** Sculpted championship trophy cup (Archive / Museum) */
export const ArchiveTrophyIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M7 4h10v6.2a5 5 0 0 1-10 0V4Z"
      fill="var(--theme-accent, #d97706)"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M7 6H4.75a1 1 0 0 0-1 1v1.2A3.3 3.3 0 0 0 7 11.5M17 6h2.25a1 1 0 0 1 1 1v1.2A3.3 3.3 0 0 1 17 11.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M12 15.2v3.3M8.5 20h7M9.7 18.5h4.6"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <circle cx="12" cy="9" r="1.4" fill="var(--theme-accent, #d97706)" />
  </svg>
);

/** Precision machined tactical dial (Settings) */
export const SettingsDialIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.55 1.55M17.15 17.15l1.55 1.55M18.7 5.3l-1.55 1.55M6.85 17.15 5.3 18.7"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <circle
      cx="12"
      cy="12"
      r="5.6"
      fill="currentColor"
      fillOpacity="0.12"
      stroke="currentColor"
      strokeWidth="1.7"
    />
    <circle cx="12" cy="12" r="2.2" fill="var(--theme-accent, #2563eb)" />
  </svg>
);

/** Heraldic crest silhouette with player collar V (Profile) */
export const ProfileCrestIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2.75 19 5.5v6.1c0 4.65-2.95 8.1-7 9.65-4.05-1.55-7-5-7-9.65V5.5l7-2.75Z"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="9.25"
      r="2.6"
      fill="var(--theme-accent, #2563eb)"
      fillOpacity="0.28"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path
      d="M7.6 16.5c.85-2 2.5-3.1 4.4-3.1s3.55 1.1 4.4 3.1"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
);

/** Corner flag route beacon (Mode Tour / Tutorial) */
export const TourFlagIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M6.5 4.25h11.2L15.1 8.5l2.6 4.25H6.5V4.25Z"
      fill="var(--theme-accent, #2563eb)"
      fillOpacity="0.24"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M6.5 3.5v16.75"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M4.2 20.25h4.6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

/** Archive vault cartridge with downward lock arrow (Save) */
export const SaveVaultIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="3.5"
      y="4"
      width="17"
      height="16"
      rx="3"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.65"
    />
    <path
      d="M12 7.75v6.4M9.2 11.6 12 14.35l2.8-2.75"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.25 16.9h7.5"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
  </svg>
);

/** Shield checkmark seal (Saved status — replaces candy dot) */
export const SaveSyncedIcon: React.FC<TacticalIconProps> = ({
  className = "w-3.5 h-3.5",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2.75 19.25 5.8v5.8c0 4.5-2.9 7.8-7.25 9.65C7.65 19.4 4.75 16.1 4.75 11.6V5.8L12 2.75Z"
      fill="currentColor"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinejoin="round"
    />
    <path
      d="m8.8 12.1 2.15 2.15 4.4-4.65"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Architectural stadium arch & pitch (Hub / Main Menu) */
export const HomeStadiumIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M3.2 11.2 12 4l8.8 7.2v8.1a1.5 1.5 0 0 1-1.5 1.5H4.7a1.5 1.5 0 0 1-1.5-1.5v-8.1Z"
      fill="currentColor"
      fillOpacity="0.12"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M8.8 20.8v-4.6a3.2 3.2 0 0 1 6.4 0v4.6"
      fill="var(--theme-accent, #2563eb)"
      fillOpacity="0.22"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.65"
    />
  </svg>
);

/** Precision referee whistle (Quirks & Trivia) */
export const QuirksWhistleIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M3.5 10.5A1.5 1.5 0 0 1 5 9h7.8a5.7 5.7 0 1 1-5.6 6.8H5A1.5 1.5 0 0 1 3.5 14.3v-3.8Z"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <circle cx="13.5" cy="14.5" r="2.2" fill="var(--theme-accent, #2563eb)" />
    <path d="M9 9v2.3" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <circle cx="20" cy="14.5" r="1.4" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

/** Ribboned championship medal with inner star (Awards) */
export const AwardsMedalIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M8.5 3.2 12 9.4l3.5-6.2M6.2 3.2l4.2 7.2M17.8 3.2l-4.2 7.2"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="14.8"
      r="5.6"
      fill="var(--theme-accent, #d97706)"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="1.65"
    />
    <polygon
      points="12,11.6 12.95,13.6 15.1,13.9 13.55,15.35 13.95,17.5 12,16.45 10.05,17.5 10.45,15.35 8.9,13.9 11.05,13.6"
      fill="var(--theme-accent, #d97706)"
    />
  </svg>
);

/** Match telemetry screen / wave pulse (Sim Tester) */
export const SimLabIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="3"
      y="4"
      width="18"
      height="13.5"
      rx="2.5"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.65"
    />
    <path
      d="M6.2 12.5 9.2 9.8l2.5 2.4 3.4-4.2 2.7 1.8"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M9 20.5h6M12 17.5v3" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

/** Historical archive ledger stack (Database) */
export const DatabaseTowerIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <ellipse
      cx="12"
      cy="6.2"
      rx="7.5"
      ry="2.9"
      fill="var(--theme-accent, #2563eb)"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="1.65"
    />
    <path
      d="M4.5 6.2v5.8c0 1.6 3.36 2.9 7.5 2.9s7.5-1.3 7.5-2.9V6.2"
      stroke="currentColor"
      strokeWidth="1.65"
    />
    <path
      d="M4.5 12v5.8c0 1.6 3.36 2.9 7.5 2.9s7.5-1.3 7.5-2.9V12"
      stroke="currentColor"
      strokeWidth="1.65"
    />
  </svg>
);

/** Signed editorial certificate ribbon (Credits) */
export const CreditsScrollIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="4"
      y="3.5"
      width="16"
      height="17"
      rx="2.5"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.65"
    />
    <path
      d="M8 8.2h8M8 11.8h6M8 15.4h3.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="15.5" cy="15.8" r="2.2" fill="var(--theme-accent, #2563eb)" fillOpacity="0.3" stroke="var(--theme-accent, #2563eb)" strokeWidth="1.5" />
  </svg>
);

/** Executive dossier briefcase (Agent Mode) */
export const AgentBriefcaseIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="3.25"
      y="7.2"
      width="17.5"
      height="12.6"
      rx="2.5"
      fill="currentColor"
      fillOpacity="0.12"
      stroke="currentColor"
      strokeWidth="1.65"
    />
    <path
      d="M8.75 7.2V5.4a1.6 1.6 0 0 1 1.6-1.6h3.3a1.6 1.6 0 0 1 1.6 1.6v1.8"
      stroke="currentColor"
      strokeWidth="1.65"
    />
    <path
      d="M3.5 12.2h17"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.6"
    />
    <rect x="10.4" y="10.8" width="3.2" height="2.8" rx="0.8" fill="var(--theme-accent, #2563eb)" />
  </svg>
);

/** Tactical scout target reticle (Scout Mode) */
export const ScoutLensIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <circle
      cx="11"
      cy="11"
      r="6.5"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1.65"
    />
    <circle
      cx="11"
      cy="11"
      r="2.6"
      fill="var(--theme-accent, #2563eb)"
      fillOpacity="0.28"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.5"
    />
    <path
      d="m16 16 4.2 4.2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

/** Kinetic play kickoff wedge */
export const PlayKickoffIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M7 4.8 19.2 12 7 19.2V4.8Z"
      fill="currentColor"
      fillOpacity="0.24"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M3.5 9.2h1.9M3.5 14.8h1.9"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

/** Layered archive slot tray (Saved Careers) */
export const SavedSlotsIcon: React.FC<TacticalIconProps> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M3.5 7.2a2 2 0 0 1 2-2h4.2l1.8 2h7a2 2 0 0 1 2 2v8a2.2 2.2 0 0 1-2.2 2.2H5.7A2.2 2.2 0 0 1 3.5 17.2v-10Z"
      fill="currentColor"
      fillOpacity="0.12"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M7.5 13h9"
      stroke="var(--theme-accent, #2563eb)"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
);

/** Acoustic speaker with curved wave arcs (Audio On/Off) */
export const SoundWaveIcon: React.FC<TacticalIconProps & { muted?: boolean }> = ({
  className = "w-4 h-4",
  muted = false,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M4.2 9.4h3.2L12 5.4v13.2l-4.6-4H4.2a1 1 0 0 1-1-1v-3.2a1 1 0 0 1 1-1Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    {muted ? (
      <path
        d="m15.6 9.5 4.8 5M20.4 9.5l-4.8 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    ) : (
      <path
        d="M15.4 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4"
        stroke="var(--theme-accent, #2563eb)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    )}
  </svg>
);
