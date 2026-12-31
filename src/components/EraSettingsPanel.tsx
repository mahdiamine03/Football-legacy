import React from "react";
import { motion } from "motion/react";
import {
  Monitor,
  Film,
  Tv,
  Cpu,
  Palette,
  X,
} from "lucide-react";
import { CustomPlayer, EraSettings } from "../types";

interface Props {
  player: CustomPlayer;
  onUpdateSettings: (settings: EraSettings) => void;
  onClose: () => void;
}

export const EraSettingsPanel: React.FC<Props> = ({
  player,
  onUpdateSettings,
  onClose,
}) => {
  const currentSettings: EraSettings = player.eraSettings || {
    themeEnabled: true,
    visualEffects: {
      filmGrain: true,
      tvStatic: true,
      crtEffect: true,
      blackAndWhite: true,
      vintageColors: true,
      retroAnimations: true,
    },
  };

  const handleToggle = (key: keyof EraSettings) => {
    onUpdateSettings({
      ...currentSettings,
      [key]: !currentSettings[key] as any,
    });
  };

  const handleToggleEffect = (key: keyof EraSettings["visualEffects"]) => {
    onUpdateSettings({
      ...currentSettings,
      visualEffects: {
        ...currentSettings.visualEffects,
        [key]: !currentSettings.visualEffects[key],
      },
    });
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="paper-darker border border-[var(--border-color)] p-5 sm:p-8 rounded-t-3xl sm:rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90dvh] overflow-y-auto custom-scrollbar relative pb-safe"
      >
        <button
          onClick={onClose}
          aria-label="Close era settings"
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center paper-bg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-full hover:opacity-80 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 pr-12">
          <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-sans flex items-center gap-2">
            <Monitor className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
            Era Theme Settings
          </h2>
          <p className="text-[var(--text-muted)] text-xs sm:text-sm mt-1">
            Customize the immersive visual and audio effects for your career.
            Preferences are saved per career.
          </p>
        </div>

        <div className="space-y-6">
          {/* Main Toggles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              onClick={() => handleToggle("themeEnabled")}
              className={`p-4 border rounded-xl cursor-pointer transition flex items-center justify-between ${currentSettings.themeEnabled ? "bg-indigo-500/10 border-indigo-500/30" : "paper-darker border-[var(--border-color)]"}`}
            >
              <div>
                <div
                  className={`font-bold flex items-center gap-2 ${currentSettings.themeEnabled ? "text-indigo-600" : "text-[var(--text-tertiary)]"}`}
                >
                  <Palette className="w-4 h-4" /> Era Visual Theme
                </div>
                <div className="text-xs text-[var(--text-faint)] mt-1">
                  Enable dynamic UI and visuals
                </div>
              </div>
              <div
                className={`w-10 h-5 rounded-full relative transition-colors ${currentSettings.themeEnabled ? "bg-indigo-500" : "bg-slate-600"}`}
              >
                <div
                  className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full transition-all ${currentSettings.themeEnabled ? "left-5.5" : "left-1"}`}
                />
              </div>
            </div>
          </div>

          <div className="paper-darker border border-[var(--border-color)] p-5 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-[var(--text-tertiary)] uppercase tracking-widest border-b border-[var(--border-color)] pb-2">
              Visual Effects Filters
            </h3>
            <p className="text-xs text-[var(--text-faint)] mb-4">
              Toggle specific post-processing effects. Only active when Era
              Visual Theme is ON.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  k: "blackAndWhite",
                  label: "Black & White Mode",
                  icon: Palette,
                  desc: "Monochrome filter for the 50s/60s",
                },
                {
                  k: "vintageColors",
                  label: "Vintage Colors",
                  icon: Film,
                  desc: "Warm color grading for the 70s/80s",
                },
                {
                  k: "crtEffect",
                  label: "CRT Effects",
                  icon: Tv,
                  desc: "Scanlines and pixel bleed for the 90s/00s",
                },
                {
                  k: "filmGrain",
                  label: "Film Grain",
                  icon: Cpu,
                  desc: "Cinematic noise and flicker",
                },
                {
                  k: "tvStatic",
                  label: "TV Static",
                  icon: Monitor,
                  desc: "Background VHS static overlay",
                },
                {
                  k: "retroAnimations",
                  label: "Retro Animations",
                  icon: Film,
                  desc: "Slower, rigid menu transitions",
                },
              ].map((eff) => (
                <div
                  key={eff.k}
                  onClick={() => handleToggleEffect(eff.k as any)}
                  className={`p-3 border rounded-lg cursor-pointer transition flex justify-between items-start ${currentSettings.visualEffects[eff.k as keyof EraSettings["visualEffects"]] && currentSettings.themeEnabled ? "paper-darker border-[var(--border-color)]" : "paper-darker border-[var(--border-color)] grayscale opacity-70"}`}
                >
                  <div className="flex gap-2">
                    <eff.icon className="w-4 h-4 text-[var(--text-muted)] mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-secondary)]">
                        {eff.label}
                      </div>
                      <div className="text-[10px] text-[var(--text-faint)] mt-0.5 leading-tight">
                        {eff.desc}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-3 h-3 rounded-sm border ${currentSettings.visualEffects[eff.k as keyof EraSettings["visualEffects"]] ? "bg-emerald-500 border-emerald-400" : "paper-darker border-[var(--border-color)]"}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
