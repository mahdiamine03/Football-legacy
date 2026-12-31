import React, { useState } from "react";
import {
  ArrowLeft,
  Settings,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  VolumeX,
  Palette,
  Eye,
  Table2,
} from "lucide-react";
import { getGameStorage } from "../../utils/storage";
import {
  isSoundEnabled,
  setSoundEnabled,
  getSoundVolume,
  setSoundVolume,
  getSoundPack,
  setSoundPack,
  SOUND_PACKS,
  SoundPack,
  playSound,
} from "../../utils/audio";
import { getThemeById } from "../../data/themes";
import { ThemeSwitcherModal } from "../ThemeSwitcherModal";
import {
  getUiPreferences,
  saveUiPreferences,
  UiPreferences,
} from "../../utils/uiPreferences";

interface Props {
  onBack: () => void;
  onClearSave?: () => void;
}

const AGENT_FAST_SIM_KEY = "agent_fast_sim";
const AGENT_AUTOSAVE_KEY = "agent_autosave_freq";

export const AgentSettingsScreen: React.FC<Props> = ({ onBack, onClearSave }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [currentThemeId, setCurrentThemeId] = useState(
    () => getGameStorage().getItem("app_theme") || "paper",
  );
  const [fastSim, setFastSim] = useState<boolean>(() => {
    return getGameStorage().getItem(AGENT_FAST_SIM_KEY) !== "false";
  });
  const [autoSaveFreq, setAutoSaveFreq] = useState<string>(() => {
    return getGameStorage().getItem(AGENT_AUTOSAVE_KEY) || "Every Change";
  });
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const [volumePct, setVolumePct] = useState<number>(() => Math.round(getSoundVolume() * 100));
  const [pack, setPack] = useState<SoundPack>(() => getSoundPack());
  const [uiPrefs, setUiPrefs] = useState<UiPreferences>(() => getUiPreferences());

  const showStatus = (msg: string, ms = 2500) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), ms);
  };

  const handleToggleFastSim = (checked: boolean) => {
    setFastSim(checked);
    getGameStorage().setItem(AGENT_FAST_SIM_KEY, String(checked));
    playSound("click");
    showStatus(`Fast Simulation ${checked ? "enabled" : "disabled"}`);
  };

  const handleChangeAutoSave = (freq: string) => {
    setAutoSaveFreq(freq);
    getGameStorage().setItem(AGENT_AUTOSAVE_KEY, freq);
    playSound("click");
    showStatus(`Auto-save frequency updated to "${freq}"`);
  };

  const handleUiPref = (partial: Partial<UiPreferences>, label: string) => {
    const next = saveUiPreferences(partial);
    setUiPrefs(next);
    playSound("click");
    showStatus(label);
  };

  const handleClearSaves = () => {
    getGameStorage().removeItem("legacy_active_agent_career");
    onClearSave?.();
    setConfirmDelete(false);
    showStatus("All Agent Mode save data has been cleared", 3500);
  };

  const activeTheme = getThemeById(currentThemeId);

  return (
    <div className="flex-1 flex flex-col min-h-[100dvh] h-full bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="px-4 py-3.5 sm:p-6 border-b border-[var(--border-color)] flex items-center justify-between shrink-0 paper-darker gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 min-h-[44px] px-3.5 py-1.5 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors font-bold text-xs uppercase tracking-wider cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h1 className="text-base sm:text-xl font-black uppercase tracking-widest text-[var(--text-primary)] flex items-center gap-2 truncate">
          <Settings className="w-5 h-5 text-[var(--theme-accent)] shrink-0" />
          <span className="truncate">Agent Mode Settings</span>
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 pb-24 sm:pb-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {statusMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Visual Theme & Accessibility */}
          <div className="p-5 sm:p-6 rounded-2xl paper-darker border border-[var(--border-color)] space-y-4">
            <h3 className="font-bold text-[var(--text-primary)] border-b border-[var(--border-color)] pb-2 flex items-center gap-2">
              <Palette className="w-4 h-4 text-[var(--theme-accent)]" /> Appearance &amp; Tables
            </h3>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Visual Theme ({activeTheme.name})
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {activeTheme.fontPairing} · {activeTheme.surfaceTextureName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  setShowThemeModal(true);
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--theme-accent)] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Palette className="w-3.5 h-3.5" /> Change Theme
              </button>
            </div>

            <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[44px] pt-2 border-t border-[var(--border-color)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <Table2 className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Compact Roster Tables</p>
                  <p className="text-xs text-[var(--text-muted)]">Fit more clients, prospects, and offers on screen.</p>
                </div>
              </div>
              <input
                type="checkbox"
                className="w-5 h-5 accent-amber-500 shrink-0 cursor-pointer"
                checked={uiPrefs.compactTables}
                onChange={(e) =>
                  handleUiPref(
                    { compactTables: e.target.checked },
                    e.target.checked ? "Compact tables enabled" : "Standard tables restored",
                  )
                }
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[44px] pt-2 border-t border-[var(--border-color)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <Eye className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Reduced Motion</p>
                  <p className="text-xs text-[var(--text-muted)]">Minimize transition animations in modals and menus.</p>
                </div>
              </div>
              <input
                type="checkbox"
                className="w-5 h-5 accent-amber-500 shrink-0 cursor-pointer"
                checked={uiPrefs.reducedMotion}
                onChange={(e) =>
                  handleUiPref(
                    { reducedMotion: e.target.checked },
                    e.target.checked ? "Reduced motion enabled" : "Full motion enabled",
                  )
                }
              />
            </label>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl paper-darker border border-[var(--border-color)] space-y-5">
            <h3 className="font-bold text-[var(--text-primary)] border-b border-[var(--border-color)] pb-2">
              Simulation &amp; Save Preferences
            </h3>

            <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[44px]">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">Fast Simulation</p>
                <p className="text-xs text-[var(--text-muted)]">Skip visual transitions during season sim.</p>
              </div>
              <input
                type="checkbox"
                className="w-5 h-5 accent-amber-500 shrink-0 cursor-pointer"
                checked={fastSim}
                onChange={(e) => handleToggleFastSim(e.target.checked)}
              />
            </label>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--border-color)]">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">Auto-Save Frequency</p>
                <p className="text-xs text-[var(--text-muted)]">How often the agency career saves automatically.</p>
              </div>
              <select
                value={autoSaveFreq}
                onChange={(e) => handleChangeAutoSave(e.target.value)}
                className="min-h-[44px] bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-amber-500 w-full sm:w-auto cursor-pointer"
              >
                <option value="Every Change">Every Change (Instant)</option>
                <option value="Every Season">Every Season</option>
                <option value="Every Transfer Window">Every Transfer Window</option>
                <option value="Never">Manual Only (Never)</option>
              </select>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl paper-darker border border-[var(--border-color)] space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
              <h3 className="font-bold text-[var(--text-primary)] flex items-center gap-2">
                {soundOn ? (
                  <Volume2 className="w-4 h-4 text-[var(--theme-accent)]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[var(--text-muted)]" />
                )}
                Audio &amp; Sound Effects
              </h3>
              <button
                type="button"
                onClick={() => {
                  const next = !soundOn;
                  setSoundOn(next);
                  setSoundEnabled(next);
                  if (next) playSound("click");
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  soundOn
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                    : "paper-bg border-[var(--border-color)] text-[var(--text-muted)]"
                }`}
              >
                {soundOn ? "Enabled" : "Muted"}
              </button>
            </div>

            {soundOn && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">Master Volume</p>
                    <p className="text-xs text-[var(--text-muted)]">Adjust UI, scouting, and deal chime loudness.</p>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-64">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={volumePct}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setVolumePct(v);
                        setSoundVolume(v / 100);
                      }}
                      onMouseUp={() => playSound("coin_commission")}
                      onTouchEnd={() => playSound("coin_commission")}
                      className="flex-1 accent-amber-500"
                    />
                    <span className="font-mono tabular-nums text-xs font-bold text-[var(--text-primary)] w-10 text-right">
                      {volumePct}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SOUND_PACKS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPack(p.id);
                        setSoundPack(p.id);
                        playSound("contract_sign");
                        showStatus(`Audio pack switched to ${p.label}`);
                      }}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        pack === p.id
                          ? "bg-amber-500/15 border-amber-500 text-[var(--text-primary)]"
                          : "paper-bg border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]"
                      }`}
                    >
                      <div className="text-xs font-bold">{p.label}</div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">{p.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6 rounded-2xl paper-darker border border-rose-500/30 bg-rose-500/5 space-y-4">
            <h3 className="font-bold text-rose-600 dark:text-rose-400 border-b border-rose-500/30 pb-2">
              Danger Zone
            </h3>
            {!confirmDelete ? (
              <button
                type="button"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center gap-2 transition-colors cursor-pointer"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="w-4 h-4" /> Delete Agent Career Save
              </button>
            ) : (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/40 space-y-3">
                <p className="text-xs text-rose-700 dark:text-rose-200 font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                  Are you sure? This permanently deletes your active Agent Mode career save.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleClearSaves}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Yes, Delete Permanently
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[44px] px-4 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ThemeSwitcherModal
        isOpen={showThemeModal}
        onClose={() => {
          setShowThemeModal(false);
          setCurrentThemeId(getGameStorage().getItem("app_theme") || "paper");
        }}
      />
    </div>
  );
};
